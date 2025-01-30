export class Wall {
  constructor(x, y, width, height, angle = 0, segmented = false) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
    this.segmented = segmented;
    this.segments = 3;
    this.spacing = 40; // Space between segments
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    if (this.segmented) {
      // Calculate segment height
      const segmentHeight = (this.height - (this.spacing * (this.segments - 1))) / this.segments;
      
      // Draw each segment
      for (let i = 0; i < this.segments; i++) {
        const yOffset = (i * (segmentHeight + this.spacing)) - (this.height / 2) + (segmentHeight / 2);
        
        ctx.fillStyle = 'darkgrey';
        ctx.fillRect(
          -this.width / 2,
          yOffset - segmentHeight / 2,
          this.width,
          segmentHeight
        );
      }
    } else {
      ctx.fillStyle = 'darkgrey';
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    }
    
    ctx.restore();
  }

  checkCollision(particle) {
    // Transform particle position into wall's local coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    if (this.segmented) {
      const segmentHeight = (this.height - (this.spacing * (this.segments - 1))) / this.segments;
      
      // Check collision with each segment
      for (let i = 0; i < this.segments; i++) {
        const yOffset = (i * (segmentHeight + this.spacing)) - (this.height / 2) + (segmentHeight / 2);
        
        if (
          localX >= -this.width / 2 &&
          localX <= this.width / 2 &&
          localY >= yOffset - segmentHeight / 2 &&
          localY <= yOffset + segmentHeight / 2
        ) {
          return true;
        }
      }
      return false;
    }

    // Regular wall collision check
    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  containsPoint(x, y) {
    // Transform point into wall's local coordinate system
    const dx = x - this.x;
    const dy = y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    if (this.segmented) {
      const segmentHeight = (this.height - (this.spacing * (this.segments - 1))) / this.segments;
      
      // Check if point is within any segment
      for (let i = 0; i < this.segments; i++) {
        const yOffset = (i * (segmentHeight + this.spacing)) - (this.height / 2) + (segmentHeight / 2);
        
        if (
          localX >= -this.width / 2 &&
          localX <= this.width / 2 &&
          localY >= yOffset - segmentHeight / 2 &&
          localY <= yOffset + segmentHeight / 2
        ) {
          return true;
        }
      }
      return false;
    }

    // Regular containsPoint check
    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }
}