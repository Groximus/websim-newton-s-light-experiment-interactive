import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall, ColoredWall } from './wall.js';
import { MirrorDome, RectangularMirror, TriangularMirror } from './mirror.js';
import { MagnifyingGlass } from './magnifyingGlass.js';
import { WaterTube } from './waterTube.js';
import { SpinningCircle } from './spinningCircle.js';
import { TintedGlass } from './tintedGlass.js';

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
  
  lightSource2.x *= widthRatio;
  lightSource2.y *= heightRatio;
  
  lightSource3.x *= widthRatio;
  lightSource3.y *= heightRatio;
  
  prism.x *= widthRatio;
  prism.y *= heightRatio;
  
  prism2.x *= widthRatio;
  prism2.y *= heightRatio;
  
  prism3.x *= widthRatio;
  prism3.y *= heightRatio;
  
  wall.x *= widthRatio;
  wall.y *= heightRatio;
  
  wall2.x *= widthRatio;
  wall2.y *= heightRatio;
  
  wall3.x *= widthRatio;
  wall3.y *= heightRatio;
  
  mirrorDome.x *= widthRatio;
  mirrorDome.y *= heightRatio;
  
  mirrorDome2.x *= widthRatio;
  mirrorDome2.y *= heightRatio;
  
  mirrorDome3.x *= widthRatio;
  mirrorDome3.y *= heightRatio;
  
  rectangularMirror.x *= widthRatio;
  rectangularMirror.y *= heightRatio;
  
  rectangularMirror2.x *= widthRatio;
  rectangularMirror2.y *= heightRatio;
  
  rectangularMirror3.x *= widthRatio;
  rectangularMirror3.y *= heightRatio;
  
  segmentedWall.x *= widthRatio;
  segmentedWall.y *= heightRatio;
  
  segmentedWall2.x *= widthRatio;
  segmentedWall2.y *= heightRatio;
  
  segmentedWall3.x *= widthRatio;
  segmentedWall3.y *= heightRatio;
  
  triangularMirror.x *= widthRatio;
  triangularMirror.y *= heightRatio;
  
  triangularMirror2.x *= widthRatio;
  triangularMirror2.y *= heightRatio;
  
  triangularMirror3.x *= widthRatio;
  triangularMirror3.y *= heightRatio;
  
  coloredWall.x *= widthRatio;
  coloredWall.y *= heightRatio;
  coloredWall2.x *= widthRatio;
  coloredWall2.y *= heightRatio;
  coloredWall3.x *= widthRatio;
  coloredWall3.y *= heightRatio;
  
  magnifyingGlass.x *= widthRatio;
  magnifyingGlass.y *= heightRatio;
  magnifyingGlass2.x *= widthRatio;
  magnifyingGlass2.y *= heightRatio;
  magnifyingGlass3.x *= widthRatio;
  magnifyingGlass3.y *= heightRatio;
  
  waterTube.x *= widthRatio;
  waterTube.y *= heightRatio;

  waterTube2.x *= widthRatio;
  waterTube2.y *= heightRatio;

  waterTube3.x *= widthRatio;
  waterTube3.y *= heightRatio;
  
  spinningCircle.x *= widthRatio;
  spinningCircle.y *= heightRatio;
  spinningCircle2.x *= widthRatio;
  spinningCircle2.y *= heightRatio;
  spinningCircle3.x *= widthRatio;
  spinningCircle3.y *= heightRatio;

  tintedGlass.x *= widthRatio;
  tintedGlass.y *= heightRatio;
  tintedGlass2.x *= widthRatio;
  tintedGlass2.y *= heightRatio;
  tintedGlass3.x *= widthRatio;
  tintedGlass3.y *= heightRatio;
  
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

