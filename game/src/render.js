// Paints the game into the page's DOM. Every screen is plain HTML the player
// can read at a glance: the how-to screen carries the rules, the play screen
// carries the word as clickable letter tiles, and the round-end screen carries
// the whole chain that got there.
import { ROUNDS } from "./levels.js";
import { SCREEN_FINAL, SCREEN_HOWTO, SCREEN_PLAY, SCREEN_ROUND_END } from "./game.js";

const BEST_KEY = "wordshrink-best";

export function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function header(game, best) {
  const head = el("header", "topbar");
  head.append(el("div", "brand", "WORD SHRINK"));
  const scores = el("div", "scores");
  scores.append(el("span", "score", `Score ${game.score}`));
  scores.append(el("span", "score", `Best ${Math.max(best, game.score)}`));
  scores.append(el("span", "score", `Round ${Math.min(game.roundIndex + 1, ROUNDS.length)} / ${ROUNDS.length}`));
  head.append(scores);
  return head;
}

function tiles(game, onTile) {
  const row = el("div", "tiles");
  const letters = game.current.split("");
  letters.forEach((letter, index) => {
    const tile = el("button", "tile", letter);
    tile.type = "button";
    tile.title = `Delete the ${letter}`;
    if (letter === game.golden) tile.classList.add("golden");
    tile.addEventListener("click", () => onTile(index));
    row.append(tile);
  });
  return row;
}

function howtoScreen(game, best, onStart) {
  const wrap = el("main", "screen howto");
  wrap.append(header(game, best));
  const card = el("section", "card");
  card.append(el("h1", "title", "WORD SHRINK"));
  card.append(el("p", "tagline", "The Great Unravel — a word game where you can only go down."));
  const twist = el("p", "twist");
  twist.innerHTML = "<strong>The twist:</strong> you cannot add a letter. You cannot shuffle them. You can only <strong>DELETE</strong> — shrink a word one letter at a time until just three letters are left.";
  card.append(twist);
  const rules = el("ol", "rules");
  [
    "Each round gives you one long word, e.g. PLANETS.",
    "Shrink it: delete exactly one letter to make a real word — PLANES, then PLANE, then PLAN, then PAN.",
    "Reach any 3-letter word to finish the round. Longer chains are not needed; clever ones score more.",
    "Keep the golden letter alive to the end for +50. It is marked in gold on the tiles.",
    "Stuck? A hint reveals a legal shrink for −15 points.",
  ].forEach((line) => rules.append(el("li", "", line)));
  card.append(rules);
  const controls = el("p", "controls", "Controls — type the word and press Enter, or click a letter tile to delete it. H gives a hint, N starts the next round.");
  card.append(controls);
  const demo = el("p", "demo", "PLANETS → PLANES → PLANE → PLAN → PAN");
  card.append(demo);
  const start = el("button", "big-button", "Start shrinking");
  start.type = "button";
  start.addEventListener("click", onStart);
  card.append(start);
  card.append(el("p", "fine", "5 rounds · no timer · no network · just you and the letters"));
  wrap.append(card);
  return wrap;
}

