# Where we are and what is missing

As of December 24, 2026.

## Leaderboard, manual mode

| Position | Time |
|---|---|
| 1st and 2nd | 24.50 s |
| 3rd | 24.51 s |
| 4th | 24.54 s |
| 5th | 24.64 s |
| 6th | 24.94 s |
| 7th | 24.98 s |
| 8th | 25.00 s |
| 9th | 25.05 s |
| **10th (this bot)** | **25.17 s** |

About 0.11 s is missing to tie with 9th place, and 0.67 s to reach 1st.

## Why polishing is no longer enough

The current lap is close to the limit of the path it takes. In about a dozen spots it passes a few millimetres from the wall. When the lap was at 25.20 s, we let the bots loose on a wider track, which does not count in the game. With 5 cm extra they reached 25.18 s; with 20 cm, 25.03 s, just under 9th place. That suggests polishing this path will not get there.

We have not proved that a better path exists. The nine times ahead suggest it does, but the leaderboard does not keep recordings of them.

## What we are doing

We asked the second AI (Astra 6.3) for lines of a different family, not tweaks of the current one, on four sections:

| Section | Why there may be time there |
|---|---|
| 16 to 76 m | brakes at 24 m and spends part of the exit without pedalling |
| 160 to 232 m | during the hard braking from 181 to 194 m there is grip left to turn more |
| 232 to 322 m | third jump: the bike lands crooked and takes a while to straighten |
| 302 to 377 m | brakes at 312 m, pedals again and brakes once more at 338 m |

## What is missing

1. Receive the new lines and ride each one on the original physics.
2. Splice in the ones that save time and check the full lap.
3. Ride in the real game only if the simulation improves the leaderboard position.
4. Keep several different laps at each splice, not just the fastest, so the search does not always fall back to the same path.
5. Redo the first 12 m, which have barely been touched: a review found 1.5 to 3 ms there.

The game's assisted mode is a separate effort and is not documented here.
