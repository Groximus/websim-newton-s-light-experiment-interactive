import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall } from './wall.js';
import { MirrorDome, RectangularMirror, TriangularMirror } from './mirror.js';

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

// Add resize handling for drag and drop
let previousWidth = canvas.width;
let previousHeight = canvas.height;
window.addEventListener('resize', () => {
  resizeCanvas();
  // Update all object positions relative to new canvas size
  const widthRatio = canvas.width / previousWidth;
  const heightRatio = canvas.height / previousHeight;
  
  lightSource.x *= widthRatio;
  lightSource.y *= heightRatio;
  
  prism.x *= widthRatio;
  prism.y *= heightRatio;
  
  wall.x *= widthRatio;
  wall.y *= heightRatio;
  
  mirrorDome.x *= widthRatio;
  mirrorDome.y *= heightRatio;
  
  rectangularMirror.x *= widthRatio;
  rectangularMirror.y *= heightRatio;
  
  segmentedWall.x *= widthRatio;
  segmentedWall.y *= heightRatio;
  
  triangularMirror.x *= widthRatio;
  triangularMirror.y *= heightRatio;
  
  previousWidth = canvas.width;
  previousHeight = canvas.height;
});

// Update mouse interaction to use canvas-relative coordinates
function getCanvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top) * scaleY
  };
}

// Initialize objects
const lightSource = new LightSource(50, canvas.height / 2);
const prism = new Prism(150, canvas.height / 2);
const wall = new Wall(canvas.width - 50, canvas.height / 2, 20, 200, 0);
const mirrorDome = new MirrorDome(canvas.width / 2, canvas.height - 100);
const rectangularMirror = new RectangularMirror(canvas.width - 100, canvas.height / 2+40);
const segmentedWall = new SegmentedWall(canvas.width - 90, canvas.height / 2);
const triangularMirror = new TriangularMirror(canvas.width - 200, canvas.height / 2 - 100);
let particles = [];

// Add light source visibility state
const elementVisibility = {
  lightSource: true,
  prism: true,
  wall: true,
  segmentedWall: true,
  rectMirror: true,
  mirrorDome: true,
  triangularMirror: true
};

// Connect element toggles to controls visibility
function setupElementToggles() {
  const toggleMap = {
    'lightSourceToggle': '.light-controls',
    'prismToggle': '.prism-controls',
    'wallToggle': '.wall-controls',
    'segmentedWallToggle': '.segmented-wall-controls',
    'rectMirrorToggle': '.rect-mirror-controls',
    'mirrorDomeToggle': '.mirror-dome-controls',
    'triangularMirrorToggle': '.triangular-mirror-controls'
  };

  // Set initial visibility based on checkbox states
  Object.entries(toggleMap).forEach(([toggleId, controlSelector]) => {
    const checkbox = document.getElementById(toggleId);
    const controls = document.querySelectorAll(controlSelector);
    controls.forEach(control => {
      control.classList.toggle('hidden', !checkbox.checked);
    });
  });

  // Add change listeners to checkboxes
  Object.entries(toggleMap).forEach(([toggleId, controlSelector]) => {
    const checkbox = document.getElementById(toggleId);
    checkbox.addEventListener('change', (e) => {
      const controls = document.querySelectorAll(controlSelector);
      controls.forEach(control => {
        control.classList.toggle('hidden', !e.target.checked);
      });
    });
  });
}

// Call this function after all DOM elements are loaded
setupElementToggles();

// Add light source toggle handler
const lightSourceToggle = document.getElementById('lightSourceToggle');
lightSourceToggle.addEventListener('change', (e) => {
  elementVisibility.lightSource = e.target.checked;
});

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
const trailToggle = document.getElementById('trailToggle');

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
  if (!trailToggle.checked) {
    // Clear the entire trail canvas if trails are disabled
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    return;
  }
  // Original trail fade logic
  trailCtx.fillStyle = 'rgba(0, 0, 0, 0.05)';
  trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
}

// Elements menu toggle
const elementsBtn = document.getElementById('elementsBtn');
const elementsMenu = document.getElementById('elementsMenu');

// Element toggles
const prismToggle = document.getElementById('prismToggle');
const wallToggle = document.getElementById('wallToggle');
const segmentedWallToggle = document.getElementById('segmentedWallToggle');
const rectMirrorToggle = document.getElementById('rectMirrorToggle');
const mirrorDomeToggle = document.getElementById('mirrorDomeToggle');
const triangularMirrorToggle = document.getElementById('triangularMirrorToggle');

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