function playScreen(game, best, handlers) {
  const round = ROUNDS[game.roundIndex];
  const wrap = el("main", "screen play");
  wrap.append(header(game, best));
  const card = el("section", "card");
  card.append(el("h2", "round-title", `Round ${game.roundIndex + 1}: shrink ${round.start}`));
  card.append(el("p", "clue", round.clue));
  const goldenNote = el("p", "golden-note", `Golden letter: ${game.golden} — keep it alive to the end for +50.`);
  card.append(goldenNote);
  card.append(tiles(game, handlers.onTile));
  card.append(el("p", "tile-hint", "Click a letter to delete it, or type the shrunken word below."));
  const form = el("form", "guess-form");
  const input = el("input", "guess-input");
  input.type = "text";
  input.placeholder = "Shrunken word…";
  input.maxLength = 12;
  input.setAttribute("aria-label", "Your shrunken word");
  input.autocomplete = "off";
  input.autocapitalize = "characters";
  input.spellcheck = false;
  const submit = el("button", "guess-button", "Shrink it");
  submit.type = "submit";
  form.append(input, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    handlers.onGuess(input.value);
    input.value = "";
    input.focus();
  });
  card.append(form);
  const actions = el("div", "actions");
  const hint = el("button", "small-button", `Hint (−15)`);
  hint.type = "button";
  hint.addEventListener("click", handlers.onHint);
  const restart = el("button", "small-button", "Restart round");
  restart.type = "button";
  restart.addEventListener("click", handlers.onRestart);
  actions.append(hint, restart);
  card.append(actions);
  const feedback = el("p", `feedback ${game.feedbackKind}`, game.feedback);
  card.append(feedback);
  const chainTitle = el("h3", "chain-title", "Your chain");
  card.append(chainTitle);
  const chain = el("ol", "chain");
  game.chain.forEach((word, index) => {
    const item = el("li", index === game.chain.length - 1 ? "current" : "", word);
    chain.append(item);
  });
  card.append(chain);
  const stats = el("p", "round-stats", `Round score ${game.roundScore} · Stumbles ${game.stumbles} · Hints ${game.hintsUsed} · Par ${round.par} shrinks`);
  card.append(stats);
  wrap.append(card);
  return wrap;
}

function roundEndScreen(game, best, onNext) {
  const round = ROUNDS[game.roundIndex];
  const last = game.roundIndex + 1 >= ROUNDS.length;
  const wrap = el("main", "screen round-end");
  wrap.append(header(game, best));
  const card = el("section", "card");
  card.append(el("h2", "round-title", `Round ${game.roundIndex + 1} complete!`));
  const chainLine = el("p", "chain-line", game.chain.join("  →  "));
  card.append(chainLine);
  const verdict = el("p", "verdict");
  verdict.textContent = game.goldenKept
    ? `Golden ${game.golden} survived all the way — +50 bonus.`
    : `The golden ${game.golden} was lost on the way down — no bonus this round.`;
  card.append(verdict);
  const scoreLine = el("p", "score-line", `Round score ${game.roundScore} · Total ${game.score} · Stumbles ${game.stumbles} · Hints ${game.hintsUsed} · Par ${round.par} shrinks, you took ${game.chain.length - 1}`);
  card.append(scoreLine);
  const next = el("button", "big-button", last ? "See your final score" : `Next round: ${ROUNDS[game.roundIndex + 1].start}`);
  next.type = "button";
  next.addEventListener("click", onNext);
  card.append(next);
  wrap.append(card);
  return wrap;
}

function finalScreen(game, best, onAgain) {
  const wrap = el("main", "screen final");
  wrap.append(header(game, best));
  const card = el("section", "card");
  card.append(el("h1", "title", "You unravelled them all!"));
  card.append(el("p", "final-score", `Final score: ${game.score}`));
  card.append(el("p", "final-detail", `${game.roundsWon} of ${ROUNDS.length} rounds finished · longest chain ${game.bestChain} words · best score ${Math.max(best, game.score)}`));
  const again = el("button", "big-button", "Play again");
  again.type = "button";
  again.addEventListener("click", onAgain);
  card.append(again);
  card.append(el("p", "fine", "Tip: a shorter chain is not always worse — keeping the golden letter is worth more than one extra shrink."));
  wrap.append(card);
  return wrap;
}

/** Replace the page with the screen the game is on now. */
export function render(game, root, handlers) {
  const best = readBest();
  if (game.screen === SCREEN_FINAL && game.score > best) saveBest(game.score);
  root.replaceChildren();
  if (game.screen === SCREEN_HOWTO) root.append(howtoScreen(game, best, handlers.onStart));
  else if (game.screen === SCREEN_PLAY) root.append(playScreen(game, best, handlers));
  else if (game.screen === SCREEN_ROUND_END) root.append(roundEndScreen(game, best, handlers.onNext));
  else if (game.screen === SCREEN_FINAL) root.append(finalScreen(game, best, handlers.onAgain));
  const status = document.getElementById("status");
  if (status) status.textContent = game.feedback;
}
