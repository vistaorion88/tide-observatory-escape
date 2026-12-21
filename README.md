# tide-observatory-escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/vistaorion88/tide-observatory-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/vistaorion88/tide-observatory-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Tide Observatory** — an original escape room in a single frame, drawn
entirely with canvas code (no image files, no libraries, fully offline).
The storm door slammed shut behind you and the tide is rising: twelve
minutes, three locks, and a room that answers itself. A brass key hides
under a curled rug corner; the desk drawer holds the keeper's tide log and
a crank; winding the stopped clock to the bell minute drops a lens that
wakes faint ink on the star chart; the circled tide heights open the wall
safe's keypad and dial; inside wait an iron key and an oil can for the
rusted chain, whose symbol padlock wants the shelf order of the four
tide-marked books; and the door keypad wants the minute the tide turns —
bell time plus the interval in the log, worked out, never guessed.

Everything is visible at once: storm window and tide gauge, star chart,
clock, bookshelf, keypad safe, desk, sleeping cat, and the three-lock
door, with an inventory bar, objective banner, countdown, score and
tiered hints. Clicks answer at once — sparkles, a shake on a wrong code,
WebAudio rain, bell, cuckoo, chain and gull, all synthesized. Mouse,
touch, and keyboard (Tab + Enter, digits on keypads, H for a hint,
R to restart) all play the same room.

## Run it

Serve `game/` with any static server and open `index.html`, or open the
file directly in a desktop browser. No network, no build step.

Hand in with Node 22.18+:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Original art, names, puzzles and sounds.
