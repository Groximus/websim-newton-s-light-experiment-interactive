import { updateColorInfo } from './script.js';

export class ColorParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.baseSpeed = 5;
    this.angle = 0;
    this.isRefracted = false;
    this.mass = 1; // Base mass, will be adjusted per color
    
    // Initial velocity
    this.velocity = {
      x: this.baseSpeed * Math.cos(this.angle),
      y: this.baseSpeed * Math.sin(this.angle)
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
    
    // Define colors according to Newton's Corpuscular Theory
    // Properties based on historical understanding
    const colors = [
      { name: 'Red', hex: '#FF0000', mass: 0.8, speed: 1.2, refractionIndex: 1.513, angle: -0.14 },
      { name: 'Orange', hex: '#FF7F00', mass: 0.85, speed: 1.15, refractionIndex: 1.515, angle: -0.12 },
      { name: 'Yellow', hex: '#FFFF00', mass: 0.9, speed: 1.1, refractionIndex: 1.517, angle: -0.10 },
      { name: 'Green', hex: '#00FF00', mass: 1.0, speed: 1.05, refractionIndex: 1.519, angle: -0.08 },
      { name: 'Blue', hex: '#0000FF', mass: 1.1, speed: 0.95, refractionIndex: 1.522, angle: -0.06 },
      { name: 'Violet', hex: '#8B00FF', mass: 1.2, speed: 0.9, refractionIndex: 1.524, angle: -0.04 }
    ];
    
    // Determine color based on vertical position (creates ordered spectrum)
    const normalizedPosition = (this.y % 60) / 60;
    const colorIndex = Math.floor(normalizedPosition * colors.length);
    const selectedColor = colors[colorIndex];
    
    this.color = selectedColor.hex;
    this.mass = selectedColor.mass;
    
    // Calculate refraction based on Newton's corpuscular theory
    const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
    
    // Newton's corpuscular theory suggested that denser mediums accelerated particles
    // This affects both direction and speed
    const v1 = Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
    const v2 = v1 * selectedColor.speed; // Speed changes based on color
    
    // Calculate refraction angle using Newton's understanding
    const theta1 = incidentAngle - prismAngle;
    // Modified Snell's law based on corpuscular theory
    const theta2 = Math.asin((v1 * Math.sin(theta1)) / v2);
    
    // Apply color-specific deviation (Newton observed different colors bend differently)
    const finalAngle = prismAngle + theta2 + selectedColor.angle;
    
    // Update velocity with new direction and speed
    this.velocity.x = v2 * Math.cos(finalAngle);
    this.velocity.y = v2 * Math.sin(finalAngle);
    
    // Update color info display
    updateColorInfo(colors);
  }
  
  isOnScreen(width, height) {
    return this.x >= 0 && this.x <= width && this.y >= 0 && this.y <= height;
  }
}