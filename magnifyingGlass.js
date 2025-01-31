export class MagnifyingGlass {
  constructor(x, y, radius = 50) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.touchedColors = []; // Array to store { color: string, timestamp: number }
    this.particleCounter = 0; // Counter to track particles
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw glass effect
    const gradient = ctx.createRadialGradient(0, 0, this.radius * 0.3, 0, 0, this.radius);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.restore();
  }

  checkCollision(particle) {
    // Don't check collision if particle has already interacted with magnifying glass 
    // and hasn't hit another object since then
    if (particle.touchedMagnifyingGlass && !particle.touchedOtherElement) {
      return false;
    }

    const dx = particle.x - this.x;
    const dy = particle.y - this.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance <= this.radius;
  }

  handleParticle(particle) {
    // Only handle particle if it hasn't touched a magnifying glass recently
    // or if it has touched another element since last magnifying glass interaction
    if (particle.touchedMagnifyingGlass && !particle.touchedOtherElement) {
      return { remove: false };
    }

    // Reset touchedOtherElement flag when interacting with magnifying glass
    particle.touchedOtherElement = false;
    particle.touchedMagnifyingGlass = true;

    // Calculate direction from particle to center of magnifying glass
    const dx = this.x - particle.x;
    const dy = this.y - particle.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Normalize direction vector
    const dirX = dx / distance;
    const dirY = dy / distance;

    // Set particle velocity towards center while maintaining speed
    particle.velocity.x = dirX * particle.speed;
    particle.velocity.y = dirY * particle.speed;

    const timestamp = performance.now();

    // If the particle is white and not previously refracted, treat it as pure white light
    if (particle.color === 'white' && !particle.isRefracted) {
      this.touchedColors = []; // Clear previous colors
      // Add all rainbow colors to simulate pure white light
      const whiteColors = [
        '#FF0000', // Red
        '#FF7F00', // Orange
        '#FFFF00', // Yellow
        '#00FF00', // Green
        '#0000FF', // Blue
        '#4B0082', // Indigo
        '#8B00FF'  // Violet
      ];
      whiteColors.forEach(color => {
        this.touchedColors.push({ color: color, timestamp: timestamp });
      });
    } else {
      this.touchedColors.push({ color: particle.color, timestamp: timestamp });
    }

    // Remove colors older than 200ms
    const recentTime = timestamp - 200;
    this.touchedColors = this.touchedColors.filter(entry => entry.timestamp >= recentTime);

    // Compute combined color
    const combinedColor = this.computeCombinedColor();

    // Check if the result would be white light
    const isWhiteLight = this.isWhiteLight(combinedColor);

    // Increment counter and check if we should keep this particle
    this.particleCounter = (this.particleCounter + 1) % 7;
    
    // If it's white light AND NOT from a direct light source, delete 6 out of 7 particles
    if (isWhiteLight && particle.color !== 'white') {
      if (this.particleCounter >= 1) {
        return { remove: true };
      }
    }

    // Set particle's color to the combined color
    particle.color = combinedColor;

    return { remove: false };
  }

  isWhiteLight(color) {
    const { r, g, b } = this.hexToRgb(color);
    // Check if all RGB values are very close to 255 (pure white)
    const threshold = 240;
    return r >= threshold && g >= threshold && b >= threshold;
  }

  computeCombinedColor() {
    if (this.touchedColors.length === 0) {
      return 'white'; // Default color if no colors have touched
    }

    // Sum up RGB values
    let totalR = 0;
    let totalG = 0;
    let totalB = 0;

    // Keep track of unique colors for white light detection
    const uniqueColors = new Set();

    this.touchedColors.forEach(entry => {
      const { r, g, b } = this.hexToRgb(entry.color);
      uniqueColors.add(entry.color);
      
      // Add RGB values with higher weight for bright colors
      totalR += r * 1.2;
      totalG += g * 1.2;
      totalB += b * 1.2;
    });

    const count = this.touchedColors.length;

    // Check for rainbow colors to create white
    const rainbowColors = new Set([
      '#FF0000', // Red
      '#FF7F00', // Orange
      '#FFFF00', // Yellow
      '#00FF00', // Green
      '#0000FF', // Blue
      '#4B0082', // Indigo
      '#8B00FF'  // Violet
    ]);

    let hasAllRainbowColors = true;
    for (const color of rainbowColors) {
      if (!this.touchedColors.some(entry => this.normalizeColor(entry.color) === this.normalizeColor(color))) {
        hasAllRainbowColors = false;
        break;
      }
    }

    if (hasAllRainbowColors) {
      return '#FFFFFF'; // Perfect white when all rainbow colors are present
    }

    // Compute final color using both additive and averaging methods
    let avgR = Math.min(255, Math.round((totalR / count) * 1.2));
    let avgG = Math.min(255, Math.round((totalG / count) * 1.2));
    let avgB = Math.min(255, Math.round((totalB / count) * 1.2));

    // Boost brightness if many colors are present
    if (uniqueColors.size >= 3) {
      const boost = 1 + (uniqueColors.size - 3) * 0.15; // Increases with more colors
      avgR = Math.min(255, Math.round(avgR * boost));
      avgG = Math.min(255, Math.round(avgG * boost));
      avgB = Math.min(255, Math.round(avgB * boost));
    }

    return this.rgbToHex(avgR, avgG, avgB);
  }

  normalizeColor(color) {
    // Convert any valid color format to normalized hex
    const { r, g, b } = this.hexToRgb(color);
    return this.rgbToHex(r, g, b);
  }

  hexToRgb(hex) {
    hex = hex.replace('#', '');

    // Handle shorthand hex colors
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }

    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return { r, g, b };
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
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }

  reflectParticle(particle) {
    // Calculate normal vector at collision point
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const nx = dx / distance;
    const ny = dy / distance;

    // Incident vector
    const vx = particle.velocity.x;
    const vy = particle.velocity.y;

    // Dot product
    const dot = vx * nx + vy * ny;

    // Reflect the velocity
    particle.velocity.x = vx - 2 * dot * nx;
    particle.velocity.y = vy - 2 * dot * ny;
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    // Add a small buffer for easier grabbing
    return distance <= this.radius + 10;
  }
}