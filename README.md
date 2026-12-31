# Darwin’s Playground

## In plain words

Watch 32 simple swimmers learn to find food and avoid predators. Each has a tiny neural network. The best ones breed, so behaviour can improve over generations.

## Start here

Open `index.html` in a browser. Press the 10x speed control and watch five generations. Run the tests with `node test.cjs`.

## What is in this folder

| File | What it does |
|---|---|
| `index.html` | The page you open |
| `engine.js` | The simulation: swimmers, food, predators, breeding |
| `app.js` | Draws the pond and handles the controls |
| `test.cjs` | Tests for the simulation |

## Details

Open index.html offline or publish this directory unchanged to GitHub Pages. No dependencies, tracking, API keys or build. Run `node test.cjs` for deterministic simulation checks.

Try 10× speed for five generations, then add predators. Click a swimmer to inspect it for the rest of that generation. Reset restarts seed 42 using the current slider settings. Habitat changes take effect immediately, mutation applies at breeding. The graph tracks the last 100 generations (mint best, violet mean).

## Model

32 swimmers share a toroidal pond. Each senses relative forward and lateral coordinates of its nearest meal and predator, with predator signals attenuated beyond 145 units. Four inputs plus bias feed five tanh units, then two tanh outputs steer and throttle. The live diagram shows positive weights in mint and negative in coral. Hidden neuron size reflects activation magnitude.

A meal scores +5. Predator contact scores −8 with a 45-tick cooldown. Each 480-tick generation keeps two elites and breeds 30 offspring by single-point crossover from the eight highest scores. Each weight independently mutates by up to ±0.9, clamped to ±5. Body color follows the larger contributor's lineage. Positions and food resample each round. Fitness varies with competition and luck, so improvement is not guaranteed. This is an educational simulation, not a biological model.

## Habitat challenges

Choose Sunlit reef (target mean 100), Riptide (80) or The abyss (50). The latter two reduce food and increase predator pressure. Riptide adds a sinusoidal horizontal velocity to all swimming bodies while meals stay fixed. Switching habitats resets the simulation and applies food and predator presets. A challenge stays won until a reset. These are sandbox targets and sliders remain adjustable.

Use **Place food** then tap the water or press Enter on the focused canvas to move ten existing particles into a cluster. Three placements recharge each generation. The live founder count tracks the dominant parent's lineage, not genetic diversity. Download up to 100 completed generations as CSV with generation, best, mean, total meals, total predator hits and surviving founder count. Parameter changes and placements aren't logged in the CSV. For reproducibility keep parameters fixed and avoid interventions.

Finish generation & pause steps to the next cohort. Swimmers now ease into speed and yaw changes. Tail motion follows swimming speed. Predator movement and the neural controller remain simplified. Compare repeated runs with the same seed and controls. Prior fitness scores are not directly comparable after the change to locomotion.
