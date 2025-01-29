import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const engine = Matter.Engine.create();
const world = engine.world;

// Disable gravity as Newton's corpuscles weren't affected by it
engine.world.gravity.y = 0;

// Setup canvas size
function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Initialize objects
const lightSource = new LightSource(100, canvas.height / 2);
const prism = new Prism(canvas.width / 2, canvas.height / 2);
let particles = [];

// Controls
const intensitySlider = document.getElementById('intensitySlider');
const angleSlider = document.getElementById('angleSlider');
const resetBtn = document.getElementById('resetBtn');

// Export updateColorInfo function
export function updateColorInfo(colors) {
  const colorInfo = document.getElementById('color-info');
  colorInfo.innerHTML = colors.map(color => `
    <div class="color-item" style="border-left: 4px solid ${color.hex}">
      <strong>${color.name}</strong>
      <br>
      Wavelength: ${color.wavelength}nm
      <br>
      Refraction Index: ${color.refractionIndex.toFixed(3)}
    </div>
  `).join('');
}

function createParticles() {
  const intensity = intensitySlider.value / 100;
  const particleCount = Math.floor(intensity * 20);
  
  // Create particles in a more focused beam (Newton's ray concept)
  for (let i = 0; i < particleCount; i++) {
    const spreadAngle = Math.PI / 16; // Narrow beam
    const angle = -spreadAngle/2 + (Math.random() * spreadAngle);
    const particle = new ColorParticle(
      lightSource.x,
      lightSource.y + (Math.random() * 40 - 20), // Tighter spread
      'white'
    );
    // Set initial trajectory more precisely
    particle.velocity.x = particle.baseSpeed * Math.cos(angle);
    particle.velocity.y = particle.baseSpeed * Math.sin(angle);
    particles.push(particle);
  }
}

function update() {
  Matter.Engine.update(engine);
  
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw light source
  lightSource.draw(ctx);
  
  // Draw prism
  prism.angle = angleSlider.value * Math.PI / 180;
  prism.draw(ctx);
  
  // Update and draw particles
  particles = particles.filter(particle => {
    particle.update();
    
    // Check collision with prism
    if (prism.checkCollision(particle)) {
      particle.refract(prism.angle);
    }
    
    particle.draw(ctx);
    
    // Remove particles that are off screen
    return particle.isOnScreen(canvas.width, canvas.height);
  });
  
  // Create new particles
  if (Math.random() < 0.3) {
    createParticles();
  }
  
  requestAnimationFrame(update);
}

// Event listeners
resetBtn.addEventListener('click', () => {
  particles = [];
  prism.reset();
  angleSlider.value = 45;
});

// Make prism draggable
let isDragging = false;
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (prism.containsPoint(x, y)) {
    isDragging = true;
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (isDragging) {
    const rect = canvas.getBoundingClientRect();
    prism.x = e.clientX - rect.left;
    prism.y = e.clientY - rect.top;
  }
});

canvas.addEventListener('mouseup', () => {
  isDragging = false;
});

// Start simulation
update();