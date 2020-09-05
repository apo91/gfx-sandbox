const MOTION_TYPE = {
    OFFSET_CHANGE: "OFFSET_CHANGE",
    VELOCITY_CHANGE: "VELOCITY_CHANGE",
    DIRECTION_CHANGE: "DIRECTION_CHANGE",
};

let seed = Math.floor(Math.random() * 1000000).toString();

const roll = (lo, hi) => lo + Math.random() * (hi - lo);
const rollVariant = (variants) => variants[Math.floor(Math.random() * variants.length)];

let params = {
    motionType: MOTION_TYPE.DIRECTION_CHANGE,
    maxVelocity: 0,
    maxOffset: 0,
    mapLineLengthToProps: false,
    minOpacity: 0,
    maxOpacity: 0,
    opacityCutoffLength: 0,
};

const randomizeParams = () => {
    params.motionType = rollVariant(Object.values(MOTION_TYPE));
    params.maxVelocity = roll(0, 0.05);
    params.maxOffset = roll(0, 0.1);
    params.mapLineLengthToProps = rollVariant([true, false]);
    params.minOpacity = roll(0, 0.5);
    params.maxOpacity = roll(0.5, 1);
    params.opacityCutoffLength = roll(0, 0.5);
};

let state = {
    pointsCount: -1,
    points: null,
    velocities: null,
    directions: null,
    offsets: null,
    triangles: null,
};

const randomizeState = () => {
    state.pointsCount = Math.floor(3 + Math.random() * 300);
    state.points = Array.from({ length: state.pointsCount }, () => [Math.random(), Math.random()]);
    state.velocities = Array.from({ length: state.pointsCount }, () => [0, 0]);
    state.directions = Array.from({ length: state.pointsCount }, () => 0);
    state.offsets = Array.from({ length: state.pointsCount }, () => [0, 0]);
    state.triangles = Delaunay.triangulate(state.points);
};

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
};

const invalidateElements = () => {
    elements.seed.value = seed;
    elements.motionType.value = params.motionType;
    elements.maxOffset.value = params.maxOffset;
    elements.maxVelocity.value = params.maxVelocity;
    elements.mapLineLengthToProps.checked = params.mapLineLengthToProps;
    elements.minOpacity.value = params.minOpacity;
    elements.maxOpacity.value = params.maxOpacity;
    elements.opacityCutoffLength.value = params.opacityCutoffLength;
};

const clamp = (val, lo, hi) =>
    val < lo ? lo : val > hi ? hi : val;

const resizeCanvas = () => {
    elements.canvas.width = window.innerWidth;
    elements.canvas.height = window.innerHeight;
    elements.canvas.style.width = window.innerWidth + "px";
    elements.canvas.style.height = window.innerHeight + "px";
}

const lineLengthToStrokeProps = (p1, off1, p2, off2, context) => {
    const dx = (p1[0] + off1[0]) - (p2[0] + off2[0]);
    const dy = (p1[1] + off1[1]) - (p2[1] + off2[1]);
    const length = Math.sqrt(dx * dx + dy * dy);
    const normLength = clamp(length, 0, params.opacityCutoffLength) / params.opacityCutoffLength;
    const opacity = params.minOpacity + (1 - normLength) * (params.maxOpacity - params.minOpacity);
    context.strokeStyle = "rgba(0, 0, 0, " + opacity + ")";
};

const draw = () => {
    const context = elements.canvas.getContext("2d");
    const w = window.innerWidth;
    const h = window.innerHeight;
    context.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
    for (let i = 0; i < state.triangles.length; i += 3) {
        const ix0 = state.triangles[i];
        const ix1 = state.triangles[i + 1];
        const ix2 = state.triangles[i + 2];
        const p0 = state.points[ix0];
        const p1 = state.points[ix1];
        const p2 = state.points[ix2];
        const off0 = state.offsets[ix0];
        const off1 = state.offsets[ix1];
        const off2 = state.offsets[ix2];
        context.beginPath();
        context.moveTo((p0[0] + off0[0]) * w, (p0[1] + off0[1]) * h);
        params.mapLineLengthToProps && lineLengthToStrokeProps(p0, off0, p1, off1, context);
        context.lineTo((p1[0] + off1[0]) * w, (p1[1] + off1[1]) * h);
        params.mapLineLengthToProps && lineLengthToStrokeProps(p1, off1, p2, off2, context);
        context.lineTo((p2[0] + off2[0]) * w, (p2[1] + off2[1]) * h);
        params.mapLineLengthToProps && lineLengthToStrokeProps(p2, off2, p0, off0, context);
        context.lineTo((p0[0] + off0[0]) * w, (p0[1] + off0[1]) * h);
        context.stroke();
    }
};

