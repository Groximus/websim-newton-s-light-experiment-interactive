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
    const dx = x - this.x;
    const dy = y - this.y;
    const angleRad = (-this.angle * Math.PI) / 180;
  
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
  
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
  
    // Add a small padding (5 pixels) to make it easier to grab
    const padding = 5;
    return (
      localX >= -this.width / 2 - padding &&
      localX <= this.width / 2 + padding &&
      localY >= -this.height / 2 - padding &&
      localY <= this.height / 2 + padding
    );
  }
}

export class SegmentedWall {
  constructor(x, y, segmentWidth = 20, segmentHeight = 40, spacing = 30) {
    this.x = x;
    this.y = y;
    this.segmentWidth = segmentWidth;
    this.segmentHeight = segmentHeight;
    this.spacing = spacing;
    this.angle = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw three segments
    for (let i = -1; i <= 1; i++) {
      const yOffset = i * (this.segmentHeight + this.spacing);
      ctx.fillStyle = 'darkgrey';
      ctx.fillRect(
        -this.segmentWidth / 2,
        yOffset - this.segmentHeight / 2,
        this.segmentWidth,
        this.segmentHeight
      );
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

    // Check collision with each segment
    for (let i = -1; i <= 1; i++) {
      const yOffset = i * (this.segmentHeight + this.spacing);
      if (
        localX >= -this.segmentWidth / 2 &&
        localX <= this.segmentWidth / 2 &&
        localY >= yOffset - this.segmentHeight / 2 &&
        localY <= yOffset + this.segmentHeight / 2
      ) {
        return true;
      }
    }
    return false;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
  
    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
  
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;
  
    // Add a small padding (5 pixels) to make it easier to grab
    const padding = 5;
  
    // Check if point is within any segment
    for (let i = -1; i <= 1; i++) {
      const yOffset = i * (this.segmentHeight + this.spacing);
      if (
        localX >= -this.segmentWidth / 2 - padding &&
        localX <= this.segmentWidth / 2 + padding &&
        localY >= yOffset - this.segmentHeight / 2 - padding &&
        localY <= yOffset + this.segmentHeight / 2 + padding
      ) {
        return true;
      }
    }
    return false;
  }
}