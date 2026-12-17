# The Shape of its time against the owner's rounds that move code or reshape an API

A `researcher` (`opus high`, 2026-12-17), asked: for each such `(OWNER)` round, what did the
step's Shape say, at the commit before the code was built, about what the owner changed?

**Answer:** of the 18 such rounds in spend-limits, in 9 the Shape stated the thing, the code
followed it, and the owner changed it after seeing the code (8 of them shown as code, a path or
a signature). In 8 the Shape said nothing about it, and 1 step had no Shape in `lab.md` yet. None
departed from the Shape. In a sample of 10 from alchemy-move, chosen by subject and not at
random, 9 had no Shape (L7 and L8 hold only a prose "Pieces" list) and 1 a silent one.

| Class | spend-limits | alchemy-move sample |
|---|---|---|
| (a) Shape stated it, code followed, owner changed it | 9 | 0 |
| (b) code departed from the Shape | 0 | 0 |
| (c) Shape silent | 8 | 1 |
| (d) no Shape for the step | 1 | 9 |

The rounds, spend-limits: (a) L1.37, L1.58, L1.59, L1.60, L1.70, L1.74, L1.88, L2.5, L2.6;
(c) L1.61, L1.62, L1.68, L1.69, L1.71, L1.73, L1.75, L2.7; (d) L4.3. alchemy-move: (d) L8.82,
L8.83, L8.138, L8.153, L8.155, L8.160, L8.220, L8.233, L8.242; (c) L8.131.

**What the counts show:**

- Where a Shape named the unit, the agent followed it every time.
- Three of the nine (a) rounds reversed a Shape the owner wrote or chose: the `facade/` folder and
  the where-types of L1.67 (L1.88, L2.5) and a decision "reversed to the owner" (L1.60).
- The eight (c) rounds are not gaps an agent filled alone: they change code of earlier `OWNER`
  rounds that never updated `lab.md`, or code of `main` outside the lab's scope.

**What they do not show:** whether the owner read the Shape closely before the "ok"; whether a
fuller Shape would have stopped the changes; anything of alchemy-move beyond L7 and L8 having no
Shape table.

**Unverified, the researcher's:** which 18 rounds the earlier count meant (taken as the 25 code
rounds less the data-model, naming, cut, added and config ones, `ownerRounds.md`); that the L1
and L2 Shapes were settled (assumed from the owner's "ok" lines in their notes); L4.3 becomes (a)
if the Shape the main session held before L4.1 counts. The deleted branches were read through the
reflog and the merge `19a26586a9^2`.
