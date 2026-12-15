# RELAY — permanent simulation and regression tests

The dependency-free Node.js simulator runs the embedded game physics, collision code and real campaign sector transitions via a minimal browser shim. Agents use analog inputs, know the field and the rules, and do not use powers or alter saves. Animation delays are excluded. Results are not human playtest data.

## Run (repository root)

```sh
node relay/tools/test-sectors.cjs
node relay/tools/simulator.cjs all 3 1 200
node relay/tools/simulator.cjs expert 12 160 160
```

Profiles: novice, casual, medium, expert, elite. Their speed, steering update interval, noise, hesitation and planning margin remain fixed throughout the campaign. Each level is tested independently. Within a level, a successful sector carries the real marble into the next, and a failed sector retries from its entry checkpoint. If attempts are exhausted, the level is marked failed and the simulation proceeds to the next level. Default cap: 90 seconds per sector attempt, with a 25-second no-progress guard. Reported time includes failed attempts but excludes UI transitions. It is not full human campaign completion time.

## 3.0.1 Sectors Beta

- Engine commit: 686e5f6e3475a79731735b8135e777f0e45ff065
- Simulator commit: 38de02a087cfb0813bbd27c83a04a0705cb32273
- 200 levels / 446 fields / 22 marble types / 20 final-sector bosses.
- Field-count distribution: 45 levels with one field, 75 with two, 70 with three, 9 with four and the final level with five.
- Structural tests check all 446 default-entry layouts, all 22 carry types on a representative level, checkpoint resume, once-per-level help, final boss chain and test-mode save isolation. These are state/geometry tests, not complete playthroughs.
- Benchmark files: results-3.0.1-novice-casual.json and results-3.0.1-medium-expert-elite.json. 2,559 sector attempts, 2,118 sector clears, 916 level wins in 1,000 level trials; three attempts per sector. No single agent finished all 200 levels under that limit.
- results-3.0.1-targeted.json: levels 160 and 180, the only levels missed by all profiles in the standard benchmark, were both completed by the expert with extended retries. All 200 levels therefore have at least one full simulated clear across the combined tests, not necessarily every possible carried-marble configuration.
- Prior 2.1.1 and 2.1.2 benchmark JSONs remain available for comparison. Their one-field-per-level results are not directly comparable to sector attempt counts.

The game preserves the existing unlocked level and cosmetics when migrating the v1 save on the same origin; old medals are archived, and the new sector campaign starts new medal/ghost records. The current sector checkpoint survives reloading via local storage. Arcade modes retain their one-field structure, except Ghost Race uses the sector campaign layout. Test navigation never saves campaign progress.

Further human playtesting is required for phone sensor response, real rendering, readability, difficulty feel, and actual career duration.


## FULL CAREER — RELAY 3.1.0

Two independent purposes:
- **Benchmark**: fixed skill, three attempts per sector, each level evaluated independently. Retains the original difficulty-index methodology.
- **Full Career**: starts at level 1, never advances past a failed level, up to 100 attempts per sector. Completed sectors keep their real marble carry and retries start from the sector checkpoint. After exhausting the cap the run terminates, rather than fabricating a completion.

```sh
node relay/tools/full-career.cjs all 100 0
node relay/tools/full-career.cjs novice 100 1 ./career-seed-1 10
```

The runner writes sequential checkpoints after each batch, checks engine/simulator SHA-256 and settings before resuming, and rejects nonconsecutive prefixes. An incomplete batch can be rerun deterministically without double counting. The command does not change the live game or campaign saves.

Full Career varies target order, clearance and pace after failure, penalizes previously failed targets, tries reachable contact-circle approaches, brakes in the direction of travel, and after repeated stalls may defer eligible keys until later. Profile development is bounded by completed sectors (up to 14% speed preference increase, 18% shorter control interval, 30% less baseline angular noise and 25% less hesitation). Retry strategies may also temporarily reduce pace and noise. These are heuristic agents with access to map geometry, not empirical models of humans.

### Results (engine 3.1.0, seed 0)
All five profiles completed all 200 levels / 446 sectors sequentially, with 3,086 sector attempts and 856 failures in the final retained runs. The novice run was resumed from verified consecutive prefixes because of execution time limits. No level was skipped. The earlier failed 20-attempt run at level 118 was superseded by a deterministic replay with extended strategies, not added a second time to elapsed time. The maximum number of attempts on one sector was 35 (novice, level 195, sector 3).

See full-career-3.1.0-summary.json and full-career-3.1.0-{novice,casual,medium,expert,elite}.json. Active time counts real simulated physics time including failures; an optional session estimate adds 3 seconds per failed attempt, 0.45 seconds per sector transition and 2 seconds per cleared level. Neither measures human planning, breaks, actual device latency or completion probability. One seed per profile is insufficient to estimate probabilities.

The elite agent was slower than expert and medium on this seed, in part because level 133 caused 20 failed attempts. Profile ordering still needs validation. No level tuning or changes to graphics, controls or physics were made in this iteration.
