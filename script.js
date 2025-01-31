import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall, ColoredWall } from './wall.js';
import { MirrorDome, RectangularMirror, TriangularMirror } from './mirror.js';
import { MagnifyingGlass } from './magnifyingGlass.js';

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
  
  prism.x *= widthRatio;
  prism.y *= heightRatio;
  
  prism2.x *= widthRatio;
  prism2.y *= heightRatio;
  
  wall.x *= widthRatio;
  wall.y *= heightRatio;
  
  wall2.x *= widthRatio;
  wall2.y *= heightRatio;
  
  mirrorDome.x *= widthRatio;
  mirrorDome.y *= heightRatio;
  
  mirrorDome2.x *= widthRatio;
  mirrorDome2.y *= heightRatio;
  
  rectangularMirror.x *= widthRatio;
  rectangularMirror.y *= heightRatio;
  
  rectangularMirror2.x *= widthRatio;
  rectangularMirror2.y *= heightRatio;
  
  segmentedWall.x *= widthRatio;
  segmentedWall.y *= heightRatio;
  
  segmentedWall2.x *= widthRatio;
  segmentedWall2.y *= heightRatio;
  
  triangularMirror.x *= widthRatio;
  triangularMirror.y *= heightRatio;
  
  triangularMirror2.x *= widthRatio;
  triangularMirror2.y *= heightRatio;
  
  coloredWall.x *= widthRatio;
  coloredWall.y *= heightRatio;
  coloredWall2.x *= widthRatio;
  coloredWall2.y *= heightRatio;
  
  magnifyingGlass.x *= widthRatio;
  magnifyingGlass.y *= heightRatio;
  magnifyingGlass2.x *= widthRatio;
  magnifyingGlass2.y *= heightRatio;
  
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
const prism = new Prism(850, canvas.height / 2);
const prism2 = new Prism(150, canvas.height / 3);
const wall = new Wall(canvas.width - 20, canvas.height / 2, 20, 200, 0);
const wall2 = new Wall(canvas.width - 50, canvas.height / 3, 20, 200, 0);
const mirrorDome = new MirrorDome(canvas.width / 2, canvas.height - 100);
const mirrorDome2 = new MirrorDome(canvas.width / 2, canvas.height - 200);
const rectangularMirror = new RectangularMirror(canvas.width - 500, canvas.height / 2+40);
const rectangularMirror2 = new RectangularMirror(canvas.width - 100, canvas.height / 3+40);
const segmentedWall = new SegmentedWall(canvas.width - 90, canvas.height / 2 + 150); 
const segmentedWall2 = new SegmentedWall(canvas.width - 90, canvas.height / 3);
const triangularMirror = new TriangularMirror(canvas.width - 200, canvas.height / 2 - 150);
const triangularMirror2 = new TriangularMirror(canvas.width - 200, canvas.height / 3 - 100);
const coloredWall = new ColoredWall(canvas.width - 150, canvas.height / 2 - 170);
const coloredWall2 = new ColoredWall(canvas.width - 150, canvas.height / 3 - 50);
const magnifyingGlass = new MagnifyingGlass(canvas.width - 550, canvas.height / 3 - 50);
const magnifyingGlass2 = new MagnifyingGlass(canvas.width - 450, canvas.height / 3 - 50);
let particles = [];

// Initialize dragging variables
let isDraggingPrism = false;
let isDraggingPrism2 = false;
let isDraggingLight = false;
let isDraggingLight2 = false;
let isDraggingWall = false;
let isDraggingWall2 = false;
let isDraggingMirror = false;
let isDraggingMirror2 = false;
let isDraggingRectMirror = false;
let isDraggingRectMirror2 = false;
let isDraggingSegmentedWall = false;
let isDraggingSegmentedWall2 = false;
let isDraggingTriangularMirror = false;
let isDraggingTriangularMirror2 = false;
let isDraggingColoredWall = false;
let isDraggingColoredWall2 = false;
let isDraggingMagnifyingGlass = false;
let isDraggingMagnifyingGlass2 = false;
let dragOffset = { x: 0, y: 0 };
let activeControls = null;
let selectedElement = null;

// Initialize visibility state for all elements including duplicates
const elementVisibility = {
  lightSource: true,
  lightSource2: false,
  prism: true,
  prism2: false,
  wall: true,
  wall2: false,
  segmentedWall: true,
  segmentedWall2: false,
  rectMirror: true,
  rectMirror2: false,
  mirrorDome: true,
  mirrorDome2: false,
  triangularMirror: true,
  triangularMirror2: false,
  coloredWall: true,
  coloredWall2: false,
  magnifyingGlass: true,
  magnifyingGlass2: false
};

