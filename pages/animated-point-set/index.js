import seedrandom from "seedrandom";
import { ParamsUI } from "../../src/ParamsUI";
import { AnimatedPointSet } from "../../src/AnimatedPointSet";
import { restartHooks } from "../../src/hooks";

const initialSeed = Math.floor(Math.random() * 1000000).toString();

const animatedPointSet = new AnimatedPointSet(seedrandom(initialSeed));

const conformToShapeIsCircle = params => params.conformToShape === "CIRCLE";

const paramsUI = new ParamsUI({
    target: animatedPointSet.params,
    initialSeed: initialSeed,
    onApplySeed: seed => animatedPointSet.randomize(seed),
    params: [
        {
            maxPoints:
                { type: "number", min: 3, max: 1000, step: 1, initial: 100, randomize: false },
        },
        {
            connectivityType: {
                type: "variant",
                options: ["DELAUNAY", "COMPLETE_GRAPH"],
                initial: "DELAUNAY",
            },
            motionType: {
                type: "variant",
                options: ["OFFSET_CHANGE", "VELOCITY_CHANGE", "DIRECTION_CHANGE"],
                initial: "DIRECTION_CHANGE",
            }
        },
        {
            maxOffset: { type: "number", min: 0, max: 0.1, step: 0.001, initial: 0.05 },
            maxVelocity: { type: "number", min: 0, max: 0.05, step: 0.001, initial: 0.025 },
        },
        {
            overscaleFactor: { type: "number", min: 1, max: 4, step: 0.01, initial: 1, randomize: false },
            strokeWidth: { type: "number", min: 0.1, max: 5, step: 0.001, initial: 0.25 },
            strokeColor: { type: "color", initial: "rgba(255, 255, 255, 1)" },
            background: { type: "color", initial: "rgba(0, 0, 0, 1)" },
        },
        {
            mapLineLengthToProps: { type: "boolean", initial: true },
            minOpacity: { type: "number", min: 0, max: 1, step: 0.001, initial: 0 },
            maxOpacity: { type: "number", min: 0, max: 1, step: 0.001, initial: 1 },
            opacityCutoffLength: { type: "number", min: 0, max: 1, step: 0.001, initial: 0.1 },
        },
        {
            conformToShape: {
                type: "variant",
                options: ["NONE", "CIRCLE", "RECTANGLE"],
                initial: "NONE",
            },
            conformCircleRadius:
                { predicate: conformToShapeIsCircle, type: "number", min: 0, max: 0.5, step: 0.001, initial: 0.1, },
            conformCirclePower:
                { predicate: conformToShapeIsCircle, type: "number", min: 0, max: 4, step: 0.001, initial: 0.5, },
            conformCircleStickiness:
                { predicate: conformToShapeIsCircle, type: "number", min: 0, max: 0.1, step: 0.001, initial: 0.05, },
            conformCircleCenterX:
                { predicate: conformToShapeIsCircle, type: "number", min: 0, max: 1, step: 0.001, initial: 0.5, randomize: false, },
            conformCircleCenterY:
                { predicate: conformToShapeIsCircle, type: "number", min: 0, max: 1, step: 0.001, initial: 0.5, randomize: false, },
            conformCutStickyVertices:
                { predicate: conformToShapeIsCircle, type: "boolean", initial: true, },
        }
    ]
});

const canvas = document.querySelector("canvas");

const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
}

const context = canvas.getContext("2d");

let prevTickTimestamp = Date.now();
const tick = () => {
    restartHooks();
    const currentTickTimestamp = Date.now();
    const delta = (currentTickTimestamp - prevTickTimestamp) / 1000;
    prevTickTimestamp = currentTickTimestamp;
    animatedPointSet.tick(delta);
    animatedPointSet.draw(context);
    requestAnimationFrame(tick);
};

resizeCanvas();
tick();

window.addEventListener("resize", () => {
    resizeCanvas();
    animatedPointSet.draw(context);
});
