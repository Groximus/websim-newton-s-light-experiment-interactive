export class GravitationalField {
  constructor(x, y, radius = 80) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0; // Visual rotation
    this.attachedTo = null;
    this.strength = 1; // Wavelength increase per 100ms
    this.particlesInside = new Map(); // Store entry times or state if needed
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    this.angle += 0.01;
    ctx.rotate(this.angle);

    // Draw field area - subtle purple swirly gradient
    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.2, 0, 0, this.radius);
    gradient.addColorStop(0, 'rgba(138, 43, 226, 0.3)'); // BlueViolet
    gradient.addColorStop(0.5, 'rgba(75, 0, 130, 0.15)'); // Indigo
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw decorative swirly rings
    ctx.strokeStyle = 'rgba(138, 43, 226, 0.4)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const r = this.radius * (0.4 + i * 0.2);
      ctx.ellipse(0, 0, r, r * 0.6, (i * Math.PI) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer border
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(147, 112, 219, 0.5)'; // MediumPurple
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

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
    return Math.sqrt(dx * dx + dy * dy) <= this.radius;
  }

  updateParticles(particles, dt) {
    // dt is delta time in ms
    const wavelengthShift = (this.strength / 100) * dt;

    particles.forEach(p => {
      const dx = p.x - this.x;
      const dy = p.y - this.y;
      if (Math.sqrt(dx * dx + dy * dy) <= this.radius) {
        // Shift particle wavelength
        const currentWl = p.getApproxWavelength(p.color);
        const newWl = Math.min(800, currentWl + wavelengthShift);
        
        if (newWl !== currentWl) {
          p.color = p.wavelengthToHex(newWl);
          p.isRefracted = true; // Once shifted, it behaves as colored light
          p.setZIndex(p.color);
        }
      }
    });
  }
}