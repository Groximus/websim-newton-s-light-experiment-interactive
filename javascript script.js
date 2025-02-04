// Inside the LightSource class, add a color property
export class LightSource {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 20;
    this.angle = 0;
    this.color = 'white';  // Add this line
  }
  
  // Update the draw method to show selected color
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);  
    
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color === 'white' ? '#FFD700' : this.color; // Use selected color
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.lineTo(this.radius * 2, 0);
    ctx.strokeStyle = this.color === 'white' ? '#FFD700' : this.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    
    const gradient = ctx.createRadialGradient(
      0, 0, this.radius,
      0, 0, this.radius * 2
    );
    const gradientColor = this.color === 'white' ? 'rgba(255, 215, 0, ' : `${this.color.slice(0, -1)}, `;
    gradient.addColorStop(0, gradientColor + '0.3)');
    gradient.addColorStop(1, gradientColor + '0)');
    
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.restore();
  }
}

// Update the createParticles function to use the light source color
function createParticles(source, intensitySlider, speedSlider, angleSlider) {
  const intensity = intensitySlider ? intensitySlider.value / 100 * 5 : 0.15;
  const particleCount = Math.floor(intensity * 3);
  const baseSpeed = speedSlider ? speedSlider.value / 20 : 4.5;
  const lightAngle = angleSlider ? (angleSlider.value * Math.PI) / 180 : 0;

  // Get height slider value
  const heightSlider = document.querySelector(`#${source === lightSource ? 'light' : source === lightSource2 ? 'light2' : 'light3'}Controls .height-slider`);
  const height = heightSlider ? heightSlider.value : 45;

  for (let i = 0; i < particleCount; i++) {
    const speedVariation = baseSpeed * 0.2;
    const randomSpeed = baseSpeed + (Math.random() * speedVariation * 2 - speedVariation);

    // Calculate spread based on height value and maintain it during rotation
    const spreadAngle = (Math.random() * height - height / 2) / 100;
    const finalAngle = lightAngle + spreadAngle;
    
    const offset = Math.cos(spreadAngle) * source.radius;

    const particle = new ColorParticle(
      source.x + offset * Math.cos(lightAngle + Math.PI/2),
      source.y + offset * Math.sin(lightAngle + Math.PI/2),
      source.color,
      randomSpeed
    );

    // If not white, set as refracted
    if (source.color !== 'white') {
      particle.isRefracted = true;
    }

    particle.velocity.x = randomSpeed * Math.cos(finalAngle);
    particle.velocity.y = randomSpeed * Math.sin(finalAngle);

    particles.push(particle);
  }
}

// Add event listeners for color selectors
function initializeControls() {
  // ... existing initialization code ...

  // Add color selector handlers
  const colorSelectors = document.querySelectorAll('.color-selector');
  colorSelectors.forEach(selector => {
    selector.addEventListener('change', (e) => {
      const controls = e.target.closest('.popup-controls');
      if (controls) {
        if (controls.id === 'lightControls') {
          lightSource.color = e.target.value;
        } else if (controls.id === 'light2Controls') {
          lightSource2.color = e.target.value;
        } else if (controls.id === 'light3Controls') {
          lightSource3.color = e.target.value;
        }
      }
    });
  });

  // ... rest of initialization code ...
}