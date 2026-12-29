# Darwin’s Playground

Open index.html offline or publish this directory unchanged to GitHub Pages. No dependencies, tracking, API keys or build. Run `node test.cjs` for deterministic simulation checks.

Try 10× speed for five generations, then add predators. Click a swimmer to inspect it for the rest of that generation. Reset restarts seed 42 using the current slider settings. Habitat changes take effect immediately, mutation applies at breeding. The graph tracks the last 100 generations (mint best, violet mean).

## Model

32 swimmers share a toroidal pond. Each senses relative forward and lateral coordinates of its nearest meal and predator, with predator signals attenuated beyond 145 units. Four inputs plus bias feed five tanh units, then two tanh outputs steer and throttle. The live diagram shows positive weights in mint and negative in coral. Hidden neuron size reflects activation magnitude.

A meal scores +5. Predator contact scores −8 with a 45-tick cooldown. Each 480-tick generation keeps two elites and breeds 30 offspring by single-point crossover from the eight highest scores. Each weight independently mutates by up to ±0.9, clamped to ±5. Body color follows the larger contributor's lineage. Positions and food resample each round. Fitness varies with competition and luck, so improvement is not guaranteed. This is an educational simulation, not a biological model.
