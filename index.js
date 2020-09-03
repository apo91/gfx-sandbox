const POINTS_COUNT = 200;
const RES_W = 1920;
const RES_H = 1080;

const points = Array.from({ length: POINTS_COUNT },
    () => [Math.random() * RES_W, Math.random() * RES_H]);

const canvas = document.querySelector("canvas");

const resizeCanvas = () => {
    canvas.width = RES_W;
    canvas.height = RES_H;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
}

const invalidate = () => {
    const context = canvas.getContext("2d");
    const triangles = Delaunay.triangulate(points);
    for (let i = 0; i < triangles.length; i += 3) {
        context.beginPath();
        context.moveTo(points[triangles[i]][0], points[triangles[i]][1]);
        context.lineTo(points[triangles[i + 1]][0], points[triangles[i + 1]][1]);
        context.lineTo(points[triangles[i + 2]][0], points[triangles[i + 2]][1]);
        context.lineTo(points[triangles[i]][0], points[triangles[i]][1]);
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
