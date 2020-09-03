const POINTS_COUNT = 200;

const points = Array.from({ length: POINTS_COUNT }, () => [Math.random(), Math.random()]);

const canvas = document.querySelector("canvas");

const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
}

const invalidate = () => {
    const context = canvas.getContext("2d");
    const triangles = Delaunay.triangulate(points);
    const w = window.innerWidth;
    const h = window.innerHeight;
    for (let i = 0; i < triangles.length; i += 3) {
        context.beginPath();
        context.moveTo(points[triangles[i]][0] * w, points[triangles[i]][1] * h);
        context.lineTo(points[triangles[i + 1]][0] * w, points[triangles[i + 1]][1] * h);
        context.lineTo(points[triangles[i + 2]][0] * w, points[triangles[i + 2]][1] * h);
        context.lineTo(points[triangles[i]][0] * w, points[triangles[i]][1] * h);
        context.stroke();
    }
    console.log("done");
}

resizeCanvas();
invalidate();

window.addEventListener("resize", () => {
    resizeCanvas();
    invalidate();
});
