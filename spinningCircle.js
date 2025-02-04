export class SpinningCircle {
  constructor(x, y, radius = 80) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.isSpinning = false;
    this.spinSpeed = 1;
    this.rotateAttached = false;
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
    ctx.fillStyle = 'black';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius / 2, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    if (this.isSpinning) {
      const previousAngle = this.angle;
      this.angle += this.spinSpeed * 0.01;
      const angleDelta = this.angle - previousAngle;
      
      // Update rotation of attached elements 
      if(this.rotateAttached) {
        for (const element of getAllElements()) {
          if (element.attachedTo && element.attachedTo.spinningCircle === this) {
            element.angle += angleDelta * (180/Math.PI); // Convert radians to degrees
          }
        }
      }
    }
  }

  getSocketPositions() {
    const positions = [];
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      const x = this.x + Math.cos(angle) * this.radius;
      const y = this.y + Math.sin(angle) * this.radius;
      positions.push({ x, y });
    }
    return positions;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < this.radius;
  }
}