// Initialize objects and their duplicates
const lightSource = new LightSource(10, canvas.height / 2);
const lightSource2 = new LightSource(50, canvas.height / 3);
const lightSource3 = new LightSource(90, canvas.height / 4);
const prism = new Prism(850, canvas.height / 2);
const prism2 = new Prism(150, canvas.height / 3);
const prism3 = new Prism(250, canvas.height / 4);
const wall = new Wall(canvas.width - 20, canvas.height / 2, 20, 200, 0);
const wall2 = new Wall(canvas.width - 50, canvas.height / 3, 20, 200, 0);
const wall3 = new Wall(canvas.width - 80, canvas.height / 4, 20, 200, 0);
const mirrorDome = new MirrorDome(canvas.width / 2, canvas.height - 100);
const mirrorDome2 = new MirrorDome(canvas.width / 2, canvas.height - 200);
const mirrorDome3 = new MirrorDome(canvas.width / 2, canvas.height - 300);
const rectangularMirror = new RectangularMirror(canvas.width - 500, canvas.height / 2+40);
const rectangularMirror2 = new RectangularMirror(canvas.width - 100, canvas.height / 3+40);
const rectangularMirror3 = new RectangularMirror(canvas.width - 300, canvas.height / 4+40);
const segmentedWall = new SegmentedWall(canvas.width - 90, canvas.height / 2 + 150); 
const segmentedWall2 = new SegmentedWall(canvas.width - 90, canvas.height / 3);
const segmentedWall3 = new SegmentedWall(canvas.width - 90, canvas.height / 4); 
const triangularMirror = new TriangularMirror(canvas.width - 200, canvas.height / 2 - 150);
const triangularMirror2 = new TriangularMirror(canvas.width - 200, canvas.height / 3 - 100);
const triangularMirror3 = new TriangularMirror(canvas.width - 200, canvas.height / 4 - 150);
const coloredWall = new ColoredWall(canvas.width - 150, canvas.height / 2 - 170);
coloredWall.brightness = 0.2; // Set initial brightness to 20%
const coloredWall2 = new ColoredWall(canvas.width - 150, canvas.height / 3 - 50);
coloredWall2.brightness = 0.2;
const coloredWall3 = new ColoredWall(canvas.width - 150, canvas.height / 4 - 170);
coloredWall3.brightness = 0.2;
const magnifyingGlass = new MagnifyingGlass(canvas.width - 550, canvas.height / 3 - 50);
const magnifyingGlass2 = new MagnifyingGlass(canvas.width - 450, canvas.height / 3 - 50);
const magnifyingGlass3 = new MagnifyingGlass(canvas.width - 350, canvas.height / 4 - 50);
const waterTube = new WaterTube(400, canvas.height / 2);
const waterTube2 = new WaterTube(600, canvas.height / 2);
const waterTube3 = new WaterTube(800, canvas.height / 2);
const spinningCircle = new SpinningCircle(canvas.width - 300, canvas.height / 2);
const spinningCircle2 = new SpinningCircle(canvas.width - 450, canvas.height / 3);
const spinningCircle3 = new SpinningCircle(canvas.width - 600, canvas.height / 4);
const tintedGlass = new TintedGlass(300, canvas.height / 2);
const tintedGlass2 = new TintedGlass(400, canvas.height / 3);
const tintedGlass3 = new TintedGlass(500, canvas.height / 4);
let particles = [];

// Helper function to check if a point is near a light source
function isNearLight(point, lightSource) {
  const dx = point.x - lightSource.x;
  const dy = point.y - lightSource.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < lightSource.radius * 2;
}

// Initialize dragging variables
let isDraggingPrism = false;
let isDraggingPrism2 = false;
let isDraggingPrism3 = false;
let isDraggingLight = false;
let isDraggingLight2 = false;
let isDraggingLight3 = false;
let isDraggingWall = false;
let isDraggingWall2 = false;
let isDraggingWall3 = false;
let isDraggingMirror = false;
let isDraggingMirror2 = false;
let isDraggingMirror3 = false;
let isDraggingRectangularMirror = false;
let isDraggingRectangularMirror2 = false;
let isDraggingRectangularMirror3 = false;
let isDraggingSegmentedWall = false;
let isDraggingSegmentedWall2 = false;
let isDraggingSegmentedWall3 = false;
let isDraggingTriangularMirror = false;
let isDraggingTriangularMirror2 = false;
let isDraggingTriangularMirror3 = false;
let isDraggingColoredWall = false;
let isDraggingColoredWall2 = false;
let isDraggingColoredWall3 = false;
let isDraggingMagnifyingGlass = false;
let isDraggingMagnifyingGlass2 = false;
let isDraggingMagnifyingGlass3 = false;
let isDraggingWaterTube = false;
let isDraggingWaterTube2 = false;
let isDraggingWaterTube3 = false;
let isDraggingSpinningCircle = false;
let isDraggingSpinningCircle2 = false;
let isDraggingSpinningCircle3 = false;
let isDraggingTintedGlass = false;
let isDraggingTintedGlass2 = false;
let isDraggingTintedGlass3 = false;
let dragOffset = { x: 0, y: 0 };
let activeControls = null;
let selectedElement = null;

