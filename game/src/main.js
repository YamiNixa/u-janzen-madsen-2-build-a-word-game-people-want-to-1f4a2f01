// Boot: read the URL, stage a screenshot scene or run the game for real, and
// keep the page in step with the game state after every move.
// ?shot=howto|play|end stages that scene instead of running the loop and sets
// window.__shotReady once it is painted, for a screenshot.
import { createGame, deleteLetterAt, nextRound, startGame, startRound, submitWord, takeHint } from "./game.js";
import { render } from "./render.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

const root = document.getElementById("app");
const game = createGame();

const handlers = {
  onStart() {
    startGame(game);
    render(game, root, handlers);
  },
  onGuess(word) {
    submitWord(game, word);
    render(game, root, handlers);
  },
  onTile(index) {
    deleteLetterAt(game, index);
    render(game, root, handlers);
  },
  onHint() {
    takeHint(game);
    render(game, root, handlers);
  },
  onRestart() {
    startRound(game, game.roundIndex);
    render(game, root, handlers);
  },
  onNext() {
    nextRound(game);
    render(game, root, handlers);
  },
  onAgain() {
    startGame(game);
    render(game, root, handlers);
  },
};

document.addEventListener("keydown", (event) => {
  if (event.key === "h" || event.key === "H") {
    if (game.screen === "play") {
      takeHint(game);
      render(game, root, handlers);
    }
  }
  if ((event.key === "n" || event.key === "N") && game.screen === "roundEnd") {
    nextRound(game);
    render(game, root, handlers);
  }
  if (event.key === "Enter" && game.screen === "howto") {
    startGame(game);
    render(game, root, handlers);
  }
});

if (shot) {
  stageShot(shot, game);
  render(game, root, handlers);
  requestAnimationFrame(() => {
    render(game, root, handlers);
    window.__shotReady = true;
  });
} else {
  render(game, root, handlers);
}
