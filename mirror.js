export class Mirror {
  constructor(x, y, width, height, angle = 0) {
    this.x = x;
    this.y = y;
    this.width = width * 3; 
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

    // Add a small buffer to improve collision detection
    const buffer = 2;
    
    // Check if particle is within mirror boundaries with buffer
    const collision = (
      localX >= -this.width / 2 - buffer &&
      localX <= this.width / 2 + buffer &&
      localY >= -this.height / 2 - buffer &&
      localY <= this.height / 2 + buffer
    );

    // If collision detected, ensure we haven't already reflected this particle recently
    if (collision && !particle.lastReflectionTime) {
      particle.lastReflectionTime = Date.now();
      return true;
    }

    // Allow reflection again after 100ms to prevent multiple reflections
    if (particle.lastReflectionTime && Date.now() - particle.lastReflectionTime > 100) {
      particle.lastReflectionTime = null;
    }

    return false;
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

    // Move particle slightly away from mirror surface to prevent multiple collisions
    const pushDistance = 3;
    particle.x += normalX * pushDistance;
    particle.y += normalY * pushDistance;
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