// Initialize controls panels with null checks
const elementControls = {
  light: document.querySelector('#lightControls'),
  light2: document.querySelector('#light2Controls'),
  prism: document.querySelector('#prismControls'),
  prism2: document.querySelector('#prism2Controls'),
  wall: document.querySelector('#wallControls'),
  wall2: document.querySelector('#wall2Controls'),
  mirrorDome: document.querySelector('#mirrorDomeControls'),
  mirrorDome2: document.querySelector('#mirrorDome2Controls'),
  rectMirror: document.querySelector('#rectMirrorControls'),
  rectMirror2: document.querySelector('#rectMirror2Controls'),
  segmentedWall: document.querySelector('#segmentedWallControls'),
  segmentedWall2: document.querySelector('#segmentedWall2Controls'),
  triangularMirror: document.querySelector('#triangularMirrorControls'),
  triangularMirror2: document.querySelector('#triangularMirror2Controls'),
  coloredWall: document.querySelector('#coloredWallControls'),
  coloredWall2: document.querySelector('#coloredWall2Controls'),
  magnifyingGlass: document.querySelector('#magnifyingGlassControls'),
  magnifyingGlass2: document.querySelector('#magnifyingGlass2Controls')
};

// Initialize sliders
const speedSlider = document.querySelector('#lightControls .speed-slider') || { value: 90 };

// Add cloning logic with null checks
Object.entries(elementControls).forEach(([key, control]) => {
  if (key.endsWith('2') && control && control.parentElement) {
    const clonedControl = control.cloneNode(true);
    clonedControl.id = control.id.replace('Controls', '2Controls');
    const elementControlsContainer = document.querySelector('#elementControls');
    if (elementControlsContainer) {
      elementControlsContainer.appendChild(clonedControl);
    }
  }
});

// Update the controls initialization section
function initializeControls() {
  // Add control event listeners
  Object.entries(elementControls).forEach(([key, control]) => {
    if (!control) return; // Skip if control doesn't exist

    // Light source controls
    if (key.startsWith('light')) {
      const element = key === 'light' ? lightSource : lightSource2;
      const directionSlider = control.querySelector('.direction-slider');
      const intensitySlider = control.querySelector('.intensity-slider');
      const speedSlider = control.querySelector('.speed-slider');
      
      if (directionSlider) {
        directionSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const directionLabel = control.querySelector('.direction-value');
          if (directionLabel) directionLabel.textContent = e.target.value + '°';
        });
      }
      
      if (intensitySlider) {
        intensitySlider.addEventListener('input', (e) => {
          const intensityLabel = control.querySelector('.intensity-value');
          if (intensityLabel) intensityLabel.textContent = e.target.value;
        });
      }
      
      if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
          const speedLabel = control.querySelector('.speed-value');
          if (speedLabel) speedLabel.textContent = e.target.value;
        });
      }
    }
    
    // Rotation controls for various elements
    if (key.match(/(prism|wall|mirrorDome|rectMirror|coloredWall)/)) {
      const rotationSlider = control.querySelector('.rotation-slider');
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          const element = key.endsWith('2') ? 
            eval(key.replace('2', '2')) : 
            eval(key);
          element.angle = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }
    }
    
    // Color picker for colored walls
    if (key.startsWith('coloredWall')) {
      const element = key === 'coloredWall' ? coloredWall : coloredWall2;
      const colorPicker = control.querySelector('.color-picker');
      if (colorPicker) {
        colorPicker.addEventListener('input', (e) => {
          element.color = e.target.value;
          element.wavelength = element.getWavelengthFromColor(e.target.value);
        });
      }
    }
    
    // Size slider for magnifying glass
    if (key.startsWith('magnifyingGlass')) {
      const element = key === 'magnifyingGlass' ? magnifyingGlass : magnifyingGlass2;
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }
    }
  });
}

// Call initialization after DOM content is loaded
document.addEventListener('DOMContentLoaded', initializeControls);

