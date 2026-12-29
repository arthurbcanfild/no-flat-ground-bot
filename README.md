# No Flat Ground bot

A bot that rides down the track of [No Flat Ground](https://split82.itch.io/no-flat-ground), a downhill bike game that runs in the browser, in manual mode. It is a personal project: the fun was seeing how low the time could go. The code and the searches were built in conversation with Claude. A second AI, Astra 6.3 (xhigh effort), proposed some of the lines.

**Result on December 29, 2026:** 25.17 s, 1st in the world in manual mode. The leaderboard had been reset since the first time we published this lap, on December 24, when it was 10th. The bot rode the lap inside the game and it was sent through the regular form.

![Best simulated time, from 25.79 s on Dec 22 to 25.17 s on Dec 24](docs/img/progress.svg)

## How it works

1. The game's physics runs outside the browser, in Node, using the game's own code. The result matches the real game.
2. A lap is a list of commands: steering, pedal and brake, 240 times per second.
3. C# programs try small changes to that list and keep the ones that save time without touching a wall.
4. Every new lap is checked on the original physics before it counts.
5. Only a lap that would improve the leaderboard position goes to the real game.

## Documentation

- [How it went](docs/history.md): the story, what worked and what did not.
- [How it works inside](docs/method.md): simulation, search and checking.
- [Where we are and what is missing](docs/status.md): current state and next steps.

## Running it

You need [Node](https://nodejs.org) (tested on versions 22 and 26). There are no packages to install.

```
node src/download.mjs           # fetches the physics and the track from the game's site into game/
node src/check.mjs my-lap       # rides laps/my-lap.cmd on the original physics and reports the time
node src/brakes.mjs my-lap      # where the lap brakes and how much speed it gives up
node src/clearance.mjs my-lap   # where it gets closest to the walls
node charts/draw.mjs            # redraws the charts used in the docs
```

## What is not here

- **The game's code and track.** They belong to the game's author. `src/download.mjs` fetches a copy for local use, which git ignores.
- **The C# and C++ ports of the physics.** They come from the game's code. Without the C# one, the programs in `search/` are there to read, but they do not compile.
- **Finished laps and the script that plays on the site.** This repository tells how it was done; it is not a kit for sending times to the leaderboard.

## Folders

| Folder | What is inside |
|---|---|
| `src/` | simulator and measuring tools, in Node |
| `search/` | programs that look for faster laps, in C#, and the script that runs several in parallel |
| `data/` | history of times and speed profile of the 25.17 s lap |
| `charts/` | draws the charts from `data/` |
| `docs/` | documentation |
| `laps/` | where your own laps go, outside git |

The game is by [split82](https://split82.itch.io). This project is not affiliated with the author.
