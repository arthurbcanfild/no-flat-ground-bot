# Where we are and what is missing

As of December 29, 2026.

## Leaderboard, manual mode

| Position | Time |
|---|---|
| **1st (this bot)** | **25.17 s** |
| 2nd | 25.22 s |
| 3rd | 25.23 s |
| 4th | 25.29 s |
| 5th | 25.31 s |
| 6th | 25.35 s |
| 7th | 25.45 s |
| 8th | 25.48 s |
| 9th | 25.52 s |
| 10th | 25.53 s |

The leaderboard was reset between December 24 and 29. When this lap was first published, it was 10th and the times ahead of it started at 24.50 s. The margin now is 0.05 s, so the position may not last.

## Why polishing is no longer enough

The current lap is close to the limit of the path it takes. In about a dozen spots it passes a few millimetres from the wall. We tried to leave that path in three ways, and none worked:

- **New lines from the second AI (Astra 6.3).** Its last package had 16. The best one saved 0.4 ms.
- **A wider track that slowly closes.** The searches came back to the same line. They were short and all started from old laps of ours.
- **A start rebuilt from scratch.** It was slower than the current one.

We have not proved that a better path exists, or that it does not.

## What is missing

1. Finish the one line left open: landing the third jump 0.6 to 0.9 m further to the right, already turned. It is faster from 323 to 336 m and level with ours at 340 m, but loses time in the last braking zone and finishes in 25.26 s. The same method gives 25.23 s on our own line, so the fair gap is about 0.03 s. That braking has not been polished.
2. Keep several different laps at each splice, not just the fastest, so the search does not always fall back to the same path.
3. Ride in the real game only if the simulation improves the leaderboard time.

The best simulated lap was 25.1686 s, half a millisecond faster than the published one. Its file stayed on a computer we no longer have.

The game's assisted mode is a separate effort and is not documented here.
