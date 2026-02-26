export class LightCentrifuge {
  constructor(x, y, radius = 80) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.spinSpeed = 0.03; // radians per frame
    this.capturedParticles = new Map(); // id -> { radius, angle }
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Outer ring
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner glow
    const gradient = ctx.createRadialGradient(
      0, 0, this.radius * 0.2,
      0, 0, this.radius
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Simple swirl indicator
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.5, 0, Math.PI * 1.8);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Socket marker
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
    // Slight grab buffer
    return distance <= this.radius + 10;
  }

  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }

  updateParticles(particles) {
    const speedMultiplier = 1.0; // keep linear speed mostly from particle.speed

    particles.forEach((p) => {
      // If particle is already captured and still inside radius, keep orbiting
      if (this.capturedParticles.has(p.id)) {
        const entry = this.capturedParticles.get(p.id);

        // Increase angle by current spinSpeed (direction = positive)
        entry.angle += this.spinSpeed;

        const r = entry.radius;
        const angle = entry.angle;

        // Position particle on orbit
        p.x = this.x + r * Math.cos(angle);
        p.y = this.y + r * Math.sin(angle);

        // Set velocity tangential to orbit
        const tx = -Math.sin(angle);
        const ty = Math.cos(angle);
        const v = p.speed * speedMultiplier;
        p.velocity.x = tx * v;
        p.velocity.y = ty * v;

        // If somehow escaped far away (e.g. teleported by other element), release it
        const dx = p.x - this.x;
        const dy = p.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > this.radius * 1.5) {
          this.capturedParticles.delete(p.id);
        }

        return;
      }

      // Not yet captured: if inside radius, capture and initialize orbit
      if (this.checkCollision(p)) {
        const dx = p.x - this.x;
        const dy = p.y - this.y;
        const r = Math.max(10, Math.sqrt(dx * dx + dy * dy)); // avoid too tiny radius
        const angle = Math.atan2(dy, dx);

        this.capturedParticles.set(p.id, { radius: r, angle });

        // Immediately place on orbit & set tangential velocity
        const tx = -Math.sin(angle);
        const ty = Math.cos(angle);
        const v = p.speed * speedMultiplier;

        p.x = this.x + r * Math.cos(angle);
        p.y = this.y + r * Math.sin(angle);
        p.velocity.x = tx * v;
        p.velocity.y = ty * v;
      }
    });

    // Clean up entries whose particles no longer exist
    const existingIds = new Set(particles.map((p) => p.id));
    for (const id of this.capturedParticles.keys()) {
      if (!existingIds.has(id)) {
        this.capturedParticles.delete(id);
      }
    }
  }
}