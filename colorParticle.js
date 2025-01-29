import { updateColorInfo } from './script.js';

export class ColorParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = 5;
    this.angle = 0;
    this.isRefracted = false;
    
    this.velocity = {
      x: this.speed * Math.cos(this.angle),
      y: this.speed * Math.sin(this.angle)
    };
  }
  
  update() {
    this.x += this.velocity.x;
    this.y += this.velocity.y;
  }
  
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
  
  refract(prismAngle) {
    if (this.isRefracted) return;
    
    this.isRefracted = true;
    
    // Define colors with their specific properties
    const colors = [
      { name: 'Red', hex: '#FF0000', wavelength: 700, refractionIndex: 1.513, angle: -0.12 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.515, angle: -0.10 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.517, angle: -0.08 },
      { name: 'Green', hex: '#00FF00', wavelength: 530, refractionIndex: 1.519, angle: -0.06 },
      { name: 'Blue', hex: '#0000FF', wavelength: 470, refractionIndex: 1.522, angle: -0.04 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.524, angle: -0.02 }
    ];
    
    // Instead of random color, assign colors sequentially based on particle position
    const normalizedPosition = (this.y % 60) / 60;  // Creates repeating pattern every 60 pixels
    const colorIndex = Math.floor(normalizedPosition * colors.length);
    const selectedColor = colors[colorIndex];
    
    this.color = selectedColor.hex;
    
    // Calculate refraction angle based on color's properties
    const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
    const n1 = 1.0;  // Air refractive index
    const n2 = selectedColor.refractionIndex;
    
    // Apply Snell's law
    const theta1 = incidentAngle - prismAngle;
    const theta2 = Math.asin((n1 * Math.sin(theta1)) / n2);
    
    // Add color-specific deviation
    const finalAngle = prismAngle + theta2 + selectedColor.angle;
    
    // Update velocity with new direction while maintaining speed
    this.velocity.x = this.speed * Math.cos(finalAngle);
    this.velocity.y = this.speed * Math.sin(finalAngle);
    
    // Update color info display
    updateColorInfo(colors);
  }
  
  isOnScreen(width, height) {
    return this.x >= 0 && this.x <= width && this.y >= 0 && this.y <= height;
  }
}