// Element controls toggles
const toggleVisibility = {
  lightSource: document.getElementById('lightSourceToggle'),
  lightSource2: document.getElementById('lightSource2Toggle'),
  prism: document.getElementById('prismToggle'),
  prism2: document.getElementById('prism2Toggle'),
  wall: document.getElementById('wallToggle'),
  wall2: document.getElementById('wall2Toggle'),
  segmentedWall: document.getElementById('segmentedWallToggle'),
  segmentedWall2: document.getElementById('segmentedWall2Toggle'),
  rectMirror: document.getElementById('rectMirrorToggle'),
  rectMirror2: document.getElementById('rectMirror2Toggle'),
  mirrorDome: document.getElementById('mirrorDomeToggle'),
  mirrorDome2: document.getElementById('mirrorDome2Toggle'),
  triangularMirror: document.getElementById('triangularMirrorToggle'),
  triangularMirror2: document.getElementById('triangularMirror2Toggle'),
  coloredWall: document.getElementById('coloredWallToggle'),
  coloredWall2: document.getElementById('coloredWall2Toggle'),
  magnifyingGlass: document.getElementById('magnifyingGlassToggle'),
  magnifyingGlass2: document.getElementById('magnifyingGlass2Toggle')
};

// Add visibility toggle event listeners
Object.entries(toggleVisibility).forEach(([key, element]) => {
  if (element) {
    element.addEventListener('click', () => {
      elementVisibility[key] = element.checked;
    });
  }
});

// Initialize visibility state based on checkbox state
Object.entries(toggleVisibility).forEach(([key, element]) => {
  if (element) {
    elementVisibility[key] = element.checked;
  }
});

// Function to show controls for an element
function showControls(element, controls, event) {
  // Hide any active controls first
  hideAllControls();
  
  // Position controls next to the element
  const rect = canvas.getBoundingClientRect();
  const elementX = element.x * (rect.width / canvas.width);
  const elementY = element.y * (rect.height / canvas.height);
  
  controls.style.display = 'block';
  controls.style.left = `${rect.left + elementX + 20}px`;
  controls.style.top = `${rect.top + elementY}px`;
  
  // Prevent controls from going off-screen
  const controlsRect = controls.getBoundingClientRect();
  if (controlsRect.right > window.innerWidth) {
    controls.style.left = `${rect.left + elementX - controlsRect.width - 20}px`;
  }
  if (controlsRect.bottom > window.innerHeight) {
    controls.style.top = `${rect.top + elementY - controlsRect.height}px`;
  }
  
  activeControls = controls;
  selectedElement = element;
  
  // Stop event propagation
  event.stopPropagation();
}

function hideAllControls() {
  Object.values(elementControls).forEach(control => {
    control.style.display = 'none';
  });
  activeControls = null;
  selectedElement = null;
}

// Click handlers for elements
canvas.addEventListener('click', (e) => {
  const point = getCanvasPoint(e);
  
  // Check each element for clicks
  if (elementVisibility.lightSource && isNearLight(point, lightSource)) {
    showControls(lightSource, elementControls.light, e);
  } else if (elementVisibility.lightSource2 && isNearLight(point, lightSource2)) {
    showControls(lightSource2, elementControls.light2, e);
  } else if (elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
    showControls(prism, elementControls.prism, e);
  } else if (elementVisibility.prism2 && prism2.containsPoint(point.x, point.y)) {
    showControls(prism2, elementControls.prism2, e);
  } else if (elementVisibility.wall && wall.containsPoint(point.x, point.y)) {
    showControls(wall, elementControls.wall, e);
  } else if (elementVisibility.wall2 && wall2.containsPoint(point.x, point.y)) {
    showControls(wall2, elementControls.wall2, e);
  } else if (elementVisibility.mirrorDome && mirrorDome.containsPoint(point.x, point.y)) {
    showControls(mirrorDome, elementControls.mirrorDome, e);
  } else if (elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(point.x, point.y)) {
    showControls(mirrorDome2, elementControls.mirrorDome2, e);
  } else if (elementVisibility.rectMirror && rectangularMirror.containsPoint(point.x, point.y)) {
    showControls(rectangularMirror, elementControls.rectMirror, e);
  } else if (elementVisibility.rectMirror2 && rectangularMirror2.containsPoint(point.x, point.y)) {
    showControls(rectangularMirror2, elementControls.rectMirror2, e);
  } else if (elementVisibility.segmentedWall && segmentedWall.containsPoint(point.x, point.y)) {
    showControls(segmentedWall, elementControls.segmentedWall, e);
  } else if (elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(point.x, point.y)) {
    showControls(segmentedWall2, elementControls.segmentedWall2, e);
  } else if (elementVisibility.triangularMirror && triangularMirror.containsPoint(point.x, point.y)) {
    showControls(triangularMirror, elementControls.triangularMirror, e);
  } else if (elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(point.x, point.y)) {
    showControls(triangularMirror2, elementControls.triangularMirror2, e);
  } else if (elementVisibility.coloredWall && coloredWall.containsPoint(point.x, point.y)) {
    showControls(coloredWall, elementControls.coloredWall, e);
  } else if (elementVisibility.coloredWall2 && coloredWall2.containsPoint(point.x, point.y)) {
    showControls(coloredWall2, elementControls.coloredWall2, e);
  } else if (elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(point.x, point.y)) {
    showControls(magnifyingGlass, elementControls.magnifyingGlass, e);
  } else if (elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(point.x, point.y)) {
    showControls(magnifyingGlass2, elementControls.magnifyingGlass2, e);
  } else {
    hideAllControls();
  }
});

