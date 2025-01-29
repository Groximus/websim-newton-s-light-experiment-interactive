import { updateColorInfo } from './script.js';

export class ColorParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.baseSpeed = 5;
    this.speed = this.baseSpeed;
    this.angle = 0;
    this.isRefracted = false;
    this.radius = 2;
    this.glowRadius = 6;
    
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
    // Draw glow
    const gradient = ctx.createRadialGradient(
      this.x, this.y, this.radius,
      this.x, this.y, this.glowRadius
    );
    gradient.addColorStop(0, this.color);
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw core
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
  
  refract(prismAngle) {
    if (this.isRefracted) return;
    
    this.isRefracted = true;
    
    // Define colors with their specific properties based on Newton's observations
    const colors = [
      { name: 'Red', hex: '#FF0000', wavelength: 700, corpuscleSize: 1.0, refractionIndex: 1.513, angle: -0.14 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, corpuscleSize: 0.95, refractionIndex: 1.515, angle: -0.12 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, corpuscleSize: 0.9, refractionIndex: 1.517, angle: -0.10 },
      { name: 'Green', hex: '#00FF00', wavelength: 530, corpuscleSize: 0.85, refractionIndex: 1.519, angle: -0.08 },
      { name: 'Blue', hex: '#0000FF', wavelength: 470, corpuscleSize: 0.8, refractionIndex: 1.522, angle: -0.06 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, corpuscleSize: 0.75, refractionIndex: 1.524, angle: -0.04 }
    ];
    
    // Assign color based on vertical position (creating ordered spectrum)
    const normalizedPosition = (this.y % 60) / 60;
    const colorIndex = Math.floor(normalizedPosition * colors.length);
    const selectedColor = colors[colorIndex];
    
    this.color = selectedColor.hex;
    
    // Apply Newton's Corpuscular theory principles
    const incidentAngle = Math.atan2(this.velocity.y, this.velocity.x);
    const n1 = 1.0;  // Air refractive index
    const n2 = selectedColor.refractionIndex;
    
    // Adjust speed based on corpuscle size (Newton believed different colors had different masses)
    this.speed = this.baseSpeed * selectedColor.corpuscleSize;
    
    // Calculate refraction using modified Snell's law for corpuscular theory
    const theta1 = incidentAngle - prismAngle;
    const theta2 = Math.asin((n1 * Math.sin(theta1)) / n2);
    
    // Add color-specific deviation based on corpuscle properties
    const finalAngle = prismAngle + theta2 + selectedColor.angle;
    
    // Update velocity with new direction and speed
    this.velocity.x = this.speed * Math.cos(finalAngle);
    this.velocity.y = this.speed * Math.sin(finalAngle);
    
    // Adjust particle appearance
    this.radius = 2 * selectedColor.corpuscleSize;
    this.glowRadius = 6 * selectedColor.corpuscleSize;
    
    updateColorInfo(colors);
  }
  
  isOnScreen(width, height) {
    return this.x >= -this.glowRadius && 
           this.x <= width + this.glowRadius && 
           this.y >= -this.glowRadius && 
           this.y <= height + this.glowRadius;
  }
}