triangularMirrorToggle.addEventListener('change', (e) => {
  elementVisibility.triangularMirror = e.target.checked;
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
  if (elementVisibility.lightSource) {
    lightSource.draw(ctx);
  }
  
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
  
  if (elementVisibility.triangularMirror) {
    triangularMirror.angle = triangularMirrorAngleSlider.value;
    triangularMirror.draw(ctx);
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
    
    // Check collision with triangular mirror if visible
    if (elementVisibility.triangularMirror && triangularMirror.checkCollision(particle)) {
      const result = triangularMirror.reflect(particle);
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
    
    // Only draw trails if enabled
    if (trailToggle.checked) {
      trailCtx.save();
      trailCtx.globalAlpha = 0.3; 
      trailCtx.globalCompositeOperation = 'source-over';
      trailCtx.beginPath();
      trailCtx.arc(particle.x, particle.y, 1.5, 0, Math.PI * 2);
      trailCtx.fillStyle = particle.color;
      trailCtx.fill();
      trailCtx.restore();
    }
    
    // Draw particle on main canvas
    particle.draw(ctx);
    
    // Remove particles that are off screen
    return particle.isOnScreen(canvas.width, canvas.height);
  });
  
  // Add the new colored particles
  particles.push(...newParticles);
  
  // Update particles only if light source is visible
  if (elementVisibility.lightSource && Math.random() < 0.95) {
    createParticles();
  }

  requestAnimationFrame(update);
}

// Event listeners
resetBtn.addEventListener('click', () => {
  particles = [];
  prism.x = 300;
  prism.y = canvas.height / 2;
  angleSlider.value = 45;
  mirrorAngleSlider.value = 0; 
  rectMirrorAngleSlider.value = 0;
  trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
});

let isDraggingPrism = false;
let isDraggingLight = false;
let isDraggingWall = false;
let isDraggingMirror = false;
let isDraggingRectMirror = false;
let isDraggingSegmentedWall = false;
let isDraggingTriangularMirror = false;
let dragOffset = { x: 0, y: 0 };

canvas.addEventListener('mousedown', (e) => {
  const point = getCanvasPoint(e);
  
  if (elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
    isDraggingPrism = true;
    dragOffset.x = point.x - prism.x;
    dragOffset.y = point.y - prism.y;
  }
  
  if (elementVisibility.lightSource) {
    const dx = point.x - lightSource.x;
    const dy = point.y - lightSource.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < lightSource.radius * 2) {
      isDraggingLight = true;
      dragOffset.x = point.x - lightSource.x;
      dragOffset.y = point.y - lightSource.y;
    }
  }
  
  if (elementVisibility.wall && wall.containsPoint(point.x, point.y)) {
    isDraggingWall = true;
    dragOffset.x = point.x - wall.x;
    dragOffset.y = point.y - wall.y;
  }
  
  if (elementVisibility.mirrorDome && mirrorDome.containsPoint(point.x, point.y)) {
    isDraggingMirror = true;
    dragOffset.x = point.x - mirrorDome.x;
    dragOffset.y = point.y - mirrorDome.y;
  }
  
  if (elementVisibility.rectMirror && rectangularMirror.containsPoint(point.x, point.y)) {
    isDraggingRectMirror = true;
    dragOffset.x = point.x - rectangularMirror.x;
    dragOffset.y = point.y - rectangularMirror.y;
  }
  
  if (elementVisibility.segmentedWall && segmentedWall.containsPoint(point.x, point.y)) {
    isDraggingSegmentedWall = true;
    dragOffset.x = point.x - segmentedWall.x;
    dragOffset.y = point.y - segmentedWall.y;
  }
  
  if (elementVisibility.triangularMirror && triangularMirror.containsPoint(point.x, point.y)) {
    isDraggingTriangularMirror = true;
    dragOffset.x = point.x - triangularMirror.x;
    dragOffset.y = point.y - triangularMirror.y;
  }
  
  updateCursor(point.x, point.y);
});

