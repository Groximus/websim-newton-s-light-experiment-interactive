export class BandPassFilter {
  constructor(x, y, width = 20, height = 100) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 360;
    this.fromWl = 500;
    this.toWl = 600;
    this.attachedTo = null;
    this.controlsVisible = false;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw filter body
    ctx.beginPath();
    ctx.rect(-this.width / 2, -this.height / 2, this.width, this.height);
    
    // Create a brighter/glassier gradient than Notch Filter to represent "passing"
    const gradient = ctx.createLinearGradient(-this.width / 2, 0, this.width / 2, 0);
    gradient.addColorStop(0, 'rgba(100, 100, 100, 0.7)');
    gradient.addColorStop(0.5, 'rgba(180, 180, 180, 0.8)');
    gradient.addColorStop(1, 'rgba(100, 100, 100, 0.7)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

    // Draw passed range indicator (bright colored band in center)
    const midFrom = this.getWavelengthColor(this.fromWl);
    const midTo = this.getWavelengthColor(this.toWl);
    const bandGrad = ctx.createLinearGradient(0, -this.height / 2, 0, this.height / 2);
    bandGrad.addColorStop(0, midFrom);
    bandGrad.addColorStop(1, midTo);
    
    // Visual "Pass" stripes
    ctx.fillStyle = bandGrad;
    ctx.globalAlpha = 0.4;
    for(let i = 0; i < 5; i++) {
        const yPos = -this.height/2 + (i * this.height/4);
        ctx.fillRect(-this.width/2 + 2, yPos, this.width - 4, 2);
    }
    
    ctx.globalAlpha = 0.2;
    ctx.fillRect(-this.width / 2 + 2, -this.height / 2 + 5, this.width - 4, this.height - 10);
    ctx.globalAlpha = 1.0;

    // Socket marker
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  getWavelengthColor(wl) {
    if (wl < 400) return '#000000'; // UV
    if (wl < 450) return '#8B00FF'; // Violet
    if (wl < 495) return '#0000FF'; // Blue
    if (wl < 570) return '#00FF00'; // Green
    if (wl < 590) return '#FFFF00'; // Yellow
    if (wl < 620) return '#FF7F00'; // Orange
    if (wl < 750) return '#FF0000'; // Red
    return '#000000'; // IR
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const angleRad = (-this.angle * Math.PI) / 180;
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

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

  handleParticle(particle) {
    // Check if this is white light that should be decomposed
    if ((particle.color === 'white' && !particle.isRefracted) || 
        (particle.color === '#FFFFFF' && particle.touchedMagnifyingGlass)) {
      return 'decompose';
    }

    const wl = (particle.wavelength !== undefined) ? particle.wavelength : 550;
    // Band-pass filter: blocks (absorbs) if wavelength is OUTSIDE the range
    if (wl < this.fromWl || wl > this.toWl) {
      return 'absorb';
    }
    return 'transmit';
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }
}