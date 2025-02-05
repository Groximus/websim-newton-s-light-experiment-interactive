export class Portal {
  constructor(x, y, color = '#0088FF', linkedPortal = null) {
    this.x = x;
    this.y = y;
    this.width = 40;
    this.height = 80;
    this.color = color;
    this.angle = 0;
    this.linkedPortal = linkedPortal;
    this.attachedTo = null;
    this.particleDelays = new Map(); // Track recently teleported particles
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);

    // Portal oval
    ctx.beginPath();
    ctx.scale(1, 2);
    ctx.arc(0, 0, this.width/2, 0, Math.PI * 2);
    ctx.resetTransform();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);

    // Create gradient
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.width/2);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(0.3, this.color);
    gradient.addColorStop(1, 'rgba(0,0,0,0.2)');
    
    ctx.fillStyle = gradient;
    ctx.fill();

    // Portal glow effect
    ctx.beginPath(); 
    ctx.scale(1, 2);
    ctx.arc(0, 0, this.width/2 + 5, 0, Math.PI * 2);
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  checkCollision(particle) {
    // Don't teleport if particle was recently teleported
    if (this.particleDelays.has(particle.id)) {
      const lastTeleport = this.particleDelays.get(particle.id);
      if (performance.now() - lastTeleport < 500) { // 500ms delay
        return false;
      }
      this.particleDelays.delete(particle.id);
    }

    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);

    const rx = this.width/2;
    const ry = this.height/2;
    
    return (rotatedX * rotatedX)/(rx * rx) + (rotatedY * rotatedY)/(ry * ry) <= 1;
  }

  teleportParticle(particle) {
    if (!this.linkedPortal) return false;

    // Record teleport time for this particle
    this.particleDelays.set(particle.id, performance.now());
    
    // Calculate relative position in entry portal
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    
    // Rotate position to match entry portal orientation
    const entryAngle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(entryAngle) - dy * Math.sin(entryAngle);
    const rotatedY = dx * Math.sin(entryAngle) + dy * Math.cos(entryAngle);

    // Rotate position to match exit portal orientation
    const exitAngle = this.linkedPortal.angle * Math.PI / 180;
    const finalX = rotatedX * Math.cos(exitAngle) - rotatedY * Math.sin(exitAngle);
    const finalY = rotatedX * Math.sin(exitAngle) + rotatedY * Math.cos(exitAngle);

    // Update particle position
    particle.x = this.linkedPortal.x + finalX;
    particle.y = this.linkedPortal.y + finalY;

    // Rotate velocity vector
    const angleDiff = (this.linkedPortal.angle - this.angle) * Math.PI / 180;
    const speed = Math.sqrt(particle.velocity.x * particle.velocity.x + particle.velocity.y * particle.velocity.y);
    const currentAngle = Math.atan2(particle.velocity.y, particle.velocity.x);
    const newAngle = currentAngle + angleDiff;
    
    particle.velocity.x = speed * Math.cos(newAngle);
    particle.velocity.y = speed * Math.sin(newAngle);

    return true;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);

    const rx = this.width/2 + 10; // Add small buffer for easier grabbing
    const ry = this.height/2 + 10;
    
    return (rotatedX * rotatedX)/(rx * rx) + (rotatedY * rotatedY)/(ry * ry) <= 1;
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}