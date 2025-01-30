import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall } from './wall.js';
import { MirrorDome, RectangularMirror } from './mirror.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const trailCanvas = document.createElement('canvas');
const trailCtx = trailCanvas.getContext('2d');
const engine = Matter.Engine.create();
const world = engine.world;

// Disable world gravity (we'll handle it per particle)
engine.world.gravity.y = 0;

// Setup canvas size
function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
  trailCanvas.width = canvas.width;
  trailCanvas.height = canvas.height;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Initialize objects with viewport-friendly positions
const lightSource = new LightSource(100, canvas.height / 2);
const prism = new Prism(canvas.width / 3, canvas.height / 2);
const wall = new Wall(canvas.width - 100, canvas.height / 3, 20, 200, 0);
const mirrorDome = new MirrorDome(canvas.width / 2, canvas.height - 150);
const rectangularMirror = new RectangularMirror(canvas.width / 2, canvas.height / 3);
const segmentedWall = new SegmentedWall(canvas.width - 300, canvas.height / 2);
let particles = [];

// Controls
const intensitySlider = document.getElementById('intensitySlider');
const angleSlider = document.getElementById('angleSlider');
const speedSlider = document.getElementById('speedSlider');
const wallAngleSlider = document.getElementById('wallAngleSlider');
const mirrorAngleSlider = document.getElementById('mirrorAngleSlider');
const rectMirrorAngleSlider = document.getElementById('rectMirrorAngleSlider');
const segmentedWallAngleSlider = document.getElementById('segmentedWallAngleSlider');
const resetBtn = document.getElementById('resetBtn');
const lightAngleSlider = document.getElementById('lightAngleSlider');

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
      <br>
      Gravity: ${color.gravity.toFixed(3)}
    </div>
  `).join('');
}

let lightAngle = 0;

function createParticles() {
  const intensity = (intensitySlider.value / 100) * 5; 
  const particleCount = Math.floor(intensity * 3);
  const baseSpeed = speedSlider.value / 20;
  
  // Get the current light angle in radians
  lightAngle = (lightAngleSlider.value * Math.PI) / 180;
  
  for (let i = 0; i < particleCount; i++) {
    // Add random variation to speed (±20% of base speed)
    const speedVariation = baseSpeed * 0.2; 
    const randomSpeed = baseSpeed + (Math.random() * speedVariation * 2 - speedVariation);
    
    const particle = new ColorParticle(
      lightSource.x,
      lightSource.y + (Math.random() * 45 - 23),
      'white',
      randomSpeed
    );
    
    // Set initial velocity based on light angle
    particle.velocity.x = randomSpeed * Math.cos(lightAngle);
    particle.velocity.y = randomSpeed * Math.sin(lightAngle);
    
    particles.push(particle);
  }
}

function fadeTrails() {
  // Reduce trail fade rate for more persistent trails
  trailCtx.fillStyle = 'rgba(0, 0, 0, 0.05)'; 
  trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
}

// Add element visibility state
const elementVisibility = {
  prism: true,
  wall: true,
  segmentedWall: true,
  rectMirror: true,
  mirrorDome: true
};

// Elements menu toggle
const elementsBtn = document.getElementById('elementsBtn');
const elementsMenu = document.getElementById('elementsMenu');

// Element toggles
const prismToggle = document.getElementById('prismToggle');
const wallToggle = document.getElementById('wallToggle');
const segmentedWallToggle = document.getElementById('segmentedWallToggle');
const rectMirrorToggle = document.getElementById('rectMirrorToggle');
const mirrorDomeToggle = document.getElementById('mirrorDomeToggle');

// Toggle elements menu
elementsBtn.addEventListener('click', () => {
  elementsMenu.classList.toggle('hidden');
});

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  if (!elementsMenu.contains(e.target) && !elementsBtn.contains(e.target)) {
    elementsMenu.classList.add('hidden');
  }
});

// Element toggle handlers
prismToggle.addEventListener('change', (e) => {
  elementVisibility.prism = e.target.checked;
});

wallToggle.addEventListener('change', (e) => {
  elementVisibility.wall = e.target.checked;
});

segmentedWallToggle.addEventListener('change', (e) => {
  elementVisibility.segmentedWall = e.target.checked;
});

rectMirrorToggle.addEventListener('change', (e) => {
  elementVisibility.rectMirror = e.target.checked;
});

mirrorDomeToggle.addEventListener('change', (e) => {
  elementVisibility.mirrorDome = e.target.checked;
});

function update() {
  Matter.Engine.update(engine);
  
  // Clear main canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Fade trails
  fadeTrails();
  
  // Draw trails canvas onto main canvas
  ctx.drawImage(trailCanvas, 0, 0);
  
  // Draw objects based on visibility
  lightSource.draw(ctx);
  
  if (elementVisibility.prism) {
    prism.angle = angleSlider.value * Math.PI / 180;
    prism.draw(ctx);
  }
  
  if (elementVisibility.wall) {
    wall.angle = wallAngleSlider.value;
    wall.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome) {
    mirrorDome.angle = mirrorAngleSlider.value; 
    mirrorDome.draw(ctx);
  }
  
  if (elementVisibility.rectMirror) {
    rectangularMirror.angle = rectMirrorAngleSlider.value;
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall) {
    segmentedWall.angle = segmentedWallAngleSlider.value;
    segmentedWall.draw(ctx);
  }
  
  // Update particles speed from slider
  const newSpeed = speedSlider.value / 20;
  
  // Sort particles by z-index before drawing
  particles.sort((a, b) => a.zIndex - b.zIndex);
  
  // Update and draw particles
  let newParticles = [];
  particles = particles.filter(particle => {
    particle.update();
    particle.speed = newSpeed;
    
    // Check collision with prism if visible
    if (elementVisibility.prism && prism.checkCollision(particle)) {
      const clonedParticles = particle.refract(prism.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    // Check collision with mirror dome if visible
    if (elementVisibility.mirrorDome && mirrorDome.checkCollision(particle)) {
      const result = mirrorDome.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        updateColorInfo(result.colors);
        return false;
      }
    }
    
    // Check collision with rectangular mirror if visible
    if (elementVisibility.rectMirror && rectangularMirror.checkCollision(particle)) {
      const result = rectangularMirror.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.isRefracted = true;
          clonedParticle.gravity = colorInfo.gravity;
          
          const baseAngle = Math.atan2(result.velocity.y, result.velocity.x);
          const finalAngle = baseAngle + colorInfo.angle;
          
          clonedParticle.velocity.x = result.speed * Math.cos(finalAngle);
          clonedParticle.velocity.y = result.speed * Math.sin(finalAngle);
          
          newParticles.push(clonedParticle);
        });
        
        updateColorInfo(result.colors);
        return false;
      }
    }
    
    // Check collision with wall if visible
    if (elementVisibility.wall && wall.checkCollision(particle)) {
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    // Check collision with segmented wall if visible
    if (elementVisibility.segmentedWall && segmentedWall.checkCollision(particle)) {
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }

    // Handle fading out
    if (particle.isFading) {
      const elapsed = performance.now() - particle.fadeStartTime;
      if (elapsed >= 500) {
        return false; // Remove particle
      } else {
        particle.opacity = 1 - elapsed / 500;
      }
    }
    
    // Draw trail on trail canvas with larger particle size and respect z-index
    trailCtx.save();
    trailCtx.globalAlpha = 0.3; 
    trailCtx.globalCompositeOperation = 'source-over';
    trailCtx.beginPath();
    trailCtx.arc(particle.x, particle.y, 1.5, 0, Math.PI * 2);
    trailCtx.fillStyle = particle.color;
    trailCtx.fill();
    trailCtx.restore();
    
    // Draw particle on main canvas
    particle.draw(ctx);
    
    // Remove particles that are off screen
    return particle.isOnScreen(canvas.width, canvas.height);
  });
  
  // Add the new colored particles
  particles.push(...newParticles);
  
  // Create particles more frequently
  if (Math.random() < 0.95) { 
    createParticles();
  }

  requestAnimationFrame(update);
}

// Event listeners
resetBtn.addEventListener('click', () => {
  particles = [];
  // Reset positions to initial viewport-friendly positions
  prism.x = canvas.width / 3;
  prism.y = canvas.height / 2;
  lightSource.x = 100;
  lightSource.y = canvas.height / 2;
  wall.x = canvas.width - 100;
  wall.y = canvas.height / 3;
  mirrorDome.x = canvas.width / 2;
  mirrorDome.y = canvas.height - 150;
  rectangularMirror.x = canvas.width / 2;
  rectangularMirror.y = canvas.height / 3;
  segmentedWall.x = canvas.width - 300;
  segmentedWall.y = canvas.height / 2;
  
  // Reset angles
  angleSlider.value = 45;
  mirrorAngleSlider.value = 0; 
  rectMirrorAngleSlider.value = 0;
  wallAngleSlider.value = 0;
  segmentedWallAngleSlider.value = 0;
  lightAngleSlider.value = 0;
  
  trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
});

let isDraggingPrism = false;
let isDraggingLight = false;
let isDraggingWall = false;
let isDraggingMirror = false;
let isDraggingRectMirror = false;
let isDraggingSegmentedWall = false;
let dragOffset = { x: 0, y: 0 };

// Modify the mouse interaction to respect visibility
canvas.addEventListener('mousedown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (elementVisibility.prism && prism.containsPoint(x, y)) {
    isDraggingPrism = true;
    dragOffset.x = x - prism.x;
    dragOffset.y = y - prism.y;
  }
  
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  if (distance < lightSource.radius * 2) {
    isDraggingLight = true;
    dragOffset.x = x - lightSource.x;
    dragOffset.y = y - lightSource.y;
  }
  
  if (elementVisibility.wall && wall.containsPoint(x, y)) {
    isDraggingWall = true;
    dragOffset.x = x - wall.x;
    dragOffset.y = y - wall.y;
  }
  
  if (elementVisibility.mirrorDome && mirrorDome.containsPoint(x, y)) {
    isDraggingMirror = true;
    dragOffset.x = x - mirrorDome.x;
    dragOffset.y = y - mirrorDome.y;
  }
  
  if (elementVisibility.rectMirror && rectangularMirror.containsPoint(x, y)) {
    isDraggingRectMirror = true;
    dragOffset.x = x - rectangularMirror.x;
    dragOffset.y = y - rectangularMirror.y;
  }
  
  if (elementVisibility.segmentedWall && segmentedWall.containsPoint(x, y)) {
    isDraggingSegmentedWall = true;
    dragOffset.x = x - segmentedWall.x;
    dragOffset.y = y - segmentedWall.y;
  }
  
  updateCursor(x, y);
});

// Update the cursor function to respect visibility
function updateCursor(x, y) {
  const isPrismHovered = elementVisibility.prism && prism.containsPoint(x, y);
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const isLightHovered = Math.sqrt(dx * dx + dy * dy) < lightSource.radius * 2;
  const isWallHovered = elementVisibility.wall && wall.containsPoint(x, y);
  const isMirrorHovered = elementVisibility.mirrorDome && mirrorDome.containsPoint(x, y);
  const isRectMirrorHovered = elementVisibility.rectMirror && rectangularMirror.containsPoint(x, y);
  const isSegmentedWallHovered = elementVisibility.segmentedWall && segmentedWall.containsPoint(x, y);
  
  if (isDraggingPrism || isDraggingLight || isDraggingWall || isDraggingMirror || isDraggingRectMirror || isDraggingSegmentedWall) {
    canvas.style.cursor = 'grabbing';
  } else if (isPrismHovered || isLightHovered || isWallHovered || isMirrorHovered || isRectMirrorHovered || isSegmentedWallHovered) {
    canvas.style.cursor = 'grab';
  } else {
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (isDraggingPrism) {
    prism.x = x - dragOffset.x;
    prism.y = y - dragOffset.y;
    
    // Keep prism within canvas bounds
    prism.x = Math.max(prism.size, Math.min(canvas.width - prism.size, prism.x));
    prism.y = Math.max(prism.size, Math.min(canvas.height - prism.size, prism.y));
  }
  
  if (isDraggingLight) {
    lightSource.x = x - dragOffset.x;
    lightSource.y = y - dragOffset.y;
    
    // Keep light source within canvas bounds
    lightSource.x = Math.max(lightSource.radius, Math.min(canvas.width - lightSource.radius, lightSource.x));
    lightSource.y = Math.max(lightSource.radius, Math.min(canvas.height - lightSource.radius, lightSource.y));
  }
  
  if (isDraggingWall) {
    wall.x = x - dragOffset.x;
    wall.y = y - dragOffset.y;
    
    // Keep wall within canvas bounds
    wall.x = Math.max(wall.width, Math.min(canvas.width - wall.width, wall.x));
    wall.y = Math.max(wall.height, Math.min(canvas.height - wall.height, wall.y));
  }
  
  if (isDraggingMirror) {
    mirrorDome.x = x - dragOffset.x;
    mirrorDome.y = y - dragOffset.y;
    
    // Keep mirror dome within canvas bounds
    mirrorDome.x = Math.max(mirrorDome.radius, Math.min(canvas.width - mirrorDome.radius, mirrorDome.x));
    mirrorDome.y = Math.max(0, Math.min(canvas.height, mirrorDome.y));
  }
  
  if (isDraggingRectMirror) {
    rectangularMirror.x = x - dragOffset.x;
    rectangularMirror.y = y - dragOffset.y;
    
    // Keep rectangular mirror within canvas bounds
    rectangularMirror.x = Math.max(rectangularMirror.width/2, Math.min(canvas.width - rectangularMirror.width/2, rectangularMirror.x));
    rectangularMirror.y = Math.max(rectangularMirror.height/2, Math.min(canvas.height - rectangularMirror.height/2, rectangularMirror.y));
  }
  
  if (isDraggingSegmentedWall) {
    segmentedWall.x = x - dragOffset.x;
    segmentedWall.y = y - dragOffset.y;
    
    // Keep segmented wall within canvas bounds
    const totalHeight = segmentedWall.segmentHeight * 3 + segmentedWall.spacing * 2;
    segmentedWall.x = Math.max(segmentedWall.segmentWidth/2, Math.min(canvas.width - segmentedWall.segmentWidth/2, segmentedWall.x));
    segmentedWall.y = Math.max(totalHeight/2, Math.min(canvas.height - totalHeight/2, segmentedWall.y));
  }
  
  updateCursor(x, y);
});

canvas.addEventListener('mouseup', () => {
  isDraggingPrism = false;
  isDraggingLight = false;
  isDraggingWall = false;
  isDraggingMirror = false;
  isDraggingRectMirror = false;
  isDraggingSegmentedWall = false;
  updateCursor(0, 0);
});

// Add event listener for mouse leaving canvas
canvas.addEventListener('mouseleave', () => {
  isDraggingPrism = false;
  isDraggingLight = false;
  isDraggingWall = false;
  isDraggingMirror = false;
  isDraggingRectMirror = false;
  isDraggingSegmentedWall = false;
  canvas.style.cursor = 'default';
});

// Start simulation
update();