// Helper function to check if a point is near a light source
function isNearLight(point, light) {
  const dx = point.x - light.x;
  const dy = point.y - light.y;
  return Math.sqrt(dx * dx + dy * dy) < light.radius * 2;
}

// Update control positions when dragging elements
function updateControlPosition() {
  if (activeControls && selectedElement) {
    const rect = canvas.getBoundingClientRect();
    const elementX = selectedElement.x * (rect.width / canvas.width);
    const elementY = selectedElement.y * (rect.height / canvas.height);
    
    activeControls.style.left = `${rect.left + elementX + 20}px`;
    activeControls.style.top = `${rect.top + elementY}px`;
    
    // Prevent controls from going off-screen
    const controlsRect = activeControls.getBoundingClientRect();
    if (controlsRect.right > window.innerWidth) {
      activeControls.style.left = `${rect.left + elementX - controlsRect.width - 20}px`;
    }
    if (controlsRect.bottom > window.innerHeight) {
      activeControls.style.top = `${rect.top + elementY - controlsRect.height}px`;
    }
  }
}

// Update control positions during animation
const originalUpdate = update;
update = function() {
  originalUpdate();
  updateControlPosition();
};

// Function to emit particles with null checks for sliders
function createParticles(source, intensitySlider, speedSlider, angleSlider) {
  const intensity = intensitySlider ? intensitySlider.value / 100 * 5 : 0.15;
  const particleCount = Math.floor(intensity * 3);
  const baseSpeed = speedSlider ? speedSlider.value / 20 : 4.5;
  const lightAngle = angleSlider ? (angleSlider.value * Math.PI) / 180 : 0;
  
  for (let i = 0; i < particleCount; i++) {
    const speedVariation = baseSpeed * 0.2;
    const randomSpeed = baseSpeed + (Math.random() * speedVariation * 2 - speedVariation);
    
    const particle = new ColorParticle(
      source.x,
      source.y + (Math.random() * 45 - 23),
      'white',
      randomSpeed
    );
    
    particle.velocity.x = randomSpeed * Math.cos(lightAngle);
    particle.velocity.y = randomSpeed * Math.sin(lightAngle);
    
    particles.push(particle);
  }
}