let isDragging = false;
let mouseDownTime = 0;
const CLICK_THRESHOLD = 200; // ms to distinguish click from drag

// Initialize visibility state for all elements including duplicates
const elementVisibility = {
  lightSource: true,
  lightSource2: false,
  lightSource3: false,
  prism: true,
  prism2: false,
  prism3: false,
  wall: true,
  wall2: false,
  wall3: false,
  segmentedWall: true,
  segmentedWall2: false,
  segmentedWall3: false,
  rectangularMirror: true,
  rectangularMirror2: false,
  rectangularMirror3: false,
  mirrorDome: true,
  mirrorDome2: false,
  mirrorDome3: false,
  triangularMirror: true,
  triangularMirror2: false,
  triangularMirror3: false,
  coloredWall: true,
  coloredWall2: false,
  coloredWall3: false,
  magnifyingGlass: true,
  magnifyingGlass2: false,
  magnifyingGlass3: false,
  waterTube: false,
  waterTube2: false,
  waterTube3: false,
  spinningCircle: true,
  spinningCircle2: false,
  spinningCircle3: false,
  tintedGlass: false,
  tintedGlass2: false,
  tintedGlass3: false
};

// Initialize controls panels with null checks
const elementControls = {
  light: document.querySelector('#lightControls'),
  light2: document.querySelector('#light2Controls'),
  light3: document.querySelector('#light3Controls'),
  prism: document.querySelector('#prismControls'),
  prism2: document.querySelector('#prism2Controls'),
  prism3: document.querySelector('#prism3Controls'),
  wall: document.querySelector('#wallControls'),
  wall2: document.querySelector('#wall2Controls'),
  wall3: document.querySelector('#wall3Controls'),
  mirrorDome: document.querySelector('#mirrorDomeControls'),
  mirrorDome2: document.querySelector('#mirrorDome2Controls'),
  mirrorDome3: document.querySelector('#mirrorDome3Controls'),
  rectangularMirror: document.querySelector('#rectMirrorControls'),
  rectangularMirror2: document.querySelector('#rectMirror2Controls'),
  rectangularMirror3: document.querySelector('#rectMirror3Controls'),
  segmentedWall: document.querySelector('#segmentedWallControls'),
  segmentedWall2: document.querySelector('#segmentedWall2Controls'),
  segmentedWall3: document.querySelector('#segmentedWall3Controls'),
  triangularMirror: document.querySelector('#triangularMirrorControls'),
  triangularMirror2: document.querySelector('#triangularMirror2Controls'),
  triangularMirror3: document.querySelector('#triangularMirror3Controls'),
  coloredWall: document.querySelector('#coloredWallControls'),
  coloredWall2: document.querySelector('#coloredWall2Controls'),
  coloredWall3: document.querySelector('#coloredWall3Controls'),
  magnifyingGlass: document.querySelector('#magnifyingGlassControls'),
  magnifyingGlass2: document.querySelector('#magnifyingGlass2Controls'),
  magnifyingGlass3: document.querySelector('#magnifyingGlass3Controls'),
  waterTube: document.querySelector('#waterTubeControls'),
  waterTube2: document.querySelector('#waterTube2Controls'),
  waterTube3: document.querySelector('#waterTube3Controls'),
  spinningCircle: document.querySelector('#spinningCircleControls'),
  spinningCircle2: document.querySelector('#spinningCircle2Controls'),
  spinningCircle3: document.querySelector('#spinningCircle3Controls'),
  tintedGlass: document.querySelector('#tintedGlassControls'),
  tintedGlass2: document.querySelector('#tintedGlass2Controls'),
  tintedGlass3: document.querySelector('#tintedGlass3Controls')
};

