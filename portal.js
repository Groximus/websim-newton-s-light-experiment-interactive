export class Portal {
  constructor(x, y, isBlue = true, radius = 40) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.isBlue = isBlue;
    this.angle = 0;
    this.linkedPortal = null;
    this.attachedTo = null;
    this.particlesInTransit = new Set();
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);

    // Draw portal ring
    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.7, 0, 0, this.radius);
    if (this.isBlue) {
      gradient.addColorStop(0, 'rgba(0, 150, 255, 0.8)');
      gradient.addColorStop(1, 'rgba(0, 100, 255, 0)');
    } else {
      gradient.addColorStop(0, 'rgba(255, 150, 0, 0.8)');
      gradient.addColorStop(1, 'rgba(255, 100, 0, 0)');
    }

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw inner portal effect
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = this.isBlue ? 'rgba(0, 100, 255, 0.3)' : 'rgba(255, 100, 0, 0.3)';
    ctx.fill();

    // Draw outer ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = this.isBlue ? 'rgba(0, 150, 255, 0.8)' : 'rgba(255, 150, 0, 0.8)';
    ctx.lineWidth = 3;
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

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }

  checkCollision(particle) {
    if (!this.linkedPortal || this.particlesInTransit.has(particle.id)) {
      return false;
    }

    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius * 0.7;
  }

  teleportParticle(particle) {
    if (!this.linkedPortal || this.particlesInTransit.has(particle.id)) {
      return;
    }

    // Calculate particle's position relative to this portal
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    // Calculate angle between portals
    const angleOffset = (this.linkedPortal.angle - this.angle) * Math.PI / 180;

    // Rotate position and velocity by the angle difference
    const newDx = dx * Math.cos(angleOffset) - dy * Math.sin(angleOffset);
    const newDy = dx * Math.sin(angleOffset) + dy * Math.cos(angleOffset);

    // Rotate velocity vector
    const speed = Math.sqrt(particle.velocity.x * particle.velocity.x + particle.velocity.y * particle.velocity.y);
    const velAngle = Math.atan2(particle.velocity.y, particle.velocity.x);
    const newVelAngle = velAngle + angleOffset;

    // Update particle position and velocity
    particle.x = this.linkedPortal.x + newDx;
    particle.y = this.linkedPortal.y + newDy;
    particle.velocity.x = speed * Math.cos(newVelAngle);
    particle.velocity.y = speed * Math.sin(newVelAngle);

    // Mark particle as in transit through the linked portal
    this.linkedPortal.particlesInTransit.add(particle.id);
    setTimeout(() => {
      this.linkedPortal.particlesInTransit.delete(particle.id);
    }, 100);
  }
}