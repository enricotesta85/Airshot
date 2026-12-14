# RELAY — simulator and progression regression testing

The dependency-free Node.js simulator executes the physics and collision code from relay/index.html, using a minimal browser shim, without modifying campaign saves. Agents know map geometry and rules, use analog inputs, and do not use powers. Results are not human playtest data. Profiles are fixed across levels and differ in speed, input update period, noise, hesitation and planning clearance. A level is tested independently, with up to the specified attempts; the agent proceeds to the next even if unsuccessful. The default 90 s attempt cap and 25 s without progress limit prevent infinite tests. 

## Run
From repository root, Node.js:
```sh
node relay/tools/simulator.cjs all 3 1 200
node relay/tools/simulator.cjs medium 12 160 160
```

JSON output includes successful levels, first-attempt wins, attempts, accumulated simulated seconds, per-world means and failures. The profiles are novice, casual, medium, expert, elite. A faster profile need not win more often: collisions increase with speed. The simulation does not measure phone sensor lag, human reaction time, actual rendering or perceived enjoyment.

## Version 2.1.2
Engine commit 1fda67dd794df3520d1ba41ad5c3ef18c549f436; simulator commit 491f6ccd77de247dd2cef2424b789e1605a66560.
- results-2.1.2-novice-casual.json and results-2.1.2-medium-expert-elite.json: final five-profile benchmark.
- results-2.1.2-bosses.json: targeted retest of redesigned levels 170 and 200.
- results-2.1.1-targeted.json: prior stress tests of 160/170/186/200. Levels 160 and 186 are unchanged in 2.1.2 and were each completed by at least one agent with four attempts.

The three-attempt benchmark has 2 levels not won by any of the five profiles (160, 186). These are not proven impossible. More attempts produced wins on both. All 200 layouts therefore have at least one simulated win across the combined tests, but no single profile cleared all 200 within the standard attempt limit.
The progression is longer and less spiky, but a 6–10 hour human campaign is not yet validated. Do not equate simulated aggregate time with campaign completion time.