// Initialize sliders
const speedSlider = document.querySelector('#lightControls .speed-slider') || { value: 90 };

// Function to create particles from a light source
function createParticles(lightSource, intensitySlider, speedSlider, directionSlider) {
  const intensity = intensitySlider ? parseInt(intensitySlider.value) : 30;
  const speed = speedSlider ? parseFloat(speedSlider.value) / 20 : 4.5;
  const angle = directionSlider ? parseInt(directionSlider.value) * (Math.PI / 180) : 0;
  const numParticles = Math.ceil(intensity / 10);

  for (let i = 0; i < numParticles; i++) {
    const particle = new ColorParticle(
      lightSource.x + Math.cos(angle) * lightSource.radius * 2,
      lightSource.y + Math.sin(angle) * lightSource.radius * 2,
      lightSource.color,
      speed
    );
    particle.velocity.x = speed * Math.cos(angle) + (Math.random() - 0.5) * 0.2;
    particle.velocity.y = speed * Math.sin(angle) + (Math.random() - 0.5) * 0.2;
    particles.push(particle);
  }
}

// Update attached elements
function updateAttachedElement(element) {
  if (element.attachedTo && typeof element.attachedTo.getPlaceForSocketPosition === 'function') {
    const socketPosition = element.attachedTo.getPlaceForSocketPosition();
    element.x = socketPosition.x;
    element.y = socketPosition.y;
  } else if (element.attachedTo && typeof element.attachedTo.getSocketPositions === 'function') {
    const socketPositions = element.attachedTo.getSocketPositions();
    const socketPosition = socketPositions[0]; // Assuming the element attaches to the first socket
    element.x = socketPosition.x;
    element.y = socketPosition.y;
  }
}

