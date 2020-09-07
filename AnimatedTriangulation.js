const MOTION_TYPE = {
    OFFSET_CHANGE: "OFFSET_CHANGE",
    VELOCITY_CHANGE: "VELOCITY_CHANGE",
    DIRECTION_CHANGE: "DIRECTION_CHANGE",
};

const CONFORM_SHAPE_TYPE = {
    NONE: "NONE",
    CIRCLE: "CIRCLE",
    RECTANGLE: "RECTANGLE",
};

const clamp = (val, lo, hi) =>
    val < lo ? lo : val > hi ? hi : val;

class AnimatedTriangulation {
    constructor(rng) {
        this.rng = rng;
        this.params = {
            motionType: MOTION_TYPE.DIRECTION_CHANGE,
            maxVelocity: 0,
            maxOffset: 0,
            mapLineLengthToProps: false,
            minOpacity: 0,
            maxOpacity: 0,
            opacityCutoffLength: 0,
            conformToShape: CONFORM_SHAPE_TYPE.NONE,
            conformPointsPercentage: 0.25,
            conformCircleRadius: 0,
            conformCircleCenterX: 0,
            conformCircleCenterY: 0,
            conformRectangleOffsetX: 0,
            conformRectangleOffsetY: 0,
            conformRectangleWidth: 0,
            conformRectangleHeight: 0,
        };
        this.state = {
            pointsCount: -1,
            points: null,
            velocities: null,
            directions: null,
            offsets: null,
            triangles: null,
        };
    }
    roll(lo, hi) {
        return lo + this.rng() * (hi - lo);
    }
    rollVariant(variants) {
        return variants[Math.floor(this.rng() * variants.length)];
    }
    randomizeParams() {
        this.params.motionType = this.rollVariant(Object.values(MOTION_TYPE));
        this.params.maxVelocity = this.roll(0, 0.05);
        this.params.maxOffset = this.roll(0, 0.1);
        this.params.mapLineLengthToProps = this.rollVariant([true, false]);
        this.params.minOpacity = this.roll(0, 0.5);
        this.params.maxOpacity = this.roll(0.5, 1);
        this.params.opacityCutoffLength = this.roll(0, 0.5);
    }
    randomizeState() {
        this.state.pointsCount = Math.floor(3 + this.rng() * 300);
        this.state.points = Array.from({ length: this.state.pointsCount }, () => [this.rng(), this.rng()]);
        this.state.velocities = Array.from({ length: this.state.pointsCount }, () => [0, 0]);
        this.state.directions = Array.from({ length: this.state.pointsCount }, () => 0);
        this.state.offsets = Array.from({ length: this.state.pointsCount }, () => [0, 0]);
        this.state.triangles = Delaunay.triangulate(this.state.points);
    }
    tick(delta) {
        switch (this.params.motionType) {
            case MOTION_TYPE.OFFSET_CHANGE: {
                for (let i = 0; i < this.state.pointsCount; i++) {
                    const dxSign = this.rng() > 0.5 ? -1 : +1;
                    const dySign = this.rng() > 0.5 ? -1 : +1;
                    const offset = this.state.offsets[i];
                    offset[0] = clamp(offset[0] + dxSign * delta, -this.params.maxOffset, +this.params.maxOffset);
                    offset[1] = clamp(offset[1] + dySign * delta, -this.params.maxOffset, +this.params.maxOffset);
                }
                break;
            }
            case MOTION_TYPE.VELOCITY_CHANGE: {
                for (let i = 0; i < this.state.pointsCount; i++) {
                    const dxSign = this.rng() > 0.5 ? -1 : +1;
                    const dySign = this.rng() > 0.5 ? -1 : +1;
                    const velocity = this.state.velocities[i];
                    velocity[0] = clamp(velocity[0] + dxSign * delta, -this.params.maxVelocity, +this.params.maxVelocity);
                    velocity[1] = clamp(velocity[1] + dySign * delta, -this.params.maxVelocity, +this.params.maxVelocity);
                    const offset = this.state.offsets[i];
                    offset[0] = clamp(offset[0] + velocity[0] * delta, -this.params.maxOffset, +this.params.maxOffset);
                    offset[1] = clamp(offset[1] + velocity[1] * delta, -this.params.maxOffset, +this.params.maxOffset);
                }
                break;
            }
            case MOTION_TYPE.DIRECTION_CHANGE: {
                for (let i = 0; i < this.state.pointsCount; i++) {
                    const ddSign = this.rng() > 0.5 ? -1 : +1;
                    this.state.directions[i] += ddSign * 10 * delta;
                    const alpha = this.state.directions[i];
                    const dx = Math.cos(alpha);
                    const dy = Math.sin(alpha);
                    const offset = this.state.offsets[i];
                    offset[0] = clamp(offset[0] + this.params.maxVelocity * dx * delta, -this.params.maxOffset, +this.params.maxOffset);
                    offset[1] = clamp(offset[1] + this.params.maxVelocity * dy * delta, -this.params.maxOffset, +this.params.maxOffset);
                }
                break;
            }
        }
    }
    draw(context) {
        const w = context.canvas.width;
        const h = context.canvas.height;
        context.clearRect(0, 0, w, h);
        let conformingPointA = [0, 0];
        let conformingPointB = [0, 0];
        const conformancePivot = Math.floor(this.params.conformPointsPercentage * this.state.pointsCount);
        for (let i = 0; i < this.state.triangles.length; i += 3) {
            const ix0 = this.state.triangles[i];
            const ix1 = this.state.triangles[i + 1];
            const ix2 = this.state.triangles[i + 2];
            const p0 = this.state.points[ix0];
            const p1 = this.state.points[ix1];
            const p2 = this.state.points[ix2];
            const off0 = this.state.offsets[ix0];
            const off1 = this.state.offsets[ix1];
            const off2 = this.state.offsets[ix2];
            context.beginPath();
            if (i <= conformancePivot) {
                this.conformPointToShape(p0, off0, conformingPointA);
                context.moveTo(conformingPointA[0] * w, conformingPointA[1] * h);
                this.params.mapLineLengthToProps && this.lineLengthToStrokeProps(p0, off0, p1, off1, context);
                this.conformPointToShape(p1, off1, conformingPointB);
                context.lineTo(conformingPointB[0] * w, conformingPointB[1] * h);
                this.params.mapLineLengthToProps && this.lineLengthToStrokeProps(p1, off1, p2, off2, context);
                this.conformPointToShape(p2, off2, conformingPointB);
                context.lineTo(conformingPointB[0] * w, conformingPointB[1] * h);
                this.params.mapLineLengthToProps && this.lineLengthToStrokeProps(p2, off2, p0, off0, context);
                context.lineTo(conformingPointA[0] * w, conformingPointA[1] * h);
            } else {
                context.moveTo((p0[0] + off0[0]) * w, (p0[1] + off0[1]) * h);
                this.params.mapLineLengthToProps && this.lineLengthToStrokeProps(p0, off0, p1, off1, context);
                context.lineTo((p1[0] + off1[0]) * w, (p1[1] + off1[1]) * h);
                this.params.mapLineLengthToProps && this.lineLengthToStrokeProps(p1, off1, p2, off2, context);
                context.lineTo((p2[0] + off2[0]) * w, (p2[1] + off2[1]) * h);
                this.params.mapLineLengthToProps && this.lineLengthToStrokeProps(p2, off2, p0, off0, context);
                context.lineTo((p0[0] + off0[0]) * w, (p0[1] + off0[1]) * h);
            }
            context.stroke();
        }
    };
    conformPointToShape(inputPoint, inputPointOffset, resultPointRef) {
        const x = inputPoint[0] + inputPointOffset[0];
        const y = inputPoint[1] + inputPointOffset[1];
        switch (this.params.conformToShape) {
            case CONFORM_SHAPE_TYPE.NONE: {
                resultPointRef[0] = x;
                resultPointRef[1] = y;
                break;
            }
            case CONFORM_SHAPE_TYPE.CIRCLE: {
                const dx = this.params.conformCircleCenterX - x;
                const dy = this.params.conformCircleCenterY - y;
                const alpha = Math.atan2(dy, dx);
                resultPointRef[0] = this.params.conformCircleCenterX + this.params.conformCircleRadius * Math.cos(alpha);
                resultPointRef[1] = this.params.conformCircleCenterY + this.params.conformCircleRadius * Math.sin(alpha);
                break;
            }
            case CONFORM_SHAPE_TYPE.RECTANGLE:
                break;
        }
    }
    lineLengthToStrokeProps(p1, off1, p2, off2, context) {
        const dx = (p1[0] + off1[0]) - (p2[0] + off2[0]);
        const dy = (p1[1] + off1[1]) - (p2[1] + off2[1]);
        const length = Math.sqrt(dx * dx + dy * dy);
        const normLength = clamp(length, 0, this.params.opacityCutoffLength) / this.params.opacityCutoffLength;
        const opacity = this.params.minOpacity + (1 - normLength) * (this.params.maxOpacity - this.params.minOpacity);
        context.strokeStyle = "rgba(0, 0, 0, " + opacity + ")";
    }
}
