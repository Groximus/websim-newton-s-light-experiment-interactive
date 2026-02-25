export class OpticalMount {
  constructor(x, y, length = 200) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.height = 20;          // thickness of the bar
    this.angle = 0;            // rotation in degrees
    this.spacing = 70;         // horizontal spacing between sockets
    this.socketHeight = 20;    // vertical distance from bar to sockets
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw main horizontal bar
    ctx.fillStyle = 'rgba(128, 128, 128, 0.7)';
    ctx.fillRect(-this.length / 2, -this.height / 2, this.length, this.height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.length / 2, -this.height / 2, this.length, this.height);

    // Draw sockets at three positions above the bar
    const socketRadius = 10;
    const socketY = -this.height / 2 - this.socketHeight;
    const positions = [
      { x: -this.spacing, y: socketY },
      { x: 0, y: socketY },
      { x: this.spacing, y: socketY }
    ];

    positions.forEach((pos) => {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, socketRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();
    });

    ctx.restore();
  }

  getSocketPositions() {
    const socketRadius = 10;
    const socketY = -this.height / 2 - this.socketHeight;
    const positions = [];
    const socketOffsets = [
      { x: -this.spacing, y: socketY },
      { x: 0, y: socketY },
      { x: this.spacing, y: socketY }
    ];

    const angleRad = (this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

    socketOffsets.forEach((offset) => {
      const rotatedX = offset.x * cos - offset.y * sin;
      const rotatedY = offset.x * sin + offset.y * cos;
      positions.push({
        x: this.x + rotatedX,
        y: this.y + rotatedY,
        r: socketRadius
      });
    });

    return positions;
  }

  getPlaceForSocketPosition() {
    // Use the central socket position as the "place for socket"
    const sockets = this.getSocketPositions();
    const middle = sockets[1] || { x: this.x, y: this.y };
    return { x: middle.x, y: middle.y };
  }

  containsPoint(x, y) {
    // Transform point into local, rotated space
    const dx = x - this.x;
    const dy = y - this.y;
    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Bounding box including bar and sockets region
    const topY = -this.height / 2 - this.socketHeight - 20;
    const bottomY = this.height / 2;
    const halfLength = this.length / 2;

    return (
      localX >= -halfLength &&
      localX <= halfLength &&
      localY >= topY &&
      localY <= bottomY
    );
  }
}