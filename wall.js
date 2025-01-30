export class Wall {
  constructor(x, y, width, height, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);
    ctx.fillStyle = 'darkgrey';
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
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

    // Check if particle is within wall boundaries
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

    // Check if point is within wall boundaries
    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }
}

export class SegmentedWall {
  constructor(x, y, segmentWidth = 20, segmentHeight = 200, gap = 30) {
    this.x = x;
    this.y = y;
    this.segmentWidth = segmentWidth;
    this.segmentHeight = segmentHeight;
    this.gap = gap;
    this.angle = 0;
    
    // Calculate total width including gaps
    this.totalWidth = (segmentWidth * 3) + (gap * 2);
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);
    
    // Draw three segments
    for (let i = 0; i < 3; i++) {
      const xOffset = (i * (this.segmentWidth + this.gap)) - this.totalWidth / 2;
      ctx.fillStyle = 'darkgrey';
      ctx.fillRect(xOffset, -this.segmentHeight / 2, this.segmentWidth, this.segmentHeight);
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

    // Check each segment
    for (let i = 0; i < 3; i++) {
      const xOffset = (i * (this.segmentWidth + this.gap)) - this.totalWidth / 2;
      
      if (
        localX >= xOffset &&
        localX <= xOffset + this.segmentWidth &&
        localY >= -this.segmentHeight / 2 &&
        localY <= this.segmentHeight / 2
      ) {
        return true;
      }
    }
    
    return false;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check each segment
    for (let i = 0; i < 3; i++) {
      const xOffset = (i * (this.segmentWidth + this.gap)) - this.totalWidth / 2;
      
      if (
        localX >= xOffset &&
        localX <= xOffset + this.segmentWidth &&
        localY >= -this.segmentHeight / 2 &&
        localY <= this.segmentHeight / 2
      ) {
        return true;
      }
    }
    
    return false;
  }
}