export class GravitationalField {
  constructor(x, y, radius = 80) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.increaseRate = 1; // Wavelength increase per 100ms
    this.attachedTo = null;
    this.lastParticleUpdate = new Map(); // particleId -> lastUpdateTime
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer glow/field representation
    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.5, 0, 0, this.radius);
    gradient.addColorStop(0, 'rgba(100, 0, 100, 0.2)');
    gradient.addColorStop(0.8, 'rgba(50, 0, 50, 0.1)');
    gradient.addColorStop(1, 'rgba(100, 0, 100, 0)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw dashed border
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(200, 100, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw central "singularity" point
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(200, 100, 255, 0.8)';
    ctx.fill();

    // Draw socket if visible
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

  updateParticles(particles, currentTime) {
    const ratePerMs = this.increaseRate / 100;

    particles.forEach(p => {
      if (this.containsPoint(p.x, p.y)) {
        if (!this.lastParticleUpdate.has(p.id)) {
          this.lastParticleUpdate.set(p.id, currentTime);
        }
        
        const lastTime = this.lastParticleUpdate.get(p.id);
        const deltaTime = currentTime - lastTime;
        
        if (deltaTime > 0) {
          const wlIncrease = deltaTime * ratePerMs;
          this.shiftParticleWavelength(p, wlIncrease);
          this.lastParticleUpdate.set(p.id, currentTime);
        }
      } else {
        this.lastParticleUpdate.delete(p.id);
      }
    });
  }

  shiftParticleWavelength(particle, amount) {
    // Determine current wavelength
    let currentWl = particle.getApproxWavelength(particle.color);
    
    // White light is a special case in this sim. 
    // If it's pure white, we give it a starting wavelength (mid-spectrum) 
    // so the redshift has a starting point.
    const c = String(particle.color).toLowerCase();
    if (c === 'white' || c === '#ffffff') {
      currentWl = 550; 
      particle.isRefracted = true; // Once it shifts, it's no longer "pure" white
    }

    const newWl = Math.min(800, currentWl + amount);
    
    // Map back to nearest hex color in our discrete spectrum
    particle.color = this.getColorFromWavelength(newWl);
    
    // If it reached maximum redshift (Infrared), mark as refracted/processed
    if (newWl >= 800) {
      particle.color = '#000000';
    }
  }

  getColorFromWavelength(wl) {
    // Discrete steps based on the simulation's defined colors
    if (wl >= 750) return '#000000'; // Infrared/Black
    if (wl >= 660) return '#FF0000'; // Red
    if (wl >= 600) return '#FF7F00'; // Orange
    if (wl >= 550) return '#FFFF00'; // Yellow
    if (wl >= 510) return '#00FF00'; // Green
    if (wl >= 480) return '#00FFFF'; // Cyan
    if (wl >= 440) return '#0000FF'; // Blue
    if (wl >= 410) return '#4B0082'; // Indigo
    return '#8B00FF'; // Violet
  }
}