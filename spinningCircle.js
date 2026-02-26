export class SpinningCircle {
  constructor(x, y, radius = 80) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.isSpinning = true;
    this.spinSpeed = 1;
    this.isReversed = false;
    this.rotatingAttachments = false; // when true, attached elements' rotation follows this circle
    this.attachmentRotation = 0; // Hidden rotation stat that goes from 0 to 360
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Draw main circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw central "place for socket" if not hidden
    if (typeof window !== 'undefined' && !window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    // Draw sockets at corners
    const socketRadius = 10;
    const positions = [
      { x: -this.radius/2, y: -this.radius/2 },
      { x: this.radius/2, y: -this.radius/2 },
      { x: this.radius/2, y: this.radius/2 },
      { x: -this.radius/2, y: this.radius/2 }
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

    if (this.isSpinning) {
      this.angle += this.spinSpeed * (this.isReversed ? -0.01 : 0.01);
      
      // Update attachment rotation (0-360 degrees)
      const rotationIncrement = this.spinSpeed * (this.isReversed ? -0.01 : 0.01) * (180 / Math.PI);
      this.attachmentRotation += rotationIncrement;
      
      // Keep in 0-360 range
      while (this.attachmentRotation >= 360) {
        this.attachmentRotation -= 360;
      }
      while (this.attachmentRotation < 0) {
        this.attachmentRotation += 360;
      }
    }
  }

  getPlaceForSocketPosition() {
    // Central attachment point (matches the red marker drawn in draw())
    return { x: this.x, y: this.y };
  }

  getSocketPositions() {
    const positions = [];
    const socketRadius = 10;
    const socketOffsets = [
      { x: -this.radius / 2, y: -this.radius / 2 },
      { x: this.radius / 2, y: -this.radius / 2 },
      { x: this.radius / 2, y: this.radius / 2 },
      { x: -this.radius / 2, y: this.radius / 2 }
    ];

    const angle = this.angle;
    const cosAngle = Math.cos(angle);
    const sinAngle = Math.sin(angle);

    socketOffsets.forEach(offset => {
      const rotatedX = offset.x * cosAngle - offset.y * sinAngle;
      const rotatedY = offset.x * sinAngle + offset.y * cosAngle;
      positions.push({
        x: this.x + rotatedX,
        y: this.y + rotatedY,
        r: socketRadius
      });
    });

    return positions;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }
}