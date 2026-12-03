// The five rounds of WORD SHRINK. Each round hands the player one long word and
// one golden letter. A round is won by shrinking the word, one letter at a time,
// down to any 3-letter word — and the golden letter is worth a bonus only if it
// survives every shrink and is still standing in the final 3-letter word.
// The `par` is the shortest chain the level designer found; beating par is the
// quiet bragging right of the round.
export const ROUNDS = [
  { start: "PLANETS", golden: "P", par: 4, clue: "Start among the stars. End small — a pan still holds a P." },
  { start: "BRIDGE", golden: "R", par: 3, clue: "Cross it, then take it apart. Keep the R and ride home." },
  { start: "ORANGE", golden: "A", par: 3, clue: "Peel it down. A range, a rang, a ran — keep the A." },
  { start: "PRINCE", golden: "I", par: 3, clue: "Royalty, undone. The I stays king to the very end." },
  { start: "STONES", golden: "T", par: 3, clue: "Heavy at first. Tone it down, keep the T." },
];

export const MIN_WORD = 3;
export const POINTS_PER_LETTER = 10;
export const ROUND_FINISH_BONUS = 20;
export const GOLDEN_BONUS = 50;
export const HINT_COST = 15;
