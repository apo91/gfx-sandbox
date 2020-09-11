let seed = Math.floor(Math.random() * 1000000).toString();
const animatedPointSet = new AnimatedPointSet(new Math.seedrandom(seed));

const conformToShapeIsCircle = params => params.conformToShape === "CIRCLE";

const paramsUI = new ParamsUI([
    {
        maxPoints: { type: "number", min: 3, max: 300, step: 1, initial: 100 },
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
    // <div class="controls-group">

    //     <label for="conform-rectangle-offset-x">Conform rectangle offset X:</label>
    //     <input id="conform-rectangle-offset-x" type="range" min="0" max="1" value="0.5" step="0.001">
    //     <label for="conform-rectangle-offset-y">Conform rectangle offset Y:</label>
    //     <input id="conform-rectangle-offset-y" type="range" min="0" max="1" value="0.5" step="0.001">
    //     <label for="conform-rectangle-width">Conform rectangle width:</label>
    //     <input id="conform-rectangle-width" type="range" min="0" max="1" value="0.1" step="0.001">
    //     <label for="conform-rectangle-height">Conform rectangle height:</label>
    //     <input id="conform-rectangle-height" type="range" min="0" max="1" value="0.1" step="0.001">

    //     <label for="conform-cut-sticky-vertices">Conform cut sticky vertices:</label>
    //     <input id="conform-cut-sticky-vertices" type="checkbox" checked="checked">
    // </div>
], animatedPointSet.params);

const elements = {
    canvas: document.querySelector("canvas"),
    seed: document.querySelector("#seed"),
    applySeed: document.querySelector("#apply-seed"),
    randomizeSeed: document.querySelector("#randomize-seed"),
    maxPoints: document.querySelector("#max-points"),
    connectivityType: document.querySelector("#connectivity-type"),
    motionType: document.querySelector("#motion-type"),
    maxOffset: document.querySelector("#max-offset"),
    maxVelocity: document.querySelector("#max-velocity"),
    mapLineLengthToProps: document.querySelector("#map-line-length-to-props"),
    minOpacity: document.querySelector("#min-opacity"),
    maxOpacity: document.querySelector("#max-opacity"),
    opacityCutoffLength: document.querySelector("#opacity-cutoff-length"),
    conformToShape: document.querySelector("#conform-to-shape"),
    conformPointsPercentage: document.querySelector("#conform-points-percentage"),
    conformCircleRadius: document.querySelector("#conform-circle-radius"),
    conformCirclePower: document.querySelector("#conform-circle-power"),
    conformCircleStickiness: document.querySelector("#conform-circle-stickiness"),
    conformCircleCenterX: document.querySelector("#conform-circle-center-x"),
    conformCircleCenterY: document.querySelector("#conform-circle-center-y"),
    conformRectangleOffsetX: document.querySelector("#conform-rectange-offset-x"),
    conformRectangleOffsetY: document.querySelector("#conform-rectange-offset-y"),
    conformRectangleWidth: document.querySelector("#conform-rectangle-width"),
    conformRectangleHeight: document.querySelector("#conform-rectangle-height"),
    conformCutStickyVertices: document.querySelector("#conform-cut-sticky-vertices"),
    dumpParams: document.querySelector("#dump-params"),
};

const invalidateElements = () => {
    elements.seed.value = seed;
    elements.maxPoints.value = animatedPointSet.params.maxPoints;
    elements.connectivityType.value = animatedPointSet.params.connectivityType;
    elements.motionType.value = animatedPointSet.params.motionType;
    elements.maxOffset.value = animatedPointSet.params.maxOffset;
    elements.maxVelocity.value = animatedPointSet.params.maxVelocity;
    elements.mapLineLengthToProps.checked = animatedPointSet.params.mapLineLengthToProps;
    elements.minOpacity.value = animatedPointSet.params.minOpacity;
    elements.maxOpacity.value = animatedPointSet.params.maxOpacity;
    elements.opacityCutoffLength.value = animatedPointSet.params.opacityCutoffLength;
    const conformToShape = animatedPointSet.params.conformToShape;
    elements.conformToShape.value = conformToShape;
    elements.conformCirclePower.value = animatedPointSet.params.conformCirclePower;
    elements.conformCircleStickiness.value = animatedPointSet.params.conformCircleStickiness;
    elements.conformCutStickyVertices.checked = animatedPointSet.params.conformCutStickyVertices;
    const allElems = elements.conformToShape.parentElement.children;
    for (let i = 0; i < allElems.length; i++) {
        const elem = allElems[i];
        if (elem.tagName === "LABEL") {
            const forAttr = elem.getAttribute("for").toLowerCase();
            if (forAttr.includes("conform")) {
                if (forAttr.includes("circle")) {
                    elem.style.display = conformToShape === "CIRCLE" ? "initial" : "none";
                } else if (forAttr.includes("rectangle")) {
                    elem.style.display = conformToShape === "RECTANGLE" ? "initial" : "none";
                } else if (forAttr === "conform-points-percentage") {
                    elem.style.display = conformToShape === "NONE" ? "none" : "initial";
                }
            }
        } else if (elem.tagName === "INPUT") {
            const id = elem.id.toLowerCase();
            if (id.includes("conform")) {
                if (id.includes("circle")) {
                    elem.style.display = conformToShape === "CIRCLE" ? "initial" : "none";
                } else if (id.includes("rectangle")) {
                    elem.style.display = conformToShape === "RECTANGLE" ? "initial" : "none";
                } else if (id === "conform-points-percentage") {
                    elem.style.display = conformToShape === "NONE" ? "none" : "initial";
                }
            }
        }
    }
};

const resizeCanvas = () => {
    elements.canvas.width = window.innerWidth;
    elements.canvas.height = window.innerHeight;
    elements.canvas.style.width = window.innerWidth + "px";
    elements.canvas.style.height = window.innerHeight + "px";
}

const context = elements.canvas.getContext("2d");

let prevTickTimestamp = Date.now();
const tick = () => {
    const currentTickTimestamp = Date.now();
    const delta = (currentTickTimestamp - prevTickTimestamp) / 1000;
    prevTickTimestamp = currentTickTimestamp;
    animatedPointSet.tick(delta);
    animatedPointSet.draw(context);
    requestAnimationFrame(tick);
};

animatedPointSet.randomizeParams();
animatedPointSet.randomizeState();
invalidateElements();
paramsUI.invalidate();
resizeCanvas();
tick();

window.addEventListener("resize", () => {
    resizeCanvas();
    animatedPointSet.draw(context);
});

elements.applySeed.addEventListener("click", () => {
    seed = elements.seed.value;
    animatedPointSet.rng = new Math.seedrandom(seed);
    animatedPointSet.randomizeParams();
    animatedPointSet.randomizeState();
    invalidateElements();
});

elements.randomizeSeed.addEventListener("click", () => {
    seed = Math.floor(prevTickTimestamp + Math.random() * 1000000).toString();
    animatedPointSet.rng = new Math.seedrandom(seed);
    animatedPointSet.randomizeParams();
    animatedPointSet.randomizeState();
    invalidateElements();
});

elements.maxPoints.addEventListener("change", () => {
    animatedPointSet.params.maxPoints = +elements.maxPoints.value;
});

elements.connectivityType.addEventListener("change", () => {
    animatedPointSet.params.connectivityType = elements.connectivityType.value;
});

elements.motionType.addEventListener("change", () => {
    animatedPointSet.params.motionType = elements.motionType.value;
});

elements.maxOffset.addEventListener("change", () => {
    animatedPointSet.params.maxOffset = +elements.maxOffset.value;
});

elements.maxVelocity.addEventListener("change", () => {
    animatedPointSet.params.maxVelocity = +elements.maxVelocity.value;
});

elements.mapLineLengthToProps.addEventListener("change", () => {
    animatedPointSet.params.mapLineLengthToProps = elements.mapLineLengthToProps.checked;
})

elements.minOpacity.addEventListener("change", () => {
    animatedPointSet.params.minOpacity = +elements.minOpacity.value;
});

elements.maxOpacity.addEventListener("change", () => {
    animatedPointSet.params.maxOpacity = +elements.maxOpacity.value;
});

elements.opacityCutoffLength.addEventListener("change", () => {
    animatedPointSet.params.opacityCutoffLength = +elements.opacityCutoffLength.value;
});

elements.conformToShape.addEventListener("change", () => {
    animatedPointSet.params.conformToShape = elements.conformToShape.value;
    invalidateElements();
});

elements.conformPointsPercentage.addEventListener("change", () => {
    animatedPointSet.params.conformPointsPercentage = +elements.conformPointsPercentage.value;
});

elements.conformCircleRadius.addEventListener("change", () => {
    animatedPointSet.params.conformCircleRadius = +elements.conformCircleRadius.value;
});

elements.conformCirclePower.addEventListener("change", () => {
    animatedPointSet.params.conformCirclePower = +elements.conformCirclePower.value;
});

elements.conformCircleStickiness.addEventListener("change", () => {
    animatedPointSet.params.conformCircleStickiness = +elements.conformCircleStickiness.value;
});

elements.conformCircleCenterX.addEventListener("change", () => {
    animatedPointSet.params.conformCircleCenterX = +elements.conformCircleCenterX.value;
});

elements.conformCircleCenterY.addEventListener("change", () => {
    animatedPointSet.params.conformCircleCenterY = +elements.conformCircleCenterY.value;
});

elements.conformCutStickyVertices.addEventListener("change", () => {
    animatedPointSet.params.conformCutStickyVertices = elements.conformCutStickyVertices.checked;
});

elements.dumpParams.addEventListener("click", () => {
    console.log("seed: ", seed);
    console.log(JSON.stringify(animatedPointSet.params, null, 4));
});
