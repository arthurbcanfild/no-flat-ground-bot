# How it went

December 22 to 29, 2026, local time in Brazil. Times are from the simulated lap; the game's leaderboard rounds to two decimals.

| When | Time | What changed |
|---|---|---|
| Dec 22, 17:35 | 25.793 s | simple evolution inside the browser |
| Dec 22, 17:58 | 25.687 s | the same evolution in Node, 34 thousand simulated laps |
| Dec 22, 20:49 | 25.565 s | four approaches in parallel. **Published: 25.56** |
| Dec 22, 23:08 | 25.400 s | a round focused on the slowest corners |
| Dec 23, 08:28 | 25.257 s | lines from a second AI (Astra 6.3) used as guides |
| Dec 23, 16:09 | 25.220 s | best sections of each lap spliced together |
| Dec 23, 16:59 | 25.203 s | six bots in parallel, with the physics in C# |
| Dec 23, 18:08 | 25.194 s | small corrections, section by section |
| Dec 23, 21:44 | 25.192 s | polishing everything; gains dried up |
| Dec 24, 09:45 | 25.184 s | new line from the second AI on the first part. **Published: 25.18** |
| Dec 24, 10:39 | 25.169 s | its new lines on the rest of the track. **Published: 25.17** |
| Dec 24, afternoon | 25.1686 s | one more small change from the second AI, polished. Still 25.17 on the leaderboard, so not published |
| Dec 29, afternoon | 25.169 s | the lap published on Dec 24, recovered. **Published again after the reset: 25.17, 1st in the world** |

## From the browser to Node

The first bot trained inside the browser with simple evolution: make random changes, keep the best ones. It got to 25.79 s. Moving the game's physics to Node let the search run without depending on an open tab. The maths is always the same, step by step, so a lap that finishes in the simulation finishes in the game with the same time.

## Several searches at once

A single method stopped improving early. Four agents tried different approaches, and planning won, with 25.56 s. Then came rounds by corner, with one agent per section and another to join the pieces.

## The second AI

The second AI is Astra 6.3, used at xhigh effort. It received the problem as equations and tables, without the code, built its own model and sent back lines to test. The first ones hit the wall because our description was missing pieces: the lean of the bike, the rider's head, the people standing by the track. The description got more exact with every round. The last two gains, from 25.192 to 25.169, came from its lines, spliced and corrected here.

## Is 24.50 s possible?

On December 24 the times ahead of ours started at 24.50 s, and by that evening the whole top ten read exactly 24.50 s. We spent the rest of the day looking for how.

- **Tyres and pedal allow it.** On the original physics, swapping the handlebar for perfect steering, which the game does not have, gives 24.34 s.
- **The handlebar is the limit.** With the real steering, nothing we tried beat 25.17 s. That does not prove 24.50 s is impossible; we may not have found the way.
- **No trick showed up.** In 3,526 laps with wild commands, the bike never got more grip than it should, except on the wood after the third jump, which our lap already uses.

## Recovering the lap after the reset

By December 29 the leaderboard had been reset: the 24.50 s times were gone, and so was ours. The new 1st place was 25.22 s, slower than our lap.

The computer with the laps was no longer available. What saved the lap was a table made for the second AI, with steering, pedal and brake at each of the 6,195 steps. Six decimals were enough: the rebuilt lap finishes in 25.169128 s, the same as the original. It was ridden in the real game with the leaderboard blocked, then once more to be published.

## What did not work

- **A simplified model to search faster.** Laps that were good in it crashed on the real physics. The lap passes a few millimetres from the walls, less than the model's error.
- **Repairing a spliced lap bit by bit.** The repair gave back almost all the time gained.
- **Partial braking.** It showed gains in the simulation, but in the game the brake is either on or off.
- **Cleaning up the short brake taps.** They looked like noise from the search. Replacing them with one continuous brake cost 10 to 13 ms.
- **Lines of a different family.** The second AI sent 16 lines in its last package. The best saved 0.4 ms; the other families were 3 to 91 ms slower.
- **Starting on a wider track and closing it in.** Four searches started with 20 cm more on each side. All of them came back to the line we already had, so only the first was taken to the real walls: 25.213 s.
- **Finding a shortcut or a physics glitch.** We read the code and compared it with the first public version of the game. Physics, track and timer are equivalent, and no shortcut showed up.

## What we learned

- Judging a section by its own time is misleading. Exit speed matters too, and the verdict should wait until after the next hard corner.
- Bots that copy each other all end up on the same lap.
- Keep a copy of the best lap somewhere else.
- One rule missing from the simulation ruins hours of searching. Laps made before the people by the track were included were not valid.
