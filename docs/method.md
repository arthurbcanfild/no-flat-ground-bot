# How it works inside

## Simulation

The game computes its physics 240 times per second, with no randomness: the same commands always give the same lap. `src/sim.mjs` loads that code in an isolated environment, with no network and no disk, and `src/check.mjs` uses the result as the judge.

| Version | Time per simulated lap | Used for |
|---|---|---|
| Original physics, in Node | about 230 ms | the judge: decides whether a lap counts |
| C# port | about 10 ms | searching |
| C++ port | about 5 ms | checking, and future searches |

The first two were measured on December 24, 2026, on a 4-core laptop busy with other work; the C++ one on December 29, on a 4-core cloud machine, so the times are not directly comparable. On the 25.17 s lap all three agree on the time to seven decimals. The C++ port also matched the original step by step on 14 test laps, eight that finish and six that crash.

The people standing by the track also bring the bike down. The physics builds their list from the track itself, so `check.mjs` tests that contact with no extra file.

## Following a lap

Replaying recorded commands is unforgiving: a small change at the start makes the bike crash near the end. So the search follows a lap by position. At each point of the track, the steering is the recorded value plus one correction for sideways error and another for heading error. That way a section can change while the rest stays put.

## The search programs

- **`Follow.cs`** changes one section. It adds small steering and brake corrections, one every 2 m, and uses CMA-ES (an optimiser that learns which directions are worth trying). It can also move from one lap to another at a chosen point, which is how the second AI's lines came in.
- **`polish.mjs`** runs several `Follow` processes in parallel, section after section. When a full lap improves, it becomes the base for the next ones.
- **`Joint.cs`** adjusts the whole lap at once: it measures how each change affects the time and the clearances, works out the best combination and checks it.
- **`Law.cs`** and **`Cma.cs`** are the shared parts.

Compiling them requires the port of the physics, which is not in the repository: a file with the `Track` and `Sim` classes and the `State` struct, which holds the state of the bike.

## What limits the lap

The game tests four parts against the walls: front wheel, centre of the bike, body and head. `src/clearance.mjs` shows where each one gets closest. The 25.17 s lap has several spots with less than 2 mm to spare, and a few with only 0.1 mm.

![Speed along the track, with jumps and braking zones](img/speed.svg)

The two hard braking zones bring the bike down to 14 and 15 m/s, near 194 and 325 m. In the air the speed does not change, and pedal and brake have no effect.
