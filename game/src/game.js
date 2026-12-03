// The rules of WORD SHRINK, with no DOM in sight: pure state in, verdicts out,
// so the browser UI and the screenshot stager both play the same real game.
// One rule does all the work: a move is legal only when the new word is the old
// word with exactly one letter deleted, and the new word is in the word list.
import { WORD_SET } from "./words.js";
import { GOLDEN_BONUS, HINT_COST, MIN_WORD, POINTS_PER_LETTER, ROUNDS, ROUND_FINISH_BONUS } from "./levels.js";

export const SCREEN_HOWTO = "howto";
export const SCREEN_PLAY = "play";
export const SCREEN_ROUND_END = "roundEnd";
export const SCREEN_FINAL = "final";

/** True when `next` is `word` with exactly one letter removed. */
export function isOneLetterShorter(word, next) {
  if (next.length !== word.length - 1) return false;
  let skipped = false;
  let j = 0;
  for (let i = 0; i < word.length; i += 1) {
    if (j < next.length && word[i] === next[j]) {
      j += 1;
    } else if (!skipped) {
      skipped = true;
    } else {
      return false;
    }
  }
  return j === next.length;
}

/** Every word the current word can shrink into, in list order. */
export function validShrinks(word) {
  const out = [];
  for (let i = 0; i < word.length; i += 1) {
    const next = word.slice(0, i) + word.slice(i + 1);
    if (next.length >= MIN_WORD && WORD_SET.has(next.toLowerCase()) && !out.includes(next)) out.push(next);
  }
  return out;
}

export function createGame() {
  return {
    screen: SCREEN_HOWTO,
    roundIndex: 0,
    current: "",
    golden: "",
    chain: [],
    score: 0,
    roundScore: 0,
    stumbles: 0,
    hintsUsed: 0,
    goldenKept: false,
    roundsWon: 0,
    bestChain: 0,
    feedback: "",
    feedbackKind: "",
    lastHint: "",
  };
}

export function startRound(game, index) {
  const round = ROUNDS[index];
  game.roundIndex = index;
  game.current = round.start;
  game.golden = round.golden;
  game.chain = [round.start];
  game.roundScore = 0;
  game.stumbles = 0;
  game.hintsUsed = 0;
  game.goldenKept = false;
  game.feedback = `Shrink ${round.start} — delete one letter at a time. Keep the golden ${round.golden}!`;
  game.feedbackKind = "info";
  game.lastHint = "";
  game.screen = SCREEN_PLAY;
}

export function startGame(game) {
  game.score = 0;
  game.roundsWon = 0;
  game.bestChain = 0;
  startRound(game, 0);
}

/**
 * Try to shrink the current word to `raw`. Returns true when the move lands.
 * Feedback always says plainly why a move failed: not a word, wrong length, or
 * not a one-letter deletion.
 */
export function submitWord(game, raw) {
  const word = raw.trim().toUpperCase();
  if (game.screen !== SCREEN_PLAY) return false;
  if (word.length === 0) {
    game.feedback = "Type a word first — or click a letter tile to delete it.";
    game.feedbackKind = "error";
    return false;
  }
  if (word === game.current) {
    game.feedback = "That is the word you already have. Delete one letter.";
    game.feedbackKind = "error";
    game.stumbles += 1;
    return false;
  }
  if (word.length !== game.current.length - 1) {
    game.feedback = `${word} is ${word.length} letters — a shrink removes exactly one letter (${game.current.length - 1} letters).`;
    game.feedbackKind = "error";
    game.stumbles += 1;
    return false;
  }
  if (!isOneLetterShorter(game.current, word)) {
    game.feedback = `${word} is not ${game.current} minus one letter — you may only delete, never shuffle or add.`;
    game.feedbackKind = "error";
    game.stumbles += 1;
    return false;
  }
  if (!WORD_SET.has(word.toLowerCase())) {
    game.feedback = `${word} is not in the word list. Try another letter to drop.`;
    game.feedbackKind = "error";
    game.stumbles += 1;
    return false;
  }
  const earned = word.length * POINTS_PER_LETTER;
  game.roundScore += earned;
  game.current = word;
  game.chain.push(word);
  game.bestChain = Math.max(game.bestChain, game.chain.length);
  if (word.length === MIN_WORD) {
    game.goldenKept = word.includes(game.golden);
    let bonus = ROUND_FINISH_BONUS;
    if (game.goldenKept) bonus += GOLDEN_BONUS;
    game.roundScore += bonus;
    game.score += game.roundScore;
    game.roundsWon += 1;
    game.feedback = game.goldenKept
      ? `${word}! Round complete — golden ${game.golden} survived! +${bonus} bonus.`
      : `${word}! Round complete — but the golden ${game.golden} was lost. +${ROUND_FINISH_BONUS} bonus.`;
    game.feedbackKind = "win";
    game.screen = SCREEN_ROUND_END;
  } else {
    game.feedback = `${word} ✓ +${earned} — ${word.length - MIN_WORD} shrink${word.length - MIN_WORD === 1 ? "" : "s"} to go.`;
    game.feedbackKind = "good";
  }
  return true;
}

/** Clicking a letter tile deletes that letter and submits at once. */
export function deleteLetterAt(game, index) {
  if (game.screen !== SCREEN_PLAY) return false;
  const word = game.current.slice(0, index) + game.current.slice(index + 1);
  return submitWord(game, word);
}

/** A hint reveals one legal shrink and costs points. */
export function takeHint(game) {
  if (game.screen !== SCREEN_PLAY) return false;
  const options = validShrinks(game.current);
  if (options.length === 0) {
    game.feedback = "No shrink is possible from here — that should never happen. Start the round again.";
    game.feedbackKind = "error";
    return false;
  }
  const goldenFirst = options.filter((w) => w.includes(game.golden));
  const pick = (goldenFirst.length > 0 ? goldenFirst : options)[0];
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - HINT_COST);
  game.roundScore = Math.max(0, game.roundScore - HINT_COST);
  game.lastHint = pick;
  game.feedback = `Hint (−${HINT_COST}): ${game.current} can shrink to ${pick}.`;
  game.feedbackKind = "info";
  return true;
}

export function nextRound(game) {
  if (game.roundIndex + 1 < ROUNDS.length) startRound(game, game.roundIndex + 1);
  else game.screen = SCREEN_FINAL;
}