// Update function with null checks
function update() {
  Matter.Engine.update(engine);
  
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

  // Find relevant control elements
  const angleSlider = document.querySelector('#prismControls .rotation-slider');
  const angle2Slider = document.querySelector('#prism2Controls .rotation-slider');
  const wallAngleSlider = document.querySelector('#wallControls .rotation-slider');
  const wall2AngleSlider = document.querySelector('#wall2Controls .rotation-slider');
  const mirrorAngleSlider = document.querySelector('#mirrorDomeControls .rotation-slider');
  const mirror2AngleSlider = document.querySelector('#mirrorDome2Controls .rotation-slider');
  const rectMirrorAngleSlider = document.querySelector('#rectMirrorControls .rotation-slider');
  const rectMirror2AngleSlider = document.querySelector('#rectMirror2Controls .rotation-slider');
  const segmentedWallAngleSlider = document.querySelector('#segmentedWallControls .rotation-slider');
  const segmentedWall2AngleSlider = document.querySelector('#segmentedWall2Controls .rotation-slider');
  const triangularMirrorAngleSlider = document.querySelector('#triangularMirrorControls .rotation-slider');
  const triangularMirror2AngleSlider = document.querySelector('#triangularMirror2Controls .rotation-slider');
  const coloredWallAngleSlider = document.querySelector('#coloredWallControls .rotation-slider');
  const coloredWall2AngleSlider = document.querySelector('#coloredWall2Controls .rotation-slider');
  const magnifyingGlassAngleSlider = document.querySelector('#magnifyingGlassControls .size-slider');
  const magnifyingGlassAngleSlider2 = document.querySelector('#magnifyingGlass2Controls .size-slider');
  
  // Draw first set of objects based on visibility with null checks for sliders
  if (elementVisibility.lightSource) {
    lightSource.draw(ctx);
  }
  
  if (elementVisibility.lightSource2) {
    lightSource2.draw(ctx);
  }
  
  if (elementVisibility.prism) {
    prism.angle = angleSlider ? angleSlider.value * Math.PI / 180 : Math.PI / 4;
    prism.draw(ctx);
  }
  
  if (elementVisibility.prism2) {
    prism2.angle = angle2Slider ? angle2Slider.value * Math.PI / 180 : Math.PI / 4;
    prism2.draw(ctx);
  }
  
  if (elementVisibility.wall) {
    wall.angle = wallAngleSlider ? wallAngleSlider.value : 0;
    wall.draw(ctx);
  }
  
  if (elementVisibility.wall2) {
    wall2.angle = wall2AngleSlider ? wall2AngleSlider.value : 0;
    wall2.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome) {
    mirrorDome.angle = mirrorAngleSlider ? mirrorAngleSlider.value : 0;
    mirrorDome.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome2) {
    mirrorDome2.angle = mirror2AngleSlider ? mirror2AngleSlider.value : 0;
    mirrorDome2.draw(ctx);
  }
  
  if (elementVisibility.rectMirror) {
    rectangularMirror.angle = rectMirrorAngleSlider ? rectMirrorAngleSlider.value : 15;
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.rectMirror2) {
    rectangularMirror2.angle = rectMirror2AngleSlider ? rectMirror2AngleSlider.value : 15;
    rectangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall) {
    segmentedWall.angle = segmentedWallAngleSlider ? segmentedWallAngleSlider.value : 0;
    segmentedWall.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall2) {
    segmentedWall2.angle = segmentedWall2AngleSlider ? segmentedWall2AngleSlider.value : 0;
    segmentedWall2.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror) {
    triangularMirror.angle = triangularMirrorAngleSlider ? triangularMirrorAngleSlider.value : 15;
    triangularMirror.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror2) {
    triangularMirror2.angle = triangularMirror2AngleSlider ? triangularMirror2AngleSlider.value : 15;
    triangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.coloredWall) {
    coloredWall.angle = coloredWallAngleSlider ? coloredWallAngleSlider.value : 90;
    coloredWall.draw(ctx);
  }
  
  if (elementVisibility.coloredWall2) {
    coloredWall2.angle = coloredWall2AngleSlider ? coloredWall2AngleSlider.value : 90;
    coloredWall2.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass) {
    magnifyingGlass.radius = magnifyingGlassAngleSlider ? parseInt(magnifyingGlassAngleSlider.value) : 50;
    magnifyingGlass.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass2) {
    magnifyingGlass2.radius = magnifyingGlassAngleSlider2 ? parseInt(magnifyingGlassAngleSlider2.value) : 50;
    magnifyingGlass2.draw(ctx);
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.mirrorDome2 && mirrorDome2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = mirrorDome2.reflect(particle);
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.rectMirror && rectangularMirror.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.rectMirror2 && rectangularMirror2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = rectangularMirror2.reflect(particle);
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.triangularMirror && triangularMirror.checkCollision(particle)) {
      particle.touchedOtherElement = true;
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.triangularMirror2 && triangularMirror2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = triangularMirror2.reflect(particle);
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
        
        // Removed updateColorInfo call here
        return false;
      }
    }
    
    if (elementVisibility.wall && wall.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.wall2 && wall2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.segmentedWall && segmentedWall.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.segmentedWall2 && segmentedWall2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }
    
    if (elementVisibility.coloredWall && coloredWall.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const interaction = coloredWall.handleParticleCollision(particle);
      if (interaction === 'absorb') {
        particle.velocity.x = 0;
        particle.velocity.y = 0;
        particle.speed = 0;
        if (!particle.isFading) {
          particle.isFading = true;
          particle.fadeStartTime = performance.now();
        }
      } else { // reflect
        const normalAngle = coloredWall.angle * Math.PI / 180;
        const normalX = Math.cos(normalAngle);
        const normalY = Math.sin(normalAngle);
        const dot = particle.velocity.x * normalX + particle.velocity.y * normalY;
        particle.velocity.x = particle.velocity.x - 2 * dot * normalX;
        particle.velocity.y = particle.velocity.y - 2 * dot * normalY;
      }
    }
    
    if (elementVisibility.coloredWall2 && coloredWall2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const interaction = coloredWall2.handleParticleCollision(particle);
      if (interaction === 'absorb') {
        particle.velocity.x = 0;
        particle.velocity.y = 0;
        particle.speed = 0;
        if (!particle.isFading) {
          particle.isFading = true;
          particle.fadeStartTime = performance.now();
        }
      } else { // reflect
        const normalAngle = coloredWall2.angle * Math.PI / 180;
        const normalX = Math.cos(normalAngle);
        const normalY = Math.sin(normalAngle);
        const dot = particle.velocity.x * normalX + particle.velocity.y * normalY;
        particle.velocity.x = particle.velocity.x - 2 * dot * normalX;
        particle.velocity.y = particle.velocity.y - 2 * dot * normalY;
      }
    }
    
    if (elementVisibility.magnifyingGlass && magnifyingGlass.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = magnifyingGlass.handleParticle(particle);

      if (result.remove) {
        return false; // Remove the particle
      }

      if (!particle.inMagnifyingGlass) {
        particle.inMagnifyingGlass = true;
        particle.entryTimeInMagnifyingGlass = performance.now();
      } else {
        const timeInMagnifyingGlass = performance.now() - particle.entryTimeInMagnifyingGlass;
        if (timeInMagnifyingGlass >= 1000) {
          return false; // Remove particle
        }
      }
    } else if (particle.inMagnifyingGlass) {
      particle.inMagnifyingGlass = false;
      particle.entryTimeInMagnifyingGlass = null;
    }
    
    if (elementVisibility.magnifyingGlass2 && magnifyingGlass2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = magnifyingGlass2.handleParticle(particle);

      if (result.remove) {
        return false;
      }

      if (!particle.inMagnifyingGlass) {
        particle.inMagnifyingGlass = true;
        particle.entryTimeInMagnifyingGlass = performance.now();
      } else {
        const timeInMagnifyingGlass = performance.now() - particle.entryTimeInMagnifyingGlass;
        if (timeInMagnifyingGlass >= 1000) {
          return false;
        }
      }
    } else if (particle.inMagnifyingGlass) {
      particle.inMagnifyingGlass = false;
      particle.entryTimeInMagnifyingGlass = null;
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
  
  // Update particles for both light sources
  if (elementVisibility.lightSource && Math.random() < 0.95) {
    createParticles(lightSource, document.querySelector('#lightControls .intensity-slider'), document.querySelector('#lightControls .speed-slider'), document.querySelector('#lightControls .direction-slider'));
  }
  
  if (elementVisibility.lightSource2 && Math.random() < 0.95) {
    createParticles(lightSource2, document.querySelector('#light2Controls .intensity-slider'), document.querySelector('#light2Controls .speed-slider'), document.querySelector('#light2Controls .direction-slider'));
  }

  requestAnimationFrame(update);
}