// Update function with null checks
function update(currentTime) {
  Matter.Engine.update(engine);
  
  // Update attached elements
  updateAttachedElement(prism);
  updateAttachedElement(prism2);
  updateAttachedElement(prism3);
  updateAttachedElement(wall);
  updateAttachedElement(wall2);
  updateAttachedElement(wall3);
  updateAttachedElement(mirrorDome);
  updateAttachedElement(mirrorDome2);
  updateAttachedElement(mirrorDome3);
  updateAttachedElement(rectangularMirror);
  updateAttachedElement(rectangularMirror2);
  updateAttachedElement(rectangularMirror3);
  updateAttachedElement(triangularMirror);
  updateAttachedElement(triangularMirror2);
  updateAttachedElement(triangularMirror3);
  updateAttachedElement(magnifyingGlass);
  updateAttachedElement(magnifyingGlass2);
  updateAttachedElement(magnifyingGlass3);
  updateAttachedElement(lightSource);
  updateAttachedElement(lightSource2);
  updateAttachedElement(lightSource3);
  updateAttachedElement(segmentedWall);
  updateAttachedElement(segmentedWall2);
  updateAttachedElement(segmentedWall3);
  updateAttachedElement(coloredWall);
  updateAttachedElement(coloredWall2);
  updateAttachedElement(coloredWall3);
  updateAttachedElement(waterTube);
  updateAttachedElement(waterTube2);
  updateAttachedElement(waterTube3);
  updateAttachedElement(tintedGlass);
  updateAttachedElement(tintedGlass2);
  updateAttachedElement(tintedGlass3);

  // Clear main canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Get trail toggle element with null check
  const trailToggle = document.getElementById('trailToggle') || { checked: true };
  
  // Fade trails
  function fadeTrails() {
    if (!trailToggle.checked) {
      trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      return;
    }
    trailCtx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
  }
  fadeTrails();
  
  // Draw trails canvas onto main canvas
  ctx.drawImage(trailCanvas, 0, 0);

  // Draw elements
  if (elementVisibility.lightSource) {
    lightSource.draw(ctx);
  }
  
  if (elementVisibility.lightSource2) {
    lightSource2.draw(ctx);
  }
  
  if (elementVisibility.lightSource3) {
    lightSource3.draw(ctx);
  }
  
  if (elementVisibility.prism) {
    prism.draw(ctx);
  }
  
  if (elementVisibility.prism2) {
    prism2.draw(ctx);
  }
  
  if (elementVisibility.prism3) {
    prism3.draw(ctx);
  }
  
  if (elementVisibility.wall) {
    wall.draw(ctx);
  }
  
  if (elementVisibility.wall2) {
    wall2.draw(ctx);
  }
  
  if (elementVisibility.wall3) {
    wall3.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome) {
    mirrorDome.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome2) {
    mirrorDome2.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome3) {
    mirrorDome3.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror) {
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror2) {
    rectangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror3) {
    rectangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall) {
    segmentedWall.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall2) {
    segmentedWall2.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall3) {
    segmentedWall3.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror) {
    triangularMirror.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror2) {
    triangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror3) {
    triangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.coloredWall) {
    coloredWall.draw(ctx);
  }
  
  if (elementVisibility.coloredWall2) {
    coloredWall2.draw(ctx);
  }
  
  if (elementVisibility.coloredWall3) {
    coloredWall3.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass) {
    magnifyingGlass.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass2) {
    magnifyingGlass2.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass3) {
    magnifyingGlass3.draw(ctx);
  }
  
  if (elementVisibility.waterTube) {
    waterTube.draw(ctx);
  }
  
  if (elementVisibility.waterTube2) {
    waterTube2.draw(ctx);
  }
  
  if (elementVisibility.waterTube3) {
    waterTube3.draw(ctx);
  }
  
  if (elementVisibility.spinningCircle) {
    spinningCircle.draw(ctx);
  }
  
  if (elementVisibility.spinningCircle2) {
    spinningCircle2.draw(ctx);
  }
  
  if (elementVisibility.spinningCircle3) {
    spinningCircle3.draw(ctx);
  }

  if (elementVisibility.tintedGlass) {
    tintedGlass.draw(ctx);
  }

  if (elementVisibility.tintedGlass2) {
    tintedGlass2.draw(ctx);
  }

  if (elementVisibility.tintedGlass3) {
    tintedGlass3.draw(ctx);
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
    
    if (elementVisibility.prism && prism.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const clonedParticles = particle.refract(prism.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.prism2 && prism2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const clonedParticles = particle.refract(prism2.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.prism3 && prism3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const clonedParticles = particle.refract(prism3.angle);
      if (clonedParticles) {
        newParticles.push(...clonedParticles);
        return false;
      }
    }
    
    if (elementVisibility.mirrorDome && mirrorDome.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        return false;
      }
    }
    
    if (elementVisibility.tintedGlass && tintedGlass.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      tintedGlass.handleParticle(particle);
    }

    if (elementVisibility.tintedGlass2 && tintedGlass2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      tintedGlass2.handleParticle(particle);
    }

    if (elementVisibility.tintedGlass3 && tintedGlass3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      tintedGlass3.handleParticle(particle);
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
  
  // Update particles with water tube effects
  if (elementVisibility.waterTube) {
    waterTube.updateParticles(particles, currentTime);
  }
  if (elementVisibility.waterTube2) {
    waterTube2.updateParticles(particles, currentTime);
  }
  if (elementVisibility.waterTube3) {
    waterTube3.updateParticles(particles, currentTime);
  }
  
  // Add the new colored particles
  particles.push(...newParticles);
  
  // Update particles for both light sources
  if (elementVisibility.lightSource && Math.random() < 0.95) {
    createParticles(lightSource, document.querySelector('#lightControls .intensity-slider'), document.querySelector('#lightControls .speed-slider'), document.querySelector('#lightControls .direction-slider'));
  }
  
  if (elementVisibility.lightSource2 && Math.random() < 0.95) {
    createParticles(lightSource2, document.querySelector('#light2Controls .intensity-slider'), document.querySelector('#light2Controls .speed-slider'), document.querySelector('#light2Controls .direction-slider'));
  }
  
  if (elementVisibility.lightSource3 && Math.random() < 0.95) {
    createParticles(lightSource3, document.querySelector('#light3Controls .intensity-slider'), document.querySelector('#light3Controls .speed-slider'), document.querySelector('#light3Controls .direction-slider'));
  }

  requestAnimationFrame(update);
}

// Start simulation
update(performance.now());