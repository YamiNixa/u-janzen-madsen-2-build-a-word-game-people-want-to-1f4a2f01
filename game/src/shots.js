// The screenshot scenes behind ?shot=howto|play|end. Each one plays the real
// rules forward from a fresh game — no staged DOM, no fake words — so the frame
// is what a short game really looks like. The play scene shrinks PLANETS twice;
// the end scene finishes round one the long way, keeping the golden P.
import { deleteLetterAt, startGame, submitWord } from "./game.js";

const HOWTO = "howto";
const PLAY = "play";
const END = "end";

/** Stage the named scene on a fresh game and return it. */
export function stageShot(name, game) {
  if (name === PLAY) {
    startGame(game);
    submitWord(game, "PLANES");
    submitWord(game, "PLANE");
    return game;
  }
  if (name === END) {
    startGame(game);
    submitWord(game, "PLANES");
    submitWord(game, "PLANE");
    submitWord(game, "PLAN");
    deleteLetterAt(game, 1);
    return game;
  }
  return game;
}

export { HOWTO, PLAY, END };
