export class WaterTube {
  constructor(x, y, width = 100, height = 200, angle = 360) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = angle;
    this.density = 1;
    this.particlesInside = new Map();
    this.attachedTo = null;

    // Color handling: start with original blue as default
    this.defaultColor = '#3366FF';
    this.currentColor = this.defaultColor;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Use currentColor for fill and stroke, with transparency
    ctx.fillStyle = this.colorToRgba(this.currentColor, 0.25);
    ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

    ctx.strokeStyle = this.colorToRgba(this.currentColor, 0.6);
    ctx.lineWidth = 2;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    // Draw 'place for socket' if not hidden
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Transparent red circle
      ctx.fill();
    }

    ctx.restore();
  }

  containsPoint(x, y) {
    // Transform point into the water tube's local coordinate system
    const dx = x - this.x;
    const dy = y - this.y;

    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Check if point is within water tube boundaries
    return (
      localX >= -this.width / 2 &&
      localX <= this.width / 2 &&
      localY >= -this.height / 2 &&
      localY <= this.height / 2
    );
  }

  checkCollision(particle) {
    return this.containsPoint(particle.x, particle.y);
  }

  updateParticles(particles, currentTime) {
    // For color averaging
    let count = 0;
    let totalR = 0;
    let totalG = 0;
    let totalB = 0;

    particles.forEach((particle) => {
      const id = particle.id; // Each particle has a unique id

      if (this.checkCollision(particle)) {
        // Particle is inside the water tube
        if (!this.particlesInside.has(id)) {
          // Store original speed when entering the tube
          this.particlesInside.set(id, {
            enterTime: currentTime,
            originalSpeed: particle.speed,
          });
        }

        const data = this.particlesInside.get(id);

        // Compute a slowed-down speed based on tube density
        const originalSpeed = data.originalSpeed;
        const slowFactor = 1 / (1 + this.density); // density 1 => 0.5, density 5 => ~0.17
        const slowedSpeed = originalSpeed * slowFactor;

        // Rescale velocity to the slowed speed
        const vx = particle.velocity.x;
        const vy = particle.velocity.y;
        const mag = Math.sqrt(vx * vx + vy * vy);

        if (mag > 0) {
          const scale = slowedSpeed / mag;
          particle.velocity.x *= scale;
          particle.velocity.y *= scale;
        }

        // Keep particle.speed in sync with its current magnitude
        particle.speed = slowedSpeed;

        // Accumulate color for particles currently inside
        const { r, g, b } = this.colorStringToRgb(particle.color);
        totalR += r;
        totalG += g;
        totalB += b;
        count++;
      } else {
        // Particle is outside the water tube
        if (this.particlesInside.has(id)) {
          const data = this.particlesInside.get(id);
          const originalSpeed = data.originalSpeed;

          // Restore original speed and rescale velocity back
          const vx = particle.velocity.x;
          const vy = particle.velocity.y;
          const mag = Math.sqrt(vx * vx + vy * vy);

          if (mag > 0) {
            const scale = originalSpeed / mag;
            particle.velocity.x *= scale;
            particle.velocity.y *= scale;
          }

          particle.speed = originalSpeed;

          this.particlesInside.delete(id);
        }
      }
    });

    // Update tube color with inertia:
    // - If particles are inside, blend towards their average color.
    // - If empty, slowly blend back to defaultColor.
    if (count > 0) {
      const avgR = Math.round(totalR / count);
      const avgG = Math.round(totalG / count);
      const avgB = Math.round(totalB / count);

      const { r: curR, g: curG, b: curB } = this.colorStringToRgb(this.currentColor);

      // More particles => stronger influence, up to a cap
      const influence = Math.min(1, count / 50); // ~50 particles to get full strength
      const blendFactor = influence * 0.2;       // keep progression gradual per frame

      const newR = Math.round(curR + (avgR - curR) * blendFactor);
      const newG = Math.round(curG + (avgG - curG) * blendFactor);
      const newB = Math.round(curB + (avgB - curB) * blendFactor);

      this.currentColor = this.rgbToHex(newR, newG, newB);
    } else {
      // No particles: relax back to default color slowly
      const { r: curR, g: curG, b: curB } = this.colorStringToRgb(this.currentColor);
      const { r: defR, g: defG, b: defB } = this.colorStringToRgb(this.defaultColor);

      const blendFactor = 0.05; // gentle return to default

      const newR = Math.round(curR + (defR - curR) * blendFactor);
      const newG = Math.round(curG + (defG - curG) * blendFactor);
      const newB = Math.round(curB + (defB - curB) * blendFactor);

      this.currentColor = this.rgbToHex(newR, newG, newB);
    }
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  // --- Color helpers (similar style to PhotoSensor) ---

  colorStringToRgb(color) {
    if (!color) {
      return { r: 51, g: 102, b: 255 }; // fallback to default blue
    }

    const c = String(color).toLowerCase();

    if (c === 'white') {
      return { r: 255, g: 255, b: 255 };
    }

    // Hex formats: #RRGGBB or #RGB
    if (c[0] === '#' && (c.length === 7 || c.length === 4)) {
      let hex = c.slice(1);
      if (hex.length === 3) {
        hex = hex.split('').map(ch => ch + ch).join('');
      }
      const intVal = parseInt(hex, 16);
      const r = (intVal >> 16) & 255;
      const g = (intVal >> 8) & 255;
      const b = intVal & 255;
      return { r, g, b };
    }

    // Fallback to default blue-ish
    return { r: 51, g: 102, b: 255 };
  }

  colorToRgba(color, alpha) {
    const { r, g, b } = this.colorStringToRgb(color);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  rgbToHex(r, g, b) {
    return (
      '#' +
      this.componentToHex(r) +
      this.componentToHex(g) +
      this.componentToHex(b)
    );
  }

  componentToHex(c) {
    const v = Math.max(0, Math.min(255, c | 0));
    const hex = v.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }
}