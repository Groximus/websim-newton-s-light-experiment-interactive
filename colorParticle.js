import { updateColorInfo } from './script.js';

export class ColorParticle {
  constructor(x, y, color, speed = 5) {
    this.x = x;
    this.y = y;
    this.color = color.includes('rgba') ? color : color.replace(')', ', 1)').replace('rgb', 'rgba');
    this.speed = speed;
    this.angle = 0;
    this.isRefracted = false;
    this.gravity = 0;
    this.momentum = {x: 0, y: 0};
    this.isFading = false;
    this.fadeStartTime = 0;
    
    this.velocity = {
      x: this.speed * Math.cos(this.angle),
      y: this.speed * Math.sin(this.angle)
    };
  }
  
  update() {
    if (this.isRefracted) {
      // Apply gravity and maintain momentum
      this.velocity.y += this.gravity;
    }
    
    // Update velocity based on current speed while maintaining direction
    const currentAngle = Math.atan2(this.velocity.y, this.velocity.x);
    this.velocity.x = this.speed * Math.cos(currentAngle);
    this.velocity.y = this.speed * Math.sin(currentAngle);
    
    if (this.isRefracted) {
      // Add gravity after normalizing speed
      this.velocity.y += this.gravity;
    }
    
    this.x += this.velocity.x;
    this.y += this.velocity.y;
  }
  
  draw(ctx) {
    if (!this.isFading || this.color.match(/[\d.]+\)$/)[0] > 0) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }
  
  refract(prismAngle) {
    if (this.isRefracted) return;
    
    this.isRefracted = true;
    
    // Define colors with their specific properties including gravity (reduced by factor of 5)
    const colors = [
      { name: 'Red', hex: '#FF0000', wavelength: 700, refractionIndex: 1.513, angle: -0.12, gravity: 0.01 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.515, angle: -0.10, gravity: 0.012 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.517, angle: -0.08, gravity: 0.014 },
      { name: 'Green', hex: '#00FF00', wavelength: 530, refractionIndex: 1.519, angle: -0.06, gravity: 0.016 },
      { name: 'Blue', hex: '#0000FF', wavelength: 470, refractionIndex: 1.522, angle: -0.04, gravity: 0.018 },
      { name: 'Indigo', hex: '#4B0082', wavelength: 420, refractionIndex: 1.523, angle: -0.03, gravity: 0.020 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.524, angle: -0.02, gravity: 0.022 }
    ];
    
    // Create copies of the particle with different colors
    const clonedParticles = [];
    colors.forEach((colorInfo) => {
      const clonedParticle = new ColorParticle(this.x, this.y, colorInfo.hex, this.speed);
      clonedParticle.isRefracted = true;
      clonedParticle.gravity = colorInfo.gravity;
      
      // Calculate refraction angle based on color's properties
      const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
      const n1 = 1.0;  // Air refractive index
      const n2 = colorInfo.refractionIndex;
      
      // Apply Snell's law
      const theta1 = incidentAngle - prismAngle;
      const theta2 = Math.asin((n1 * Math.sin(theta1)) / n2);
      
      // Add color-specific deviation
      const finalAngle = prismAngle + theta2 + colorInfo.angle;
      
      // Store current momentum
      clonedParticle.momentum.x = this.velocity.x;
      clonedParticle.momentum.y = this.velocity.y;
      
      // Update velocity with new direction while maintaining speed
      clonedParticle.velocity.x = this.speed * Math.cos(finalAngle);
      clonedParticle.velocity.y = this.speed * Math.sin(finalAngle);
      
      clonedParticles.push(clonedParticle);
    });
    
    // Update color info display if the function exists
    if (typeof window.updateColorInfo === 'function') {
      window.updateColorInfo(colors);
    }
    
    return clonedParticles;
  }
  
  isOnScreen(width, height) {
    return this.x >= 0 && this.x <= width && this.y >= 0 && this.y <= height;
  }
}