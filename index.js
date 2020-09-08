let seed = Math.floor(Math.random() * 1000000).toString();
const animatedTriangulation = new AnimatedTriangulation(new Math.seedrandom(seed));

const elements = {
    canvas: document.querySelector("canvas"),
    seed: document.querySelector("#seed"),
    applySeed: document.querySelector("#apply-seed"),
    randomizeSeed: document.querySelector("#randomize-seed"),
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
};

const invalidateElements = () => {
    elements.seed.value = seed;
    elements.motionType.value = animatedTriangulation.params.motionType;
    elements.maxOffset.value = animatedTriangulation.params.maxOffset;
    elements.maxVelocity.value = animatedTriangulation.params.maxVelocity;
    elements.mapLineLengthToProps.checked = animatedTriangulation.params.mapLineLengthToProps;
    elements.minOpacity.value = animatedTriangulation.params.minOpacity;
    elements.maxOpacity.value = animatedTriangulation.params.maxOpacity;
    elements.opacityCutoffLength.value = animatedTriangulation.params.opacityCutoffLength;
    const conformToShape = animatedTriangulation.params.conformToShape;
    elements.conformToShape.value = conformToShape;
    elements.conformCirclePower.value = animatedTriangulation.params.conformCirclePower;
    elements.conformCircleStickiness.value = animatedTriangulation.params.conformCircleStickiness;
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
    animatedTriangulation.tick(delta);
    animatedTriangulation.draw(context);
    requestAnimationFrame(tick);
};

animatedTriangulation.randomizeParams();
animatedTriangulation.randomizeState();
invalidateElements();
resizeCanvas();
tick();

window.addEventListener("resize", () => {
    resizeCanvas();
    draw();
});

elements.applySeed.addEventListener("click", () => {
    seed = elements.seed.value;
    animatedTriangulation.rng = new Math.seedrandom(seed);
    animatedTriangulation.randomizeParams();
    animatedTriangulation.randomizeState();
    invalidateElements();
});

elements.randomizeSeed.addEventListener("click", () => {
    seed = Math.floor(prevTickTimestamp + Math.random() * 1000000).toString();
    animatedTriangulation.rng = new Math.seedrandom(seed);
    animatedTriangulation.randomizeParams();
    animatedTriangulation.randomizeState();
    invalidateElements();
});


elements.motionType.addEventListener("change", () => {
    animatedTriangulation.params.motionType = elements.motionType.value;
});

elements.maxOffset.addEventListener("change", () => {
    animatedTriangulation.params.maxOffset = +elements.maxOffset.value;
});

elements.maxVelocity.addEventListener("change", () => {
    animatedTriangulation.params.maxVelocity = +elements.maxVelocity.value;
});

elements.mapLineLengthToProps.addEventListener("change", () => {
    animatedTriangulation.params.mapLineLengthToProps = elements.mapLineLengthToProps.checked;
})

elements.minOpacity.addEventListener("change", () => {
    animatedTriangulation.params.minOpacity = +elements.minOpacity.value;
});

elements.maxOpacity.addEventListener("change", () => {
    animatedTriangulation.params.maxOpacity = +elements.maxOpacity.value;
});

elements.opacityCutoffLength.addEventListener("change", () => {
    animatedTriangulation.params.opacityCutoffLength = +elements.opacityCutoffLength.value;
});

elements.conformToShape.addEventListener("change", () => {
    animatedTriangulation.params.conformToShape = elements.conformToShape.value;
    invalidateElements();
});

elements.conformPointsPercentage.addEventListener("change", () => {
    animatedTriangulation.params.conformPointsPercentage = +elements.conformPointsPercentage.value;
});

elements.conformCircleRadius.addEventListener("change", () => {
    animatedTriangulation.params.conformCircleRadius = +elements.conformCircleRadius.value;
});

elements.conformCirclePower.addEventListener("change", () => {
    animatedTriangulation.params.conformCirclePower = +elements.conformCirclePower.value;
});

elements.conformCircleStickiness.addEventListener("change", () => {
    animatedTriangulation.params.conformCircleStickiness = +elements.conformCircleStickiness.value;
});

elements.conformCircleCenterX.addEventListener("change", () => {
    animatedTriangulation.params.conformCircleCenterX = +elements.conformCircleCenterX.value;
});

elements.conformCircleCenterY.addEventListener("change", () => {
    animatedTriangulation.params.conformCircleCenterY = +elements.conformCircleCenterY.value;
});