// Event listeners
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
  
  if (elementVisibility.prism2 && prism2.containsPoint(point.x, point.y)) {
    isDraggingPrism2 = true;
    dragOffset.x = point.x - prism2.x;
    dragOffset.y = point.y - prism2.y;
  }
  
  if (elementVisibility.lightSource2) {
    const dx = point.x - lightSource2.x;
    const dy = point.y - lightSource2.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < lightSource2.radius * 2) {
      isDraggingLight2 = true;
      dragOffset.x = point.x - lightSource2.x;
      dragOffset.y = point.y - lightSource2.y;
    }
  }
  
  if (elementVisibility.wall2 && wall2.containsPoint(point.x, point.y)) {
    isDraggingWall2 = true;
    dragOffset.x = point.x - wall2.x;
    dragOffset.y = point.y - wall2.y;
  }
  
  if (elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(point.x, point.y)) {
    isDraggingMirror2 = true;
    dragOffset.x = point.x - mirrorDome2.x;
    dragOffset.y = point.y - mirrorDome2.y;
  }
  
  if (elementVisibility.rectMirror2 && rectangularMirror2.containsPoint(point.x, point.y)) {
    isDraggingRectMirror2 = true;
    dragOffset.x = point.x - rectangularMirror2.x;
    dragOffset.y = point.y - rectangularMirror2.y;
  }
  
  if (elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(point.x, point.y)) {
    isDraggingSegmentedWall2 = true;
    dragOffset.x = point.x - segmentedWall2.x;
    dragOffset.y = point.y - segmentedWall2.y;
  }
  
  if (elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(point.x, point.y)) {
    isDraggingTriangularMirror2 = true;
    dragOffset.x = point.x - triangularMirror2.x;
    dragOffset.y = point.y - triangularMirror2.y;
  }
  
  if (elementVisibility.coloredWall && coloredWall.containsPoint(point.x, point.y)) {
    isDraggingColoredWall = true;
    dragOffset.x = point.x - coloredWall.x;
    dragOffset.y = point.y - coloredWall.y;
  }
  
  if (elementVisibility.coloredWall2 && coloredWall2.containsPoint(point.x, point.y)) {
    isDraggingColoredWall2 = true;
    dragOffset.x = point.x - coloredWall2.x;
    dragOffset.y = point.y - coloredWall2.y;
  }
  
  if (elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(point.x, point.y)) {
    isDraggingMagnifyingGlass = true;
    dragOffset.x = point.x - magnifyingGlass.x;
    dragOffset.y = point.y - magnifyingGlass.y;
  }
  
  if (elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(point.x, point.y)) {
    isDraggingMagnifyingGlass2 = true;
    dragOffset.x = point.x - magnifyingGlass2.x;
    dragOffset.y = point.y - magnifyingGlass2.y;
  }
  
  updateCursor(point.x, point.y);
});

