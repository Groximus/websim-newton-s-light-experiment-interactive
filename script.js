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
  if (key.endsWith('3') && control && control.parentElement) {
    const clonedControl = control.cloneNode(true);
    clonedControl.id = control.id.replace('Controls', '3Controls');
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
      const element = key === 'light' ? lightSource : key === 'light2' ? lightSource2 : lightSource3;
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
      // Add height slider event listener
      const heightSlider = control.querySelector('.height-slider');
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) {
            heightLabel.textContent = e.target.value;
          }
        });
      }

      // Add color select event listener
      const colorSelect = control.querySelector('.color-select');
      if (colorSelect) {
        // Set initial color
        element.color = colorSelect.value;
        colorSelect.addEventListener('change', (e) => {
          element.color = e.target.value;
        });
      }
    }
    
    // Rotation controls for various elements
    if (key.match(/(prism|wall|mirrorDome|rectangularMirror|coloredWall|tintedGlass|waterTube)/)) {
      const rotationSlider = control.querySelector('.rotation-slider');
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          const element = key.endsWith('2') ? 
            eval(key.replace('2', '2')) : key.endsWith('3') ?
            eval(key.replace('3', '3')) : eval(key);
          element.angle = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }
    }
    
    // Color picker for colored walls and tinted glasses
    if (key.startsWith('coloredWall') || key.startsWith('tintedGlass')) {
      const element = key.startsWith('coloredWall') ? 
        (key === 'coloredWall' ? coloredWall : key === 'coloredWall2' ? coloredWall2 : coloredWall3) :
        (key === 'tintedGlass' ? tintedGlass : key === 'tintedGlass2' ? tintedGlass2 : tintedGlass3);
      const colorSelect = control.querySelector('.color-select');
      if (colorSelect) {
        element.color = colorSelect.value;
        if (key.startsWith('coloredWall')) {
          element.wavelength = element.getWavelengthFromColor(colorSelect.value);
        }
        colorSelect.addEventListener('change', (e) => {
          element.color = e.target.value;
          if (key.startsWith('coloredWall')) {
            element.wavelength = element.getWavelengthFromColor(e.target.value);
          }
        });
      }
    }
    
    // Size slider for magnifying glass and height for tinted glass
    if (key.startsWith('magnifyingGlass')) {
      const element = key === 'magnifyingGlass' ? magnifyingGlass : 
                     key === 'magnifyingGlass2' ? magnifyingGlass2 : magnifyingGlass3;
      const sizeSlider = control.querySelector('.size-slider');
      const xOffsetSlider = control.querySelector('.x-offset-slider');
      const yOffsetSlider = control.querySelector('.y-offset-slider');
      
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value);
          const sizeLabel = control.querySelector('label .value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
      
      if (xOffsetSlider) {
        xOffsetSlider.addEventListener('input', (e) => {
          element.offsetX = parseInt(e.target.value);
          const xOffsetLabel = control.querySelector('.x-offset-value');
          if (xOffsetLabel) xOffsetLabel.textContent = e.target.value;
        });
      }
      
      if (yOffsetSlider) {
        yOffsetSlider.addEventListener('input', (e) => {
          element.offsetY = parseInt(e.target.value);
          const yOffsetLabel = control.querySelector('.y-offset-value');
          if (yOffsetLabel) yOffsetLabel.textContent = e.target.value;
        });
      }
    } else if (key.startsWith('tintedGlass')) {
      const element = key === 'tintedGlass' ? tintedGlass : 
                     key === 'tintedGlass2' ? tintedGlass2 : tintedGlass3;
      const heightSlider = control.querySelector('.height-slider');
      const colorSelect = control.querySelector('.color-select');

      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('label .value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }

      if (colorSelect) {
        element.color = colorSelect.value;
        colorSelect.addEventListener('change', (e) => {
          element.color = e.target.value;
        });
      }
    }
  });

  // For prisms
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('prism')) {
      const element = key === 'prism' ? prism : 
                     key === 'prism2' ? prism2 : prism3;
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.size = parseInt(e.target.value);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For walls
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.match(/^wall[123]?$/)) {
      const element = key === 'wall' ? wall : 
                     key === 'wall2' ? wall2 : wall3;
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For mirror domes
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('mirrorDome')) {
      const element = key === 'mirrorDome' ? mirrorDome : 
                     key === 'mirrorDome2' ? mirrorDome2 : mirrorDome3;
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For rectangular mirrors
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('rectangularMirror')) {
      const element = key === 'rectangularMirror' ? rectangularMirror : 
                     key === 'rectangularMirror2' ? rectangularMirror2 : rectangularMirror3;
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
      
      const rotationSlider = control.querySelector('.rotation-slider');
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const rotationLabel = control.querySelector('label .value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For segmented walls
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('segmentedWall')) {
      const element = key === 'segmentedWall' ? segmentedWall :
                     key === 'segmentedWall2' ? segmentedWall2 : segmentedWall3;
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const spacingSlider = control.querySelector('.spacing-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.segmentWidth = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.segmentHeight = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
      
      if (spacingSlider) {
        spacingSlider.addEventListener('input', (e) => {
          element.spacing = parseInt(e.target.value);
          const spacingLabel = control.querySelector('.spacing-value');
          if (spacingLabel) spacingLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For triangular mirrors
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('triangularMirror')) {
      const element = key === 'triangularMirror' ? triangularMirror :
                     key === 'triangularMirror2' ? triangularMirror2 : triangularMirror3;
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.size = parseInt(e.target.value);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
      const rotationSlider = control.querySelector('.rotation-slider');
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const rotationLabel = control.querySelector('label .value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For colored walls
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('coloredWall')) {
      const element = key === 'coloredWall' ? coloredWall :
                     key === 'coloredWall2' ? coloredWall2 : coloredWall3;
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const rotationSlider = control.querySelector('.rotation-slider');
      const colorSelect = control.querySelector('.color-select');
      const brightnessSlider = control.querySelector('.brightness-slider');
      
      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.size-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
      
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const rotationLabel = control.querySelector('label .value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }

      if (colorSelect) {
        // Set initial color
        element.color = colorSelect.value;
        element.wavelength = element.getWavelengthFromColor(colorSelect.value);
        colorSelect.addEventListener('change', (e) => {
          element.color = e.target.value;
          element.wavelength = element.getWavelengthFromColor(e.target.value);
        });
      }

      if (brightnessSlider) {
        brightnessSlider.addEventListener('input', (e) => {
          const brightnessValue = parseInt(e.target.value);
          element.brightness = brightnessValue / 100;
          const brightnessLabel = control.querySelector('.brightness-value');
          if (brightnessLabel) brightnessLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For water tubes
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('waterTube')) {
      const element = key === 'waterTube' ? waterTube :
                      key === 'waterTube2' ? waterTube2 : waterTube3;
      const rotationSlider = control.querySelector('.rotation-slider');
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const densitySlider = control.querySelector('.density-slider');

      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const label = control.querySelector('label .value');
          if (label) label.textContent = e.target.value;
        });
      }

      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value);
          const widthLabel = control.querySelector('.width-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }

      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }

      if (densitySlider) {
        densitySlider.addEventListener('input', (e) => {
          element.density = parseFloat(e.target.value);
          const densityLabel = control.querySelector('.density-value');
          if (densityLabel) densityLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For spinning circles
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('spinningCircle')) {
      const element = key === 'spinningCircle' ? spinningCircle : 
                     key === 'spinningCircle2' ? spinningCircle2 : spinningCircle3;
      const spinToggle = control.querySelector('.spin-toggle');
      const speedSlider = control.querySelector('.speed-slider');
      const reverseToggle = control.querySelector('.reverse-toggle'); 
      const sizeSlider = control.querySelector('.size-slider');
      
      if (spinToggle) {
        spinToggle.checked = element.isSpinning;
        spinToggle.addEventListener('change', (e) => {
          element.isSpinning = e.target.checked;
        });
      }

      if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
          element.spinSpeed = parseFloat(e.target.value);
          const speedLabel = control.querySelector('label .value');
          if (speedLabel) speedLabel.textContent = e.target.value;
        });
      }

      if (reverseToggle) {
        reverseToggle.checked = element.isReversed;
        reverseToggle.addEventListener('change', (e) => {
          element.isReversed = e.target.checked;
        });
      }

      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }
  });
}

function makeValuesEditable() {
  const popupControls = document.querySelectorAll('.popup-controls');
  
  popupControls.forEach(control => {
    const sliderGroups = control.querySelectorAll('.slider-group');
    
    sliderGroups.forEach(group => {
      const label = group.querySelector('label');
      const valueSpan = label.querySelector('.value');
      const slider = group.querySelector('input[type="range"]');
      
      if (valueSpan) {
        // Create input element
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'value-input';
        input.value = valueSpan.textContent.replace(/[^\d.-]/g, '');
        input.size = 4;
        
        // Replace value span with input
        valueSpan.replaceWith(input);
        
        // Add units text if it exists
        const units = valueSpan.textContent.replace(/[\d.-]/g, '').trim();
        if (units) {
          const unitsText = document.createTextNode(` ${units}`);
          input.insertAdjacentText('afterend', units);
        }
        
        // Handle input changes
        input.addEventListener('change', (e) => {
          let newValue = parseFloat(e.target.value);
          const min = parseFloat(slider.min);
          const max = parseFloat(slider.max);
          const step = parseFloat(slider.step) || 1;
          
          // Validate and constrain input
          if (isNaN(newValue)) {
            newValue = parseFloat(slider.value);
          } else {
            newValue = Math.max(min, Math.min(max, newValue));
            // Round to nearest step
            newValue = Math.round(newValue / step) * step;
          }
          
          // Update input and slider
          e.target.value = newValue;
          slider.value = newValue;
          
          // Trigger change event on slider to update visualization
          slider.dispatchEvent(new Event('input'));
        });
        
        // Update input when slider changes
        slider.addEventListener('input', (e) => {
          input.value = e.target.value;
        });
        
        // Prevent slider movement when typing in input
        input.addEventListener('keydown', (e) => {
          e.stopPropagation();
        });
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  window.hideConnections = false; // Default to showing connections
  initializeControls();
  makeValuesEditable();

  const hideConnectionsToggle = document.getElementById('hideConnectionsToggle');
  if (hideConnectionsToggle) {
    hideConnectionsToggle.addEventListener('change', (e) => {
      window.hideConnections = e.target.checked;
    });
  }
});

// Element controls toggles
const toggleVisibility = {
  lightSource: document.getElementById('lightSourceToggle'),
  lightSource2: document.getElementById('lightSource2Toggle'),
  lightSource3: document.getElementById('lightSource3Toggle'),
  prism: document.getElementById('prismToggle'),
  prism2: document.getElementById('prism2Toggle'),
  prism3: document.getElementById('prism3Toggle'),
  wall: document.getElementById('wallToggle'),
  wall2: document.getElementById('wall2Toggle'),
  wall3: document.getElementById('wall3Toggle'),
  segmentedWall: document.getElementById('segmentedWallToggle'),
  segmentedWall2: document.getElementById('segmentedWall2Toggle'),
  segmentedWall3: document.getElementById('segmentedWall3Toggle'),
  rectangularMirror: document.getElementById('rectMirrorToggle'),
  rectangularMirror2: document.getElementById('rectMirror2Toggle'),
  rectangularMirror3: document.getElementById('rectMirror3Toggle'),
  mirrorDome: document.getElementById('mirrorDomeToggle'),
  mirrorDome2: document.getElementById('mirrorDome2Toggle'),
  mirrorDome3: document.getElementById('mirrorDome3Toggle'),
  triangularMirror: document.getElementById('triangularMirrorToggle'),
  triangularMirror2: document.getElementById('triangularMirror2Toggle'),
  triangularMirror3: document.getElementById('triangularMirror3Toggle'),
  coloredWall: document.getElementById('coloredWallToggle'),
  coloredWall2: document.getElementById('coloredWall2Toggle'),
  coloredWall3: document.getElementById('coloredWall3Toggle'),
  magnifyingGlass: document.getElementById('magnifyingGlassToggle'),
  magnifyingGlass2: document.getElementById('magnifyingGlass2Toggle'),
  magnifyingGlass3: document.getElementById('magnifyingGlass3Toggle'),
  waterTube: document.getElementById('waterTubeToggle'),
  waterTube2: document.getElementById('waterTube2Toggle'),
  waterTube3: document.getElementById('waterTube3Toggle'),
  spinningCircle: document.getElementById('spinningCircleToggle'),
  spinningCircle2: document.getElementById('spinningCircle2Toggle'),
  spinningCircle3: document.getElementById('spinningCircle3Toggle'),
  tintedGlass: document.getElementById('tintedGlassToggle'),
  tintedGlass2: document.getElementById('tintedGlass2Toggle'),
  tintedGlass3: document.getElementById('tintedGlass3Toggle')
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
  if (selectedElement && selectedElement !== element) {
    selectedElement.controlsVisible = false;
  }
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
  
  element.controlsVisible = true; // Set controlsVisible to true
  activeControls = controls;
  selectedElement = element;
  
  // Stop event propagation
  event.stopPropagation();
}

function hideAllControls() {
  Object.values(elementControls).forEach(control => {
    control.style.display = 'none';
  });
  if (selectedElement) {
    selectedElement.controlsVisible = false; // Set controlsVisible to false
  }
  activeControls = null;
  selectedElement = null;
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
update = function(currentTime) {
  originalUpdate(currentTime);
  updateControlPosition();
};

// Function to emit particles with null checks for sliders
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

    const offset = (Math.random() * height - height / 2);
    const offsetX = offset * Math.cos(lightAngle + Math.PI / 2);
    const offsetY = offset * Math.sin(lightAngle + Math.PI / 2);

    const particleColor = source.color || 'white';

    const particle = new ColorParticle(
      source.x + offsetX,
      source.y + offsetY,
      particleColor,
      randomSpeed
    );

    particle.velocity.x = randomSpeed * Math.cos(lightAngle);
    particle.velocity.y = randomSpeed * Math.sin(lightAngle);

    // Set isRefracted to true if the color is not white
    if (particleColor.toLowerCase() !== 'white') {
      particle.isRefracted = true;
    }

    particles.push(particle);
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

  // Find relevant control elements
  const angleSlider = document.querySelector('#prismControls .rotation-slider');
  const angle2Slider = document.querySelector('#prism2Controls .rotation-slider');
  const angle3Slider = document.querySelector('#prism3Controls .rotation-slider');
  const wallAngleSlider = document.querySelector('#wallControls .rotation-slider');
  const wall2AngleSlider = document.querySelector('#wall2Controls .rotation-slider');
  const wall3AngleSlider = document.querySelector('#wall3Controls .rotation-slider');
  const mirrorAngleSlider = document.querySelector('#mirrorDomeControls .rotation-slider');
  const mirror2AngleSlider = document.querySelector('#mirrorDome2Controls .rotation-slider');
  const mirror3AngleSlider = document.querySelector('#mirrorDome3Controls .rotation-slider');
  const rectMirrorAngleSlider = document.querySelector('#rectMirrorControls .rotation-slider');
  const rectMirror2AngleSlider = document.querySelector('#rectMirror2Controls .rotation-slider');
  const rectMirror3AngleSlider = document.querySelector('#rectMirror3Controls .rotation-slider');
  const segmentedWallAngleSlider = document.querySelector('#segmentedWallControls .rotation-slider');
  const segmentedWall2AngleSlider = document.querySelector('#segmentedWall2Controls .rotation-slider');
  const segmentedWall3AngleSlider = document.querySelector('#segmentedWall3Controls .rotation-slider');
  const triangularMirrorAngleSlider = document.querySelector('#triangularMirrorControls .rotation-slider');
  const triangularMirror2AngleSlider = document.querySelector('#triangularMirror2Controls .rotation-slider');
  const triangularMirror3AngleSlider = document.querySelector('#triangularMirror3Controls .rotation-slider');
  const coloredWallAngleSlider = document.querySelector('#coloredWallControls .rotation-slider');
  const coloredWall2AngleSlider = document.querySelector('#coloredWall2Controls .rotation-slider');
  const coloredWall3AngleSlider = document.querySelector('#coloredWall3Controls .rotation-slider');
  const magnifyingGlassAngleSlider = document.querySelector('#magnifyingGlassControls .size-slider');
  const magnifyingGlassAngleSlider2 = document.querySelector('#magnifyingGlass2Controls .size-slider');
  const magnifyingGlassAngleSlider3 = document.querySelector('#magnifyingGlass3Controls .size-slider');
  const tintedGlassAngleSlider = document.querySelector('#tintedGlassControls .rotation-slider');
  const tintedGlassAngleSlider2 = document.querySelector('#tintedGlass2Controls .rotation-slider');
  const tintedGlassAngleSlider3 = document.querySelector('#tintedGlass3Controls .rotation-slider');
  
  // Draw first set of objects based on visibility with null checks for sliders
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
    prism.angle = angleSlider ? angleSlider.value * Math.PI / 180 : Math.PI / 4;
    prism.draw(ctx);
  }
  
  if (elementVisibility.prism2) {
    prism2.angle = angle2Slider ? angle2Slider.value * Math.PI / 180 : Math.PI / 4;
    prism2.draw(ctx);
  }
  
  if (elementVisibility.prism3) {
    prism3.angle = angle3Slider ? angle3Slider.value * Math.PI / 180 : Math.PI / 4;
    prism3.draw(ctx);
  }
  
  if (elementVisibility.wall) {
    wall.angle = wallAngleSlider ? wallAngleSlider.value : 0;
    wall.draw(ctx);
  }
  
  if (elementVisibility.wall2) {
    wall2.angle = wall2AngleSlider ? wall2AngleSlider.value : 0;
    wall2.draw(ctx);
  }
  
  if (elementVisibility.wall3) {
    wall3.angle = wall3AngleSlider ? wall3AngleSlider.value : 0;
    wall3.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome) {
    mirrorDome.angle = mirrorAngleSlider ? mirrorAngleSlider.value : 0;
    mirrorDome.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome2) {
    mirrorDome2.angle = mirror2AngleSlider ? mirror2AngleSlider.value : 0;
    mirrorDome2.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome3) {
    mirrorDome3.angle = mirror3AngleSlider ? mirror3AngleSlider.value : 0;
    mirrorDome3.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror) {
    rectangularMirror.angle = rectMirrorAngleSlider ? rectMirrorAngleSlider.value : 15;
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror2) {
    rectangularMirror2.angle = rectMirror2AngleSlider ? rectMirror2AngleSlider.value : 15;
    rectangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror3) {
    rectangularMirror3.angle = rectMirror3AngleSlider ? rectMirror3AngleSlider.value : 15;
    rectangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall) {
    segmentedWall.angle = segmentedWallAngleSlider ? segmentedWallAngleSlider.value : 0;
    segmentedWall.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall2) {
    segmentedWall2.angle = segmentedWall2AngleSlider ? segmentedWall2AngleSlider.value : 0;
    segmentedWall2.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall3) {
    segmentedWall3.angle = segmentedWall3AngleSlider ? segmentedWall3AngleSlider.value : 0;
    segmentedWall3.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror) {
    triangularMirror.angle = triangularMirrorAngleSlider ? triangularMirrorAngleSlider.value : 15;
    triangularMirror.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror2) {
    triangularMirror2.angle = triangularMirror2AngleSlider ? triangularMirror2AngleSlider.value : 15;
    triangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror3) {
    triangularMirror3.angle = triangularMirror3AngleSlider ? triangularMirror3AngleSlider.value : 15;
    triangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.coloredWall) {
    coloredWall.angle = coloredWallAngleSlider ? coloredWallAngleSlider.value : 90;
    coloredWall.draw(ctx);
  }
  
  if (elementVisibility.coloredWall2) {
    coloredWall2.angle = coloredWall2AngleSlider ? coloredWall2AngleSlider.value : 90;
    coloredWall2.draw(ctx);
  }
  
  if (elementVisibility.coloredWall3) {
    coloredWall3.angle = coloredWall3AngleSlider ? coloredWall3AngleSlider.value : 90;
    coloredWall3.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass) {
    magnifyingGlass.radius = magnifyingGlassAngleSlider ? parseInt(magnifyingGlassAngleSlider.value) : 50;
    magnifyingGlass.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass2) {
    magnifyingGlass2.radius = magnifyingGlassAngleSlider2 ? parseInt(magnifyingGlassAngleSlider2.value) : 50;
    magnifyingGlass2.draw(ctx);
  }
  
  if (elementVisibility.magnifyingGlass3) {
    magnifyingGlass3.radius = magnifyingGlassAngleSlider3 ? parseInt(magnifyingGlassAngleSlider3.value) : 50;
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
    tintedGlass.angle = tintedGlassAngleSlider ? parseInt(tintedGlassAngleSlider.value) : 0;
    tintedGlass.draw(ctx);
  }

  if (elementVisibility.tintedGlass2) {
    tintedGlass2.angle = tintedGlassAngleSlider2 ? parseInt(tintedGlassAngleSlider2.value) : 0;
    tintedGlass2.draw(ctx);
  }

  if (elementVisibility.tintedGlass3) {
    tintedGlass3.angle = tintedGlassAngleSlider3 ? parseInt(tintedGlassAngleSlider3.value) : 0;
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
    
    // ...existing code for other elements...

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

// Event listeners
canvas.addEventListener('mousedown', (e) => {
  const point = getCanvasPoint(e);
  mouseDownTime = performance.now();
  isDragging = false;  // Reset drag state

  if (elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
    isDraggingPrism = true;
    dragOffset.x = point.x - prism.x;
    dragOffset.y = point.y - prism.y;
    prism.attachedTo = null;  // Detach when starting to drag
  }

  // ...existing code...

  if (elementVisibility.tintedGlass && tintedGlass.containsPoint(point.x, point.y)) {
    isDraggingTintedGlass = true;
    dragOffset.x = point.x - tintedGlass.x;
    dragOffset.y = point.y - tintedGlass.y;
    tintedGlass.attachedTo = null;  // Detach when starting to drag
  }

  if (elementVisibility.tintedGlass2 && tintedGlass2.containsPoint(point.x, point.y)) {
    isDraggingTintedGlass2 = true;
    dragOffset.x = point.x - tintedGlass2.x;
    dragOffset.y = point.y - tintedGlass2.y;
    tintedGlass2.attachedTo = null;  // Detach when starting to drag
  }

  if (elementVisibility.tintedGlass3 && tintedGlass3.containsPoint(point.x, point.y)) {
    isDraggingTintedGlass3 = true;
    dragOffset.x = point.x - tintedGlass3.x;
    dragOffset.y = point.y - tintedGlass3.y;
    tintedGlass3.attachedTo = null;  // Detach when starting to drag
  }

  updateCursor(point.x, point.y);
});

// ...existing code for mousemove and mouseup events...

// Start simulation
update(performance.now());