import { Params } from "../../src/Params";
import { AnimatedPointSet } from "../../src/AnimatedPointSet";

const animatedPointSet = new AnimatedPointSet();

const params = new Params([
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
        overscaleFactor: { type: "number", min: 1, max: 4, step: 0.01, initial: 1, randomize: true },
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
            { type: "number", min: 0, max: 0.5, step: 0.001, initial: 0.1, },
        conformCirclePower:
            { type: "number", min: 0, max: 4, step: 0.001, initial: 0.5, },
        conformCircleStickiness:
            { type: "number", min: 0, max: 0.1, step: 0.001, initial: 0.05, },
        conformCircleCenterX:
            { type: "number", min: 0, max: 1, step: 0.001, initial: 0.5, randomize: true, },
        conformCircleCenterY:
            { type: "number", min: 0, max: 1, step: 0.001, initial: 0.5, randomize: true, },
        conformCutStickyVertices:
            { type: "boolean", initial: true, },
    }
]);

// 1600407563912
const seed = "1600407563912";
params.randomize(seed, animatedPointSet.params);
animatedPointSet.params.maxOffset = 0;
animatedPointSet.params.overscaleFactor = 1;
animatedPointSet.params.conformCircleCenterX = 0.5;
animatedPointSet.params.conformCircleCenterY = 0.5;
animatedPointSet.params.conformCircleStickiness = 0.04; // 0.049;
animatedPointSet.params.strokeWidth = 2;
// 1600671467754
// 1600671563098
animatedPointSet.randomize(seed);
// animatedPointSet.randomize("1600671467754");

// console.log(animatedPointSet.params.conformCircleStickiness);

const canvas = document.querySelector("canvas");

const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
}

const context = canvas.getContext("2d");

let isCursorInsideCircle = false;
let lastCursorEntryTimestamp = Date.now();

const tick = () => {

    // if (document.body.style.cursor) {
    //     document.body.style.cursor = "pointer";
    // }
    // const currentTickTimestamp = Date.now();
    const time = (Date.now() - lastCursorEntryTimestamp) / 1000; // (currentTickTimestamp - prevTickTimestamp) / 1000;
    // prevTickTimestamp = currentTickTimestamp;
    // animatedPointSet.params.overscaleFactor = 0.75 + 0.5 * (0.5 + Math.sin(time + Math.PI) / 2);

    const a = 0.525;// 0.625;
    animatedPointSet.params.conformCirclePower = isCursorInsideCircle
        ? a + 0.05 * (0.5 + Math.sin(2 * time - 0.5 * Math.PI) / 2)
        : a;

    // console.log(0.203 + 0.203 * (0.5 + Math.sin(delta) / 2));
    // animatedPointSet.tick(delta);
    animatedPointSet.draw(context);
    requestAnimationFrame(tick);
};

resizeCanvas();
tick();

window.addEventListener("resize", () => {
    resizeCanvas();
    animatedPointSet.draw(context);
});

canvas.addEventListener("mousemove", (event) => {
    const dx = event.offsetX - animatedPointSet.params.conformCircleCenterX * canvas.width;
    const dy = event.offsetY - animatedPointSet.params.conformCircleCenterY * canvas.height;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const denormRadius = animatedPointSet.params.conformCircleRadius * Math.min(canvas.width, canvas.height);
    if (distance < denormRadius) {
        if (!isCursorInsideCircle) {
            isCursorInsideCircle = true;
            lastCursorEntryTimestamp = Date.now();
            document.body.style.cursor = "pointer";
        }
    } else {
        isCursorInsideCircle = false;
        document.body.style.cursor = "initial";
    }
});

canvas.addEventListener("click", () => {
    if (isCursorInsideCircle) {
        const seed = Date.now().toString();
        console.log(seed);
        animatedPointSet.randomize(seed);
    }
});