canvas.addEventListener('mousemove', (e) => {
  const point = getCanvasPoint(e);
  
  if (isDraggingPrism) {
    prism.x = point.x - dragOffset.x;
    prism.y = point.y - dragOffset.y;
  }
  
  if (isDraggingLight) {
    lightSource.x = point.x - dragOffset.x;
    lightSource.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall) {
    wall.x = point.x - dragOffset.x;
    wall.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMirror) {
    mirrorDome.x = point.x - dragOffset.x;
    mirrorDome.y = point.y - dragOffset.y;
  }
  
  if (isDraggingRectMirror) {
    rectangularMirror.x = point.x - dragOffset.x;
    rectangularMirror.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSegmentedWall) {
    segmentedWall.x = point.x - dragOffset.x;
    segmentedWall.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTriangularMirror) {
    triangularMirror.x = point.x - dragOffset.x;
    triangularMirror.y = point.y - dragOffset.y;
  }
  
  if (isDraggingPrism2) {
    prism2.x = point.x - dragOffset.x;
    prism2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingLight2) {
    lightSource2.x = point.x - dragOffset.x;
    lightSource2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall2) {
    wall2.x = point.x - dragOffset.x;
    wall2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMirror2) {
    mirrorDome2.x = point.x - dragOffset.x;
    mirrorDome2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingRectMirror2) {
    rectangularMirror2.x = point.x - dragOffset.x;
    rectangularMirror2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSegmentedWall2) {
    segmentedWall2.x = point.x - dragOffset.x;
    segmentedWall2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTriangularMirror2) {
    triangularMirror2.x = point.x - dragOffset.x;
    triangularMirror2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingColoredWall) {
    coloredWall.x = point.x - dragOffset.x;
    coloredWall.y = point.y - dragOffset.y;
  }
  
  if (isDraggingColoredWall2) {
    coloredWall2.x = point.x - dragOffset.x;
    coloredWall2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMagnifyingGlass) {
    magnifyingGlass.x = point.x - dragOffset.x;
    magnifyingGlass.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMagnifyingGlass2) {
    magnifyingGlass2.x = point.x - dragOffset.x;
    magnifyingGlass2.y = point.y - dragOffset.y;
  }
  
  updateCursor(point.x, point.y);
});

canvas.addEventListener('mouseup', () => {
  isDraggingPrism = false;
  isDraggingPrism2 = false;
  isDraggingLight = false;
  isDraggingLight2 = false;
  isDraggingWall = false;
  isDraggingWall2 = false;
  isDraggingMirror = false;
  isDraggingMirror2 = false;
  isDraggingRectMirror = false;
  isDraggingRectMirror2 = false;
  isDraggingSegmentedWall = false;
  isDraggingSegmentedWall2 = false;
  isDraggingTriangularMirror = false;
  isDraggingTriangularMirror2 = false;
  isDraggingColoredWall = false;
  isDraggingColoredWall2 = false;
  isDraggingMagnifyingGlass = false;
  isDraggingMagnifyingGlass2 = false;
  updateCursor(0, 0);
});