let prevTickTimestamp = Date.now();
const tick = () => {
    const currentTickTimestamp = Date.now();
    const delta = (currentTickTimestamp - prevTickTimestamp) / 1000;
    prevTickTimestamp = currentTickTimestamp;
    switch (params.motionType) {
        case MOTION_TYPE.OFFSET_CHANGE: {
            for (let i = 0; i < state.pointsCount; i++) {
                const dxSign = Math.random() > 0.5 ? -1 : +1;
                const dySign = Math.random() > 0.5 ? -1 : +1;
                const offset = state.offsets[i];
                offset[0] = clamp(offset[0] + dxSign * delta, -params.maxOffset, +params.maxOffset);
                offset[1] = clamp(offset[1] + dySign * delta, -params.maxOffset, +params.maxOffset);
            }
            break;
        }
        case MOTION_TYPE.VELOCITY_CHANGE: {
            for (let i = 0; i < state.pointsCount; i++) {
                const dxSign = Math.random() > 0.5 ? -1 : +1;
                const dySign = Math.random() > 0.5 ? -1 : +1;
                const velocity = state.velocities[i];
                velocity[0] = clamp(velocity[0] + dxSign * delta, -params.maxVelocity, +params.maxVelocity);
                velocity[1] = clamp(velocity[1] + dySign * delta, -params.maxVelocity, +params.maxVelocity);
                const offset = state.offsets[i];
                offset[0] = clamp(offset[0] + velocity[0] * delta, -params.maxOffset, +params.maxOffset);
                offset[1] = clamp(offset[1] + velocity[1] * delta, -params.maxOffset, +params.maxOffset);
            }
            break;
        }
        case MOTION_TYPE.DIRECTION_CHANGE: {
            for (let i = 0; i < state.pointsCount; i++) {
                const ddSign = Math.random() > 0.5 ? -1 : +1;
                state.directions[i] += ddSign * 10 * delta;
                const alpha = state.directions[i];
                const dx = Math.cos(alpha);
                const dy = Math.sin(alpha);
                const offset = state.offsets[i];
                offset[0] = clamp(offset[0] + params.maxVelocity * dx * delta, -params.maxOffset, +params.maxOffset);
                offset[1] = clamp(offset[1] + params.maxVelocity * dy * delta, -params.maxOffset, +params.maxOffset);
            }
            break;
        }
    }
    draw();
    requestAnimationFrame(tick);
};

Math.seedrandom(seed);
randomizeParams();
randomizeState();
invalidateElements();
resizeCanvas();
tick();

window.addEventListener("resize", () => {
    resizeCanvas();
    draw();
});

elements.seed.addEventListener("change", () => {
    seed = elements.seed.value;
});

elements.applySeed.addEventListener("click", () => {
    seed = elements.seed.value;
    Math.seedrandom(seed);
    randomizeParams();
    randomizeState();
    invalidateElements();
});

elements.randomizeSeed.addEventListener("click", () => {
    seed = Math.floor(prevTickTimestamp + Math.random() * 1000000).toString();
    Math.seedrandom(seed);
    randomizeParams();
    randomizeState();
    invalidateElements();
});


elements.motionType.addEventListener("change", () => {
    params.motionType = elements.motionType.value;
});

elements.maxOffset.addEventListener("change", () => {
    params.maxOffset = +elements.maxOffset.value;
});

elements.maxVelocity.addEventListener("change", () => {
    params.maxVelocity = +elements.maxVelocity.value;
});

elements.mapLineLengthToProps.addEventListener("change", () => {
    params.mapLineLengthToProps = elements.mapLineLengthToProps.checked;
})

elements.minOpacity.addEventListener("change", () => {
    params.minOpacity = +elements.minOpacity.value;
});

elements.maxOpacity.addEventListener("change", () => {
    params.maxOpacity = +elements.maxOpacity.value;
});

elements.opacityCutoffLength.addEventListener("change", () => {
    params.opacityCutoffLength = +elements.opacityCutoffLength.value;
});
