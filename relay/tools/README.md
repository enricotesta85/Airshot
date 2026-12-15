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


## Factor diagnostics — RELAY 3.1.1

`factor-analysis.cjs` extracts geometry and mechanics for each actual sector entry in the five archived Full Career traces (2,230 sector observations). It reports Spearman associations with failure count and elapsed time, and Pearson associations with first failure / log(1+retries) after centering within world and profile. Grid-based free space and route risk are proxies, not measured shortest-path bottlenecks. Observations from the same field are not independent; association is not a causal estimate.

`factor-experiment.cjs` supports matched single-factor variants. The simulator accepts `sectorCases:[{level,sector,entryType}]` for isolated diagnostics, separate from Full Career. The six exploratory factor tests used three profiles and two common seeds per variant, 72 paired cases each for lasers/checkpoints/moving/clearance and 60 each for portals/builder. The whole-level candidate evaluation used all five profiles. Local adjustments were accepted only after comparisons on several seeds; the last seed also informed the final rejection of a laser conversion. All tested and rejected candidates remain in the factor-test, factor-candidate, factor-alternative, factor-heldout and factor-final-test reports.

Release `3.1.1` contains 11 sector-specific changes: slower hunters in 143:3, 144:3, 160:3 and 180:3; repositioned mandatory checkpoints in 129:2, 133:2, 166:3, 174:3 and 195:3; slower moving hazards in 169:3; one fixed obstacle added in 125:1. Existing sector count, marble types, physics, UI and other field layouts remain unchanged. Laser removal, portal removal and builder replacement were not accepted as global simplifications.

Selected-level paired benchmarks: 96/165 to 117/165 level wins; 276 to 213 failures (includes selection data). All 55 targeted Full Career replays on seed 0 succeeded. On changed levels, failures fell from 222 to 115; reusing unchanged-level traces gives a reconstructed campaign total of 749 vs 856 failures. This is not a fresh five-profile sequential campaign run and does not establish human completion probabilities. Some sharp peaks remain, particularly 196 and other late levels. See `factor-release-3.1.1.json` and `factor-career-replay-summary.json`.



## RELAY 4.0.0 — 1000 Levels

The campaign now contains 1,000 levels, 100 ten-level worlds (existing themes reused), 100 bosses and 4,266 sectors. The first 200 levels / 446 fields were compared against 3.2.0 and match exactly for the default-entry generated fields. The 3.2 save key and checkpoint schema are preserved. The new level menu uses pages of 100 and a direct level jump in test mode.

The extension uses the existing 22 marble types, rules, dimensions and physics. The target share of difficult and extreme marbles rises from 75% at 200 to 95% at 1000. Sector count increases from 4–5 to 5–6; environment density, motion and chase speeds increase gradually within the extension. These are design targets, not a measured monotonic difficulty score for every individual level. Deterministic field seeds are unique. No new game mechanics added.

Structural tests: `node relay/tools/test-expanded-campaign.cjs` (4,266 default fields, 13,927 entry-type configurations, state transitions, level selection, save/checkpoint checks); `node relay/tools/test-sectors.cjs` retains regression coverage of the original campaign. Benchmark and Full Career runner discover the campaign size from the HTML. Example: `node relay/tools/simulator.cjs all 3 201 1000` and `node relay/tools/full-career.cjs all 100 0`. Use a new output directory when the engine changes. Historical reports remain historical. The 1000-level Difficulty Index uses a proposed target of 50 at 200 and 100 at 1000, not a validated curve.

The stratified 26-level extension sample used five profiles, three attempts per sector. Eight sector reliefs were selected after inspecting sample results; five levels retested with an independent seed. See expansion-audit-4.0.0.json and expansion-sample-summary.json. Level 1000 was completed by all five profiles on both tested seeds. This does not establish that every new level is solvable or that real players can complete the entire campaign. Exhaustive Full Career and actual mobile playtesting have not been performed.


## RELAY 4.1.0 — Linear Balance

Fixed medium profile; three attempts per sector, no powers, benchmark of every level. The linear target is 5 to 95 effort seconds (5 + 90*(level-1)/999), with an effort score of elapsed simulated seconds plus five per failed attempt and an explicit estimate for unvisited sectors when a level is censored. This is a chosen proxy for difficulty, not a human-derived psychometric scale. The solver maintains all 22 unlock dates, 100 bosses, original physics and rules; sector selection and deterministic new variants adjust duration, with targeted environmental relief. Result: 3,603 sectors, 1–8 per level, no duplicate layout seeds, 11,376 geometric test cases.

The baseline seed-0 benchmark won 880/1000; selected seed-0 variants won 1000/1000. Independent seed-47 validation won 949/1000 and first-attempt wins 693/1000. Individual mean absolute effort error was 19.63 baseline, 3.99 training, 8.41 validation. Mean absolute error of 50-level band means was 14.37, 1.17 and 2.37 respectively. All 100-level means increase on the independent seed. Some 50-level bands and individual levels still deviate; 51 validation levels exhausted the cap. No 1000-level Full Career completion claimed.

Run `node relay/tools/test-linear-campaign.cjs` for current structural tests and `node relay/tools/simulator.cjs medium 3 1 1000` for the fixed-profile benchmark. The older 4.0 structural test asserts its historical sector count and is superseded for the live campaign. The previous save is retained; 4.1 migrates unlocked levels, stars and Platinum but invalidates old checkpoint, ghost and time-medal records for changed layouts. All reports and candidate plans are kept under linear-*.json. See linear-release-summary.json for the final evidence.