// Add event listener for mouse leaving canvas
canvas.addEventListener('mouseleave', () => {
  isDraggingPrism = false;
  isDraggingPrism2 = false;
  isDraggingLight = false;
  isDraggingLight2 = false;
  isDraggingWall = false;
  isDraggingWall2 = false;
  isDraggingMirror = false;
  isDraggingMirror2 = false;
  isDraggingRectMirror = false;
  isDraggingRectMirror2 = false;
  isDraggingSegmentedWall = false;
  isDraggingSegmentedWall2 = false;
  isDraggingTriangularMirror = false;
  isDraggingTriangularMirror2 = false;
  isDraggingColoredWall = false;
  isDraggingColoredWall2 = false;
  isDraggingMagnifyingGlass = false;
  isDraggingMagnifyingGlass2 = false;
  canvas.style.cursor = 'default';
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
  
  const isPrism2Hovered = elementVisibility.prism2 && prism2.containsPoint(x, y);
  const dx2 = x - lightSource2.x;
  const dy2 = y - lightSource2.y;
  const isLight2Hovered = elementVisibility.lightSource2 && Math.sqrt(dx2 * dx2 + dy2 * dy2) < lightSource2.radius * 2;
  const isWall2Hovered = elementVisibility.wall2 && wall2.containsPoint(x, y);
  const isMirror2Hovered = elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(x, y);
  const isRectMirror2Hovered = elementVisibility.rectMirror2 && rectangularMirror2.containsPoint(x, y);
  const isSegmentedWall2Hovered = elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(x, y);
  const isTriangularMirror2Hovered = elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(x, y);
  const isColoredWallHovered = elementVisibility.coloredWall && coloredWall.containsPoint(x, y);
  const isColoredWall2Hovered = elementVisibility.coloredWall2 && coloredWall2.containsPoint(x, y);
  const isMagnifyingGlassHovered = elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(x, y);
  const isMagnifyingGlass2Hovered = elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(x, y);
  
  if (isDraggingPrism || isDraggingPrism2 || isDraggingLight || isDraggingLight2 || isDraggingWall || isDraggingWall2 || isDraggingMirror || isDraggingMirror2 || isDraggingRectMirror || isDraggingRectMirror2 || isDraggingSegmentedWall || isDraggingSegmentedWall2 || isDraggingTriangularMirror || isDraggingTriangularMirror2 || isDraggingColoredWall || isDraggingColoredWall2 || isDraggingMagnifyingGlass || isDraggingMagnifyingGlass2) {
    canvas.style.cursor = 'grabbing';
  } else if (isPrismHovered || isLightHovered || isWallHovered || isMirrorHovered || isRectMirrorHovered || isSegmentedWallHovered || isTriangularMirrorHovered || isPrism2Hovered || isLight2Hovered || isWall2Hovered || isMirror2Hovered || isRectMirror2Hovered || isSegmentedWall2Hovered || isTriangularMirror2Hovered || isColoredWallHovered || isColoredWall2Hovered || isMagnifyingGlassHovered || isMagnifyingGlass2Hovered) {
    canvas.style.cursor = 'grab';
  } else {
    canvas.style.cursor = 'default';
  }
}

// Add fullscreen functionality with null check
const fullscreenBtn = document.getElementById('fullscreenBtn');
if (fullscreenBtn) {
  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((e) => {
        console.error(`Error attempting to enable fullscreen: ${e.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  });
}

// Update canvas size when entering/exiting fullscreen
document.addEventListener('fullscreenchange', () => {
  resizeCanvas();
});

// Add controls toggle functionality with null checks
const toggleControlsBtn = document.getElementById('toggleControlsBtn');
const controlsPanel = document.querySelector('.controls');
const experimentArea = document.querySelector('.experiment-area');

if (toggleControlsBtn && controlsPanel && experimentArea) {
  toggleControlsBtn.addEventListener('click', () => {
    controlsPanel.classList.toggle('hidden');
    experimentArea.classList.toggle('expanded');
    
    if (controlsPanel.classList.contains('hidden')) {
      toggleControlsBtn.textContent = '▼';
      toggleControlsBtn.classList.add('controls-hidden');
    } else {
      toggleControlsBtn.textContent = '▲';
      toggleControlsBtn.classList.remove('controls-hidden');
    }
    
    // Trigger a resize event to update canvas size
    window.dispatchEvent(new Event('resize'));
  });
}

// Elements menu toggle
const elementsBtn = document.getElementById('elementsBtn');
const elementsMenu = document.querySelector('.elements-menu');

if (elementsBtn) {
  elementsBtn.addEventListener('click', () => {
    elementsMenu.classList.toggle('hidden');
  });
}

// Close menu when clicking outside
document.addEventListener('click', (e) => {
  if (!elementsMenu.contains(e.target) && e.target !== elementsBtn) {
    elementsMenu.classList.add('hidden');
  }
});

// Start simulation
update();