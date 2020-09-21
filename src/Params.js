import seedrandom from "seedrandom";

const GRADIENT_DIRECTIONS = [
    [0, 0, 1, 1], [1, 1, 0, 0],
    [0, 0, 1, 0], [1, 0, 0, 0],
    [0, 0, 0, 1], [0, 1, 0, 0],
    [0, 1, 1, 0], [1, 0, 0, 1]
];

const rollColor = (rng) =>
    "rgba("
    + Math.floor(rng() * 255) + ", "
    + Math.floor(rng() * 255) + ", "
    + Math.floor(rng() * 255) + ", 1)";

export class Params {
    constructor(model) {
        this.model = model;
    }
    randomize(seed, store) {
        const rng = seedrandom(seed);
        for (const paramGroup of this.model) {
            for (const paramName in paramGroup) {
                const paramSpec = paramGroup[paramName];
                if (paramSpec.randomize === false)
                    continue;
                switch (paramSpec.type) {
                    case "number": {
                        store[paramName] = paramSpec.min +
                            paramSpec.step * Math.floor(rng() * (paramSpec.max - paramSpec.min) / paramSpec.step);
                        break;
                    }
                    case "variant": {
                        store[paramName] =
                            paramSpec.options[Math.floor(rng() * paramSpec.options.length)];
                        break;
                    }
                    case "boolean": {
                        store[paramName] = rng() > 0.5;
                        break;
                    }
                    case "color": {
                        if (rng() > 0.5) {
                            store[paramName] = rollColor(rng);
                        } else {
                            const colorStopsCount = 2 + Math.floor(rng() * 3);
                            const colorStopsInterval = 1 / colorStopsCount;
                            store[paramName] = {
                                direction: GRADIENT_DIRECTIONS[
                                    Math.floor(rng() * GRADIENT_DIRECTIONS.length)
                                ],
                                colorStops: Array.from(
                                    { length: colorStopsCount },
                                    (_, i) => [colorStopsInterval * i, rollColor(rng)]
                                ),
                            };
                        }
                        break;
                    }
                }
            }
        }
    }
}
