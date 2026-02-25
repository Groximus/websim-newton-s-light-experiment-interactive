export class OpticalMount {
  constructor(x, y, length = 200) {
    this.x = x;
    this.y = y;
    this.length = length;
    this.height = 20;
    this.angle = 0; // Static, no spinning
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    
    // Draw main horizontal bar
    ctx.fillStyle = 'rgba(128, 128, 128, 0.7)';
    ctx.fillRect(-this.length/2, -this.height/2, this.length, this.height);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.length/2, -this.height/2, this.length, this.height);

    // Draw sockets at three positions above the bar
    const socketRadius = 10;
    const socketY = -this.height/2 - 20;
    const positions = [
      { x: -this.length/3, y: socketY },
      { x: 0, y: socketY },
      { x: this.length/3, y: socketY }
    ];

    positions.forEach(pos => {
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
    const socketY = -this.height/2 - 20;
    const positions = [];
    const socketOffsets = [
      { x: -this.length/3, y: socketY },
      { x: 0, y: socketY },
      { x: this.length/3, y: socketY }
    ];

    socketOffsets.forEach(offset => {
      positions.push({
        x: this.x + offset.x,
        y: this.y + offset.y
      });
    });

    return positions;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return (
      dx >= -this.length/2 &&
      dx <= this.length/2 &&
      dy >= -this.height/2 - 30 &&
      dy <= this.height/2
    );
  }
}