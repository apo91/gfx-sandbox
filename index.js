const MOTION_SPEED = 0.01;
const MAX_OFFSET = 0.1;

const pointsCount = Math.floor(3 + Math.random() * 500);
const points = Array.from({ length: pointsCount }, () => [Math.random(), Math.random()]);
const offsets = Array.from({ length: pointsCount }, () => [0, 0]);
const triangles = Delaunay.triangulate(points);
const canvas = document.querySelector("canvas");

const clamp = (val, lo, hi) =>
    val < lo ? lo : val > hi ? hi : val;

const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
}

const invalidate = () => {
    const context = canvas.getContext("2d");
    const w = window.innerWidth;
    const h = window.innerHeight;
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < triangles.length; i += 3) {
        const ix0 = triangles[i];
        const ix1 = triangles[i + 1];
        const ix2 = triangles[i + 2];
        context.beginPath();
        context.moveTo((points[ix0][0] + offsets[ix0][0]) * w, (points[ix0][1] + offsets[ix0][1]) * h);
        context.lineTo((points[ix1][0] + offsets[ix1][0]) * w, (points[ix1][1] + offsets[ix1][1]) * h);
        context.lineTo((points[ix2][0] + offsets[ix2][0]) * w, (points[ix2][1] + offsets[ix2][1]) * h);
        context.lineTo((points[ix0][0] + offsets[ix0][0]) * w, (points[ix0][1] + offsets[ix0][1]) * h);
        context.stroke();
    }
}

let prevTickTimestamp = Date.now();
const tick = () => {
    const currentTickTimestamp = Date.now();
    const delta = currentTickTimestamp - prevTickTimestamp;
    prevTickTimestamp = currentTickTimestamp;
    for (let i = 0; i < pointsCount; i++) {
        const dxSign = Math.random() > 0.5 ? -1 : +1;
        const dySign = Math.random() > 0.5 ? -1 : +1;
        const targetOffset = offsets[i];
        targetOffset[0] = clamp(targetOffset[0] + dxSign * delta * 0.0001, -MAX_OFFSET, +MAX_OFFSET);
        targetOffset[1] = clamp(targetOffset[1] + dySign * delta * 0.0001, -MAX_OFFSET, +MAX_OFFSET);
    }
    invalidate();
    requestAnimationFrame(tick);
};

resizeCanvas();
tick();

window.addEventListener("resize", () => {
    resizeCanvas();
    invalidate();
});
