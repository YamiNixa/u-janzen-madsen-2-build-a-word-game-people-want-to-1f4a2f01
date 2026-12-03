# Word Shrink — The Great Unravel

A word game with one twist: you cannot add a letter and you cannot shuffle
them. You can only **delete** — shrink a word one letter at a time until just
three letters are left.

Each round gives you one long word (PLANETS, BRIDGE, ORANGE, PRINCE, STONES)
and one golden letter. Shrink the word to any 3-letter word to finish the
round; keep the golden letter alive to the end for a +50 bonus. Type the
shrunken word and press Enter, or click a letter tile to delete it. H gives a
hint (−15 points).

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, no build step.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library (`vendor/makefun-game.ts`).

Built for the make.fun bounty "Build a Word Game People Want to Play"
(`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`). MIT licensed.
