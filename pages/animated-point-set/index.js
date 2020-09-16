let seed = Math.floor(Math.random() * 1000000).toString();

const animatedPointSet = new AnimatedPointSet(new Math.seedrandom(seed));

const conformToShapeIsCircle = params => params.conformToShape === "CIRCLE";

const paramsUI = new ParamsUI({
    target: animatedPointSet.params,
    initialSeed: seed,
    onApplySeed: seed => {
        animatedPointSet.rng = new Math.seedrandom(seed);
        animatedPointSet.randomizeParams();
        animatedPointSet.randomizeState();
    },
    params: [
        {
            maxPoints: { type: "number", min: 3, max: 1000, step: 1, initial: 100 },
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
            background: { type: "color", initial: "rgba(0, 0, 0, 1)" },
            strokeWidth: { type: "number", min: 0.1, max: 5, step: 0.001, initial: 0.25 },
            strokeColor: { type: "color", initial: "rgba(255, 255, 255, 1)" },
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
                { predicate: conformToShapeIsCircle, type: "number", min: 0, max: 1, step: 0.001, initial: 0.5, },
            conformCircleCenterY:
                { predicate: conformToShapeIsCircle, type: "number", min: 0, max: 1, step: 0.001, initial: 0.5, },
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

// animatedPointSet.randomizeParams();
// animatedPointSet.randomizeState();
// paramsUI.invalidate();
resizeCanvas();
tick();

window.addEventListener("resize", () => {
    resizeCanvas();
    animatedPointSet.draw(context);
});
