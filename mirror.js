export class Mirror {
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
    
    // Draw mirror with metallic gradient
    const gradient = ctx.createLinearGradient(
      -this.width / 2, 0,
      this.width / 2, 0
    );
    gradient.addColorStop(0, '#a8a8a8');
    gradient.addColorStop(0.5, '#e8e8e8');
    gradient.addColorStop(1, '#a8a8a8');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    // Add metallic border
    ctx.strokeStyle = '#707070';
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    ctx.restore();
  }

  checkCollision(particle) {
    // Transform particle position into mirror's local coordinate system
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  reflect(particle) {
    // Convert angle to radians
    const mirrorAngleRad = (this.angle * Math.PI) / 180;
    
    // Calculate the normal vector of the mirror surface
    const normalX = Math.cos(mirrorAngleRad + Math.PI / 2);
    const normalY = Math.sin(mirrorAngleRad + Math.PI / 2);
    
    // Calculate current velocity vector
    const velocityX = particle.velocity.x;
    const velocityY = particle.velocity.y;
    
    // Calculate dot product of velocity and normal
    const dot = velocityX * normalX + velocityY * normalY;
    
    // Calculate reflection vector
    particle.velocity.x = velocityX - 2 * dot * normalX;
    particle.velocity.y = velocityY - 2 * dot * normalY;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const cos = Math.cos((-this.angle * Math.PI) / 180);
    const sin = Math.sin((-this.angle * Math.PI) / 180);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }
}