import { updateColorInfo } from './script.js';

export class ColorParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.speed = 5;
    this.angle = 0;
    this.isRefracted = false;
    this.zigzagAmplitude = 0;
    this.zigzagFrequency = 0;
    this.baseY = y;
    this.timeSinceRefraction = 0;
    
    this.velocity = {
      x: this.speed * Math.cos(this.angle),
      y: this.speed * Math.sin(this.angle)
    };
  }
  
  update() {
    if (this.isRefracted) {
      this.timeSinceRefraction += 0.1;
      // Add zigzag motion after refraction
      this.y = this.baseY + Math.sin(this.timeSinceRefraction * this.zigzagFrequency) * this.zigzagAmplitude;
    } else {
      this.baseY = this.y;
    }
    
    this.x += this.velocity.x;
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
    
    // Define colors with their specific properties (ordered from top to bottom)
    const colors = [
      { name: 'Red', hex: '#FF0000', wavelength: 700, refractionIndex: 1.513, angle: -0.14, zigzagFreq: 0.3, zigzagAmp: 3 },
      { name: 'Orange', hex: '#FF7F00', wavelength: 620, refractionIndex: 1.515, angle: -0.11, zigzagFreq: 0.35, zigzagAmp: 2.5 },
      { name: 'Yellow', hex: '#FFFF00', wavelength: 580, refractionIndex: 1.517, angle: -0.08, zigzagFreq: 0.4, zigzagAmp: 2 },
      { name: 'Green', hex: '#00FF00', wavelength: 530, refractionIndex: 1.519, angle: -0.05, zigzagFreq: 0.45, zigzagAmp: 1.5 },
      { name: 'Blue', hex: '#0000FF', wavelength: 470, refractionIndex: 1.522, angle: -0.02, zigzagFreq: 0.5, zigzagAmp: 1 },
      { name: 'Violet', hex: '#8B00FF', wavelength: 400, refractionIndex: 1.524, angle: 0.01, zigzagFreq: 0.55, zigzagAmp: 0.5 }
    ];
    
    // Assign colors based on vertical position, ensuring red is on top
    const normalizedPosition = (this.y % 60) / 60;  // Creates repeating pattern every 60 pixels
    const colorIndex = Math.floor(normalizedPosition * colors.length);
    const selectedColor = colors[colorIndex];
    
    this.color = selectedColor.hex;
    this.zigzagFrequency = selectedColor.zigzagFreq;
    this.zigzagAmplitude = selectedColor.zigzagAmp;
    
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