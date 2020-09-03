const MOTION_SPEED = 0.01;
const MAX_VELOCITY = 0.1;
const MAX_OFFSET = 0.005;

const pointsCount = Math.floor(3 + Math.random() * 300);
const points = Array.from({ length: pointsCount }, () => [Math.random(), Math.random()]);
const velocities = Array.from({ length: pointsCount }, () => [0, 0]);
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
    context.strokeStyle = "rgba(0, 0, 0, 0.25)";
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
    const delta = (currentTickTimestamp - prevTickTimestamp) / 1000;
    prevTickTimestamp = currentTickTimestamp;
    for (let i = 0; i < pointsCount; i++) {
        const dxSign = Math.random() > 0.5 ? -1 : +1;
        const dySign = Math.random() > 0.5 ? -1 : +1;
        const velocity = velocities[i];
        velocity[0] = clamp(velocity[0] + dxSign * delta, -MAX_VELOCITY, +MAX_VELOCITY);
        velocity[1] = clamp(velocity[1] + dySign * delta, -MAX_VELOCITY, +MAX_VELOCITY);
        const offset = offsets[i];
        offset[0] = clamp(offset[0] + velocity[0] * delta, -MAX_OFFSET, +MAX_OFFSET);
        offset[1] = clamp(offset[1] + velocity[1] * delta, -MAX_OFFSET, +MAX_OFFSET);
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
