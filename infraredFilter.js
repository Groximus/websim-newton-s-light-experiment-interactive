export class InfraredFilter {
  constructor(x, y, width = 40, height = 200) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.angle = 360;
    this.attachedTo = null;
    // Opacity: 0 = fully transparent (no blocking), 1 = strongest blocking
    this.opacity = 0;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle * Math.PI / 180);

    // Filter body
    ctx.beginPath();
    ctx.rect(-this.width / 2, -this.height / 2, this.width, this.height);

    // Visual: reddish-transparent pane, slightly affected by opacity
    const gradient = ctx.createLinearGradient(
      -this.width / 2, 0,
      this.width / 2, 0
    );
    const visualAlpha = 0.25 + this.opacity * 0.2; // 0.25–0.45
    const baseColor = `rgba(200, 50, 50, ${visualAlpha})`;
    const highlightColor = `rgba(255, 120, 120, ${visualAlpha + 0.05})`;
    gradient.addColorStop(0, baseColor);
    gradient.addColorStop(0.5, highlightColor);
    gradient.addColorStop(1, baseColor);

    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 120, 120, 0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Socket indicator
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
    const angle = -this.angle * Math.PI / 180;
    const rotatedX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const rotatedY = dx * Math.sin(angle) + dy * Math.cos(angle);

    return (
      rotatedX >= -this.width / 2 &&
      rotatedX <= this.width / 2 &&
      rotatedY >= -this.height / 2 &&
      rotatedY <= this.height / 2
    );
  }

  checkCollision(particle) {
    return this.containsPoint(particle.x, particle.y);
  }

  /**
   * Decide if a particle passes or is absorbed.
   * Rules:
   * - Infrared (black) passes 100% (ignores opacity).
   * - Red passes a lot.
   * - Orange barely.
   * - Yellow minimal.
   * - Below yellow (green/blue/indigo/violet/white) => nothing.
   * Opacity scales blocking for non-infrared particles.
   */
  handleParticleCollision(particle) {
    if (!particle || !particle.color) return 'transmit';

    const c = String(particle.color).toLowerCase();

    // Map our colors
    const isInfrared =
      c === '#000000' || c === 'black' || c === 'infrared';
    const isRed = c === '#ff0000';
    const isOrange = c === '#ff7f00';
    const isYellow = c === '#ffff00';

    // Infrared: always pass, regardless of opacity
    if (isInfrared) {
      return 'transmit';
    }

    // Base pass chance by color
    let basePassChance = 0;
    if (isRed) {
      basePassChance = 0.8;   // passes a lot
    } else if (isOrange) {
      basePassChance = 0.15;  // barely
    } else if (isYellow) {
      basePassChance = 0.05;  // minimal
    } else {
      basePassChance = 0;     // nothing
    }

    // If base chance is zero, absorb regardless of opacity
    if (basePassChance <= 0) {
      return 'absorb';
    }

    // Convert slider opacity (0–1) into an effective blocking factor
    // Keep weak at low values, strong near 1 (similar curve to TintedGlass)
    let p = this.opacity; // [0,1]
    let effectiveOpacity;

    if (p <= 0.2) {
      effectiveOpacity = p * 0.2; // 0–0.04
    } else if (p <= 0.7) {
      const t = (p - 0.2) / 0.5;
      effectiveOpacity = 0.04 + t * 0.26; // 0.04–0.30
    } else {
      const t = (p - 0.7) / 0.3;
      effectiveOpacity = 0.30 + t * 0.70; // 0.30–1.0
    }

    const opacityFactor = 1 - effectiveOpacity; // 1 at 0 opacity, down to ~0 at high
    const finalPassChance = basePassChance * opacityFactor;

    if (Math.random() < finalPassChance) {
      // Particle passes unchanged (no recoloring)
      return 'transmit';
    } else {
      // Absorbed
      return 'absorb';
    }
  }
}