// Update the cursor function to respect visibility
function updateCursor(x, y) {
  const isPrismHovered = elementVisibility.prism && prism.containsPoint(x, y);
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const isLightHovered = elementVisibility.lightSource && Math.sqrt(dx * dx + dy * dy) < lightSource.radius * 2;
  const isWallHovered = elementVisibility.wall && wall.containsPoint(x, y);
  const isMirrorHovered = elementVisibility.mirrorDome && mirrorDome.containsPoint(x, y);
  const isRectMirrorHovered = elementVisibility.rectMirror && rectangularMirror.containsPoint(x, y);
  const isSegmentedWallHovered = elementVisibility.segmentedWall && segmentedWall.containsPoint(x, y);
  const isTriangularMirrorHovered = elementVisibility.triangularMirror && triangularMirror.containsPoint(x, y);
  
  if (isDraggingPrism || isDraggingLight || isDraggingWall || isDraggingMirror || isDraggingRectMirror || isDraggingSegmentedWall || isDraggingTriangularMirror) {
    canvas.style.cursor = 'grabbing';
  } else if (isPrismHovered || isLightHovered || isWallHovered || isMirrorHovered || isRectMirrorHovered || isSegmentedWallHovered || isTriangularMirrorHovered) {
    canvas.style.cursor = 'grab';
  } else {
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('mousemove', (e) => {
  const point = getCanvasPoint(e);
  
  if (isDraggingPrism) {
    prism.x = point.x - dragOffset.x;
    prism.y = point.y - dragOffset.y;
    prism.x = Math.max(prism.size, Math.min(canvas.width - prism.size, prism.x));
    prism.y = Math.max(prism.size, Math.min(canvas.height - prism.size, prism.y));
  }
  
  if (isDraggingLight) {
    lightSource.x = point.x - dragOffset.x;
    lightSource.y = point.y - dragOffset.y;
    lightSource.x = Math.max(lightSource.radius, Math.min(canvas.width - lightSource.radius, lightSource.x));
    lightSource.y = Math.max(lightSource.radius, Math.min(canvas.height - lightSource.radius, lightSource.y));
  }
  
  if (isDraggingWall) {
    wall.x = point.x - dragOffset.x;
    wall.y = point.y - dragOffset.y;
    wall.x = Math.max(wall.width/2, Math.min(canvas.width - wall.width/2, wall.x));
    wall.y = Math.max(wall.height/2, Math.min(canvas.height - wall.height/2, wall.y));
  }
  
  if (isDraggingMirror) {
    mirrorDome.x = point.x - dragOffset.x;
    mirrorDome.y = point.y - dragOffset.y;
    mirrorDome.x = Math.max(mirrorDome.radius, Math.min(canvas.width - mirrorDome.radius, mirrorDome.x));
    mirrorDome.y = Math.max(mirrorDome.radius, Math.min(canvas.height - mirrorDome.radius, mirrorDome.y));
  }
  
  if (isDraggingRectMirror) {
    rectangularMirror.x = point.x - dragOffset.x;
    rectangularMirror.y = point.y - dragOffset.y;
    rectangularMirror.x = Math.max(rectangularMirror.width/2, Math.min(canvas.width - rectangularMirror.width/2, rectangularMirror.x));
    rectangularMirror.y = Math.max(rectangularMirror.height/2, Math.min(canvas.height - rectangularMirror.height/2, rectangularMirror.y));
  }
  
  if (isDraggingSegmentedWall) {
    segmentedWall.x = point.x - dragOffset.x;
    segmentedWall.y = point.y - dragOffset.y;
    const totalHeight = segmentedWall.segmentHeight * 3 + segmentedWall.spacing * 2;
    segmentedWall.x = Math.max(segmentedWall.segmentWidth/2, Math.min(canvas.width - segmentedWall.segmentWidth/2, segmentedWall.x));
    segmentedWall.y = Math.max(totalHeight/2, Math.min(canvas.height - totalHeight/2, segmentedWall.y));
  }
  
  if (isDraggingTriangularMirror) {
    triangularMirror.x = point.x - dragOffset.x;
    triangularMirror.y = point.y - dragOffset.y;
    triangularMirror.x = Math.max(triangularMirror.size/2, Math.min(canvas.width - triangularMirror.size/2, triangularMirror.x));
    triangularMirror.y = Math.max(triangularMirror.size/2, Math.min(canvas.height - triangularMirror.size/2, triangularMirror.y));
  }
  
  updateCursor(point.x, point.y);
});

canvas.addEventListener('mouseup', () => {
  isDraggingPrism = false;
  isDraggingLight = false;
  isDraggingWall = false;
  isDraggingMirror = false;
  isDraggingRectMirror = false;
  isDraggingSegmentedWall = false;
  isDraggingTriangularMirror = false;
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
  isDraggingTriangularMirror = false;
  canvas.style.cursor = 'default';
});

// Start simulation
update();