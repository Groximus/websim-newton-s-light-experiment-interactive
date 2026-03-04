/**
 * Simulator of light particles interacting with optical elements.
 */
import { ColorParticle } from './colorParticle.js';
import { LightSource } from './lightSource.js';
import { Prism } from './prism.js';
import { Wall, SegmentedWall, ColoredWall } from './wall.js';
import { MirrorDome, RectangularMirror, TriangularMirror } from './mirror.js';
import { MagnifyingGlass } from './magnifyingGlass.js';
import { WaterTube } from './waterTube.js';
import { SpinningCircle } from './spinningCircle.js';
import { TintedGlass } from './tintedGlass.js';
import { PhotoSensor } from './photoSensor.js';
import { ThermalVision } from './thermalVision.js';
import { InfraredFilter } from './infraredFilter.js';
import { OpticalMount } from './opticalMount.js';
import { WavelengthDetector } from './waveleghtDetector.js';
import { LightCentrifuge } from './lightCentrifuge.js';
import { GravitationalField } from './gravitationalField.js';
import { Retroreflector } from './retroreflector.js';
import { NotchFilter } from './notchFilter.js';
import { BandPassFilter } from './bandPassFilter.js';
import { SphereProjector } from './sphereProjector.js';

// --- Global Color Helpers ---
function lerpHex(colorA, colorB, t) {
  const parse = (c) => {
    let hex = (c || '#FFFFFF').replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(x => x + x).join('');
    const num = parseInt(hex, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  };
  const [r1, g1, b1] = parse(colorA);
  const [r2, g2, b2] = parse(colorB);
  const resR = Math.round(r1 + (r2 - r1) * t);
  const resG = Math.round(g1 + (g2 - g1) * t);
  const resB = Math.round(b1 + (b2 - b1) * t);
  const f = (n) => n.toString(16).padStart(2, '0');
  return `#${f(resR)}${f(resG)}${f(resB)}`;
}

function wavelengthToHex(wl) {
  // Extended spectrum includes ultraviolet at 300 nm (rendered as black),
  // then visible 400–700 nm, and infrared at 800 nm (also black).
  const spectrum = [
    { wl: 300, hex: '#000000' }, // Ultraviolet (UV)
    { wl: 400, hex: '#8B00FF' },
    { wl: 420, hex: '#4B0082' },
    { wl: 470, hex: '#0000FF' },
    { wl: 490, hex: '#00FFFF' },
    { wl: 530, hex: '#00FF00' },
    { wl: 580, hex: '#FFFF00' },
    { wl: 620, hex: '#FF7F00' },
    { wl: 700, hex: '#FF0000' },
    { wl: 800, hex: '#000000' }  // Infrared (IR)
  ];
  if (wl <= 300) return spectrum[0].hex;
  if (wl >= 800) return spectrum[spectrum.length - 1].hex;
  for (let i = 0; i < spectrum.length - 1; i++) {
    if (wl >= spectrum[i].wl && wl <= spectrum[i + 1].wl) {
      const t = (wl - spectrum[i].wl) / (spectrum[i + 1].wl - spectrum[i].wl);
      return lerpHex(spectrum[i].hex, spectrum[i + 1].hex, t);
    }
  }
  return '#FFFFFF';
}

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const trailCanvas = document.createElement('canvas');
const trailCtx = trailCanvas.getContext('2d');
const engine = Matter.Engine.create();
const world = engine.world;

 // Camera (zoom & pan) for world elements/particles
let cameraScale = 1;
let cameraOffsetX = 0;
let cameraOffsetY = 0;

// Middle-mouse panning state
let isPanning = false;
let panStartScreenX = 0;
let panStartScreenY = 0;
let panStartOffsetX = 0;
let panStartOffsetY = 0;

// Disable world gravity (we'll handle it per particle)
engine.world.gravity.y = 0;

  // Setup canvas size
function resizeCanvas() {
  const parent = canvas.parentElement;
  if (!parent) return;

  // Store previous dimensions for ratio calculations
  previousWidth = canvas.width;
  previousHeight = canvas.height;

  // Determine new height from parent (use vertical size as basis)
  const parentHeight = parent.clientHeight;
  const newHeight = Math.max(1, Math.round(parentHeight)); // ensure at least 1px

  // Compute width to enforce a 16:9 aspect ratio based on the vertical size
  const aspectRatio = 16 / 9;
  const newWidth = Math.max(1, Math.round(newHeight * aspectRatio));

  // Set CSS size to the computed 16:9 box and center it horizontally within the parent
  canvas.style.width = `${newWidth}px`;
  canvas.style.height = `${newHeight}px`;
  canvas.style.display = 'block';
  canvas.style.marginLeft = 'auto';
  canvas.style.marginRight = 'auto';

  // Only update backing store if dimensions actually changed
  if (canvas.width !== newWidth || canvas.height !== newHeight) {
    canvas.width = newWidth;
    canvas.height = newHeight;

    if (trailCanvas) {
      trailCanvas.style.width = `${newWidth}px`;
      trailCanvas.style.height = `${newHeight}px`;
      trailCanvas.width = newWidth;
      trailCanvas.height = newHeight;
    }
  }
}

let previousWidth = canvas.width;
let previousHeight = canvas.height;
resizeCanvas();

 // Global flags
window.enableInfrared = false;
window.activeThermalVisionRects = [];
window.angleDifferentiation = 1.0; // Default multiplier for angle spread
window.particleSizeMultiplier = 1.0; // Default multiplier for particle & trail size
window.particleBlurMultiplier = 0.0; // Default multiplier for particle & trail blur
window.particleWavyness = 0.0; // Default waviness (no zigzag)
window.particleWavynessUnion = 0.0; // Default union waviness (no shared zigzag)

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
  
  wall4.x *= widthRatio;
  wall4.y *= heightRatio;
  
  wall5.x *= widthRatio;
  wall5.y *= heightRatio;
  
  wall6.x *= widthRatio;
  wall6.y *= heightRatio;
  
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

  bandPassFilter.x *= widthRatio;
  bandPassFilter.y *= heightRatio;
  bandPassFilter2.x *= widthRatio;
  bandPassFilter2.y *= heightRatio;
  bandPassFilter3.x *= widthRatio;
  bandPassFilter3.y *= heightRatio;
  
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
  
  photoSensor.x *= widthRatio;
  photoSensor.y *= heightRatio;
  photoSensor2.x *= widthRatio;
  photoSensor2.y *= heightRatio;
  photoSensor3.x *= widthRatio;
  photoSensor3.y *= heightRatio;

  if (typeof thermalVision !== 'undefined') {
    thermalVision.x *= widthRatio;
    thermalVision.y *= heightRatio;
  }
  if (typeof thermalVision2 !== 'undefined') {
    thermalVision2.x *= widthRatio;
    thermalVision2.y *= heightRatio;
  }
  if (typeof thermalVision3 !== 'undefined') {
    thermalVision3.x *= widthRatio;
    thermalVision3.y *= heightRatio;
  }
  
  infraredFilter.x *= widthRatio;
  infraredFilter.y *= heightRatio;
  infraredFilter2.x *= widthRatio;
  infraredFilter2.y *= heightRatio;
  infraredFilter3.x *= widthRatio;
  infraredFilter3.y *= heightRatio;
  
  opticalMount.x *= widthRatio;
  opticalMount.y *= heightRatio;
  opticalMount2.x *= widthRatio;
  opticalMount2.y *= heightRatio;
  opticalMount3.x *= widthRatio;
  opticalMount3.y *= heightRatio;

  if (typeof wavelengthDetector !== 'undefined') {
    wavelengthDetector.x *= widthRatio;
    wavelengthDetector.y *= heightRatio;
  }

  notchFilter.x *= widthRatio;
  notchFilter.y *= heightRatio;
  notchFilter2.x *= widthRatio;
  notchFilter2.y *= heightRatio;
  notchFilter3.x *= widthRatio;
  notchFilter3.y *= heightRatio;

  gravitationalField.x *= widthRatio;
  gravitationalField.y *= heightRatio;
  gravitationalField2.x *= widthRatio;
  gravitationalField2.y *= heightRatio;
  gravitationalField3.x *= widthRatio;
  gravitationalField3.y *= heightRatio;
  
  previousWidth = canvas.width;
  previousHeight = canvas.height;
});

 // Update mouse interaction to use canvas-relative coordinates
function getCanvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  // Screen-space coordinates in canvas pixels
  const screenX = (e.clientX - rect.left) * scaleX;
  const screenY = (e.clientY - rect.top) * scaleY;

  // Convert from screen-space to world-space using the inverse camera transform
  return {
    x: (screenX - cameraOffsetX) / cameraScale,
    y: (screenY - cameraOffsetY) / cameraScale
  };
}

// Convert world coordinates (simulation space) to screen space (CSS pixels)
function worldToScreen(x, y) {
  const rect = canvas.getBoundingClientRect();
  const worldX = x * cameraScale + cameraOffsetX;
  const worldY = y * cameraScale + cameraOffsetY;

  const scaleCssX = rect.width / canvas.width;
  const scaleCssY = rect.height / canvas.height;

  return {
    x: rect.left + worldX * scaleCssX,
    y: rect.top + worldY * scaleCssY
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
const wall4 = new Wall(canvas.width - 110, canvas.height / 2, 20, 200, 0);
const wall5 = new Wall(canvas.width - 140, canvas.height / 3, 20, 200, 0);
const wall6 = new Wall(canvas.width - 170, canvas.height / 4, 20, 200, 0);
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

// Place the primary segmented wall to the left and slightly down from the magnifying glass
// (left by ~120px, down by ~40px)
if (typeof segmentedWall !== 'undefined' && segmentedWall !== null) {
  segmentedWall.x = magnifyingGlass.x - 120;
  segmentedWall.y = magnifyingGlass.y + 40;
}
const magnifyingGlass2 = new MagnifyingGlass(canvas.width - 450, canvas.height / 3 - 50);
const magnifyingGlass3 = new MagnifyingGlass(canvas.width - 350, canvas.height / 4 - 50);
const waterTube = new WaterTube(400, canvas.height / 2);
const waterTube2 = new WaterTube(600, canvas.height / 2);
const waterTube3 = new WaterTube(800, canvas.height / 2);
const spinningCircle = new SpinningCircle(canvas.width - 300, canvas.height / 2);
const spinningCircle2 = new SpinningCircle(canvas.width - 450, canvas.height / 3);
const spinningCircle3 = new SpinningCircle(canvas.width - 600, canvas.height / 4);
const tintedGlass = new TintedGlass(canvas.width - 200, canvas.height / 2);
const tintedGlass2 = new TintedGlass(canvas.width - 250, canvas.height / 3);
const tintedGlass3 = new TintedGlass(canvas.width - 300, canvas.height / 4);
const photoSensor = new PhotoSensor(canvas.width - 400, canvas.height / 2);
const photoSensor2 = new PhotoSensor(canvas.width - 450, canvas.height / 3);
const photoSensor3 = new PhotoSensor(canvas.width - 500, canvas.height / 4);
const thermalVision = new ThermalVision(canvas.width / 2, canvas.height / 2);
const thermalVision2 = new ThermalVision(canvas.width / 2 + 80, canvas.height / 2);
const thermalVision3 = new ThermalVision(canvas.width / 2 - 80, canvas.height / 2);
const infraredFilter = new InfraredFilter(canvas.width - 350, canvas.height / 2);
const infraredFilter2 = new InfraredFilter(canvas.width - 400, canvas.height / 3);
const infraredFilter3 = new InfraredFilter(canvas.width - 450, canvas.height / 4);
const opticalMount = new OpticalMount(canvas.width / 2, canvas.height - 100);
const opticalMount2 = new OpticalMount(canvas.width / 2, canvas.height - 200);
const opticalMount3 = new OpticalMount(canvas.width / 2, canvas.height - 300);
const wavelengthDetector = new WavelengthDetector(canvas.width / 2, canvas.height / 2 - 150);
const lightCentrifuge = new LightCentrifuge(canvas.width / 2 + 150, canvas.height / 2 + 200);
const lightCentrifuge2 = new LightCentrifuge(canvas.width / 2 + 250, canvas.height / 2);
const lightCentrifuge3 = new LightCentrifuge(canvas.width / 2 + 350, canvas.height / 2);
const gravitationalField = new GravitationalField(canvas.width / 2, 220);
const gravitationalField2 = new GravitationalField(canvas.width / 4, canvas.height / 4);
const gravitationalField3 = new GravitationalField(canvas.width / 4, (canvas.height / 4) * 3);
const retroreflector = new Retroreflector(canvas.width / 2, canvas.height / 2 + 100);
const retroreflector2 = new Retroreflector(canvas.width / 2 + 100, canvas.height / 2 + 100);
const retroreflector3 = new Retroreflector(canvas.width / 2 - 100, canvas.height / 2 + 100);
const sphereProjector = new SphereProjector(canvas.width / 2, canvas.height / 2 - 80);
const sphereProjector2 = new SphereProjector(canvas.width / 2 + 160, canvas.height / 2 - 80);
const sphereProjector3 = new SphereProjector(canvas.width / 2 - 160, canvas.height / 2 - 80);
const notchFilter = new NotchFilter(canvas.width / 2 - 200, canvas.height / 2 + 100);
const notchFilter2 = new NotchFilter(canvas.width / 2 - 250, canvas.height / 2 + 100);
const notchFilter3 = new NotchFilter(canvas.width / 2 - 300, canvas.height / 2 + 100);
const bandPassFilter = new BandPassFilter(canvas.width / 2 - 100, canvas.height / 2 + 150);
const bandPassFilter2 = new BandPassFilter(canvas.width / 2 - 150, canvas.height / 2 + 150);
const bandPassFilter3 = new BandPassFilter(canvas.width / 2 - 200, canvas.height / 2 + 150);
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
let isDraggingWall4 = false;
let isDraggingWall5 = false;
let isDraggingWall6 = false;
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
let isDraggingPhotoSensor = false;
let isDraggingPhotoSensor2 = false;
let isDraggingPhotoSensor3 = false;
let isDraggingThermalVision = false;
let isDraggingThermalVision2 = false;
let isDraggingThermalVision3 = false;
let isDraggingInfraredFilter = false;
let isDraggingInfraredFilter2 = false;
let isDraggingInfraredFilter3 = false;
let isDraggingOpticalMount = false;
let isDraggingOpticalMount2 = false;
let isDraggingOpticalMount3 = false;
let isDraggingWavelengthDetector = false;
let isDraggingLightCentrifuge = false;
let isDraggingLightCentrifuge2 = false;
let isDraggingLightCentrifuge3 = false;
let isDraggingGravitationalField = false;
let isDraggingGravitationalField2 = false;
let isDraggingGravitationalField3 = false;
let isDraggingRetroreflector = false;
let isDraggingRetroreflector2 = false;
let isDraggingRetroreflector3 = false;
let isDraggingNotchFilter = false;
let isDraggingNotchFilter2 = false;
let isDraggingNotchFilter3 = false;
let isDraggingBandPassFilter = false;
let isDraggingSphereProjector = false;
let isDraggingSphereProjector2 = false;
let isDraggingSphereProjector3 = false;
let isDraggingBandPassFilter2 = false;
let isDraggingBandPassFilter3 = false;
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
  wall4: false,
  wall5: false,
  wall6: false,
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
  tintedGlass: true,
  tintedGlass2: false,
  tintedGlass3: false,
  photoSensor: true,
  photoSensor2: false,
  photoSensor3: false,
  thermalVision: false,
  thermalVision2: false,
  thermalVision3: false,
  infraredFilter: false,
  infraredFilter2: false,
  infraredFilter3: false,
  opticalMount: false,
  opticalMount2: false,
  opticalMount3: false,
  wavelengthDetector: false,
  lightCentrifuge: true,
  lightCentrifuge2: false,
  lightCentrifuge3: false,
  gravitationalField: true,
  gravitationalField2: false,
  gravitationalField3: false,
  retroreflector: true,
  retroreflector2: false,
  retroreflector3: false,
  sphereProjector: true,
  sphereProjector2: false,
  sphereProjector3: false,
  notchFilter: true,
  notchFilter2: false,
  notchFilter3: false,
  bandPassFilter: true,
  bandPassFilter2: false,
  bandPassFilter3: false,
};

const elementInstances = {
  lightSource,
  lightSource2,
  lightSource3,
  prism,
  prism2,
  prism3,
  wall,
  wall2,
  wall3,
  wall4,
  wall5,
  wall6,
  segmentedWall,
  segmentedWall2,
  segmentedWall3,
  rectangularMirror,
  rectangularMirror2,
  rectangularMirror3,
  mirrorDome,
  mirrorDome2,
  mirrorDome3,
  triangularMirror,
  triangularMirror2,
  triangularMirror3,
  coloredWall,
  coloredWall2,
  coloredWall3,
  magnifyingGlass,
  magnifyingGlass2,
  magnifyingGlass3,
  waterTube,
  waterTube2,
  waterTube3,
  spinningCircle,
  spinningCircle2,
  spinningCircle3,
  tintedGlass,
  tintedGlass2,
  tintedGlass3,
  photoSensor,
  photoSensor2,
  photoSensor3,
  thermalVision,
  thermalVision2,
  thermalVision3,
  infraredFilter,
  infraredFilter2,
  infraredFilter3,
  opticalMount,
  opticalMount2,
  opticalMount3,
  wavelengthDetector,
  lightCentrifuge,
  lightCentrifuge2,
  lightCentrifuge3,
  gravitationalField,
  gravitationalField2,
  gravitationalField3,
  retroreflector,
  retroreflector2,
  retroreflector3,
  sphereProjector,
  sphereProjector2,
  sphereProjector3,
  notchFilter,
  notchFilter2,
  notchFilter3,
  bandPassFilter,
  bandPassFilter2,
  bandPassFilter3,
};

function ensureElementInView(element) {
  if (!element || typeof element.x !== 'number' || typeof element.y !== 'number') return;

  const margin = 50;
  const minX = margin;
  const maxX = Math.max(margin, canvas.width - margin);
  const minY = margin;
  const maxY = Math.max(margin, canvas.height - margin);

  if (element.x < minX) element.x = minX;
  if (element.x > maxX) element.x = maxX;
  if (element.y < minY) element.y = minY;
  if (element.y > maxY) element.y = maxY;
}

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
  wall4: document.querySelector('#wall4Controls'),
  wall5: document.querySelector('#wall5Controls'),
  wall6: document.querySelector('#wall6Controls'),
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
  tintedGlass3: document.querySelector('#tintedGlass3Controls'),
  photoSensor: document.querySelector('#photoSensorControls'),
  photoSensor2: document.querySelector('#photoSensor2Controls'),
  photoSensor3: document.querySelector('#photoSensor3Controls'),
  thermalVision: document.querySelector('#thermalVisionControls'),
  thermalVision2: document.querySelector('#thermalVision2Controls'),
  thermalVision3: document.querySelector('#thermalVision3Controls'),
  infraredFilter: document.querySelector('#infraredFilterControls'),
  infraredFilter2: document.querySelector('#infraredFilter2Controls'),
  infraredFilter3: document.querySelector('#infraredFilter3Controls'),
  opticalMount: document.querySelector('#opticalMountControls'),
  opticalMount2: document.querySelector('#opticalMount2Controls'),
  opticalMount3: document.querySelector('#opticalMount3Controls'),
  wavelengthDetector: document.querySelector('#wavelengthDetectorControls'),
  lightCentrifuge: document.querySelector('#lightCentrifugeControls'),
  lightCentrifuge2: document.querySelector('#lightCentrifuge2Controls'),
  lightCentrifuge3: document.querySelector('#lightCentrifuge3Controls'),
  gravitationalField: document.querySelector('#gravitationalFieldControls'),
  gravitationalField2: document.querySelector('#gravitationalField2Controls'),
  gravitationalField3: document.querySelector('#gravitationalField3Controls'),
  retroreflector: document.querySelector('#retroreflectorControls'),
  retroreflector2: document.querySelector('#retroreflector2Controls'),
  retroreflector3: document.querySelector('#retroreflector3Controls'),
  notchFilter: document.querySelector('#notchFilterControls'),
  notchFilter2: document.querySelector('#notchFilter2Controls'),
  notchFilter3: document.querySelector('#notchFilter3Controls'),
  bandPassFilter: document.querySelector('#bandPassFilterControls'),
  bandPassFilter2: document.querySelector('#bandPassFilter2Controls'),
  bandPassFilter3: document.querySelector('#bandPassFilter3Controls'),
  sphereProjector: document.querySelector('#sphereProjectorControls'),
  sphereProjector2: document.querySelector('#sphereProjector2Controls'),
  sphereProjector3: document.querySelector('#sphereProjector3Controls'),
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
    if (key.match(/(prism|wall|mirrorDome|rectangularMirror|coloredWall)/)) {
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
      const element = key === 'coloredWall' ? coloredWall : 
                     key === 'coloredWall2' ? coloredWall2 : coloredWall3;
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
      const element = key === 'magnifyingGlass' ? magnifyingGlass : 
                     key === 'magnifyingGlass2' ? magnifyingGlass2 : magnifyingGlass3;
      const rotationSlider = control.querySelector('.rotation-slider');
      const sizeSlider = control.querySelector('.size-slider');
      const xOffsetSlider = control.querySelector('.x-offset-slider');
      const yOffsetSlider = control.querySelector('.y-offset-slider');
      const speedMultiplierSlider = control.querySelector('.speed-multiplier-slider');
      const combineToggle = control.querySelector('.combine-toggle');
      
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseInt(e.target.value);
          const rotationLabel = control.querySelector('.rotation-value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }
      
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

      if (speedMultiplierSlider) {
        element.speedMultiplier = parseFloat(speedMultiplierSlider.value) || 1.0;
        speedMultiplierSlider.addEventListener('input', (e) => {
          const value = parseFloat(e.target.value) || 1.0;
          element.speedMultiplier = Math.max(0.1, Math.min(10, value));
          const speedLabel = control.querySelector('.speed-multiplier-value');
          if (speedLabel) speedLabel.textContent = element.speedMultiplier.toFixed(1);
        });
      }
      
      if (combineToggle) {
        combineToggle.addEventListener('change', (e) => {
          element.combineColor = e.target.checked;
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
    if (key.match(/^wall\d*$/)) {
      const element = elementInstances[key];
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

      const decomposeToggle = control.querySelector('.decompose-toggle');
      if (decomposeToggle) {
        element.decomposesWhite = true;
        decomposeToggle.checked = true;
        decomposeToggle.addEventListener('change', (e) => {
          element.decomposesWhite = e.target.checked;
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

      const decomposeToggle = control.querySelector('.decompose-toggle');
      if (decomposeToggle) {
        element.decomposesWhite = true;
        decomposeToggle.checked = true;
        decomposeToggle.addEventListener('change', (e) => {
          element.decomposesWhite = e.target.checked;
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

      const decomposeToggle = control.querySelector('.decompose-toggle');
      if (decomposeToggle) {
        element.decomposesWhite = true;
        decomposeToggle.checked = true;
        decomposeToggle.addEventListener('change', (e) => {
          element.decomposesWhite = e.target.checked;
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
      const rotateAttachmentsToggle = control.querySelector('.rotate-attachments-toggle');
      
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

      if (rotateAttachmentsToggle) {
        rotateAttachmentsToggle.checked = element.rotatingAttachments;
        rotateAttachmentsToggle.addEventListener('change', (e) => {
          element.rotatingAttachments = e.target.checked;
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

  // For photo sensors
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('photoSensor')) {
      const element = key === 'photoSensor' ? photoSensor :
                     key === 'photoSensor2' ? photoSensor2 : photoSensor3;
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

  // For tinted glass
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('tintedGlass')) {
      const element = key === 'tintedGlass' ? tintedGlass : 
                     key === 'tintedGlass2' ? tintedGlass2 : tintedGlass3;
      
      const rotationSlider = control.querySelector('.rotation-slider');
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const opacitySlider = control.querySelector('.opacity-slider');
      const colorSelect = control.querySelector('.color-select');
      
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseFloat(e.target.value);
          const rotationLabel = control.querySelector('label .value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }

      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value, 10);
          const widthLabel = control.querySelector('.width-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value, 10);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }

      if (opacitySlider) {
        // Initialize from default slider value (0–100 => 0–1)
        element.opacity = parseInt(opacitySlider.value, 10) / 100;
        opacitySlider.addEventListener('input', (e) => {
          const value = parseInt(e.target.value, 10) || 0;
          element.opacity = Math.max(0, Math.min(1, value / 100));
          const opacityLabel = control.querySelector('.opacity-value');
          if (opacityLabel) opacityLabel.textContent = value;
        });
      }
      
      if (colorSelect) {
        // Set initial color
        element.color = colorSelect.value;
        colorSelect.addEventListener('change', (e) => {
          element.color = e.target.value;
        });
      }
    }
  });

  // For thermal vision rectangles
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('thermalVision')) {
      const element =
        key === 'thermalVision'
          ? thermalVision
          : key === 'thermalVision2'
          ? thermalVision2
          : thermalVision3;

      const rotationSlider = control.querySelector('.rotation-slider');
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');

      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseFloat(e.target.value);
          const rotationLabel = control.querySelector('label .value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }

      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value, 10);
          const widthLabel = control.querySelector('.width-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }

      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value, 10);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For infrared filters
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('infraredFilter')) {
      const element = key === 'infraredFilter' ? infraredFilter : 
                     key === 'infraredFilter2' ? infraredFilter2 : infraredFilter3;
      
      const rotationSlider = control.querySelector('.rotation-slider');
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const opacitySlider = control.querySelector('.opacity-slider');
      
      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseFloat(e.target.value);
          const rotationLabel = control.querySelector('label .value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }

      if (widthSlider) {
        widthSlider.addEventListener('input', (e) => {
          element.width = parseInt(e.target.value, 10);
          const widthLabel = control.querySelector('.width-value');
          if (widthLabel) widthLabel.textContent = e.target.value;
        });
      }
      
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value, 10);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }

      if (opacitySlider) {
        element.opacity = parseInt(opacitySlider.value, 10) / 100;
        opacitySlider.addEventListener('input', (e) => {
          const value = parseInt(e.target.value, 10) || 0;
          element.opacity = Math.max(0, Math.min(1, value / 100));
          const opacityLabel = control.querySelector('.opacity-value');
          if (opacityLabel) opacityLabel.textContent = value;
        });
      }
    }
  });

  // For optical mounts
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('opticalMount')) {
      const element =
        key === 'opticalMount'
          ? opticalMount
          : key === 'opticalMount2'
          ? opticalMount2
          : opticalMount3;

      const rotateAttachmentsToggle = control.querySelector('.rotate-attachments-toggle');
      const rotationSlider = control.querySelector('.rotation-slider');
      const spacingSlider = control.querySelector('.spacing-slider');
      const heightSlider = control.querySelector('.height-slider');

      if (rotateAttachmentsToggle) {
        rotateAttachmentsToggle.checked = element.rotatingAttachments;
        rotateAttachmentsToggle.addEventListener('change', (e) => {
          element.rotatingAttachments = e.target.checked;
        });
      }

      if (rotationSlider) {
        rotationSlider.addEventListener('input', (e) => {
          element.angle = parseFloat(e.target.value) || 0;
          const rotationLabel = control.querySelector('.rotation-value');
          if (rotationLabel) rotationLabel.textContent = e.target.value;
        });
      }

      if (spacingSlider) {
        spacingSlider.addEventListener('input', (e) => {
          element.spacing = parseInt(e.target.value, 10);
          const spacingLabel = control.querySelector('.spacing-value');
          if (spacingLabel) spacingLabel.textContent = e.target.value;
        });
      }

      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.socketHeight = parseInt(e.target.value, 10);
          const heightLabel = control.querySelector('.height-value');
          if (heightLabel) heightLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For wavelength detector
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('wavelengthDetector')) {
      const element = wavelengthDetector;
      const sizeSlider = control.querySelector('.size-slider');

      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value, 10);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }
  });

  // For light centrifuges
  Object.entries(elementControls).forEach(([key, control]) => {
    if (key.startsWith('lightCentrifuge')) {
      const element = key === 'lightCentrifuge' ? lightCentrifuge :
                     key === 'lightCentrifuge2' ? lightCentrifuge2 : lightCentrifuge3;
      const sizeSlider = control.querySelector('.size-slider');
      const particleLimitSlider = control.querySelector('.particle-limit-slider');

      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value, 10);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }

      if (particleLimitSlider) {
        element.particleLimit = parseInt(particleLimitSlider.value, 10);
        particleLimitSlider.addEventListener('input', (e) => {
          element.particleLimit = parseInt(e.target.value, 10);
          const limitLabel = control.querySelector('.particle-limit-value');
          if (limitLabel) limitLabel.textContent = e.target.value;
        });
      }

      const speedMultiplierSlider = control.querySelector('.speed-multiplier-slider');
      if (speedMultiplierSlider) {
        element.speedMultiplier = parseFloat(speedMultiplierSlider.value) || 1.0;
        speedMultiplierSlider.addEventListener('input', (e) => {
          element.speedMultiplier = parseFloat(e.target.value) || 1.0;
          const speedLabel = control.querySelector('.speed-multiplier-value');
          if (speedLabel) speedLabel.textContent = element.speedMultiplier.toFixed(1);
        });
      }
    }

    // For retroreflectors
    if (key.startsWith('retroreflector')) {
      const element = elementInstances[key];
      const sizeSlider = control.querySelector('.size-slider');
      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value, 10);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }
    }

    // For Notch / Band-Pass filters
    if (key.startsWith('notchFilter') || key.startsWith('bandPassFilter')) {
      const element = elementInstances[key];
      const rotationSlider = control.querySelector('.rotation-slider');
      const widthSlider = control.querySelector('.width-slider');
      const heightSlider = control.querySelector('.height-slider');
      const fromWlSlider = control.querySelector('.from-wl-slider');
      const toWlSlider = control.querySelector('.to-wl-slider');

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
          const label = control.querySelector('.size-value');
          if (label) label.textContent = e.target.value;
        });
      }
      if (heightSlider) {
        heightSlider.addEventListener('input', (e) => {
          element.height = parseInt(e.target.value);
          const label = control.querySelector('.height-value');
          if (label) label.textContent = e.target.value;
        });
      }
      if (fromWlSlider) {
        fromWlSlider.addEventListener('input', (e) => {
          element.fromWl = parseInt(e.target.value);
          const label = control.querySelector('.from-wl-value');
          if (label) label.textContent = e.target.value;
        });
      }
      if (toWlSlider) {
        toWlSlider.addEventListener('input', (e) => {
          element.toWl = parseInt(e.target.value);
          const label = control.querySelector('.to-wl-value');
          if (label) label.textContent = e.target.value;
        });
      }
    }

    // For gravitational fields
    if (key.startsWith('gravitationalField')) {
      const element = elementInstances[key];
      const sizeSlider = control.querySelector('.size-slider');
      const rateSlider = control.querySelector('.rate-slider');

      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value, 10);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }

      if (rateSlider) {
        element.increaseRate = parseFloat(rateSlider.value);
        rateSlider.addEventListener('input', (e) => {
          element.increaseRate = parseFloat(e.target.value);
          const rateLabel = control.querySelector('.rate-value');
          if (rateLabel) rateLabel.textContent = parseFloat(e.target.value).toFixed(2);
        });
      }
    }

    // Sphere Projector controls
    if (key.startsWith('sphereProjector')) {
      const element =
        key === 'sphereProjector'
          ? sphereProjector
          : key === 'sphereProjector2'
          ? sphereProjector2
          : sphereProjector3;

      const sizeSlider = control.querySelector('.size-slider');
      const spiralSlider = control.querySelector('.spiral-step-slider');

      if (sizeSlider) {
        sizeSlider.addEventListener('input', (e) => {
          element.radius = parseInt(e.target.value, 10);
          const sizeLabel = control.querySelector('.size-value');
          if (sizeLabel) sizeLabel.textContent = e.target.value;
        });
      }

      if (spiralSlider) {
        spiralSlider.addEventListener('input', (e) => {
          element.spiralStepDeg = parseInt(e.target.value, 10);
          const stepLabel = control.querySelector('.spiral-step-value');
          if (stepLabel) stepLabel.textContent = e.target.value;
        });
      }
    }
  });
}

function popupIdToElementKey(popupId) {
  if (!popupId) return null;

  // Normalize: remove trailing "Controls"
  let base = popupId.replace('Controls', '');

  // Handle numbered clones (e.g. lightCentrifuge2Controls -> lightCentrifuge2)
  // base already preserves numeric suffix if present.

  // Special-case simple "light" popups that map to lightSource keys:
  // - light -> lightSource
  // - light2 -> lightSource2, etc.
  if (/^light\d*$/.test(base)) {
    return base.replace(/^light/, 'lightSource');
  }

  // Rectangular mirror shortcut: rectMirror -> rectangularMirror
  if (base.startsWith('rectMirror')) {
    return base.replace('rectMirror', 'rectangularMirror');
  }

  // Wavelength detector keeps the same base name
  if (base === 'wavelengthDetector') {
    return 'wavelengthDetector';
  }

  // Default: return the normalized base (covers numbered variants like lightCentrifuge2)
  return base;
}

// Make values editable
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
  window.highQualityGraphics = false; // Default to low quality graphics
  window.angleDifferentiation = 1.0; // Initialize angle differentiation
  initializeControls();
  makeValuesEditable();

  // Add gear icons in the Elements menu for active elements
  document.querySelectorAll('.elements-menu .element-toggle').forEach((row) => {
    const checkbox = row.querySelector('input[type="checkbox"]');
    const label = row.querySelector('label');
    if (!checkbox || !label) return;

    // Avoid duplicates
    if (row.querySelector('.element-gear')) return;

    const gearBtn = document.createElement('button');
    gearBtn.type = 'button';
    gearBtn.className = 'element-gear';
    gearBtn.textContent = '⚙';
    gearBtn.title = 'Open Controls';

    // Initial visibility based on checkbox state
    gearBtn.style.visibility = checkbox.checked ? 'visible' : 'hidden';

    // Insert gear before the label text
    label.parentElement.insertBefore(gearBtn, label);

    gearBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ev.preventDefault();

      const key = getElementKeyFromToggleId(checkbox.id);
      if (!key) return;

      const element = elementInstances[key];
      // Map element key to controls key (lights use "light", "light2", ...)
      let controlsKey;
      if (key.startsWith('lightSource')) {
        controlsKey = key.replace('lightSource', 'light');
      } else {
        controlsKey = key;
      }
      const controls = elementControls[controlsKey];
      if (!element || !controls) return;

      // Toggle behavior: if this element's controls are already open, close them
      if (selectedElement === element && activeControls === controls && controls.style.display !== 'none') {
        hideAllControls();
        return;
      }

      const rect = gearBtn.getBoundingClientRect();
      const fakeEvent = {
        clientX: rect.right,
        clientY: rect.top + rect.height / 2,
        stopPropagation: () => {}
      };

      showControls(element, controls, fakeEvent);
    });
  });

  // Inject a close ("×") button into every popup-controls panel
  document.querySelectorAll('.popup-controls').forEach((popup) => {
    // Avoid adding duplicates if called again
    if (popup.querySelector('.popup-close')) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'popup-close';
    btn.textContent = '×';
    btn.title = 'Delete Element';
    popup.appendChild(btn);
  });

  // Handle element removal when clicking the close button in a popup
  document.addEventListener('click', (e) => {
    const closeBtn = e.target.closest('.popup-close');
    if (!closeBtn) return;

    const popup = closeBtn.closest('.popup-controls');
    if (!popup || !popup.id) return;

    const key = popupIdToElementKey(popup.id);
    if (!key || !elementInstances[key]) return;

    // Hide the element in the simulation
    elementVisibility[key] = false;

    // Uncheck and update its toggle in the Elements list, if present
    const toggle = toggleVisibility[key];
    if (toggle) {
      toggle.checked = false;
    }

    // Hide the popup itself
    popup.style.display = 'none';

    // Clear selectedElement/activeControls if this was the active one
    if (selectedElement === elementInstances[key]) {
      selectedElement = null;
      activeControls = null;
    }

    // Briefly glow the Elements button to give feedback
    const elementsBtn = document.getElementById('elementsBtn');
    if (elementsBtn) {
      elementsBtn.classList.add('elements-btn-glow');
      const handleAnimationEnd = () => {
        elementsBtn.classList.remove('elements-btn-glow');
        elementsBtn.removeEventListener('animationend', handleAnimationEnd);
      };
      elementsBtn.addEventListener('animationend', handleAnimationEnd);
    }

    // Stop this click from bubbling to other handlers
    e.stopPropagation();
  });

  const startupWarning = document.getElementById('startupWarning');
  if (startupWarning) {
    setTimeout(() => {
      startupWarning.remove();
    }, 60000);
  }

  const hideHudToggle = document.getElementById('hideHudToggle');
  const hideHudLabel = document.querySelector('.hide-hud-btn');

  function setHudHidden(hidden) {
    const hudSelectors = [
      '.infrared-btn',
      '.ultraviolet-btn',
      '.trail-btn',
      '.high-quality-btn',
      '.hide-connections-btn',
      '#fullscreenBtn',
      '.settings-container',
      '.elements-container'
    ];
    hudSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        el.style.display = hidden ? 'none' : '';
      });
    });

    // Always keep the Hide HUD control visible
    if (hideHudLabel) {
      hideHudLabel.style.display = '';
      // Move the Hide HUD button depending on state:
      // - When HUD is hidden -> move down to fullscreen button position (bottom: 40px)
      // - When HUD is visible -> restore original position (bottom: 220px)
      hideHudLabel.style.bottom = hidden ? '40px' : '220px';
    }

    // Close open menus/modals when hiding HUD
    if (hidden) {
      const settingsModal = document.querySelector('.settings-modal');
      const elementsMenu = document.querySelector('.elements-menu');
      if (settingsModal) settingsModal.classList.add('hidden');
      if (elementsMenu) elementsMenu.classList.add('hidden');
    }
  }

  if (hideHudToggle) {
    // Initialize position/visibility based on current state
    setHudHidden(hideHudToggle.checked);

    hideHudToggle.addEventListener('change', (e) => {
      setHudHidden(e.target.checked);
    });
  }

  const ultravioletToggle = document.getElementById('ultravioletToggle');
  if (ultravioletToggle) {
    ultravioletToggle.checked = false;
    ultravioletToggle.addEventListener('change', (e) => {
      window.enableUltraviolet = e.target.checked;
      if (!window.enableUltraviolet && Array.isArray(particles)) {
        particles = particles.filter(p => {
          if (!p) return true;
          return p.wavelength !== 300;
        });
      }
    });
  }

  // Settings modal handling
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsModal = document.querySelector('.settings-modal');
  const angleDiffSlider = document.getElementById('angleDiffSlider');
  const angleDiffValue = document.querySelector('.angle-diff-value');
  const particleSizeSlider = document.getElementById('particleSizeSlider');
  const particleSizeValue = document.querySelector('.particle-size-value');
  const particleBlurSlider = document.getElementById('particleBlurSlider');
  const particleBlurValue = document.querySelector('.particle-blur-value');
  const particleWavynessSlider = document.getElementById('particleWavynessSlider');
  const particleWavynessValue = document.querySelector('.particle-wavyness-value');
  const particleWavynessUnionSlider = document.getElementById('particleWavynessUnionSlider');
  const particleWavynessUnionValue = document.querySelector('.particle-wavyness-union-value');

  if (settingsBtn && settingsModal) {
    settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      settingsModal.classList.remove('hidden');
    });

    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) {
        settingsModal.classList.add('hidden');
      }
    });
  }

  if (angleDiffSlider && angleDiffValue) {
    angleDiffSlider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value);
      window.angleDifferentiation = value;
      angleDiffValue.textContent = value.toFixed(1);
    });
  }

  if (particleSizeSlider && particleSizeValue) {
    particleSizeSlider.value = window.particleSizeMultiplier.toString();
    particleSizeValue.textContent = window.particleSizeMultiplier.toFixed(1);

    particleSizeSlider.addEventListener('input', (e) => {
      const value = parseFloat(e.target.value) || 1.0;
      window.particleSizeMultiplier = Math.max(0.1, Math.min(10, value));
      particleSizeValue.textContent = window.particleSizeMultiplier.toFixed(1);
    });
  }

  if (particleBlurSlider && particleBlurValue) {
    particleBlurSlider.value = window.particleBlurMultiplier.toString();
    particleBlurValue.textContent = window.particleBlurMultiplier.toFixed(1);

    particleBlurSlider.addEventListener('input', (e) => {
      const raw = parseFloat(e.target.value) || 0.0;
      const clamped = Math.max(0, Math.min(10, raw));
      window.particleBlurMultiplier = clamped;
      particleBlurValue.textContent = clamped.toFixed(1);
    });
  }

  if (particleWavynessSlider && particleWavynessValue) {
    particleWavynessSlider.value = (window.particleWavyness || 0).toString();
    particleWavynessValue.textContent = Math.round(window.particleWavyness || 0).toString();

    particleWavynessSlider.addEventListener('input', (e) => {
      const raw = parseFloat(e.target.value) || 0;
      const clamped = Math.max(0, Math.min(100, raw));
      window.particleWavyness = clamped;
      particleWavynessValue.textContent = Math.round(clamped).toString();
    });
  }

  if (particleWavynessUnionSlider && particleWavynessUnionValue) {
    particleWavynessUnionSlider.value = (window.particleWavynessUnion || 0).toString();
    particleWavynessUnionValue.textContent = Math.round(window.particleWavynessUnion || 0).toString();

    particleWavynessUnionSlider.addEventListener('input', (e) => {
      const raw = parseFloat(e.target.value) || 0;
      const clamped = Math.max(0, Math.min(100, raw));
      window.particleWavynessUnion = clamped;
      particleWavynessUnionValue.textContent = Math.round(clamped).toString();
    });
  }

  const hideConnectionsToggle = document.getElementById('hideConnectionsToggle');
  if (hideConnectionsToggle) {
    hideConnectionsToggle.addEventListener('change', (e) => {
      window.hideConnections = e.target.checked;
    });
  }

  const highQualityToggle = document.getElementById('highQualityToggle');
  if (highQualityToggle) {
    highQualityToggle.checked = false;
    highQualityToggle.addEventListener('change', (e) => {
      window.highQualityGraphics = e.target.checked;
    });
  }

  const infraredToggle = document.getElementById('infraredToggle');
  if (infraredToggle) {
    infraredToggle.checked = false;
    infraredToggle.addEventListener('change', (e) => {
      window.enableInfrared = e.target.checked;

      // When disabling infrared, remove all existing infrared particles
      if (!window.enableInfrared && Array.isArray(particles)) {
        particles = particles.filter(p => {
          if (!p || typeof p.color !== 'string') return true;
          const c = p.color.toLowerCase();
          // Infrared is represented by black in this sim
          return c !== '#000000' && c !== 'black' && c !== 'infrared';
        });
      }
    });
  }
});

function getElementKeyFromToggleId(toggleId) {
  if (!toggleId) return null;
  return toggleId.replace('Toggle', '');
}

// Element controls toggles
const toggleVisibility = {
  lightSource: document.getElementById('lightSourceToggle'),
  lightSource2: document.getElementById('lightSource2Toggle'),
  lightSource3: document.getElementById('lightSource3Toggle'),
  lightCentrifuge: document.getElementById('lightCentrifugeToggle'),
  lightCentrifuge2: document.getElementById('lightCentrifuge2Toggle'),
  lightCentrifuge3: document.getElementById('lightCentrifuge3Toggle'),
  prism: document.getElementById('prismToggle'),
  prism2: document.getElementById('prism2Toggle'),
  prism3: document.getElementById('prism3Toggle'),
  wall: document.getElementById('wallToggle'),
  wall2: document.getElementById('wall2Toggle'),
  wall3: document.getElementById('wall3Toggle'),
  wall4: document.getElementById('wall4Toggle'),
  wall5: document.getElementById('wall5Toggle'),
  wall6: document.getElementById('wall6Toggle'),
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
  tintedGlass3: document.getElementById('tintedGlass3Toggle'),
  photoSensor: document.getElementById('photoSensorToggle'),
  photoSensor2: document.getElementById('photoSensor2Toggle'),
  photoSensor3: document.getElementById('photoSensor3Toggle'),
  thermalVision: document.getElementById('thermalVisionToggle'),
  thermalVision2: document.getElementById('thermalVision2Toggle'),
  thermalVision3: document.getElementById('thermalVision3Toggle'),
  infraredFilter: document.getElementById('infraredFilterToggle'),
  infraredFilter2: document.getElementById('infraredFilter2Toggle'),
  infraredFilter3: document.getElementById('infraredFilter3Toggle'),
  opticalMount: document.getElementById('opticalMountToggle'),
  opticalMount2: document.getElementById('opticalMount2Toggle'),
  opticalMount3: document.getElementById('opticalMount3Toggle'),
  wavelengthDetector: document.getElementById('wavelengthDetectorToggle'),
  notchFilter: document.getElementById('notchFilterToggle'),
  notchFilter2: document.getElementById('notchFilter2Toggle'),
  notchFilter3: document.getElementById('notchFilter3Toggle'),
  bandPassFilter: document.getElementById('bandPassFilterToggle'),
  bandPassFilter2: document.getElementById('bandPassFilter2Toggle'),
  bandPassFilter3: document.getElementById('bandPassFilter3Toggle'),
  // Gravitational fields toggles (ensure gear buttons sync and controls open)
  sphereProjector: document.getElementById('sphereProjectorToggle'),
  gravitationalField: document.getElementById('gravitationalFieldToggle'),
  gravitationalField2: document.getElementById('gravitationalField2Toggle'),
  gravitationalField3: document.getElementById('gravitationalField3Toggle'),
  retroreflector: document.getElementById('retroreflectorToggle'),
  retroreflector2: document.getElementById('retroreflector2Toggle'),
  retroreflector3: document.getElementById('retroreflector3Toggle'),
  sphereProjector: document.getElementById('sphereProjectorToggle'),
  sphereProjector2: document.getElementById('sphereProjector2Toggle'),
  sphereProjector3: document.getElementById('sphereProjector3Toggle'),
};

 // Add visibility toggle event listeners
Object.entries(toggleVisibility).forEach(([key, element]) => {
  if (element) {
    element.addEventListener('click', () => {
      elementVisibility[key] = element.checked;

      // Show/hide the gear icon next to this toggle based on active state
      const row = element.closest('.element-toggle');
      if (row) {
        const gear = row.querySelector('.element-gear');
        if (gear) {
          gear.style.visibility = element.checked ? 'visible' : 'hidden';
        }
      }

      // When an element is enabled, ensure it is positioned within the visible viewport
      if (element.checked) {
        const instance = elementInstances[key];
        if (instance) {
          ensureElementInView(instance);
        }
      }
    });
  }
});

// Initialize visibility state based on checkbox state
Object.entries(toggleVisibility).forEach(([key, element]) => {
  if (element) {
    elementVisibility[key] = element.checked;

    // Sync initial gear visibility as well
    const row = element.closest('.element-toggle');
    if (row) {
      const gear = row.querySelector('.element-gear');
      if (gear) {
        gear.style.visibility = element.checked ? 'visible' : 'hidden';
      }
    }
  }
});

 // Function to show controls for an element
function showControls(element, controls, event) {
  // Hide any active controls first
  if (selectedElement && selectedElement !== element) {
    selectedElement.controlsVisible = false;
  }
  hideAllControls();

  // First make the popup visible so we can measure it
  controls.style.display = 'block';

  // Position controls close to the click/tap location (in screen space)
  let left = event.clientX + 20;
  let top = event.clientY;

  controls.style.left = `${left}px`;
  controls.style.top = `${top}px`;

  // Prevent controls from going off-screen
  const controlsRect = controls.getBoundingClientRect();

  // If it goes off the right edge, flip to the left of the click
  if (controlsRect.right > window.innerWidth) {
    left = event.clientX - controlsRect.width - 20;
  }

  // If it goes off the bottom edge, shift upward
  if (controlsRect.bottom > window.innerHeight) {
    top = Math.max(10, window.innerHeight - controlsRect.height - 10);
  }

  // Apply corrected position
  controls.style.left = `${left}px`;
  controls.style.top = `${top}px`;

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
    // Convert the element's world position to screen coordinates,
    // taking camera zoom and pan into account.
    const screenPos = worldToScreen(selectedElement.x, selectedElement.y);

    let left = screenPos.x + 20;
    let top = screenPos.y;

    activeControls.style.left = `${left}px`;
    activeControls.style.top = `${top}px`;

    // Prevent controls from going off-screen
    const controlsRect = activeControls.getBoundingClientRect();

    if (controlsRect.right > window.innerWidth) {
      left = screenPos.x - controlsRect.width - 20;
    }
    if (controlsRect.bottom > window.innerHeight) {
      top = Math.max(10, window.innerHeight - controlsRect.height - 10);
    }

    activeControls.style.left = `${left}px`;
    activeControls.style.top = `${top}px`;
  }
}

// Update control positions during animation
const originalUpdate = update;
update = function(currentTime) {
  originalUpdate(currentTime);
  updateControlPosition();
};

/**
 * Emit particles based on the light's sliders.
 * Intensity scales smoothly from 0 up, and any positive intensity
 * always emits at least 1 particle per frame.
 */
function createParticles(source, intensitySlider, speedSlider, angleSlider) {
  const intensityValue = intensitySlider ? parseFloat(intensitySlider.value) || 0 : 20;
  // Roughly 0–30 particles across the 0–100 slider range, but never 0 when > 0
  const particleCount = intensityValue > 0 ? Math.max(1, Math.round(intensityValue * 0.3)) : 0;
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
  // Calculate deltaTime for accurate rate-based logic (redshift)
  if (!window._lastUpdateTimestamp) window._lastUpdateTimestamp = currentTime;
  const deltaTime = Math.min(50, currentTime - window._lastUpdateTimestamp);
  window._lastUpdateTimestamp = currentTime;

  Matter.Engine.update(engine);
  
  // Update attached elements
  updateAttachedElement(prism);
  updateAttachedElement(prism2);
  updateAttachedElement(prism3);
  updateAttachedElement(wall);
  updateAttachedElement(wall2);
  updateAttachedElement(wall3);
  updateAttachedElement(wall4);
  updateAttachedElement(wall5);
  updateAttachedElement(wall6);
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
  updateAttachedElement(photoSensor);
  updateAttachedElement(photoSensor2);
  updateAttachedElement(photoSensor3);
  updateAttachedElement(thermalVision);
  updateAttachedElement(thermalVision2);
  updateAttachedElement(thermalVision3);
  updateAttachedElement(infraredFilter);
  updateAttachedElement(infraredFilter2);
  updateAttachedElement(infraredFilter3);
  updateAttachedElement(opticalMount);
  updateAttachedElement(opticalMount2);
  updateAttachedElement(opticalMount3);
  updateAttachedElement(wavelengthDetector);
  updateAttachedElement(lightCentrifuge);
  updateAttachedElement(lightCentrifuge2);
  updateAttachedElement(lightCentrifuge3);
  updateAttachedElement(gravitationalField);
  updateAttachedElement(gravitationalField2);
  updateAttachedElement(gravitationalField3);
  updateAttachedElement(notchFilter);
  updateAttachedElement(notchFilter2);
  updateAttachedElement(notchFilter3);
  updateAttachedElement(bandPassFilter);
  updateAttachedElement(bandPassFilter2);
  updateAttachedElement(bandPassFilter3);
  updateAttachedElement(retroreflector);
  updateAttachedElement(retroreflector2);
  updateAttachedElement(retroreflector3);

  // Clear main canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Apply camera transform so all world elements/particles are zoomed/panned
  ctx.save();
  ctx.setTransform(cameraScale, 0, 0, cameraScale, cameraOffsetX, cameraOffsetY);

  // Draw white border around the playable area (world bounds)
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 2 / cameraScale; // keep border visually constant when zooming
  ctx.strokeRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
  
  // Get trail toggle element with null check
  const trailToggle = document.getElementById('trailToggle') || { checked: true };
  
  // Fade trails over time (classic trail effect)
  function fadeTrails() {
    trailCtx.save();
    trailCtx.globalCompositeOperation = 'source-over';
    trailCtx.fillStyle = 'rgba(0, 0, 0, 0.15)'; // slight fade to black
    trailCtx.fillRect(0, 0, trailCanvas.width, trailCanvas.height);
    trailCtx.restore();
  }

  if (trailToggle.checked) {
    fadeTrails();
    // Draw trails canvas onto main canvas
    ctx.drawImage(trailCanvas, 0, 0);
  } else {
    // When trails are off, keep the trail canvas clean
    trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
  }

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
    prism.angle = angleSlider ? angleSlider.value * Math.PI / 180 : 2 * Math.PI;
    prism.draw(ctx);
  }
  
  if (elementVisibility.prism2) {
    prism2.angle = angle2Slider ? angle2Slider.value * Math.PI / 180 : 2 * Math.PI;
    prism2.draw(ctx);
  }
  
  if (elementVisibility.prism3) {
    prism3.angle = angle3Slider ? angle3Slider.value * Math.PI / 180 : 2 * Math.PI;
    prism3.draw(ctx);
  }
  
  if (elementVisibility.wall) {
    wall.angle = wallAngleSlider ? wallAngleSlider.value : 360;
    wall.draw(ctx);
  }
  
  if (elementVisibility.wall2) {
    wall2.angle = wall2AngleSlider ? wall2AngleSlider.value : 360;
    wall2.draw(ctx);
  }
  
  if (elementVisibility.wall3) {
    wall3.angle = wall3AngleSlider ? wall3AngleSlider.value : 360;
    wall3.draw(ctx);
  }

  if (elementVisibility.wall4) {
    const wall4Slider = document.querySelector('#wall4Controls .rotation-slider');
    wall4.angle = wall4Slider ? wall4Slider.value : 360;
    wall4.draw(ctx);
  }

  if (elementVisibility.wall5) {
    const wall5Slider = document.querySelector('#wall5Controls .rotation-slider');
    wall5.angle = wall5Slider ? wall5Slider.value : 360;
    wall5.draw(ctx);
  }

  if (elementVisibility.wall6) {
    const wall6Slider = document.querySelector('#wall6Controls .rotation-slider');
    wall6.angle = wall6Slider ? wall6Slider.value : 360;
    wall6.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome) {
    mirrorDome.angle = mirrorAngleSlider ? mirrorAngleSlider.value : 360;
    mirrorDome.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome2) {
    mirrorDome2.angle = mirror2AngleSlider ? mirror2AngleSlider.value : 360;
    mirrorDome2.draw(ctx);
  }
  
  if (elementVisibility.mirrorDome3) {
    mirrorDome3.angle = mirror3AngleSlider ? mirror3AngleSlider.value : 360;
    mirrorDome3.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror) {
    rectangularMirror.angle = rectMirrorAngleSlider ? rectMirrorAngleSlider.value : 370;
    rectangularMirror.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror2) {
    rectangularMirror2.angle = rectMirror2AngleSlider ? rectMirror2AngleSlider.value : 360;
    rectangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.rectangularMirror3) {
    rectangularMirror3.angle = rectMirror3AngleSlider ? rectMirror3AngleSlider.value : 360;
    rectangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall) {
    segmentedWall.angle = segmentedWallAngleSlider ? segmentedWallAngleSlider.value : 360;
    segmentedWall.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall2) {
    segmentedWall2.angle = segmentedWall2AngleSlider ? segmentedWall2AngleSlider.value : 360;
    segmentedWall2.draw(ctx);
  }
  
  if (elementVisibility.segmentedWall3) {
    segmentedWall3.angle = segmentedWall3AngleSlider ? segmentedWall3AngleSlider.value : 360;
    segmentedWall3.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror) {
    triangularMirror.angle = triangularMirrorAngleSlider ? triangularMirrorAngleSlider.value : 360;
    triangularMirror.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror2) {
    triangularMirror2.angle = triangularMirror2AngleSlider ? triangularMirror2AngleSlider.value : 360;
    triangularMirror2.draw(ctx);
  }
  
  if (elementVisibility.triangularMirror3) {
    triangularMirror3.angle = triangularMirror3AngleSlider ? triangularMirror3AngleSlider.value : 360;
    triangularMirror3.draw(ctx);
  }
  
  if (elementVisibility.coloredWall) {
    coloredWall.angle = coloredWallAngleSlider ? coloredWallAngleSlider.value : 360;
    coloredWall.draw(ctx);
  }
  
  if (elementVisibility.coloredWall2) {
    coloredWall2.angle = coloredWall2AngleSlider ? coloredWall2AngleSlider.value : 360;
    coloredWall2.draw(ctx);
  }
  
  if (elementVisibility.coloredWall3) {
    coloredWall3.angle = coloredWall3AngleSlider ? coloredWall3AngleSlider.value : 360;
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
    tintedGlass.draw(ctx);
  }
  
  if (elementVisibility.tintedGlass2) {
    tintedGlass2.draw(ctx);
  }
  
  if (elementVisibility.tintedGlass3) {
    tintedGlass3.draw(ctx);
  }
  
  if (elementVisibility.photoSensor) {
    photoSensor.updateParticleCount(particles);
    photoSensor.draw(ctx);
  }
  
  if (elementVisibility.photoSensor2) {
    photoSensor2.updateParticleCount(particles);
    photoSensor2.draw(ctx);
  }
  
  if (elementVisibility.photoSensor3) {
    photoSensor3.updateParticleCount(particles);
    photoSensor3.draw(ctx);
  }

  if (elementVisibility.thermalVision) {
    thermalVision.draw(ctx);
  }

  if (elementVisibility.thermalVision2) {
    thermalVision2.draw(ctx);
  }

  if (elementVisibility.thermalVision3) {
    thermalVision3.draw(ctx);
  }
  
  if (elementVisibility.infraredFilter) {
    infraredFilter.draw(ctx);
  }
  
  if (elementVisibility.infraredFilter2) {
    infraredFilter2.draw(ctx);
  }
  
  if (elementVisibility.infraredFilter3) {
    infraredFilter3.draw(ctx);
  }
  
  if (elementVisibility.opticalMount) {
    opticalMount.draw(ctx);
  }
  
  if (elementVisibility.opticalMount2) {
    opticalMount2.draw(ctx);
  }
  
  if (elementVisibility.opticalMount3) {
    opticalMount3.draw(ctx);
  }

  if (elementVisibility.wavelengthDetector) {
    wavelengthDetector.updateAverage(particles);
    wavelengthDetector.draw(ctx);
  }

  if (elementVisibility.lightCentrifuge) {
    lightCentrifuge.draw(ctx);
  }

  if (elementVisibility.lightCentrifuge2) {
    lightCentrifuge2.draw(ctx);
  }

  if (elementVisibility.lightCentrifuge3) {
    lightCentrifuge3.draw(ctx);
  }

  if (elementVisibility.gravitationalField) {
    gravitationalField.draw(ctx);
  }

  if (elementVisibility.gravitationalField2) {
    gravitationalField2.draw(ctx);
  }

  if (elementVisibility.gravitationalField3) {
    gravitationalField3.draw(ctx);
  }

  if (elementVisibility.retroreflector) {
    retroreflector.draw(ctx);
  }

  if (elementVisibility.retroreflector2) {
    retroreflector2.draw(ctx);
  }

  if (elementVisibility.retroreflector3) {
    retroreflector3.draw(ctx);
  }

  if (elementVisibility.notchFilter) {
    notchFilter.draw(ctx);
  }

  if (elementVisibility.notchFilter2) {
    notchFilter2.draw(ctx);
  }

  if (elementVisibility.notchFilter3) {
    notchFilter3.draw(ctx);
  }

  if (elementVisibility.bandPassFilter) {
    bandPassFilter.draw(ctx);
  }

  if (elementVisibility.bandPassFilter2) {
    bandPassFilter2.draw(ctx);
  }

  if (elementVisibility.bandPassFilter3) {
    bandPassFilter3.draw(ctx);
  }

  if (elementVisibility.sphereProjector) {
    sphereProjector.draw(ctx);
  }

  if (elementVisibility.sphereProjector2) {
    sphereProjector2.draw(ctx);
  }

  if (elementVisibility.sphereProjector3) {
    sphereProjector3.draw(ctx);
  }

  // Update active thermal vision regions for particle rendering
  window.activeThermalVisionRects = [];
  if (elementVisibility.thermalVision) window.activeThermalVisionRects.push(thermalVision);
  if (elementVisibility.thermalVision2) window.activeThermalVisionRects.push(thermalVision2);
  if (elementVisibility.thermalVision3) window.activeThermalVisionRects.push(thermalVision3);

  // Update particles speed from slider
  const newSpeed = speedSlider.value / 20;
  
  // Sort particles by z-index before drawing
  particles.sort((a, b) => a.zIndex - b.zIndex);
  
  // Update and draw particles
  let newParticles = [];
  particles = particles.filter(particle => {
    particle.update(currentTime);

    // Check priority areas (magnifiers and mirrors)
    let inMagnifierArea = false;
    const mgList = [
      { element: magnifyingGlass, visible: elementVisibility.magnifyingGlass },
      { element: magnifyingGlass2, visible: elementVisibility.magnifyingGlass2 },
      { element: magnifyingGlass3, visible: elementVisibility.magnifyingGlass3 }
    ];

    for (const mg of mgList) {
      if (mg.visible) {
        const dx = particle.x - mg.element.x;
        const dy = particle.y - mg.element.y;
        if (Math.sqrt(dx * dx + dy * dy) <= mg.element.radius) {
          inMagnifierArea = true;
          break;
        }
      }
    }

    let inMirrorArea = false;
    const mirrorList = [
      { element: mirrorDome, visible: elementVisibility.mirrorDome },
      { element: mirrorDome2, visible: elementVisibility.mirrorDome2 },
      { element: mirrorDome3, visible: elementVisibility.mirrorDome3 },
      { element: rectangularMirror, visible: elementVisibility.rectangularMirror },
      { element: rectangularMirror2, visible: elementVisibility.rectangularMirror2 },
      { element: rectangularMirror3, visible: elementVisibility.rectangularMirror3 },
      { element: triangularMirror, visible: elementVisibility.triangularMirror },
      { element: triangularMirror2, visible: elementVisibility.triangularMirror2 },
      { element: triangularMirror3, visible: elementVisibility.triangularMirror3 }
    ];

    for (const m of mirrorList) {
      if (m.visible && m.element.checkCollision(particle)) {
        inMirrorArea = true;
        break;
      }
    }

    // Check retroreflectors
    const retroList = [
      { element: retroreflector, visible: elementVisibility.retroreflector },
      { element: retroreflector2, visible: elementVisibility.retroreflector2 },
      { element: retroreflector3, visible: elementVisibility.retroreflector3 }
    ];

    for (const rr of retroList) {
      if (rr.visible && rr.element.checkCollision(particle)) {
        particle.touchedOtherElement = true;
        rr.element.reflect(particle);
        break;
      }
    }

    // Sphere Projector
    if (elementVisibility.sphereProjector && sphereProjector.checkCollision(particle)) {
      const result = sphereProjector.handleCollision(particle, newParticles, ColorParticle);
      if (result === 'remove') {
        return false;
      }
    }

    if (elementVisibility.sphereProjector2 && sphereProjector2.checkCollision(particle)) {
      const result = sphereProjector2.handleCollision(particle, newParticles, ColorParticle);
      if (result === 'remove') {
        return false;
      }
    }

    if (elementVisibility.sphereProjector3 && sphereProjector3.checkCollision(particle)) {
      const result = sphereProjector3.handleCollision(particle, newParticles, ColorParticle);
      if (result === 'remove') {
        return false;
      }
    }

    // Check notch and band-pass filters
    const filterList = [
      { element: notchFilter, visible: elementVisibility.notchFilter },
      { element: notchFilter2, visible: elementVisibility.notchFilter2 },
      { element: notchFilter3, visible: elementVisibility.notchFilter3 },
      { element: bandPassFilter, visible: elementVisibility.bandPassFilter },
      { element: bandPassFilter2, visible: elementVisibility.bandPassFilter2 },
      { element: bandPassFilter3, visible: elementVisibility.bandPassFilter3 }
    ];

    for (const fl of filterList) {
      if (fl.visible && fl.element.checkCollision(particle)) {
        particle.touchedOtherElement = true;
        const action = fl.element.handleParticle(particle);
        
        if (action === 'decompose') {
          // Decompose white light like prism but without redirection (bending)
          // Uses the standard decomposition spread angles
          const referenceAngle = -0.032;
          const multiplier = (typeof window !== 'undefined' && window.angleDifferentiation) || 1.0;

          const colors = [
            { hex: '#FF0000', wavelength: 700, baseAngle: -0.0580, gravity: 0.001 },
            { hex: '#FF7F00', wavelength: 620, baseAngle: -0.0514, gravity: 0.0010002 },
            { hex: '#FFFF00', wavelength: 580, baseAngle: -0.0449, gravity: 0.001004 },
            { hex: '#00FF00', wavelength: 530, baseAngle: -0.0383, gravity: 0.001006 },
            { hex: '#00FFFF', wavelength: 490, baseAngle: -0.0317, gravity: 0.001007 },
            { hex: '#0000FF', wavelength: 470, baseAngle: -0.0251, gravity: 0.001008 },
            { hex: '#4B0082', wavelength: 420, baseAngle: -0.0186, gravity: 0.001010 },
            { hex: '#8B00FF', wavelength: 400, baseAngle: -0.0120, gravity: 0.001012 }
          ];

          if (typeof window !== 'undefined' && window.enableInfrared) {
            colors.push({ hex: '#000000', wavelength: 800, baseAngle: -0.066, gravity: 0.001 });
          }
          if (typeof window !== 'undefined' && window.enableUltraviolet) {
            colors.push({ hex: '#000000', wavelength: 300, baseAngle: 0.0240, gravity: 0.001 });
          }

          const incidentAngle = Math.atan2(particle.velocity.y, particle.velocity.x);
          const offset = ColorParticle.decompositionOffset % colors.length;
          const rotatedColors = [...colors.slice(offset), ...colors.slice(0, offset)];
          ColorParticle.decompositionOffset++;

          rotatedColors.forEach((colorInfo) => {
            const spread = (colorInfo.baseAngle - referenceAngle) * multiplier;
            const finalAngle = incidentAngle + spread;
            
            const cloned = new ColorParticle(particle.x, particle.y, colorInfo.hex, particle.speed);
            cloned.wavelength = colorInfo.wavelength;
            cloned.isRefracted = true;
            cloned.gravity = colorInfo.gravity;
            cloned.lastCentrifugeMultiplier = particle.lastCentrifugeMultiplier || 1.0;
            cloned.lastMagnifierMultiplier = particle.lastMagnifierMultiplier || 1.0;
            cloned.velocity.x = particle.speed * Math.cos(finalAngle);
            cloned.velocity.y = particle.speed * Math.sin(finalAngle);
            newParticles.push(cloned);
          });
          return false; // Remove original white particle
        } else if (action === 'absorb') {
          particle.velocity.x = 0;
          particle.velocity.y = 0;
          particle.speed = 0;
          if (!particle.isFading) {
            particle.isFading = true;
            particle.fadeStartTime = performance.now();
          }
        }
      }
    }

    // Centrifuge speed logic: persist speed multiplier if in priority elements
    let currentCentrifugeMultiplier = 1;
    let inAnyCentrifuge = false;
    if (elementVisibility.lightCentrifuge && lightCentrifuge.checkCollision(particle)) {
      currentCentrifugeMultiplier = lightCentrifuge.speedMultiplier;
      inAnyCentrifuge = true;
    } else if (elementVisibility.lightCentrifuge2 && lightCentrifuge2.checkCollision(particle)) {
      currentCentrifugeMultiplier = lightCentrifuge2.speedMultiplier;
      inAnyCentrifuge = true;
    } else if (elementVisibility.lightCentrifuge3 && lightCentrifuge3.checkCollision(particle)) {
      currentCentrifugeMultiplier = lightCentrifuge3.speedMultiplier;
      inAnyCentrifuge = true;
    }

    if (inAnyCentrifuge) {
      particle.lastCentrifugeMultiplier = currentCentrifugeMultiplier;
    } else if (!inMagnifierArea && !inMirrorArea) {
      // Clear centrifuge multiplier only if not in a priority zone
      particle.lastCentrifugeMultiplier = 1;
    }

    // Apply combined speed (base speed * centrifuge boost * magnifier boost)
    particle.speed = newSpeed * (particle.lastCentrifugeMultiplier || 1) * (particle.lastMagnifierMultiplier || 1);

    // Light centrifuge interactions: capture particles that touch and spin them
    if (!inMagnifierArea && !inMirrorArea && (elementVisibility.lightCentrifuge || elementVisibility.lightCentrifuge2 || elementVisibility.lightCentrifuge3)) {
      // Primary centrifuge
      if (elementVisibility.lightCentrifuge && lightCentrifuge.checkCollision(particle)) {
        particle.touchedOtherElement = true;
        const captured = lightCentrifuge.captureParticle(particle);
        if (!captured) {
          // Particle limit reached, delete the particle
          return false;
        }
      } else if (lightCentrifuge.isParticleCaptured(particle.id)) {
        // Release when no longer inside
        lightCentrifuge.releaseParticle(particle.id);
      }

      // Second centrifuge
      if (elementVisibility.lightCentrifuge2 && lightCentrifuge2.checkCollision(particle)) {
        particle.touchedOtherElement = true;
        const captured = lightCentrifuge2.captureParticle(particle);
        if (!captured) {
          return false;
        }
      } else if (lightCentrifuge2.isParticleCaptured(particle.id)) {
        lightCentrifuge2.releaseParticle(particle.id);
      }

      // Third centrifuge
      if (elementVisibility.lightCentrifuge3 && lightCentrifuge3.checkCollision(particle)) {
        particle.touchedOtherElement = true;
        const captured = lightCentrifuge3.captureParticle(particle);
        if (!captured) {
          return false;
        }
      } else if (lightCentrifuge3.isParticleCaptured(particle.id)) {
        lightCentrifuge3.releaseParticle(particle.id);
      }
    } else {
      // If particle is in a magnifier area or centrifuges are off, ensure they are released
      if (lightCentrifuge.isParticleCaptured(particle.id)) lightCentrifuge.releaseParticle(particle.id);
      if (lightCentrifuge2.isParticleCaptured(particle.id)) lightCentrifuge2.releaseParticle(particle.id);
      if (lightCentrifuge3.isParticleCaptured(particle.id)) lightCentrifuge3.releaseParticle(particle.id);
    }
    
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
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
    
    if (elementVisibility.mirrorDome3 && mirrorDome3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = mirrorDome3.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
    
    if (elementVisibility.rectangularMirror && rectangularMirror.checkCollision(particle)) {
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
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
    
    if (elementVisibility.rectangularMirror2 && rectangularMirror2.checkCollision(particle)) {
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
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
    
    if (elementVisibility.rectangularMirror3 && rectangularMirror3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = rectangularMirror3.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
    
    if (elementVisibility.triangularMirror3 && triangularMirror3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = triangularMirror3.reflect(particle);
      if (result.decompose) {
        result.colors.forEach((colorInfo) => {
          const clonedParticle = new ColorParticle(
            result.position.x,
            result.position.y,
            colorInfo.hex,
            result.speed
          );
          clonedParticle.wavelength = colorInfo.wavelength;
          clonedParticle.lastCentrifugeMultiplier = result.lastCentrifugeMultiplier || 1.0;
          clonedParticle.lastMagnifierMultiplier = result.lastMagnifierMultiplier || 1.0;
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
    
    if (elementVisibility.wall3 && wall3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;

      if (!particle.isFading) {
        particle.isFading = true;
        particle.fadeStartTime = performance.now();
      }
    }

    if (elementVisibility.wall4 && wall4.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;
      if (!particle.isFading) { particle.isFading = true; particle.fadeStartTime = performance.now(); }
    }

    if (elementVisibility.wall5 && wall5.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;
      if (!particle.isFading) { particle.isFading = true; particle.fadeStartTime = performance.now(); }
    }

    if (elementVisibility.wall6 && wall6.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      particle.velocity.x = 0;
      particle.velocity.y = 0;
      particle.speed = 0;
      if (!particle.isFading) { particle.isFading = true; particle.fadeStartTime = performance.now(); }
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
    
    if (elementVisibility.segmentedWall3 && segmentedWall3.checkCollision(particle)) {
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
      
      if (interaction.action === 'decompose') {
        // Decompose white light into spectrum
        const colors = coloredWall.getSpectrumColors();

        // Rotate the order of colors to ensure fair distribution when limits are hit
        const offset = ColorParticle.decompositionOffset % colors.length;
        const rotatedColors = [...colors.slice(offset), ...colors.slice(0, offset)];
        ColorParticle.decompositionOffset++;

        rotatedColors.forEach((colorInfo) => {
          const decomposedParticle = new ColorParticle(particle.x, particle.y, colorInfo.hex, particle.speed);
          decomposedParticle.wavelength = colorInfo.wavelength;
          decomposedParticle.lastCentrifugeMultiplier = particle.lastCentrifugeMultiplier || 1.0;
          decomposedParticle.lastMagnifierMultiplier = particle.lastMagnifierMultiplier || 1.0;
          decomposedParticle.isRefracted = true;
          decomposedParticle.velocity.x = particle.velocity.x;
          decomposedParticle.velocity.y = particle.velocity.y;
          
          // Check if this color reflects or absorbs
          const colorInteraction = coloredWall.handleParticleCollision(decomposedParticle);
          if (colorInteraction.action === 'reflect') {
            // Reflect this colored particle
            const normalAngle = coloredWall.angle * Math.PI / 180;
            const normalX = Math.cos(normalAngle);
            const normalY = Math.sin(normalAngle);
            const dot = decomposedParticle.velocity.x * normalX + decomposedParticle.velocity.y * normalY;
            decomposedParticle.velocity.x = decomposedParticle.velocity.x - 2 * dot * normalX;
            decomposedParticle.velocity.y = decomposedParticle.velocity.y - 2 * dot * normalY;
            newParticles.push(decomposedParticle);
          }
          // If absorb, don't add to newParticles
        });
        return false; // Remove original white particle
      } else if (interaction.action === 'absorb') {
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
      
      if (interaction.action === 'decompose') {
        // Decompose white light into spectrum
        const colors = coloredWall2.getSpectrumColors();

        // Rotate the order of colors to ensure fair distribution when limits are hit
        const offset = ColorParticle.decompositionOffset % colors.length;
        const rotatedColors = [...colors.slice(offset), ...colors.slice(0, offset)];
        ColorParticle.decompositionOffset++;

        rotatedColors.forEach((colorInfo) => {
          const decomposedParticle = new ColorParticle(particle.x, particle.y, colorInfo.hex, particle.speed);
          decomposedParticle.wavelength = colorInfo.wavelength;
          decomposedParticle.isRefracted = true;
          decomposedParticle.velocity.x = particle.velocity.x;
          decomposedParticle.velocity.y = particle.velocity.y;
          
          // Check if this color reflects or absorbs
          const colorInteraction = coloredWall2.handleParticleCollision(decomposedParticle);
          if (colorInteraction.action === 'reflect') {
            // Reflect this colored particle
            const normalAngle = coloredWall2.angle * Math.PI / 180;
            const normalX = Math.cos(normalAngle);
            const normalY = Math.sin(normalAngle);
            const dot = decomposedParticle.velocity.x * normalX + decomposedParticle.velocity.y * normalY;
            decomposedParticle.velocity.x = decomposedParticle.velocity.x - 2 * dot * normalX;
            decomposedParticle.velocity.y = decomposedParticle.velocity.y - 2 * dot * normalY;
            newParticles.push(decomposedParticle);
          }
          // If absorb, don't add to newParticles
        });
        return false; // Remove original white particle
      } else if (interaction.action === 'absorb') {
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
    
    if (elementVisibility.coloredWall3 && coloredWall3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const interaction = coloredWall3.handleParticleCollision(particle);
      
      if (interaction.action === 'decompose') {
        // Decompose white light into spectrum
        const colors = coloredWall3.getSpectrumColors();

        // Rotate the order of colors to ensure fair distribution when limits are hit
        const offset = ColorParticle.decompositionOffset % colors.length;
        const rotatedColors = [...colors.slice(offset), ...colors.slice(0, offset)];
        ColorParticle.decompositionOffset++;

        rotatedColors.forEach((colorInfo) => {
          const decomposedParticle = new ColorParticle(particle.x, particle.y, colorInfo.hex, particle.speed);
          decomposedParticle.wavelength = colorInfo.wavelength;
          decomposedParticle.isRefracted = true;
          decomposedParticle.velocity.x = particle.velocity.x;
          decomposedParticle.velocity.y = particle.velocity.y;
          
          // Check if this color reflects or absorbs
          const colorInteraction = coloredWall3.handleParticleCollision(decomposedParticle);
          if (colorInteraction.action === 'reflect') {
            // Reflect this colored particle
            const normalAngle = coloredWall3.angle * Math.PI / 180;
            const normalX = Math.cos(normalAngle);
            const normalY = Math.sin(normalAngle);
            const dot = decomposedParticle.velocity.x * normalX + decomposedParticle.velocity.y * normalY;
            decomposedParticle.velocity.x = decomposedParticle.velocity.x - 2 * dot * normalX;
            decomposedParticle.velocity.y = decomposedParticle.velocity.y - 2 * dot * normalY;
            newParticles.push(decomposedParticle);
          }
          // If absorb, don't add to newParticles
        });
        return false; // Remove original white particle
      } else if (interaction.action === 'absorb') {
        particle.velocity.x = 0;
        particle.velocity.y = 0;
        particle.speed = 0;
        if (!particle.isFading) {
          particle.isFading = true;
          particle.fadeStartTime = performance.now();
        }
      } else { // reflect
        const normalAngle = coloredWall3.angle * Math.PI / 180;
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
    
    if (elementVisibility.magnifyingGlass3 && magnifyingGlass3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = magnifyingGlass3.handleParticle(particle);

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

    if (elementVisibility.tintedGlass && tintedGlass.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = tintedGlass.handleParticleCollision(particle);
      if (result === 'absorb') {
        return false;
      }
    }
    
    if (elementVisibility.tintedGlass2 && tintedGlass2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = tintedGlass2.handleParticleCollision(particle);
      if (result === 'absorb') {
        return false;
      }
    }
    
    if (elementVisibility.tintedGlass3 && tintedGlass3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = tintedGlass3.handleParticleCollision(particle);
      if (result === 'absorb') {
        return false;
      }
    }

    if (elementVisibility.infraredFilter && infraredFilter.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = infraredFilter.handleParticleCollision(particle);
      if (result === 'absorb') {
        return false;
      }
    }
    
    if (elementVisibility.infraredFilter2 && infraredFilter2.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = infraredFilter2.handleParticleCollision(particle);
      if (result === 'absorb') {
        return false;
      }
    }
    
    if (elementVisibility.infraredFilter3 && infraredFilter3.checkCollision(particle)) {
      particle.touchedOtherElement = true;
      const result = infraredFilter3.handleParticleCollision(particle);
      if (result === 'absorb') {
        return false;
      }
    }

    // Gravitational Fields: redshift particles (increase wavelength)
    const gFs = [
      { el: gravitationalField, vis: elementVisibility.gravitationalField },
      { el: gravitationalField2, vis: elementVisibility.gravitationalField2 },
      { el: gravitationalField3, vis: elementVisibility.gravitationalField3 }
    ];

    gFs.forEach(gf => {
      if (gf.vis && gf.el.containsPoint(particle.x, particle.y)) {
        particle.touchedOtherElement = true;
        const rate = typeof gf.el.increaseRate === 'number' ? gf.el.increaseRate : 1;
        
        // Use persistent wavelength for calculations to maintain precision during progressive shifts
        if (particle.wavelength === undefined) {
          particle.wavelength = particle.getApproxWavelength(particle.color);
        }

        const increment = rate * (deltaTime / 1000);
        particle.wavelength += increment;
        
        // Clamp wavelength to simulation boundaries (300nm - 800nm)
        particle.wavelength = Math.max(300, Math.min(800, particle.wavelength));
        
        const newHex = wavelengthToHex(particle.wavelength);
        if (newHex !== particle.color) {
          particle.color = newHex;
          particle.isRefracted = true;
          if (typeof particle.setZIndex === 'function') {
            particle.setZIndex(newHex);
          }
        }
      }
    });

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
      const hq = window.highQualityGraphics;
      const sizeMul = window.particleSizeMultiplier || 1.0;
      const blurMul = window.particleBlurMultiplier || 0.0;

      // Cheap "blur": bigger, softer trails instead of canvas filters
      const softnessFactor = 1 + blurMul * 0.4;
      const alphaFalloff = 1 / (1 + blurMul * 0.3);

      trailCtx.save();
      trailCtx.globalAlpha =
        (hq ? 0.5 * particle.opacity : 0.3 * particle.opacity) * alphaFalloff;
      trailCtx.globalCompositeOperation = hq ? 'lighter' : 'source-over';
      trailCtx.beginPath();
      const trailRadius = (hq ? 2.5 : 1.5) * sizeMul * softnessFactor;
      trailCtx.arc(particle.x, particle.y, trailRadius, 0, Math.PI * 2);
      // Use thermal-filtered color if applicable
      trailCtx.fillStyle = particle.getDisplayColor(hq);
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

  // Restore canvas transform after drawing the world
  ctx.restore();

  requestAnimationFrame(update);
}

// Prevent context menu to allow right-click panning
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// Event listeners
function getElementKeyAtPoint(point) {
  // Order here is from visually topmost to bottom (reverse of draw order)
  const orderedKeys = [
    'retroreflector3',
    'retroreflector2',
    'retroreflector',
    'bandPassFilter3',
    'bandPassFilter2',
    'bandPassFilter',
    'notchFilter3',
    'notchFilter2',
    'notchFilter',
    'gravitationalField3',
    'gravitationalField2',
    'gravitationalField',
    'lightCentrifuge3',
    'lightCentrifuge2',
    'lightCentrifuge',
    'opticalMount3',
    'wavelengthDetector',
    'opticalMount2',
    'opticalMount',
    'infraredFilter3',
    'infraredFilter2',
    'infraredFilter',
    'thermalVision3',
    'thermalVision2',
    'thermalVision',
    'photoSensor3',
    'photoSensor2',
    'photoSensor',
    'tintedGlass3',
    'tintedGlass2',
    'tintedGlass',
    'spinningCircle3',
    'spinningCircle2',
    'spinningCircle',
    'waterTube3',
    'waterTube2',
    'waterTube',
    'magnifyingGlass3',
    'magnifyingGlass2',
    'magnifyingGlass',
    'coloredWall3',
    'coloredWall2',
    'coloredWall',
    'triangularMirror3',
    'triangularMirror2',
    'triangularMirror',
    'segmentedWall3',
    'segmentedWall2',
    'segmentedWall',
    'rectangularMirror3',
    'rectangularMirror2',
    'rectangularMirror',
    'mirrorDome3',
    'mirrorDome2',
    'mirrorDome',
    'wall6',
    'wall5',
    'wall4',
    'wall3',
    'wall2',
    'wall',
    'prism3',
    'prism2',
    'prism',
    'lightSource3',
    'lightSource2',
    'lightSource'
  ];

  for (const key of orderedKeys) {
    if (!elementVisibility[key]) continue;
    const inst = elementInstances[key];
    if (!inst) continue;

    let hit = false;
    if (key.startsWith('lightSource')) {
      hit = isNearLight(point, inst);
    } else if (typeof inst.containsPoint === 'function') {
      hit = inst.containsPoint(point.x, point.y);
    }

    if (hit) {
      return key;
    }
  }

  return null;
}

canvas.addEventListener('mousedown', (e) => {
  // Middle mouse button (1) or Right mouse button (2): start camera panning
  if (e.button === 1 || e.button === 2) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    panStartScreenX = (e.clientX - rect.left) * scaleX;
    panStartScreenY = (e.clientY - rect.top) * scaleY;
    panStartOffsetX = cameraOffsetX;
    panStartOffsetY = cameraOffsetY;
    isPanning = true;
    canvas.style.cursor = 'move';
    return;
  }

  const point = getCanvasPoint(e);
  mouseDownTime = performance.now();
  isDragging = false;  // Reset drag state

  const key = getElementKeyAtPoint(point);
  if (!key) {
    updateCursor(point.x, point.y);
    return;
  }

  switch (key) {
    case 'lightSource':
      isDraggingLight = true;
      dragOffset.x = point.x - lightSource.x;
      dragOffset.y = point.y - lightSource.y;
      lightSource.attachedTo = null;
      break;
    case 'lightSource2':
      isDraggingLight2 = true;
      dragOffset.x = point.x - lightSource2.x;
      dragOffset.y = point.y - lightSource2.y;
      lightSource2.attachedTo = null;
      break;
    case 'lightSource3':
      isDraggingLight3 = true;
      dragOffset.x = point.x - lightSource3.x;
      dragOffset.y = point.y - lightSource3.y;
      lightSource3.attachedTo = null;
      break;
    case 'prism':
      isDraggingPrism = true;
      dragOffset.x = point.x - prism.x;
      dragOffset.y = point.y - prism.y;
      prism.attachedTo = null;
      break;
    case 'prism2':
      isDraggingPrism2 = true;
      dragOffset.x = point.x - prism2.x;
      dragOffset.y = point.y - prism2.y;
      prism2.attachedTo = null;
      break;
    case 'prism3':
      isDraggingPrism3 = true;
      dragOffset.x = point.x - prism3.x;
      dragOffset.y = point.y - prism3.y;
      prism3.attachedTo = null;
      break;
    case 'wall':
      isDraggingWall = true;
      dragOffset.x = point.x - wall.x;
      dragOffset.y = point.y - wall.y;
      wall.attachedTo = null;
      break;
    case 'wall2':
      isDraggingWall2 = true;
      dragOffset.x = point.x - wall2.x;
      dragOffset.y = point.y - wall2.y;
      wall2.attachedTo = null;
      break;
    case 'wall3':
      isDraggingWall3 = true;
      dragOffset.x = point.x - wall3.x;
      dragOffset.y = point.y - wall3.y;
      wall3.attachedTo = null;
      break;
    case 'wall4':
      isDraggingWall4 = true;
      dragOffset.x = point.x - wall4.x;
      dragOffset.y = point.y - wall4.y;
      wall4.attachedTo = null;
      break;
    case 'wall5':
      isDraggingWall5 = true;
      dragOffset.x = point.x - wall5.x;
      dragOffset.y = point.y - wall5.y;
      wall5.attachedTo = null;
      break;
    case 'wall6':
      isDraggingWall6 = true;
      dragOffset.x = point.x - wall6.x;
      dragOffset.y = point.y - wall6.y;
      wall6.attachedTo = null;
      break;
    case 'mirrorDome':
      isDraggingMirror = true;
      dragOffset.x = point.x - mirrorDome.x;
      dragOffset.y = point.y - mirrorDome.y;
      mirrorDome.attachedTo = null;
      break;
    case 'mirrorDome2':
      isDraggingMirror2 = true;
      dragOffset.x = point.x - mirrorDome2.x;
      dragOffset.y = point.y - mirrorDome2.y;
      mirrorDome2.attachedTo = null;
      break;
    case 'mirrorDome3':
      isDraggingMirror3 = true;
      dragOffset.x = point.x - mirrorDome3.x;
      dragOffset.y = point.y - mirrorDome3.y;
      mirrorDome3.attachedTo = null;
      break;
    case 'rectangularMirror':
      isDraggingRectangularMirror = true;
      dragOffset.x = point.x - rectangularMirror.x;
      dragOffset.y = point.y - rectangularMirror.y;
      rectangularMirror.attachedTo = null;
      break;
    case 'rectangularMirror2':
      isDraggingRectangularMirror2 = true;
      dragOffset.x = point.x - rectangularMirror2.x;
      dragOffset.y = point.y - rectangularMirror2.y;
      rectangularMirror2.attachedTo = null;
      break;
    case 'rectangularMirror3':
      isDraggingRectangularMirror3 = true;
      dragOffset.x = point.x - rectangularMirror3.x;
      dragOffset.y = point.y - rectangularMirror3.y;
      rectangularMirror3.attachedTo = null;
      break;
    case 'segmentedWall':
      isDraggingSegmentedWall = true;
      dragOffset.x = point.x - segmentedWall.x;
      dragOffset.y = point.y - segmentedWall.y;
      segmentedWall.attachedTo = null;
      break;
    case 'segmentedWall2':
      isDraggingSegmentedWall2 = true;
      dragOffset.x = point.x - segmentedWall2.x;
      dragOffset.y = point.y - segmentedWall2.y;
      segmentedWall2.attachedTo = null;
      break;
    case 'segmentedWall3':
      isDraggingSegmentedWall3 = true;
      dragOffset.x = point.x - segmentedWall3.x;
      dragOffset.y = point.y - segmentedWall3.y;
      segmentedWall3.attachedTo = null;
      break;
    case 'triangularMirror':
      isDraggingTriangularMirror = true;
      dragOffset.x = point.x - triangularMirror.x;
      dragOffset.y = point.y - triangularMirror.y;
      triangularMirror.attachedTo = null;
      break;
    case 'triangularMirror2':
      isDraggingTriangularMirror2 = true;
      dragOffset.x = point.x - triangularMirror2.x;
      dragOffset.y = point.y - triangularMirror2.y;
      triangularMirror2.attachedTo = null;
      break;
    case 'triangularMirror3':
      isDraggingTriangularMirror3 = true;
      dragOffset.x = point.x - triangularMirror3.x;
      dragOffset.y = point.y - triangularMirror3.y;
      triangularMirror3.attachedTo = null;
      break;
    case 'coloredWall':
      isDraggingColoredWall = true;
      dragOffset.x = point.x - coloredWall.x;
      dragOffset.y = point.y - coloredWall.y;
      coloredWall.attachedTo = null;
      break;
    case 'coloredWall2':
      isDraggingColoredWall2 = true;
      dragOffset.x = point.x - coloredWall2.x;
      dragOffset.y = point.y - coloredWall2.y;
      coloredWall2.attachedTo = null;
      break;
    case 'coloredWall3':
      isDraggingColoredWall3 = true;
      dragOffset.x = point.x - coloredWall3.x;
      dragOffset.y = point.y - coloredWall3.y;
      coloredWall3.attachedTo = null;
      break;
    case 'magnifyingGlass':
      isDraggingMagnifyingGlass = true;
      dragOffset.x = point.x - magnifyingGlass.x;
      dragOffset.y = point.y - magnifyingGlass.y;
      magnifyingGlass.attachedTo = null;
      break;
    case 'magnifyingGlass2':
      isDraggingMagnifyingGlass2 = true;
      dragOffset.x = point.x - magnifyingGlass2.x;
      dragOffset.y = point.y - magnifyingGlass2.y;
      magnifyingGlass2.attachedTo = null;
      break;
    case 'magnifyingGlass3':
      isDraggingMagnifyingGlass3 = true;
      dragOffset.x = point.x - magnifyingGlass3.x;
      dragOffset.y = point.y - magnifyingGlass3.y;
      magnifyingGlass3.attachedTo = null;
      break;
    case 'waterTube':
      isDraggingWaterTube = true;
      dragOffset.x = point.x - waterTube.x;
      dragOffset.y = point.y - waterTube.y;
      waterTube.attachedTo = null;
      break;
    case 'waterTube2':
      isDraggingWaterTube2 = true;
      dragOffset.x = point.x - waterTube2.x;
      dragOffset.y = point.y - waterTube2.y;
      waterTube2.attachedTo = null;
      break;
    case 'waterTube3':
      isDraggingWaterTube3 = true;
      dragOffset.x = point.x - waterTube3.x;
      dragOffset.y = point.y - waterTube3.y;
      waterTube3.attachedTo = null;
      break;
    case 'spinningCircle':
      isDraggingSpinningCircle = true;
      dragOffset.x = point.x - spinningCircle.x;
      dragOffset.y = point.y - spinningCircle.y;
      spinningCircle.attachedTo = null;
      break;
    case 'spinningCircle2':
      isDraggingSpinningCircle2 = true;
      dragOffset.x = point.x - spinningCircle2.x;
      dragOffset.y = point.y - spinningCircle2.y;
      spinningCircle2.attachedTo = null;
      break;
    case 'spinningCircle3':
      isDraggingSpinningCircle3 = true;
      dragOffset.x = point.x - spinningCircle3.x;
      dragOffset.y = point.y - spinningCircle3.y;
      spinningCircle3.attachedTo = null;
      break;
    case 'tintedGlass':
      isDraggingTintedGlass = true;
      dragOffset.x = point.x - tintedGlass.x;
      dragOffset.y = point.y - tintedGlass.y;
      tintedGlass.attachedTo = null;
      break;
    case 'tintedGlass2':
      isDraggingTintedGlass2 = true;
      dragOffset.x = point.x - tintedGlass2.x;
      dragOffset.y = point.y - tintedGlass2.y;
      tintedGlass2.attachedTo = null;
      break;
    case 'tintedGlass3':
      isDraggingTintedGlass3 = true;
      dragOffset.x = point.x - tintedGlass3.x;
      dragOffset.y = point.y - tintedGlass3.y;
      tintedGlass3.attachedTo = null;
      break;
    case 'photoSensor':
      isDraggingPhotoSensor = true;
      dragOffset.x = point.x - photoSensor.x;
      dragOffset.y = point.y - photoSensor.y;
      photoSensor.attachedTo = null;
      break;
    case 'photoSensor2':
      isDraggingPhotoSensor2 = true;
      dragOffset.x = point.x - photoSensor2.x;
      dragOffset.y = point.y - photoSensor2.y;
      photoSensor2.attachedTo = null;
      break;
    case 'photoSensor3':
      isDraggingPhotoSensor3 = true;
      dragOffset.x = point.x - photoSensor3.x;
      dragOffset.y = point.y - photoSensor3.y;
      photoSensor3.attachedTo = null;
      break;
    case 'thermalVision':
      isDraggingThermalVision = true;
      dragOffset.x = point.x - thermalVision.x;
      dragOffset.y = point.y - thermalVision.y;
      thermalVision.attachedTo = null;
      break;
    case 'thermalVision2':
      isDraggingThermalVision2 = true;
      dragOffset.x = point.x - thermalVision2.x;
      dragOffset.y = point.y - thermalVision2.y;
      thermalVision2.attachedTo = null;
      break;
    case 'thermalVision3':
      isDraggingThermalVision3 = true;
      dragOffset.x = point.x - thermalVision3.x;
      dragOffset.y = point.y - thermalVision3.y;
      thermalVision3.attachedTo = null;
      break;
    case 'infraredFilter':
      isDraggingInfraredFilter = true;
      dragOffset.x = point.x - infraredFilter.x;
      dragOffset.y = point.y - infraredFilter.y;
      infraredFilter.attachedTo = null;
      break;
    case 'infraredFilter2':
      isDraggingInfraredFilter2 = true;
      dragOffset.x = point.x - infraredFilter2.x;
      dragOffset.y = point.y - infraredFilter2.y;
      infraredFilter2.attachedTo = null;
      break;
    case 'infraredFilter3':
      isDraggingInfraredFilter3 = true;
      dragOffset.x = point.x - infraredFilter3.x;
      dragOffset.y = point.y - infraredFilter3.y;
      infraredFilter3.attachedTo = null;
      break;
    case 'opticalMount':
      isDraggingOpticalMount = true;
      dragOffset.x = point.x - opticalMount.x;
      dragOffset.y = point.y - opticalMount.y;
      opticalMount.attachedTo = null;
      break;
    case 'opticalMount2':
      isDraggingOpticalMount2 = true;
      dragOffset.x = point.x - opticalMount2.x;
      dragOffset.y = point.y - opticalMount2.y;
      opticalMount2.attachedTo = null;
      break;
    case 'opticalMount3':
      isDraggingOpticalMount3 = true;
      dragOffset.x = point.x - opticalMount3.x;
      dragOffset.y = point.y - opticalMount3.y;
      opticalMount3.attachedTo = null;
      break;
    case 'wavelengthDetector':
      isDraggingWavelengthDetector = true;
      dragOffset.x = point.x - wavelengthDetector.x;
      dragOffset.y = point.y - wavelengthDetector.y;
      wavelengthDetector.attachedTo = null;
      break;
    case 'lightCentrifuge':
      isDraggingLightCentrifuge = true;
      dragOffset.x = point.x - lightCentrifuge.x;
      dragOffset.y = point.y - lightCentrifuge.y;
      lightCentrifuge.attachedTo = null;
      break;
    case 'lightCentrifuge2':
      isDraggingLightCentrifuge2 = true;
      dragOffset.x = point.x - lightCentrifuge2.x;
      dragOffset.y = point.y - lightCentrifuge2.y;
      lightCentrifuge2.attachedTo = null;
      break;
    case 'lightCentrifuge3':
      isDraggingLightCentrifuge3 = true;
      dragOffset.x = point.x - lightCentrifuge3.x;
      dragOffset.y = point.y - lightCentrifuge3.y;
      lightCentrifuge3.attachedTo = null;
      break;
    case 'gravitationalField':
      isDraggingGravitationalField = true;
      dragOffset.x = point.x - gravitationalField.x;
      dragOffset.y = point.y - gravitationalField.y;
      gravitationalField.attachedTo = null;
      break;
    case 'gravitationalField2':
      isDraggingGravitationalField2 = true;
      dragOffset.x = point.x - gravitationalField2.x;
      dragOffset.y = point.y - gravitationalField2.y;
      gravitationalField2.attachedTo = null;
      break;
    case 'gravitationalField3':
      isDraggingGravitationalField3 = true;
      dragOffset.x = point.x - gravitationalField3.x;
      dragOffset.y = point.y - gravitationalField3.y;
      gravitationalField3.attachedTo = null;
      break;
    case 'retroreflector':
      isDraggingRetroreflector = true;
      dragOffset.x = point.x - retroreflector.x;
      dragOffset.y = point.y - retroreflector.y;
      retroreflector.attachedTo = null;
      break;
    case 'retroreflector2':
      isDraggingRetroreflector2 = true;
      dragOffset.x = point.x - retroreflector2.x;
      dragOffset.y = point.y - retroreflector2.y;
      retroreflector2.attachedTo = null;
      break;
    case 'retroreflector3':
      isDraggingRetroreflector3 = true;
      dragOffset.x = point.x - retroreflector3.x;
      dragOffset.y = point.y - retroreflector3.y;
      retroreflector3.attachedTo = null;
      break;
    case 'notchFilter':
      isDraggingNotchFilter = true;
      dragOffset.x = point.x - notchFilter.x;
      dragOffset.y = point.y - notchFilter.y;
      notchFilter.attachedTo = null;
      break;
    case 'notchFilter2':
      isDraggingNotchFilter2 = true;
      dragOffset.x = point.x - notchFilter2.x;
      dragOffset.y = point.y - notchFilter2.y;
      notchFilter2.attachedTo = null;
      break;
    case 'notchFilter3':
      isDraggingNotchFilter3 = true;
      dragOffset.x = point.x - notchFilter3.x;
      dragOffset.y = point.y - notchFilter3.y;
      notchFilter3.attachedTo = null;
      break;
    case 'bandPassFilter':
      isDraggingBandPassFilter = true;
      dragOffset.x = point.x - bandPassFilter.x;
      dragOffset.y = point.y - bandPassFilter.y;
      bandPassFilter.attachedTo = null;
      break;
    case 'bandPassFilter2':
      isDraggingBandPassFilter2 = true;
      dragOffset.x = point.x - bandPassFilter2.x;
      dragOffset.y = point.y - bandPassFilter2.y;
      bandPassFilter2.attachedTo = null;
      break;
    case 'bandPassFilter3':
      isDraggingBandPassFilter3 = true;
      dragOffset.x = point.x - bandPassFilter3.x;
      dragOffset.y = point.y - dragOffset.y;
      bandPassFilter3.attachedTo = null;
      break;
    case 'sphereProjector':
      isDraggingSphereProjector = true;
      dragOffset.x = point.x - sphereProjector.x;
      dragOffset.y = point.y - sphereProjector.y;
      sphereProjector.attachedTo = null;
      break;
    case 'sphereProjector2':
      isDraggingSphereProjector2 = true;
      dragOffset.x = point.x - sphereProjector2.x;
      dragOffset.y = point.y - sphereProjector2.y;
      sphereProjector2.attachedTo = null;
      break;
    case 'sphereProjector3':
      isDraggingSphereProjector3 = true;
      dragOffset.x = point.x - sphereProjector3.x;
      dragOffset.y = point.y - sphereProjector3.y;
      sphereProjector3.attachedTo = null;
      break;
    default:
      break;
  }

  updateCursor(point.x, point.y);
});

canvas.addEventListener('mousemove', (e) => {
  // While panning with middle mouse, update camera offsets and ignore element dragging
  if (isPanning) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const currentScreenX = (e.clientX - rect.left) * scaleX;
    const currentScreenY = (e.clientY - rect.top) * scaleY;

    const dx = currentScreenX - panStartScreenX;
    const dy = currentScreenY - panStartScreenY;

    cameraOffsetX = panStartOffsetX + dx;
    cameraOffsetY = panStartOffsetY + dy;
    return;
  }

  const point = getCanvasPoint(e);
  
  if (isDraggingPrism) {
    prism.x = point.x - dragOffset.x;
    prism.y = point.y - dragOffset.y;
  }
  
  if (isDraggingLight) {
    lightSource.x = point.x - dragOffset.x;
    lightSource.y = point.y - dragOffset.y;
  }
  
  if (isDraggingLight2) {
    lightSource2.x = point.x - dragOffset.x;
    lightSource2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingLight3) {
    lightSource3.x = point.x - dragOffset.x;
    lightSource3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall) {
    wall.x = point.x - dragOffset.x;
    wall.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall2) {
    wall2.x = point.x - dragOffset.x;
    wall2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall3) {
    wall3.x = point.x - dragOffset.x;
    wall3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall4) {
    wall4.x = point.x - dragOffset.x;
    wall4.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall5) {
    wall5.x = point.x - dragOffset.x;
    wall5.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWall6) {
    wall6.x = point.x - dragOffset.x;
    wall6.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMirror) {
    mirrorDome.x = point.x - dragOffset.x;
    mirrorDome.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMirror2) {
    mirrorDome2.x = point.x - dragOffset.x;
    mirrorDome2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMirror3) {
    mirrorDome3.x = point.x - dragOffset.x;
    mirrorDome3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingRectangularMirror) {
    rectangularMirror.x = point.x - dragOffset.x;
    rectangularMirror.y = point.y - dragOffset.y;
  }
  
  if (isDraggingRectangularMirror2) {
    rectangularMirror2.x = point.x - dragOffset.x;
    rectangularMirror2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingRectangularMirror3) {
    rectangularMirror3.x = point.x - dragOffset.x;
    rectangularMirror3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSegmentedWall) {
    segmentedWall.x = point.x - dragOffset.x;
    segmentedWall.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSegmentedWall2) {
    segmentedWall2.x = point.x - dragOffset.x;
    segmentedWall2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSegmentedWall3) {
    segmentedWall3.x = point.x - dragOffset.x;
    segmentedWall3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTriangularMirror) {
    triangularMirror.x = point.x - dragOffset.x;
    triangularMirror.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTriangularMirror2) {
    triangularMirror2.x = point.x - dragOffset.x;
    triangularMirror2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTriangularMirror3) {
    triangularMirror3.x = point.x - dragOffset.x;
    triangularMirror3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingPrism2) {
    prism2.x = point.x - dragOffset.x;
    prism2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingPrism3) {
    prism3.x = point.x - dragOffset.x;
    prism3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingColoredWall) {
    coloredWall.x = point.x - dragOffset.x;
    coloredWall.y = point.y - dragOffset.y;
  }
  
  if (isDraggingColoredWall2) {
    coloredWall2.x = point.x - dragOffset.x;
    coloredWall2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingColoredWall3) {
    coloredWall3.x = point.x - dragOffset.x;
    coloredWall3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMagnifyingGlass) {
    magnifyingGlass.x = point.x - dragOffset.x;
    magnifyingGlass.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMagnifyingGlass2) {
    magnifyingGlass2.x = point.x - dragOffset.x;
    magnifyingGlass2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingMagnifyingGlass3) {
    magnifyingGlass3.x = point.x - dragOffset.x;
    magnifyingGlass3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWaterTube) {
    waterTube.x = point.x - dragOffset.x;
    waterTube.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWaterTube2) {
    waterTube2.x = point.x - dragOffset.x;
    waterTube2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingWaterTube3) {
    waterTube3.x = point.x - dragOffset.x;
    waterTube3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSpinningCircle) {
    spinningCircle.x = point.x - dragOffset.x;
    spinningCircle.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSpinningCircle2) {
    spinningCircle2.x = point.x - dragOffset.x;
    spinningCircle2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingSpinningCircle3) {
    spinningCircle3.x = point.x - dragOffset.x;
    spinningCircle3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTintedGlass) {
    tintedGlass.x = point.x - dragOffset.x;
    tintedGlass.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTintedGlass2) {
    tintedGlass2.x = point.x - dragOffset.x;
    tintedGlass2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingTintedGlass3) {
    tintedGlass3.x = point.x - dragOffset.x;
    tintedGlass3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingPhotoSensor) {
    photoSensor.x = point.x - dragOffset.x;
    photoSensor.y = point.y - dragOffset.y;
  }
  
  if (isDraggingPhotoSensor2) {
    photoSensor2.x = point.x - dragOffset.x;
    photoSensor2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingPhotoSensor3) {
    photoSensor3.x = point.x - dragOffset.x;
    photoSensor3.y = point.y - dragOffset.y;
  }

  if (isDraggingThermalVision) {
    thermalVision.x = point.x - dragOffset.x;
    thermalVision.y = point.y - dragOffset.y;
  }

  if (isDraggingThermalVision2) {
    thermalVision2.x = point.x - dragOffset.x;
    thermalVision2.y = point.y - dragOffset.y;
  }

  if (isDraggingThermalVision3) {
    thermalVision3.x = point.x - dragOffset.x;
    thermalVision3.y = point.y - dragOffset.y;
  }

  if (isDraggingInfraredFilter) {
    infraredFilter.x = point.x - dragOffset.x;
    infraredFilter.y = point.y - dragOffset.y;
  }
  
  if (isDraggingInfraredFilter2) {
    infraredFilter2.x = point.x - dragOffset.x;
    infraredFilter2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingInfraredFilter3) {
    infraredFilter3.x = point.x - dragOffset.x;
    infraredFilter3.y = point.y - dragOffset.y;
  }
  
  if (isDraggingOpticalMount) {
    opticalMount.x = point.x - dragOffset.x;
    opticalMount.y = point.y - dragOffset.y;
  }
  
  if (isDraggingOpticalMount2) {
    opticalMount2.x = point.x - dragOffset.x;
    opticalMount2.y = point.y - dragOffset.y;
  }
  
  if (isDraggingOpticalMount3) {
    opticalMount3.x = point.x - dragOffset.x;
    opticalMount3.y = point.y - dragOffset.y;
  }

  if (isDraggingWavelengthDetector) {
    wavelengthDetector.x = point.x - dragOffset.x;
    wavelengthDetector.y = point.y - dragOffset.y;
  }

  if (isDraggingLightCentrifuge) {
    lightCentrifuge.x = point.x - dragOffset.x;
    lightCentrifuge.y = point.y - dragOffset.y;
  }

  if (isDraggingLightCentrifuge2) {
    lightCentrifuge2.x = point.x - dragOffset.x;
    lightCentrifuge2.y = point.y - dragOffset.y;
  }

  if (isDraggingLightCentrifuge3) {
    lightCentrifuge3.x = point.x - dragOffset.x;
    lightCentrifuge3.y = point.y - dragOffset.y;
  }

  if (isDraggingGravitationalField) {
    gravitationalField.x = point.x - dragOffset.x;
    gravitationalField.y = point.y - dragOffset.y;
  }

  if (isDraggingGravitationalField2) {
    gravitationalField2.x = point.x - dragOffset.x;
    gravitationalField2.y = point.y - dragOffset.y;
  }

  if (isDraggingGravitationalField3) {
    gravitationalField3.x = point.x - dragOffset.x;
    gravitationalField3.y = point.y - dragOffset.y;
  }

  if (isDraggingRetroreflector) {
    retroreflector.x = point.x - dragOffset.x;
    retroreflector.y = point.y - dragOffset.y;
  }

  if (isDraggingRetroreflector2) {
    retroreflector2.x = point.x - dragOffset.x;
    retroreflector2.y = point.y - dragOffset.y;
  }

  if (isDraggingRetroreflector3) {
    retroreflector3.x = point.x - dragOffset.x;
    retroreflector3.y = point.y - dragOffset.y;
  }

  if (isDraggingNotchFilter) {
    notchFilter.x = point.x - dragOffset.x;
    notchFilter.y = point.y - dragOffset.y;
  }

  if (isDraggingNotchFilter2) {
    notchFilter2.x = point.x - dragOffset.x;
    notchFilter2.y = point.y - dragOffset.y;
  }

  if (isDraggingNotchFilter3) {
    notchFilter3.x = point.x - dragOffset.x;
    notchFilter3.y = point.y - dragOffset.y;
  }

  if (isDraggingBandPassFilter) {
    bandPassFilter.x = point.x - dragOffset.x;
    bandPassFilter.y = point.y - dragOffset.y;
  }

  if (isDraggingBandPassFilter2) {
    bandPassFilter2.x = point.x - dragOffset.x;
    bandPassFilter2.y = point.y - dragOffset.y;
  }

  if (isDraggingBandPassFilter3) {
    bandPassFilter3.x = point.x - dragOffset.x;
    bandPassFilter3.y = point.y - dragOffset.y;
  }

  if (isDraggingSphereProjector) {
    sphereProjector.x = point.x - dragOffset.x;
    sphereProjector.y = point.y - dragOffset.y;
  }
  
  // If mouse has moved while button is down, it's a drag
  if (isDraggingPrism || isDraggingPrism2 || isDraggingPrism3 || 
      isDraggingLight || isDraggingLight2 || isDraggingLight3 || 
      isDraggingWall || isDraggingWall2 || isDraggingWall3 || 
      isDraggingWall4 || isDraggingWall5 || isDraggingWall6 || 
      isDraggingMirror || isDraggingMirror2 || isDraggingMirror3 ||
      isDraggingRectangularMirror || isDraggingRectangularMirror2 || isDraggingRectangularMirror3 ||
      isDraggingSegmentedWall || isDraggingSegmentedWall2 || isDraggingSegmentedWall3 ||
      isDraggingTriangularMirror || isDraggingTriangularMirror2 || isDraggingTriangularMirror3 ||
      isDraggingColoredWall || isDraggingColoredWall2 || isDraggingColoredWall3 ||
      isDraggingMagnifyingGlass || isDraggingMagnifyingGlass2 || isDraggingMagnifyingGlass3 ||
      isDraggingWaterTube || isDraggingWaterTube2 || isDraggingWaterTube3 ||
      isDraggingSpinningCircle || isDraggingSpinningCircle2 || isDraggingSpinningCircle3 ||
      isDraggingTintedGlass || isDraggingTintedGlass2 || isDraggingTintedGlass3 ||
      isDraggingPhotoSensor || isDraggingPhotoSensor2 || isDraggingPhotoSensor3 ||
      isDraggingInfraredFilter || isDraggingInfraredFilter2 || isDraggingInfraredFilter3 ||
      isDraggingNotchFilter || isDraggingNotchFilter2 || isDraggingNotchFilter3) {
    isDragging = true;
  }
  
  updateCursor(point.x, point.y);
});

canvas.addEventListener('mouseup', (e) => {
  // Stop camera panning on middle or right mouse release
  if ((e.button === 1 || e.button === 2) && isPanning) {
    isPanning = false;
    canvas.style.cursor = 'default';
    return;
  }

  const timeSinceMouseDown = performance.now() - mouseDownTime;
  const point = getCanvasPoint(e);
  
  // Only handle click (show controls) if it wasn't a drag and was a short press
  if (!isDragging && timeSinceMouseDown < CLICK_THRESHOLD) {
    // Check each element for clicks
    if (elementVisibility.lightSource && isNearLight(point, lightSource)) {
      showControls(lightSource, elementControls.light, e);
    } else if (elementVisibility.lightSource2 && isNearLight(point, lightSource2)) {
      showControls(lightSource2, elementControls.light2, e);
    } else if (elementVisibility.lightSource3 && isNearLight(point, lightSource3)) {
      showControls(lightSource3, elementControls.light3, e);
    } else if (elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
      showControls(prism, elementControls.prism, e);
    } else if (elementVisibility.prism2 && prism2.containsPoint(point.x, point.y)) {
      showControls(prism2, elementControls.prism2, e);
    } else if (elementVisibility.prism3 && prism3.containsPoint(point.x, point.y)) {
      showControls(prism3, elementControls.prism3, e);
    } else if (elementVisibility.wall && wall.containsPoint(point.x, point.y)) {
      showControls(wall, elementControls.wall, e);
    } else if (elementVisibility.wall2 && wall2.containsPoint(point.x, point.y)) {
      showControls(wall2, elementControls.wall2, e);
    } else if (elementVisibility.wall3 && wall3.containsPoint(point.x, point.y)) {
      showControls(wall3, elementControls.wall3, e);
    } else if (elementVisibility.wall4 && wall4.containsPoint(point.x, point.y)) {
      showControls(wall4, elementControls.wall4, e);
    } else if (elementVisibility.wall5 && wall5.containsPoint(point.x, point.y)) {
      showControls(wall5, elementControls.wall5, e);
    } else if (elementVisibility.wall6 && wall6.containsPoint(point.x, point.y)) {
      showControls(wall6, elementControls.wall6, e);
    } else if (elementVisibility.mirrorDome && mirrorDome.containsPoint(point.x, point.y)) {
      showControls(mirrorDome, elementControls.mirrorDome, e);
    } else if (elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(point.x, point.y)) {
      showControls(mirrorDome2, elementControls.mirrorDome2, e);
    } else if (elementVisibility.mirrorDome3 && mirrorDome3.containsPoint(point.x, point.y)) {
      showControls(mirrorDome3, elementControls.mirrorDome3, e);
    } else if (elementVisibility.rectangularMirror && rectangularMirror.containsPoint(point.x, point.y)) {
      showControls(rectangularMirror, elementControls.rectangularMirror, e);
    } else if (elementVisibility.rectangularMirror2 && rectangularMirror2.containsPoint(point.x, point.y)) {
      showControls(rectangularMirror2, elementControls.rectangularMirror2, e);
    } else if (elementVisibility.rectangularMirror3 && rectangularMirror3.containsPoint(point.x, point.y)) {
      showControls(rectangularMirror3, elementControls.rectangularMirror3, e);
    } else if (elementVisibility.segmentedWall && segmentedWall.containsPoint(point.x, point.y)) {
      showControls(segmentedWall, elementControls.segmentedWall, e);
    } else if (elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(point.x, point.y)) {
      showControls(segmentedWall2, elementControls.segmentedWall2, e);
    } else if (elementVisibility.segmentedWall3 && segmentedWall3.containsPoint(point.x, point.y)) {
      showControls(segmentedWall3, elementControls.segmentedWall3, e);
    } else if (elementVisibility.triangularMirror && triangularMirror.containsPoint(point.x, point.y)) {
      showControls(triangularMirror, elementControls.triangularMirror, e);
    } else if (elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(point.x, point.y)) {
      showControls(triangularMirror2, elementControls.triangularMirror2, e);
    } else if (elementVisibility.triangularMirror3 && triangularMirror3.containsPoint(point.x, point.y)) {
      showControls(triangularMirror3, elementControls.triangularMirror3, e);
    } else if (elementVisibility.coloredWall && coloredWall.containsPoint(point.x, point.y)) {
      showControls(coloredWall, elementControls.coloredWall, e);
    } else if (elementVisibility.coloredWall2 && coloredWall2.containsPoint(point.x, point.y)) {
      showControls(coloredWall2, elementControls.coloredWall2, e);
    } else if (elementVisibility.coloredWall3 && coloredWall3.containsPoint(point.x, point.y)) {
      showControls(coloredWall3, elementControls.coloredWall3, e);
    } else if (elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(point.x, point.y)) {
      showControls(magnifyingGlass, elementControls.magnifyingGlass, e);
    } else if (elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(point.x, point.y)) {
      showControls(magnifyingGlass2, elementControls.magnifyingGlass2, e);
    } else if (elementVisibility.magnifyingGlass3 && magnifyingGlass3.containsPoint(point.x, point.y)) {
      showControls(magnifyingGlass3, elementControls.magnifyingGlass3, e);
    } else if (elementVisibility.waterTube && waterTube.containsPoint(point.x, point.y)) {
      showControls(waterTube, elementControls.waterTube, e);
    } else if (elementVisibility.waterTube2 && waterTube2.containsPoint(point.x, point.y)) {
      showControls(waterTube2, elementControls.waterTube2, e);
    } else if (elementVisibility.waterTube3 && waterTube3.containsPoint(point.x, point.y)) {
      showControls(waterTube3, elementControls.waterTube3, e);
    } else if (elementVisibility.spinningCircle && spinningCircle.containsPoint(point.x, point.y)) {
      showControls(spinningCircle, elementControls.spinningCircle, e);
    } else if (elementVisibility.spinningCircle2 && spinningCircle2.containsPoint(point.x, point.y)) {
      showControls(spinningCircle2, elementControls.spinningCircle2, e);
    } else if (elementVisibility.spinningCircle3 && spinningCircle3.containsPoint(point.x, point.y)) {
      showControls(spinningCircle3, elementControls.spinningCircle3, e);
    } else if (elementVisibility.tintedGlass && tintedGlass.containsPoint(point.x, point.y)) {
      showControls(tintedGlass, elementControls.tintedGlass, e);
    } else if (elementVisibility.tintedGlass2 && tintedGlass2.containsPoint(point.x, point.y)) {
      showControls(tintedGlass2, elementControls.tintedGlass2, e);
    } else if (elementVisibility.tintedGlass3 && tintedGlass3.containsPoint(point.x, point.y)) {
      showControls(tintedGlass3, elementControls.tintedGlass3, e);
    } else if (elementVisibility.photoSensor && photoSensor.containsPoint(point.x, point.y)) {
      showControls(photoSensor, elementControls.photoSensor, e);
    } else if (elementVisibility.photoSensor2 && photoSensor2.containsPoint(point.x, point.y)) {
      showControls(photoSensor2, elementControls.photoSensor2, e);
    } else if (elementVisibility.photoSensor3 && photoSensor3.containsPoint(point.x, point.y)) {
      showControls(photoSensor3, elementControls.photoSensor3, e);
    } else if (elementVisibility.thermalVision && thermalVision.containsPoint(point.x, point.y)) {
      showControls(thermalVision, elementControls.thermalVision, e);
    } else if (elementVisibility.thermalVision2 && thermalVision2.containsPoint(point.x, point.y)) {
      showControls(thermalVision2, elementControls.thermalVision2, e);
    } else if (elementVisibility.thermalVision3 && thermalVision3.containsPoint(point.x, point.y)) {
      showControls(thermalVision3, elementControls.thermalVision3, e);
    } else if (elementVisibility.infraredFilter && infraredFilter.containsPoint(point.x, point.y)) {
      showControls(infraredFilter, elementControls.infraredFilter, e);
    } else if (elementVisibility.infraredFilter2 && infraredFilter2.containsPoint(point.x, point.y)) {
      showControls(infraredFilter2, elementControls.infraredFilter2, e);
    } else if (elementVisibility.infraredFilter3 && infraredFilter3.containsPoint(point.x, point.y)) {
      showControls(infraredFilter3, elementControls.infraredFilter3, e);
    } else if (elementVisibility.opticalMount && opticalMount.containsPoint(point.x, point.y)) {
      showControls(opticalMount, elementControls.opticalMount, e);
    } else if (elementVisibility.opticalMount2 && opticalMount2.containsPoint(point.x, point.y)) {
      showControls(opticalMount2, elementControls.opticalMount2, e);
    } else if (elementVisibility.opticalMount3 && opticalMount3.containsPoint(point.x, point.y)) {
      showControls(opticalMount3, elementControls.opticalMount3, e);
    } else if (elementVisibility.lightCentrifuge && lightCentrifuge.containsPoint(point.x, point.y)) {
      showControls(lightCentrifuge, elementControls.lightCentrifuge, e);
    } else if (elementVisibility.lightCentrifuge2 && lightCentrifuge2.containsPoint(point.x, point.y)) {
      showControls(lightCentrifuge2, elementControls.lightCentrifuge2, e);
    } else if (elementVisibility.lightCentrifuge3 && lightCentrifuge3.containsPoint(point.x, point.y)) {
      showControls(lightCentrifuge3, elementControls.lightCentrifuge3, e);
    } else if (elementVisibility.gravitationalField && gravitationalField.containsPoint(point.x, point.y)) {
      showControls(gravitationalField, elementControls.gravitationalField, e);
    } else if (elementVisibility.gravitationalField2 && gravitationalField2.containsPoint(point.x, point.y)) {
      showControls(gravitationalField2, elementControls.gravitationalField2, e);
    } else if (elementVisibility.gravitationalField3 && gravitationalField3.containsPoint(point.x, point.y)) {
      showControls(gravitationalField3, elementControls.gravitationalField3, e);
    } else if (elementVisibility.retroreflector && retroreflector.containsPoint(point.x, point.y)) {
      showControls(retroreflector, elementControls.retroreflector, e);
    } else if (elementVisibility.retroreflector2 && retroreflector2.containsPoint(point.x, point.y)) {
      showControls(retroreflector2, elementControls.retroreflector2, e);
    } else if (elementVisibility.retroreflector3 && retroreflector3.containsPoint(point.x, point.y)) {
      showControls(retroreflector3, elementControls.retroreflector3, e);
    } else if (elementVisibility.notchFilter && notchFilter.containsPoint(point.x, point.y)) {
      showControls(notchFilter, elementControls.notchFilter, e);
    } else if (elementVisibility.notchFilter2 && notchFilter2.containsPoint(point.x, point.y)) {
      showControls(notchFilter2, elementControls.notchFilter2, e);
    } else if (elementVisibility.notchFilter3 && notchFilter3.containsPoint(point.x, point.y)) {
      showControls(notchFilter3, elementControls.notchFilter3, e);
    } else if (elementVisibility.bandPassFilter && bandPassFilter.containsPoint(point.x, point.y)) {
      showControls(bandPassFilter, elementControls.bandPassFilter, e);
    } else if (elementVisibility.bandPassFilter2 && bandPassFilter2.containsPoint(point.x, point.y)) {
      showControls(bandPassFilter2, elementControls.bandPassFilter2, e);
    } else if (elementVisibility.bandPassFilter3 && bandPassFilter3.containsPoint(point.x, point.y)) {
      showControls(bandPassFilter3, elementControls.bandPassFilter3, e);
    } else if (elementVisibility.sphereProjector && sphereProjector.containsPoint(point.x, point.y)) {
      showControls(sphereProjector, elementControls.sphereProjector, e);
    } else if (elementVisibility.sphereProjector2 && sphereProjector2.containsPoint(point.x, point.y)) {
      showControls(sphereProjector2, elementControls.sphereProjector2, e);
    } else if (elementVisibility.sphereProjector3 && sphereProjector3.containsPoint(point.x, point.y)) {
      showControls(sphereProjector3, elementControls.sphereProjector3, e);
    } else {
      hideAllControls();
    }
  }

  if (isDraggingPrism) { 
    checkAttachment(prism); 
    isDraggingPrism = false;
  }
  if (isDraggingPrism2) { 
    checkAttachment(prism2); 
    isDraggingPrism2 = false;
  }
  if (isDraggingPrism3) { 
    checkAttachment(prism3); 
    isDraggingPrism3 = false;
  }
  if (isDraggingLight) { 
    checkAttachment(lightSource); 
    isDraggingLight = false;
  }
  if (isDraggingLight2) { 
    checkAttachment(lightSource2); 
    isDraggingLight2 = false;
  }
  if (isDraggingLight3) { 
    checkAttachment(lightSource3); 
    isDraggingLight3 = false; 
  } 
  if (isDraggingWall) { 
    checkAttachment(wall); 
    isDraggingWall = false;
  }
  if (isDraggingWall2) { 
    checkAttachment(wall2); 
    isDraggingWall2 = false;
  }
  if (isDraggingWall3) { 
    checkAttachment(wall3); 
    isDraggingWall3 = false;
  }
  if (isDraggingWall4) { 
    checkAttachment(wall4); 
    isDraggingWall4 = false;
  }
  if (isDraggingWall5) { 
    checkAttachment(wall5); 
    isDraggingWall5 = false;
  }
  if (isDraggingWall6) { 
    checkAttachment(wall6); 
    isDraggingWall6 = false;
  }
  if (isDraggingMirror) { 
    checkAttachment(mirrorDome); 
    isDraggingMirror = false;
  }
  if (isDraggingMirror2) { 
    checkAttachment(mirrorDome2); 
    isDraggingMirror2 = false;
  }
  if (isDraggingMirror3) { 
    checkAttachment(mirrorDome3); 
    isDraggingMirror3 = false;
  }
  if (isDraggingRectangularMirror) { 
    checkAttachment(rectangularMirror); 
    isDraggingRectangularMirror = false;
  }
  if (isDraggingRectangularMirror2) { 
    checkAttachment(rectangularMirror2); 
    isDraggingRectangularMirror2 = false;
  }
  if (isDraggingRectangularMirror3) { 
    checkAttachment(rectangularMirror3); 
    isDraggingRectangularMirror3 = false;
  }
  if (isDraggingSegmentedWall) { 
    checkAttachment(segmentedWall); 
    isDraggingSegmentedWall = false;
  }
  if (isDraggingSegmentedWall2) { 
    checkAttachment(segmentedWall2); 
    isDraggingSegmentedWall2 = false;
  }
  if (isDraggingSegmentedWall3) { 
    checkAttachment(segmentedWall3); 
    isDraggingSegmentedWall3 = false;
  }
  if (isDraggingTriangularMirror) { 
    checkAttachment(triangularMirror); 
    isDraggingTriangularMirror = false;
  }
  if (isDraggingTriangularMirror2) { 
    checkAttachment(triangularMirror2); 
    isDraggingTriangularMirror2 = false;
  }
  if (isDraggingTriangularMirror3) { 
    checkAttachment(triangularMirror3); 
    isDraggingTriangularMirror3 = false;
  }
  if (isDraggingColoredWall) { 
    checkAttachment(coloredWall); 
    isDraggingColoredWall = false;
  }
  if (isDraggingColoredWall2) { 
    checkAttachment(coloredWall2); 
    isDraggingColoredWall2 = false;
  }
  if (isDraggingColoredWall3) { 
    checkAttachment(coloredWall3); 
    isDraggingColoredWall3 = false;
  }
  if (isDraggingMagnifyingGlass) { 
    checkAttachment(magnifyingGlass); 
    isDraggingMagnifyingGlass = false;
  }
  if (isDraggingMagnifyingGlass2) { 
    checkAttachment(magnifyingGlass2); 
    isDraggingMagnifyingGlass2 = false;
  }
  if (isDraggingMagnifyingGlass3) { 
    checkAttachment(magnifyingGlass3); 
    isDraggingMagnifyingGlass3 = false;
  }
  if (isDraggingWaterTube) { 
    checkAttachment(waterTube); 
    isDraggingWaterTube = false;
  }
  if (isDraggingWaterTube2) { 
    checkAttachment(waterTube2); 
    isDraggingWaterTube2 = false;
  }
  if (isDraggingWaterTube3) { 
    checkAttachment(waterTube3); 
    isDraggingWaterTube3 = false;
  }
  if (isDraggingTintedGlass) { 
    checkAttachment(tintedGlass); 
    isDraggingTintedGlass = false;
  }
  if (isDraggingTintedGlass2) { 
    checkAttachment(tintedGlass2); 
    isDraggingTintedGlass2 = false;
  }
  if (isDraggingTintedGlass3) { 
    checkAttachment(tintedGlass3); 
    isDraggingTintedGlass3 = false;
  }
  if (isDraggingPhotoSensor) { 
    checkAttachment(photoSensor); 
    isDraggingPhotoSensor = false;
  }
  if (isDraggingPhotoSensor2) { 
    checkAttachment(photoSensor2); 
    isDraggingPhotoSensor2 = false;
  }
  if (isDraggingPhotoSensor3) { 
    checkAttachment(photoSensor3); 
    isDraggingPhotoSensor3 = false;
  }
  if (isDraggingThermalVision) {
    checkAttachment(thermalVision);
    isDraggingThermalVision = false;
  }
  if (isDraggingThermalVision2) {
    checkAttachment(thermalVision2);
    isDraggingThermalVision2 = false;
  }
  if (isDraggingThermalVision3) {
    checkAttachment(thermalVision3);
    isDraggingThermalVision3 = false;
  }
  if (isDraggingInfraredFilter) { 
    checkAttachment(infraredFilter); 
    isDraggingInfraredFilter = false;
  }
  if (isDraggingInfraredFilter2) { 
    checkAttachment(infraredFilter2); 
    isDraggingInfraredFilter2 = false;
  }
  if (isDraggingInfraredFilter3) { 
    checkAttachment(infraredFilter3); 
    isDraggingInfraredFilter3 = false;
  }
  if (isDraggingOpticalMount) { 
    checkAttachment(opticalMount); 
    isDraggingOpticalMount = false;
  }
  if (isDraggingOpticalMount2) { 
    checkAttachment(opticalMount2); 
    isDraggingOpticalMount2 = false;
  }
  if (isDraggingOpticalMount3) { 
    checkAttachment(opticalMount3); 
    isDraggingOpticalMount3 = false;
  }
  if (isDraggingWavelengthDetector) {
    checkAttachment(wavelengthDetector);
    isDraggingWavelengthDetector = false;
  }
  if (isDraggingLightCentrifuge) {
    checkAttachment(lightCentrifuge);
    isDraggingLightCentrifuge = false;
  }
  if (isDraggingLightCentrifuge2) {
    checkAttachment(lightCentrifuge2);
    isDraggingLightCentrifuge2 = false;
  }
  if (isDraggingLightCentrifuge3) {
    checkAttachment(lightCentrifuge3);
    isDraggingLightCentrifuge3 = false;
  }

  if (isDraggingGravitationalField) {
    checkAttachment(gravitationalField);
    isDraggingGravitationalField = false;
  }

  if (isDraggingGravitationalField2) {
    checkAttachment(gravitationalField2);
    isDraggingGravitationalField2 = false;
  }

  if (isDraggingGravitationalField3) {
    checkAttachment(gravitationalField3);
    isDraggingGravitationalField3 = false;
    isDraggingRetroreflector = false;
    isDraggingRetroreflector2 = false;
    isDraggingRetroreflector3 = false;
  }

  if (isDraggingRetroreflector) {
    checkAttachment(retroreflector);
    isDraggingRetroreflector = false;
  }

  if (isDraggingRetroreflector2) {
    checkAttachment(retroreflector2);
    isDraggingRetroreflector2 = false;
  }

  if (isDraggingRetroreflector3) {
    checkAttachment(retroreflector3);
    isDraggingRetroreflector3 = false;
  }

  if (isDraggingNotchFilter) {
    checkAttachment(notchFilter);
    isDraggingNotchFilter = false;
  }

  if (isDraggingNotchFilter2) {
    checkAttachment(notchFilter2);
    isDraggingNotchFilter2 = false;
  }

  if (isDraggingNotchFilter3) {
    checkAttachment(notchFilter3);
    isDraggingNotchFilter3 = false;
  }

  if (isDraggingBandPassFilter) {
    checkAttachment(bandPassFilter);
    isDraggingBandPassFilter = false;
  }

  if (isDraggingBandPassFilter2) {
    checkAttachment(bandPassFilter2);
    isDraggingBandPassFilter2 = false;
  }

  if (isDraggingBandPassFilter3) {
    checkAttachment(bandPassFilter3);
    isDraggingBandPassFilter3 = false;
  isDraggingSphereProjector = false;
  isDraggingSphereProjector2 = false;
  isDraggingSphereProjector3 = false;
  }

  if (isDraggingSphereProjector) {
    checkAttachment(sphereProjector);
    isDraggingSphereProjector = false;
  }

  if (isDraggingSphereProjector2) {
    checkAttachment(sphereProjector2);
    isDraggingSphereProjector2 = false;
  }

  if (isDraggingSphereProjector3) {
    checkAttachment(sphereProjector3);
    isDraggingSphereProjector3 = false;
  }

  // Reset all dragging states
  isDraggingPrism = false;
  isDraggingPrism2 = false;
  isDraggingPrism3 = false;
  isDraggingLight = false;
  isDraggingLight2 = false;
  isDraggingLight3 = false;
  isDraggingWall = false;
  isDraggingWall2 = false;
  isDraggingWall3 = false;
  isDraggingWall4 = false;
  isDraggingWall5 = false;
  isDraggingWall6 = false;
  isDraggingMirror = false;
  isDraggingMirror2 = false;
  isDraggingMirror3 = false;
  isDraggingRectangularMirror = false;
  isDraggingRectangularMirror2 = false;
  isDraggingRectangularMirror3 = false;
  isDraggingSegmentedWall = false;
  isDraggingSegmentedWall2 = false;
  isDraggingSegmentedWall3 = false;
  isDraggingTriangularMirror = false;
  isDraggingTriangularMirror2 = false;
  isDraggingTriangularMirror3 = false;
  isDraggingColoredWall = false;
  isDraggingColoredWall2 = false;
  isDraggingColoredWall3 = false;
  isDraggingMagnifyingGlass = false;
  isDraggingMagnifyingGlass2 = false;
  isDraggingMagnifyingGlass3 = false;
  isDraggingWaterTube = false;
  isDraggingWaterTube2 = false;
  isDraggingWaterTube3 = false;
  isDraggingSpinningCircle = false;
  isDraggingSpinningCircle2 = false;
  isDraggingSpinningCircle3 = false;
  isDraggingTintedGlass = false;
  isDraggingTintedGlass2 = false;
  isDraggingTintedGlass3 = false;
  isDraggingPhotoSensor = false;
  isDraggingPhotoSensor2 = false;
  isDraggingPhotoSensor3 = false;
  isDraggingThermalVision = false;
  isDraggingThermalVision2 = false;
  isDraggingThermalVision3 = false;
  isDraggingInfraredFilter = false;
  isDraggingInfraredFilter2 = false;
  isDraggingInfraredFilter3 = false;
  isDraggingOpticalMount = false;
  isDraggingOpticalMount2 = false;
  isDraggingOpticalMount3 = false;
  isDraggingLightCentrifuge = false;
  isDraggingLightCentrifuge2 = false;
  isDraggingLightCentrifuge3 = false;
  
  updateCursor(point.x, point.y);
});

// Mouse wheel rotation while dragging
canvas.addEventListener('wheel', (e) => {
  const isAnyDragging =
    isDraggingPrism || isDraggingPrism2 || isDraggingPrism3 ||
    isDraggingLight || isDraggingLight2 || isDraggingLight3 ||
    isDraggingWall || isDraggingWall2 || isDraggingWall3 ||
    isDraggingWall4 || isDraggingWall5 || isDraggingWall6 ||
    isDraggingMirror || isDraggingMirror2 || isDraggingMirror3 ||
    isDraggingRectangularMirror || isDraggingRectangularMirror2 || isDraggingRectangularMirror3 ||
    isDraggingSegmentedWall || isDraggingSegmentedWall2 || isDraggingSegmentedWall3 ||
    isDraggingTriangularMirror || isDraggingTriangularMirror2 || isDraggingTriangularMirror3 ||
    isDraggingColoredWall || isDraggingColoredWall2 || isDraggingColoredWall3 ||
    isDraggingMagnifyingGlass || isDraggingMagnifyingGlass2 || isDraggingMagnifyingGlass3 ||
    isDraggingWaterTube || isDraggingWaterTube2 || isDraggingWaterTube3 ||
    isDraggingSpinningCircle || isDraggingSpinningCircle2 || isDraggingSpinningCircle3 ||
    isDraggingTintedGlass || isDraggingTintedGlass2 || isDraggingTintedGlass3 ||
    isDraggingPhotoSensor || isDraggingPhotoSensor2 || isDraggingPhotoSensor3 ||
    isDraggingThermalVision || isDraggingThermalVision2 || isDraggingThermalVision3 ||
    isDraggingInfraredFilter || isDraggingInfraredFilter2 || isDraggingInfraredFilter3 ||
    isDraggingOpticalMount || isDraggingOpticalMount2 || isDraggingOpticalMount3 ||
    isDraggingWavelengthDetector ||
    isDraggingLightCentrifuge || isDraggingLightCentrifuge2 || isDraggingLightCentrifuge3 ||
    isDraggingGravitationalField || isDraggingGravitationalField2 || isDraggingGravitationalField3 ||
    isDraggingNotchFilter || isDraggingNotchFilter2 || isDraggingNotchFilter3 ||
    isDraggingRetroreflector || isDraggingRetroreflector2 || isDraggingRetroreflector3;

  // When dragging, keep existing rotate/resize behavior and disable zoom
  if (isAnyDragging) {
    e.preventDefault();

  const stepDeg = e.deltaY > 0 ? -5 : 5;
  const stepRad = stepDeg * Math.PI / 180;

  // Helpers to adjust sliders safely
  const adjustSlider = (selector, delta) => {
    const slider = document.querySelector(selector);
    if (!slider) return;
    let v = parseFloat(slider.value) || 0;
    v += delta;
    slider.value = v;
    slider.dispatchEvent(new Event('input'));
  };

  // Lights: adjust direction sliders (used for emission angle)
  if (isDraggingLight) {
    adjustSlider('#lightControls .direction-slider', stepDeg);
  }
  if (isDraggingLight2) {
    adjustSlider('#light2Controls .direction-slider', stepDeg);
  }
  if (isDraggingLight3) {
    adjustSlider('#light3Controls .direction-slider', stepDeg);
  }

  // Prisms: adjust rotation sliders
  if (isDraggingPrism) {
    adjustSlider('#prismControls .rotation-slider', stepDeg);
  }
  if (isDraggingPrism2) {
    adjustSlider('#prism2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingPrism3) {
    adjustSlider('#prism3Controls .rotation-slider', stepDeg);
  }

  // Walls
  if (isDraggingWall) {
    adjustSlider('#wallControls .rotation-slider', stepDeg);
  }
  if (isDraggingWall2) {
    adjustSlider('#wall2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingWall3) {
    adjustSlider('#wall3Controls .rotation-slider', stepDeg);
  }
  if (isDraggingWall4) {
    adjustSlider('#wall4Controls .rotation-slider', stepDeg);
  }
  if (isDraggingWall5) {
    adjustSlider('#wall5Controls .rotation-slider', stepDeg);
  }
  if (isDraggingWall6) {
    adjustSlider('#wall6Controls .rotation-slider', stepDeg);
  }

  // Mirror domes
  if (isDraggingMirror) {
    adjustSlider('#mirrorDomeControls .rotation-slider', stepDeg);
  }
  if (isDraggingMirror2) {
    adjustSlider('#mirrorDome2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingMirror3) {
    adjustSlider('#mirrorDome3Controls .rotation-slider', stepDeg);
  }

  // Rectangular mirrors
  if (isDraggingRectangularMirror) {
    adjustSlider('#rectMirrorControls .rotation-slider', stepDeg);
  }
  if (isDraggingRectangularMirror2) {
    adjustSlider('#rectMirror2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingRectangularMirror3) {
    adjustSlider('#rectMirror3Controls .rotation-slider', stepDeg);
  }

  // Segmented walls
  if (isDraggingSegmentedWall) {
    adjustSlider('#segmentedWallControls .rotation-slider', stepDeg);
  }
  if (isDraggingSegmentedWall2) {
    adjustSlider('#segmentedWall2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingSegmentedWall3) {
    adjustSlider('#segmentedWall3Controls .rotation-slider', stepDeg);
  }

  // Triangular mirrors
  if (isDraggingTriangularMirror) {
    adjustSlider('#triangularMirrorControls .rotation-slider', stepDeg);
  }
  if (isDraggingTriangularMirror2) {
    adjustSlider('#triangularMirror2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingTriangularMirror3) {
    adjustSlider('#triangularMirror3Controls .rotation-slider', stepDeg);
  }

  // Colored walls
  if (isDraggingColoredWall) {
    adjustSlider('#coloredWallControls .rotation-slider', stepDeg);
  }
  if (isDraggingColoredWall2) {
    adjustSlider('#coloredWall2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingColoredWall3) {
    adjustSlider('#coloredWall3Controls .rotation-slider', stepDeg);
  }

  // Water tubes (rotation slider updates element angle)
  if (isDraggingWaterTube) {
    adjustSlider('#waterTubeControls .rotation-slider', stepDeg);
  }
  if (isDraggingWaterTube2) {
    adjustSlider('#waterTube2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingWaterTube3) {
    adjustSlider('#waterTube3Controls .rotation-slider', stepDeg);
  }

  // Tinted glass (rotation slider updates element angle)
  if (isDraggingTintedGlass) {
    adjustSlider('#tintedGlassControls .rotation-slider', stepDeg);
  }
  if (isDraggingTintedGlass2) {
    adjustSlider('#tintedGlass2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingTintedGlass3) {
    adjustSlider('#tintedGlass3Controls .rotation-slider', stepDeg);
  }

  // Photo sensors: change size via size slider
  if (isDraggingPhotoSensor) {
    adjustSlider('#photoSensorControls .size-slider', stepDeg);
  }
  if (isDraggingPhotoSensor2) {
    adjustSlider('#photoSensor2Controls .size-slider', stepDeg);
  }
  if (isDraggingPhotoSensor3) {
    adjustSlider('#photoSensor3Controls .size-slider', stepDeg);
  }

  // Thermal vision: rotate via rotation slider
  if (isDraggingThermalVision) {
    adjustSlider('#thermalVisionControls .rotation-slider', stepDeg);
  }
  if (isDraggingThermalVision2) {
    adjustSlider('#thermalVision2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingThermalVision3) {
    adjustSlider('#thermalVision3Controls .rotation-slider', stepDeg);
  }

  // Infrared filters: rotate via rotation slider
  if (isDraggingInfraredFilter) {
    adjustSlider('#infraredFilterControls .rotation-slider', stepDeg);
  }
  if (isDraggingInfraredFilter2) {
    adjustSlider('#infraredFilter2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingInfraredFilter3) {
    adjustSlider('#infraredFilter3Controls .rotation-slider', stepDeg);
  }

  // Magnifying glasses: when dragging, mouse wheel adjusts size (not rotation)
  if (isDraggingMagnifyingGlass) {
    adjustSlider('#magnifyingGlassControls .size-slider', stepDeg);
  }
  if (isDraggingMagnifyingGlass2) {
    adjustSlider('#magnifyingGlass2Controls .size-slider', stepDeg);
  }
  if (isDraggingMagnifyingGlass3) {
    adjustSlider('#magnifyingGlass3Controls .size-slider', stepDeg);
  }

  // Optical mounts: rotate via rotation slider
  if (isDraggingOpticalMount) {
    adjustSlider('#opticalMountControls .rotation-slider', stepDeg);
  }
  if (isDraggingOpticalMount2) {
    adjustSlider('#opticalMount2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingOpticalMount3) {
    adjustSlider('#opticalMount3Controls .rotation-slider', stepDeg);
  }

  // Wavelength detector: change size via size slider
  if (isDraggingWavelengthDetector) {
    adjustSlider('#wavelengthDetectorControls .size-slider', stepDeg);
  }

  // Light centrifuges: change size via size slider
  if (isDraggingLightCentrifuge) {
    adjustSlider('#lightCentrifugeControls .size-slider', stepDeg);
  }
  if (isDraggingLightCentrifuge2) {
    adjustSlider('#lightCentrifuge2Controls .size-slider', stepDeg);
  }
  if (isDraggingLightCentrifuge3) {
    adjustSlider('#lightCentrifuge3Controls .size-slider', stepDeg);
  }

  if (isDraggingGravitationalField) {
    adjustSlider('#gravitationalFieldControls .size-slider', stepDeg);
  }
  if (isDraggingGravitationalField2) {
    adjustSlider('#gravitationalField2Controls .size-slider', stepDeg);
  }
  if (isDraggingGravitationalField3) {
    adjustSlider('#gravitationalField3Controls .size-slider', stepDeg);
  }

  if (isDraggingRetroreflector) {
    adjustSlider('#retroreflectorControls .size-slider', stepDeg);
  }
  if (isDraggingRetroreflector2) {
    adjustSlider('#retroreflector2Controls .size-slider', stepDeg);
  }
  if (isDraggingRetroreflector3) {
    adjustSlider('#retroreflector3Controls .size-slider', stepDeg);
  }

  if (isDraggingSphereProjector) {
    adjustSlider('#sphereProjectorControls .size-slider', stepDeg);
  }
  if (isDraggingSphereProjector2) {
    adjustSlider('#sphereProjector2Controls .size-slider', stepDeg);
  }
  if (isDraggingSphereProjector3) {
    adjustSlider('#sphereProjector3Controls .size-slider', stepDeg);
  }

  if (isDraggingNotchFilter) {
    adjustSlider('#notchFilterControls .rotation-slider', stepDeg);
  }
  if (isDraggingNotchFilter2) {
    adjustSlider('#notchFilter2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingNotchFilter3) {
    adjustSlider('#notchFilter3Controls .rotation-slider', stepDeg);
  }

  if (isDraggingBandPassFilter) {
    adjustSlider('#bandPassFilterControls .rotation-slider', stepDeg);
  }
  if (isDraggingBandPassFilter2) {
    adjustSlider('#bandPassFilter2Controls .rotation-slider', stepDeg);
  }
  if (isDraggingBandPassFilter3) {
    adjustSlider('#bandPassFilter3Controls .rotation-slider', stepDeg);
  }

  // Spinning circles: rotate their angle directly (no rotation slider)
  if (isDraggingSpinningCircle) {
    spinningCircle.angle += stepRad;
  }
  if (isDraggingSpinningCircle2) {
    spinningCircle2.angle += stepRad;
  }
  if (isDraggingSpinningCircle3) {
    spinningCircle3.angle += stepRad;
  }

  return;
  }

  // When not dragging, use mouse wheel for zooming the world around the mouse position
  e.preventDefault();

  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  // Screen-space coordinates in canvas pixels
  const screenX = (e.clientX - rect.left) * scaleX;
  const screenY = (e.clientY - rect.top) * scaleY;

  // World-space position under the mouse before zooming
  const worldX = (screenX - cameraOffsetX) / cameraScale;
  const worldY = (screenY - cameraOffsetY) / cameraScale;

  // Zoom factor: wheel up -> zoom in, wheel down -> zoom out
  const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
  const minScale = 0.1;
  const maxScale = 10;

  const newScale = Math.min(maxScale, Math.max(minScale, cameraScale * zoomFactor));

  // Adjust camera so the world point under the mouse stays under the mouse
  cameraScale = newScale;
  cameraOffsetX = screenX - worldX * cameraScale;
  cameraOffsetY = screenY - worldY * cameraScale;
});

// Add event listener for mouse leaving canvas
canvas.addEventListener('mouseleave', () => {
  isPanning = false;
  isDraggingPrism = false;
  isDraggingPrism2 = false;
  isDraggingLight = false;
  isDraggingLight2 = false;
  isDraggingWall = false;
  isDraggingWall2 = false;
  isDraggingMirror = false;
  isDraggingMirror2 = false;
  isDraggingRectangularMirror = false;
  isDraggingRectangularMirror2 = false;
  isDraggingSegmentedWall = false;
  isDraggingSegmentedWall2 = false;
  isDraggingTriangularMirror = false;
  isDraggingTriangularMirror2 = false;
  isDraggingPrism3 = false;
  isDraggingLight3 = false;
  isDraggingWall3 = false;
  isDraggingMirror3 = false;
  isDraggingRectangularMirror3 = false;
  isDraggingSegmentedWall3 = false;
  isDraggingTriangularMirror3 = false;
  isDraggingColoredWall = false;
  isDraggingColoredWall2 = false;
  isDraggingColoredWall3 = false;
  isDraggingMagnifyingGlass = false;
  isDraggingMagnifyingGlass2 = false;
  isDraggingMagnifyingGlass3 = false;
  isDraggingWaterTube = false;
  isDraggingWaterTube2 = false;
  isDraggingWaterTube3 = false;
  isDraggingSpinningCircle = false;
  isDraggingSpinningCircle2 = false;
  isDraggingSpinningCircle3 = false;
  isDraggingTintedGlass = false;
  isDraggingTintedGlass2 = false;
  isDraggingTintedGlass3 = false;
  isDraggingPhotoSensor = false;
  isDraggingPhotoSensor2 = false;
  isDraggingPhotoSensor3 = false;
  isDraggingThermalVision = false;
  isDraggingThermalVision2 = false;
  isDraggingThermalVision3 = false;
  isDraggingInfraredFilter = false;
  isDraggingInfraredFilter2 = false;
  isDraggingInfraredFilter3 = false;
  isDraggingOpticalMount = false;
  isDraggingOpticalMount2 = false;
  isDraggingOpticalMount3 = false;
  isDraggingWavelengthDetector = false;
  isDraggingLightCentrifuge = false;
  isDraggingLightCentrifuge2 = false;
  isDraggingLightCentrifuge3 = false;
  isDraggingGravitationalField = false;
  isDraggingGravitationalField2 = false;
  isDraggingGravitationalField3 = false;
  isDraggingRetroreflector = false;
  isDraggingRetroreflector2 = false;
  isDraggingRetroreflector3 = false;
  isDraggingSphereProjector = false;
  canvas.style.cursor = 'default';
});

// Update the cursor function to respect visibility
function updateCursor(x, y) {
  // While panning, keep the move cursor regardless of hover state
  if (isPanning) {
    canvas.style.cursor = 'move';
    return;
  }
  const isPrismHovered = elementVisibility.prism && prism.containsPoint(x, y);
  const dx = x - lightSource.x;
  const dy = y - lightSource.y;
  const isLightHovered = elementVisibility.lightSource && Math.sqrt(dx * dx + dy * dy) < lightSource.radius * 2;
  const isWallHovered = elementVisibility.wall && wall.containsPoint(x, y);
  const isMirrorHovered = elementVisibility.mirrorDome && mirrorDome.containsPoint(x, y);
  const isRectangularMirrorHovered = elementVisibility.rectangularMirror && rectangularMirror.containsPoint(x, y);
  const isSegmentedWallHovered = elementVisibility.segmentedWall && segmentedWall.containsPoint(x, y);
  const isTriangularMirrorHovered = elementVisibility.triangularMirror && triangularMirror.containsPoint(x, y);
  
  const isPrism2Hovered = elementVisibility.prism2 && prism2.containsPoint(x, y);
  const dx2 = x - lightSource2.x;
  const dy2 = y - lightSource2.y;
  const isLight2Hovered = elementVisibility.lightSource2 && Math.sqrt(dx2 * dx2 + dy2 * dy2) < lightSource2.radius * 2;
  const isWall2Hovered = elementVisibility.wall2 && wall2.containsPoint(x, y);
  const isMirror2Hovered = elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(x, y);
  const isRectangularMirror2Hovered = elementVisibility.rectangularMirror2 && rectangularMirror2.containsPoint(x, y);
  const isSegmentedWall2Hovered = elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(x, y);
  const isTriangularMirror2Hovered = elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(x, y);
  const isColoredWallHovered = elementVisibility.coloredWall && coloredWall.containsPoint(x, y);
  const isColoredWall2Hovered = elementVisibility.coloredWall2 && coloredWall2.containsPoint(x, y);
  const isMagnifyingGlassHovered = elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(x, y);
  const isMagnifyingGlass2Hovered = elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(x, y);
  
  const isPrism3Hovered = elementVisibility.prism3 && prism3.containsPoint(x, y);
  const dx3 = x - lightSource3.x;
  const dy3 = y - lightSource3.y;
  const isLight3Hovered = elementVisibility.lightSource3 && Math.sqrt(dx3 * dx3 + dy3 * dy3) < lightSource3.radius * 2;
  const isWall3Hovered = elementVisibility.wall3 && wall3.containsPoint(x, y);
  const isMirror3Hovered = elementVisibility.mirrorDome3 && mirrorDome3.containsPoint(x, y);
  const isRectangularMirror3Hovered = elementVisibility.rectangularMirror3 && rectangularMirror3.containsPoint(x, y);
  const isSegmentedWall3Hovered = elementVisibility.segmentedWall3 && segmentedWall3.containsPoint(x, y);
  const isTriangularMirror3Hovered = elementVisibility.triangularMirror3 && triangularMirror3.containsPoint(x, y);
  const isColoredWall3Hovered = elementVisibility.coloredWall3 && coloredWall3.containsPoint(x, y);
  const isMagnifyingGlass3Hovered = elementVisibility.magnifyingGlass3 && magnifyingGlass3.containsPoint(x, y);
  const isWaterTubeHovered = elementVisibility.waterTube && waterTube.containsPoint(x, y);
  const isWaterTube2Hovered = elementVisibility.waterTube2 && waterTube2.containsPoint(x, y);
  const isWaterTube3Hovered = elementVisibility.waterTube3 && waterTube3.containsPoint(x, y);
  const isSpinningCircleHovered = elementVisibility.spinningCircle && spinningCircle.containsPoint(x, y);
  const isSpinningCircle2Hovered = elementVisibility.spinningCircle2 && spinningCircle2.containsPoint(x, y);
  const isSpinningCircle3Hovered = elementVisibility.spinningCircle3 && spinningCircle3.containsPoint(x, y);
  const isTintedGlassHovered = elementVisibility.tintedGlass && tintedGlass.containsPoint(x, y);
  const isTintedGlass2Hovered = elementVisibility.tintedGlass2 && tintedGlass2.containsPoint(x, y);
  const isTintedGlass3Hovered = elementVisibility.tintedGlass3 && tintedGlass3.containsPoint(x, y);
  const isPhotoSensorHovered = elementVisibility.photoSensor && photoSensor.containsPoint(x, y);
  const isPhotoSensor2Hovered = elementVisibility.photoSensor2 && photoSensor2.containsPoint(x, y);
  const isPhotoSensor3Hovered = elementVisibility.photoSensor3 && photoSensor3.containsPoint(x, y);
  const isThermalVisionHovered = elementVisibility.thermalVision && thermalVision.containsPoint(x, y);
  const isThermalVision2Hovered = elementVisibility.thermalVision2 && thermalVision2.containsPoint(x, y);
  const isThermalVision3Hovered = elementVisibility.thermalVision3 && thermalVision3.containsPoint(x, y);
  const isInfraredFilterHovered = elementVisibility.infraredFilter && infraredFilter.containsPoint(x, y);
  const isInfraredFilter2Hovered = elementVisibility.infraredFilter2 && infraredFilter2.containsPoint(x, y);
  const isInfraredFilter3Hovered = elementVisibility.infraredFilter3 && infraredFilter3.containsPoint(x, y);
  const isOpticalMountHovered = elementVisibility.opticalMount && opticalMount.containsPoint(x, y);
  const isOpticalMount2Hovered = elementVisibility.opticalMount2 && opticalMount2.containsPoint(x, y);
  const isOpticalMount3Hovered = elementVisibility.opticalMount3 && opticalMount3.containsPoint(x, y);
  const isWavelengthDetectorHovered = elementVisibility.wavelengthDetector && wavelengthDetector.containsPoint(x, y);
  const isLightCentrifugeHovered = elementVisibility.lightCentrifuge && lightCentrifuge.containsPoint(x, y);
  const isLightCentrifuge2Hovered = elementVisibility.lightCentrifuge2 && lightCentrifuge2.containsPoint(x, y);
  const isLightCentrifuge3Hovered = elementVisibility.lightCentrifuge3 && lightCentrifuge3.containsPoint(x, y);
  const isGravitationalFieldHovered = elementVisibility.gravitationalField && gravitationalField.containsPoint(x, y);
  const isGravitationalField2Hovered = elementVisibility.gravitationalField2 && gravitationalField2.containsPoint(x, y);
  const isGravitationalField3Hovered = elementVisibility.gravitationalField3 && gravitationalField3.containsPoint(x, y);
  const isRetroreflectorHovered = elementVisibility.retroreflector && retroreflector.containsPoint(x, y);
  const isRetroreflector2Hovered = elementVisibility.retroreflector2 && retroreflector2.containsPoint(x, y);
  const isRetroreflector3Hovered = elementVisibility.retroreflector3 && retroreflector3.containsPoint(x, y);
  const isNotchFilterHovered = elementVisibility.notchFilter && notchFilter.containsPoint(x, y);
  const isNotchFilter2Hovered = elementVisibility.notchFilter2 && notchFilter2.containsPoint(x, y);
  const isNotchFilter3Hovered = elementVisibility.notchFilter3 && notchFilter3.containsPoint(x, y);
  const isBandPassFilterHovered = elementVisibility.bandPassFilter && bandPassFilter.containsPoint(x, y);
  const isBandPassFilter2Hovered = elementVisibility.bandPassFilter2 && bandPassFilter2.containsPoint(x, y);
  const isBandPassFilter3Hovered = elementVisibility.bandPassFilter3 && bandPassFilter3.containsPoint(x, y);
  const isSphereProjectorHovered = elementVisibility.sphereProjector && sphereProjector.containsPoint(x, y);
  const isSphereProjector2Hovered = elementVisibility.sphereProjector2 && sphereProjector2.containsPoint(x, y);
  const isSphereProjector3Hovered = elementVisibility.sphereProjector3 && sphereProjector3.containsPoint(x, y);

  if (isDraggingPrism || isDraggingPrism2 || isDraggingPrism3 || 
      isDraggingLight || isDraggingLight2 || isDraggingLight3 || 
      isDraggingWall || isDraggingWall2 || isDraggingWall3 || 
      isDraggingWall4 || isDraggingWall5 || isDraggingWall6 || 
      isDraggingMirror || isDraggingMirror2 || isDraggingMirror3 ||
      isDraggingRectangularMirror || isDraggingRectangularMirror2 || isDraggingRectangularMirror3 ||
      isDraggingSegmentedWall || isDraggingSegmentedWall2 || isDraggingSegmentedWall3 ||
      isDraggingTriangularMirror || isDraggingTriangularMirror2 || isDraggingTriangularMirror3 ||
      isDraggingColoredWall || isDraggingColoredWall2 || isDraggingColoredWall3 ||
      isDraggingMagnifyingGlass || isDraggingMagnifyingGlass2 || isDraggingMagnifyingGlass3 ||
      isDraggingWaterTube || isDraggingWaterTube2 || isDraggingWaterTube3 ||
      isDraggingSpinningCircle || isDraggingSpinningCircle2 || isDraggingSpinningCircle3 ||
      isDraggingTintedGlass || isDraggingTintedGlass2 || isDraggingTintedGlass3 ||
      isDraggingPhotoSensor || isDraggingPhotoSensor2 || isDraggingPhotoSensor3 ||
      isDraggingThermalVision || isDraggingThermalVision2 || isDraggingThermalVision3 ||
      isDraggingInfraredFilter || isDraggingInfraredFilter2 || isDraggingInfraredFilter3 ||
      isDraggingOpticalMount || isDraggingOpticalMount2 || isDraggingOpticalMount3 ||
      isDraggingWavelengthDetector ||
      isDraggingLightCentrifuge || isDraggingLightCentrifuge2 || isDraggingLightCentrifuge3 ||
      isDraggingGravitationalField || isDraggingGravitationalField2 || isDraggingGravitationalField3 ||
      isDraggingRetroreflector || isDraggingRetroreflector2 || isDraggingRetroreflector3 ||
      isDraggingNotchFilter || isDraggingNotchFilter2 || isDraggingNotchFilter3 ||
      isDraggingBandPassFilter || isDraggingBandPassFilter2 || isDraggingBandPassFilter3 ||
      isDraggingSphereProjector || isDraggingSphereProjector2 || isDraggingSphereProjector3) {
    canvas.style.cursor = 'grabbing';
  } else if (isPrismHovered || isLightHovered || isWallHovered || isMirrorHovered || isRectangularMirrorHovered || isSegmentedWallHovered || isTriangularMirrorHovered || isPrism2Hovered || isLight2Hovered || isWall2Hovered || isMirror2Hovered || isRectangularMirror2Hovered || isSegmentedWall2Hovered || isTriangularMirror2Hovered || isColoredWallHovered || isColoredWall2Hovered || isMagnifyingGlassHovered || isMagnifyingGlass2Hovered || isPrism3Hovered || isLight3Hovered || isWall3Hovered || isMirror3Hovered || isRectangularMirror3Hovered || isSegmentedWall3Hovered || isTriangularMirror3Hovered || isColoredWall3Hovered || isMagnifyingGlass3Hovered || isWaterTubeHovered || isWaterTube2Hovered || isWaterTube3Hovered || isSpinningCircleHovered || isSpinningCircle2Hovered || isSpinningCircle3Hovered || isTintedGlassHovered || isTintedGlass2Hovered || isTintedGlass3Hovered || isPhotoSensorHovered || isPhotoSensor2Hovered || isPhotoSensor3Hovered || isThermalVisionHovered || isThermalVision2Hovered || isThermalVision3Hovered || isInfraredFilterHovered || isInfraredFilter2Hovered || isInfraredFilter3Hovered || isOpticalMountHovered || isOpticalMount2Hovered || isOpticalMount3Hovered || isWavelengthDetectorHovered || isLightCentrifugeHovered || isLightCentrifuge2Hovered || isLightCentrifuge3Hovered || isGravitationalFieldHovered || isGravitationalField2Hovered || isGravitationalField3Hovered || isRetroreflectorHovered || isRetroreflector2Hovered || isRetroreflector3Hovered || isNotchFilterHovered || isNotchFilter2Hovered || isNotchFilter3Hovered || isBandPassFilterHovered || isBandPassFilter2Hovered || isBandPassFilter3Hovered || isSphereProjectorHovered || isSphereProjector2Hovered || isSphereProjector3Hovered) {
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

// Add touch event handlers for mobile
function isMobile() {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

if (isMobile()) {
  let touchStartTime = 0;
  let initialTouchX = 0;
  let initialTouchY = 0;
  const TOUCH_MOVE_THRESHOLD = 10; // pixels

  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevent scrolling when touching the canvas
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: (touch.clientX - rect.left) * (canvas.width / rect.width),
      y: (touch.clientY - rect.top) * (canvas.height / rect.height)
    };
    
    touchStartTime = performance.now();
    initialTouchX = point.x;
    initialTouchY = point.y;
    mouseDownTime = performance.now();
    isDragging = false;
    let grabbed = false;

    // Same checks as in mousedown event, but only grab the first matching element
    if (!grabbed && elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
      isDraggingPrism = true;
      dragOffset.x = point.x - prism.x;
      dragOffset.y = point.y - prism.y;
      prism.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.lightSource) {
      const dx = point.x - lightSource.x;
      const dy = point.y - lightSource.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < lightSource.radius * 2) {
        isDraggingLight = true;
        dragOffset.x = point.x - lightSource.x;
        dragOffset.y = point.y - lightSource.y;
        lightSource.attachedTo = null;  // Detach when starting to drag
        grabbed = true;
      }
    }
    
    if (!grabbed && elementVisibility.lightSource2) {
      const dx = point.x - lightSource2.x;
      const dy = point.y - lightSource2.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < lightSource2.radius * 2) {
        isDraggingLight2 = true;
        dragOffset.x = point.x - lightSource2.x;
        dragOffset.y = point.y - lightSource2.y;
        lightSource2.attachedTo = null;  // Detach when starting to drag
        grabbed = true;
      }
    }
    
    if (!grabbed && elementVisibility.lightSource3) {
      const dx = point.x - lightSource3.x;
      const dy = point.y - lightSource3.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < lightSource3.radius * 2) {
        isDraggingLight3 = true;
        dragOffset.x = point.x - lightSource3.x;
        dragOffset.y = point.y - lightSource3.y;
        lightSource3.attachedTo = null;  // Detach when starting to drag
        grabbed = true;
      }
    }
    
    if (!grabbed && elementVisibility.wall && wall.containsPoint(point.x, point.y)) {
      isDraggingWall = true;
      dragOffset.x = point.x - wall.x;
      dragOffset.y = point.y - wall.y;
      wall.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.wall2 && wall2.containsPoint(point.x, point.y)) {
      isDraggingWall2 = true;
      dragOffset.x = point.x - wall2.x;
      dragOffset.y = point.y - wall2.y;
      wall2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.wall3 && wall3.containsPoint(point.x, point.y)) {
      isDraggingWall3 = true;
      dragOffset.x = point.x - wall3.x;
      dragOffset.y = point.y - wall3.y;
      wall3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.wall4 && wall4.containsPoint(point.x, point.y)) {
      isDraggingWall4 = true;
      dragOffset.x = point.x - wall4.x;
      dragOffset.y = point.y - wall4.y;
      wall4.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.wall5 && wall5.containsPoint(point.x, point.y)) {
      isDraggingWall5 = true;
      dragOffset.x = point.x - wall5.x;
      dragOffset.y = point.y - wall5.y;
      wall5.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.wall6 && wall6.containsPoint(point.x, point.y)) {
      isDraggingWall6 = true;
      dragOffset.x = point.x - wall6.x;
      dragOffset.y = point.y - wall6.y;
      wall6.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.mirrorDome && mirrorDome.containsPoint(point.x, point.y)) {
      isDraggingMirror = true;
      dragOffset.x = point.x - mirrorDome.x;
      dragOffset.y = point.y - mirrorDome.y;
      mirrorDome.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(point.x, point.y)) {
      isDraggingMirror2 = true;
      dragOffset.x = point.x - mirrorDome2.x;
      dragOffset.y = point.y - mirrorDome2.y;
      mirrorDome2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.mirrorDome3 && mirrorDome3.containsPoint(point.x, point.y)) {
      isDraggingMirror3 = true;
      dragOffset.x = point.x - mirrorDome3.x;
      dragOffset.y = point.y - mirrorDome3.y;
      mirrorDome3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.rectangularMirror && rectangularMirror.containsPoint(point.x, point.y)) {
      isDraggingRectangularMirror = true;
      dragOffset.x = point.x - rectangularMirror.x;
      dragOffset.y = point.y - rectangularMirror.y;
      rectangularMirror.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.rectangularMirror2 && rectangularMirror2.containsPoint(point.x, point.y)) {
      isDraggingRectangularMirror2 = true;
      dragOffset.x = point.x - rectangularMirror2.x;
      dragOffset.y = point.y - rectangularMirror2.y;
      rectangularMirror2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.rectangularMirror3 && rectangularMirror3.containsPoint(point.x, point.y)) {
      isDraggingRectangularMirror3 = true;
      dragOffset.x = point.x - rectangularMirror3.x;
      dragOffset.y = point.y - rectangularMirror3.y;
      rectangularMirror3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.segmentedWall && segmentedWall.containsPoint(point.x, point.y)) {
      isDraggingSegmentedWall = true;
      dragOffset.x = point.x - segmentedWall.x;
      dragOffset.y = point.y - segmentedWall.y;
      segmentedWall.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(point.x, point.y)) {
      isDraggingSegmentedWall2 = true;
      dragOffset.x = point.x - segmentedWall2.x;
      dragOffset.y = point.y - segmentedWall2.y;
      segmentedWall2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.segmentedWall3 && segmentedWall3.containsPoint(point.x, point.y)) {
      isDraggingSegmentedWall3 = true;
      dragOffset.x = point.x - segmentedWall3.x;
      dragOffset.y = point.y - segmentedWall3.y;
      segmentedWall3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.triangularMirror && triangularMirror.containsPoint(point.x, point.y)) {
      isDraggingTriangularMirror = true;
      dragOffset.x = point.x - triangularMirror.x;
      dragOffset.y = point.y - triangularMirror.y;
      triangularMirror.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(point.x, point.y)) {
      isDraggingTriangularMirror2 = true;
      dragOffset.x = point.x - triangularMirror2.x;
      dragOffset.y = point.y - triangularMirror2.y;
      triangularMirror2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.triangularMirror3 && triangularMirror3.containsPoint(point.x, point.y)) {
      isDraggingTriangularMirror3 = true;
      dragOffset.x = point.x - triangularMirror3.x;
      dragOffset.y = point.y - triangularMirror3.y;
      triangularMirror3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
      isDraggingPrism = true;
      dragOffset.x = point.x - prism.x;
      dragOffset.y = point.y - prism.y;
      prism.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.prism2 && prism2.containsPoint(point.x, point.y)) {
      isDraggingPrism2 = true;
      dragOffset.x = point.x - prism2.x;
      dragOffset.y = point.y - prism2.y;
      prism2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.prism3 && prism3.containsPoint(point.x, point.y)) {
      isDraggingPrism3 = true;
      dragOffset.x = point.x - prism3.x;
      dragOffset.y = point.y - prism3.y;
      prism3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.coloredWall && coloredWall.containsPoint(point.x, point.y)) {
      isDraggingColoredWall = true;
      dragOffset.x = point.x - coloredWall.x;
      dragOffset.y = point.y - coloredWall.y;
      coloredWall.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.coloredWall2 && coloredWall2.containsPoint(point.x, point.y)) {
      isDraggingColoredWall2 = true;
      dragOffset.x = point.x - coloredWall2.x;
      dragOffset.y = point.x - coloredWall2.y;
      coloredWall2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.coloredWall3 && coloredWall3.containsPoint(point.x, point.y)) {
      isDraggingColoredWall3 = true;
      dragOffset.x = point.x - coloredWall3.x;
      dragOffset.y = point.y - coloredWall3.y;
      coloredWall3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(point.x, point.y)) {
      isDraggingMagnifyingGlass = true;
      dragOffset.x = point.x - magnifyingGlass.x;
      dragOffset.y = point.y - magnifyingGlass.y;
      magnifyingGlass.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(point.x, point.y)) {
      isDraggingMagnifyingGlass2 = true;
      dragOffset.x = point.x - magnifyingGlass2.x;
      dragOffset.y = point.y - magnifyingGlass2.y;
      magnifyingGlass2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.magnifyingGlass3 && magnifyingGlass3.containsPoint(point.x, point.y)) {
      isDraggingMagnifyingGlass3 = true;
      dragOffset.x = point.x - magnifyingGlass3.x;
      dragOffset.y = point.y - magnifyingGlass3.y;
      magnifyingGlass3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.waterTube && waterTube.containsPoint(point.x, point.y)) {
      isDraggingWaterTube = true;
      dragOffset.x = point.x - waterTube.x;
      dragOffset.y = point.y - waterTube.y;
      waterTube.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.waterTube2 && waterTube2.containsPoint(point.x, point.y)) {
      isDraggingWaterTube2 = true;
      dragOffset.x = point.x - waterTube2.x;
      dragOffset.y = point.y - waterTube2.y;
      waterTube2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.waterTube3 && waterTube3.containsPoint(point.x, point.y)) {
      isDraggingWaterTube3 = true;
      dragOffset.x = point.x - waterTube3.x;
      dragOffset.y = point.y - waterTube3.y;
      waterTube3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.spinningCircle && spinningCircle.containsPoint(point.x, point.y)) {
      isDraggingSpinningCircle = true;
      dragOffset.x = point.x - spinningCircle.x;
      dragOffset.y = point.y - spinningCircle.y;
      spinningCircle.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.spinningCircle2 && spinningCircle2.containsPoint(point.x, point.y)) {
      isDraggingSpinningCircle2 = true;
      dragOffset.x = point.x - spinningCircle2.x;
      dragOffset.y = point.y - spinningCircle2.y;
      spinningCircle2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.spinningCircle3 && spinningCircle3.containsPoint(point.x, point.y)) {
      isDraggingSpinningCircle3 = true;
      dragOffset.x = point.x - spinningCircle3.x;
      dragOffset.y = point.y - spinningCircle3.y;
      spinningCircle3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.tintedGlass && tintedGlass.containsPoint(point.x, point.y)) {
      isDraggingTintedGlass = true;
      dragOffset.x = point.x - tintedGlass.x;
      dragOffset.y = point.y - tintedGlass.y;
      tintedGlass.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.tintedGlass2 && tintedGlass2.containsPoint(point.x, point.y)) {
      isDraggingTintedGlass2 = true;
      dragOffset.x = point.x - tintedGlass2.x;
      dragOffset.y = point.y - tintedGlass2.y;
      tintedGlass2.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.tintedGlass3 && tintedGlass3.containsPoint(point.x, point.y)) {
      isDraggingTintedGlass3 = true;
      dragOffset.x = point.x - tintedGlass3.x;
      dragOffset.y = point.y - tintedGlass3.y;
      tintedGlass3.attachedTo = null;  // Detach when starting to drag
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.photoSensor && photoSensor.containsPoint(point.x, point.y)) {
      isDraggingPhotoSensor = true;
      dragOffset.x = point.x - photoSensor.x;
      dragOffset.y = point.y - photoSensor.y;
      photoSensor.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.photoSensor2 && photoSensor2.containsPoint(point.x, point.y)) {
      isDraggingPhotoSensor2 = true;
      dragOffset.x = point.x - photoSensor2.x;
      dragOffset.y = point.y - photoSensor2.y;
      photoSensor2.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.photoSensor3 && photoSensor3.containsPoint(point.x, point.y)) {
      isDraggingPhotoSensor3 = true;
      dragOffset.x = point.x - photoSensor3.x;
      dragOffset.y = point.y - photoSensor3.y;
      photoSensor3.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.thermalVision && thermalVision.containsPoint(point.x, point.y)) {
      isDraggingThermalVision = true;
      dragOffset.x = point.x - thermalVision.x;
      dragOffset.y = point.y - thermalVision.y;
      thermalVision.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.thermalVision2 && thermalVision2.containsPoint(point.x, point.y)) {
      isDraggingThermalVision2 = true;
      dragOffset.x = point.x - thermalVision2.x;
      dragOffset.y = point.y - thermalVision2.y;
      thermalVision2.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.thermalVision3 && thermalVision3.containsPoint(point.x, point.y)) {
      isDraggingThermalVision3 = true;
      dragOffset.x = point.x - thermalVision3.x;
      dragOffset.y = point.y - thermalVision3.y;
      thermalVision3.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.infraredFilter && infraredFilter.containsPoint(point.x, point.y)) {
      isDraggingInfraredFilter = true;
      dragOffset.x = point.x - infraredFilter.x;
      dragOffset.y = point.y - infraredFilter.y;
      infraredFilter.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.infraredFilter2 && infraredFilter2.containsPoint(point.x, point.y)) {
      isDraggingInfraredFilter2 = true;
      dragOffset.x = point.x - infraredFilter2.x;
      dragOffset.y = point.y - infraredFilter2.y;
      infraredFilter2.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.infraredFilter3 && infraredFilter3.containsPoint(point.x, point.y)) {
      isDraggingInfraredFilter3 = true;
      dragOffset.x = point.x - infraredFilter3.x;
      dragOffset.y = point.y - infraredFilter3.y;
      infraredFilter3.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.opticalMount && opticalMount.containsPoint(point.x, point.y)) {
      isDraggingOpticalMount = true;
      dragOffset.x = point.x - opticalMount.x;
      dragOffset.y = point.y - opticalMount.y;
      opticalMount.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.opticalMount2 && opticalMount2.containsPoint(point.x, point.y)) {
      isDraggingOpticalMount2 = true;
      dragOffset.x = point.x - opticalMount2.x;
      dragOffset.y = point.y - opticalMount2.y;
      opticalMount2.attachedTo = null;
      grabbed = true;
    }
    
    if (!grabbed && elementVisibility.opticalMount3 && opticalMount3.containsPoint(point.x, point.y)) {
      isDraggingOpticalMount3 = true;
      dragOffset.x = point.x - opticalMount3.x;
      dragOffset.y = point.y - opticalMount3.y;
      opticalMount3.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.wavelengthDetector && wavelengthDetector.containsPoint(point.x, point.y)) {
      isDraggingWavelengthDetector = true;
      dragOffset.x = point.x - wavelengthDetector.x;
      dragOffset.y = point.y - wavelengthDetector.y;
      wavelengthDetector.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.lightCentrifuge && lightCentrifuge.containsPoint(point.x, point.y)) {
      isDraggingLightCentrifuge = true;
      dragOffset.x = point.x - lightCentrifuge.x;
      dragOffset.y = point.y - lightCentrifuge.y;
      lightCentrifuge.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.lightCentrifuge2 && lightCentrifuge2.containsPoint(point.x, point.y)) {
      isDraggingLightCentrifuge2 = true;
      dragOffset.x = point.x - lightCentrifuge2.x;
      dragOffset.y = point.y - lightCentrifuge2.y;
      lightCentrifuge2.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.lightCentrifuge3 && lightCentrifuge3.containsPoint(point.x, point.y)) {
      isDraggingLightCentrifuge3 = true;
      dragOffset.x = point.x - lightCentrifuge3.x;
      dragOffset.y = point.y - lightCentrifuge3.y;
      lightCentrifuge3.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.gravitationalField && gravitationalField.containsPoint(point.x, point.y)) {
      isDraggingGravitationalField = true;
      dragOffset.x = point.x - gravitationalField.x;
      dragOffset.y = point.y - gravitationalField.y;
      gravitationalField.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.gravitationalField2 && gravitationalField2.containsPoint(point.x, point.y)) {
      isDraggingGravitationalField2 = true;
      dragOffset.x = point.x - gravitationalField2.x;
      dragOffset.y = point.y - gravitationalField2.y;
      gravitationalField2.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.gravitationalField3 && gravitationalField3.containsPoint(point.x, point.y)) {
      isDraggingGravitationalField3 = true;
      dragOffset.x = point.x - gravitationalField3.x;
      dragOffset.y = point.y - gravitationalField3.y;
      gravitationalField3.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.retroreflector && retroreflector.containsPoint(point.x, point.y)) {
      isDraggingRetroreflector = true;
      dragOffset.x = point.x - retroreflector.x;
      dragOffset.y = point.y - retroreflector.y;
      retroreflector.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.retroreflector2 && retroreflector2.containsPoint(point.x, point.y)) {
      isDraggingRetroreflector2 = true;
      dragOffset.x = point.x - retroreflector2.x;
      dragOffset.y = point.y - retroreflector2.y;
      retroreflector2.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.retroreflector3 && retroreflector3.containsPoint(point.x, point.y)) {
      isDraggingRetroreflector3 = true;
      dragOffset.x = point.x - retroreflector3.x;
      dragOffset.y = point.y - retroreflector3.y;
      retroreflector3.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.sphereProjector && sphereProjector.containsPoint(point.x, point.y)) {
      isDraggingSphereProjector = true;
      dragOffset.x = point.x - sphereProjector.x;
      dragOffset.y = point.y - sphereProjector.y;
      sphereProjector.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.sphereProjector2 && sphereProjector2.containsPoint(point.x, point.y)) {
      isDraggingSphereProjector2 = true;
      dragOffset.x = point.x - sphereProjector2.x;
      dragOffset.y = point.y - sphereProjector2.y;
      sphereProjector2.attachedTo = null;
      grabbed = true;
    }

    if (!grabbed && elementVisibility.sphereProjector3 && sphereProjector3.containsPoint(point.x, point.y)) {
      isDraggingSphereProjector3 = true;
      dragOffset.x = point.x - sphereProjector3.x;
      dragOffset.y = point.y - sphereProjector3.y;
      sphereProjector3.attachedTo = null;
      grabbed = true;
    }
    
    updateCursor(point.x, point.y);
  });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: (touch.clientX - rect.left) * (canvas.width / rect.width),
      y: (touch.clientY - rect.top) * (canvas.height / rect.height)
    };

    // Check if touch has moved beyond threshold
    const dx = point.x - initialTouchX;
    const dy = point.y - initialTouchY;
    if (Math.sqrt(dx * dx + dy * dy) > TOUCH_MOVE_THRESHOLD) {
      isDragging = true;
    }

    // Update positions of dragged elements
    if (isDraggingPrism) {
      prism.x = point.x - dragOffset.x;
      prism.y = point.y - dragOffset.y;
    }
    
    if (isDraggingLight) {
      lightSource.x = point.x - dragOffset.x;
      lightSource.y = point.y - dragOffset.y;
    }
    
    if (isDraggingLight2) {
      lightSource2.x = point.x - dragOffset.x;
      lightSource2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingLight3) {
      lightSource3.x = point.x - dragOffset.x;
      lightSource3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWall) {
      wall.x = point.x - dragOffset.x;
      wall.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWall2) {
      wall2.x = point.x - dragOffset.x;
      wall2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWall3) {
      wall3.x = point.x - dragOffset.x;
      wall3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWall4) {
      wall4.x = point.x - dragOffset.x;
      wall4.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWall5) {
      wall5.x = point.x - dragOffset.x;
      wall5.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWall6) {
      wall6.x = point.x - dragOffset.x;
      wall6.y = point.y - dragOffset.y;
    }
    
    if (isDraggingMirror) {
      mirrorDome.x = point.x - dragOffset.x;
      mirrorDome.y = point.y - dragOffset.y;
    }
    
    if (isDraggingMirror2) {
      mirrorDome2.x = point.x - dragOffset.x;
      mirrorDome2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingMirror3) {
      mirrorDome3.x = point.x - dragOffset.x;
      mirrorDome3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingRectangularMirror) {
      rectangularMirror.x = point.x - dragOffset.x;
      rectangularMirror.y = point.y - dragOffset.y;
    }
    
    if (isDraggingRectangularMirror2) {
      rectangularMirror2.x = point.x - dragOffset.x;
      rectangularMirror2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingRectangularMirror3) {
      rectangularMirror3.x = point.x - dragOffset.x;
      rectangularMirror3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingSegmentedWall) {
      segmentedWall.x = point.x - dragOffset.x;
      segmentedWall.y = point.y - dragOffset.y;
    }
    
    if (isDraggingSegmentedWall2) {
      segmentedWall2.x = point.x - dragOffset.x;
      segmentedWall2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingSegmentedWall3) {
      segmentedWall3.x = point.x - dragOffset.x;
      segmentedWall3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingTriangularMirror) {
      triangularMirror.x = point.x - dragOffset.x;
      triangularMirror.y = point.y - dragOffset.y;
    }
    
    if (isDraggingTriangularMirror2) {
      triangularMirror2.x = point.x - dragOffset.x;
      triangularMirror2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingTriangularMirror3) {
      triangularMirror3.x = point.x - dragOffset.x;
      triangularMirror3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingPrism2) {
      prism2.x = point.x - dragOffset.x;
      prism2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingPrism3) {
      prism3.x = point.x - dragOffset.x;
      prism3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingColoredWall) {
      coloredWall.x = point.x - dragOffset.x;
      coloredWall.y = point.y - dragOffset.y;
    }
    
    if (isDraggingColoredWall2) {
      coloredWall2.x = point.x - dragOffset.x;
      coloredWall2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingColoredWall3) {
      coloredWall3.x = point.x - dragOffset.x;
      coloredWall3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingMagnifyingGlass) {
      magnifyingGlass.x = point.x - dragOffset.x;
      magnifyingGlass.y = point.y - dragOffset.y;
    }
    
    if (isDraggingMagnifyingGlass2) {
      magnifyingGlass2.x = point.x - dragOffset.x;
      magnifyingGlass2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingMagnifyingGlass3) {
      magnifyingGlass3.x = point.x - dragOffset.x;
      magnifyingGlass3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWaterTube) {
      waterTube.x = point.x - dragOffset.x;
      waterTube.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWaterTube2) {
      waterTube2.x = point.x - dragOffset.x;
      waterTube2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingWaterTube3) {
      waterTube3.x = point.x - dragOffset.x;
      waterTube3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingSpinningCircle) {
      spinningCircle.x = point.x - dragOffset.x;
      spinningCircle.y = point.y - dragOffset.y;
    }
    
    if (isDraggingSpinningCircle2) {
      spinningCircle2.x = point.x - dragOffset.x;
      spinningCircle2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingSpinningCircle3) {
      spinningCircle3.x = point.x - dragOffset.x;
      spinningCircle3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingTintedGlass) {
      tintedGlass.x = point.x - dragOffset.x;
      tintedGlass.y = point.y - dragOffset.y;
    }
    
    if (isDraggingTintedGlass2) {
      tintedGlass2.x = point.x - dragOffset.x;
      tintedGlass2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingTintedGlass3) {
      tintedGlass3.x = point.x - dragOffset.x;
      tintedGlass3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingPhotoSensor) {
      photoSensor.x = point.x - dragOffset.x;
      photoSensor.y = point.y - dragOffset.y;
    }
    
    if (isDraggingPhotoSensor2) {
      photoSensor2.x = point.x - dragOffset.x;
      photoSensor2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingPhotoSensor3) {
      photoSensor3.x = point.x - dragOffset.x;
      photoSensor3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingThermalVision) {
      thermalVision.x = point.x - dragOffset.x;
      thermalVision.y = point.y - dragOffset.y;
    }
    
    if (isDraggingThermalVision2) {
      thermalVision2.x = point.x - dragOffset.x;
      thermalVision2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingThermalVision3) {
      thermalVision3.x = point.x - dragOffset.x;
      thermalVision3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingInfraredFilter) {
      infraredFilter.x = point.x - dragOffset.x;
      infraredFilter.y = point.y - dragOffset.y;
    }
    
    if (isDraggingInfraredFilter2) {
      infraredFilter2.x = point.x - dragOffset.x;
      infraredFilter2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingInfraredFilter3) {
      infraredFilter3.x = point.x - dragOffset.x;
      infraredFilter3.y = point.y - dragOffset.y;
    }
    
    if (isDraggingOpticalMount) {
      opticalMount.x = point.x - dragOffset.x;
      opticalMount.y = point.y - dragOffset.y;
    }
    
    if (isDraggingOpticalMount2) {
      opticalMount2.x = point.x - dragOffset.x;
      opticalMount2.y = point.y - dragOffset.y;
    }
    
    if (isDraggingOpticalMount3) {
      opticalMount3.x = point.x - dragOffset.x;
      opticalMount3.y = point.y - dragOffset.y;
    }

    if (isDraggingWavelengthDetector) {
      wavelengthDetector.x = point.x - dragOffset.x;
      wavelengthDetector.y = point.y - dragOffset.y;
    }

    if (isDraggingLightCentrifuge) {
      lightCentrifuge.x = point.x - dragOffset.x;
      lightCentrifuge.y = point.y - dragOffset.y;
    }

    if (isDraggingLightCentrifuge2) {
      lightCentrifuge2.x = point.x - dragOffset.x;
      lightCentrifuge2.y = point.y - dragOffset.y;
    }

    if (isDraggingLightCentrifuge3) {
      lightCentrifuge3.x = point.x - dragOffset.x;
      lightCentrifuge3.y = point.y - dragOffset.y;
    }

    if (isDraggingGravitationalField) {
      gravitationalField.x = point.x - dragOffset.x;
      gravitationalField.y = point.y - dragOffset.y;
    }

    if (isDraggingGravitationalField2) {
      gravitationalField2.x = point.x - dragOffset.x;
      gravitationalField2.y = point.y - dragOffset.y;
    }

    if (isDraggingGravitationalField3) {
      gravitationalField3.x = point.x - dragOffset.x;
      gravitationalField3.y = point.y - dragOffset.y;
    }

    if (isDraggingSphereProjector) {
      sphereProjector.x = point.x - dragOffset.x;
      sphereProjector.y = point.y - dragOffset.y;
    }

    if (isDraggingSphereProjector2) {
      sphereProjector2.x = point.x - dragOffset.x;
      sphereProjector2.y = point.y - dragOffset.y;
    }

    if (isDraggingSphereProjector3) {
      sphereProjector3.x = point.x - dragOffset.x;
      sphereProjector3.y = point.y - dragOffset.y;
    }
    
    updateCursor(point.x, point.y);
  });

  canvas.addEventListener('touchend', (e) => {
    const touch = e.changedTouches[0];
    const rect = canvas.getBoundingClientRect();
    const point = {
      x: (touch.clientX - rect.left) * (canvas.width / rect.width),
      y: (touch.clientY - rect.top) * (canvas.height / rect.height)
    };

    const timeSinceTouch = performance.now() - touchStartTime;

    // Only handle tap (show controls) if it wasn't a drag and was a short press
    if (!isDragging && timeSinceTouch < CLICK_THRESHOLD) {
      // Check each element for taps
      if (elementVisibility.lightSource && isNearLight(point, lightSource)) {
        showControls(lightSource, elementControls.light, e);
      } else if (elementVisibility.lightSource2 && isNearLight(point, lightSource2)) {
        showControls(lightSource2, elementControls.light2, e);
      } else if (elementVisibility.lightSource3 && isNearLight(point, lightSource3)) {
        showControls(lightSource3, elementControls.light3, e);
      } else if (elementVisibility.prism && prism.containsPoint(point.x, point.y)) {
        showControls(prism, elementControls.prism, e);
      } else if (elementVisibility.prism2 && prism2.containsPoint(point.x, point.y)) {
        showControls(prism2, elementControls.prism2, e);
      } else if (elementVisibility.prism3 && prism3.containsPoint(point.x, point.y)) {
        showControls(prism3, elementControls.prism3, e);
      } else if (elementVisibility.wall && wall.containsPoint(point.x, point.y)) {
        showControls(wall, elementControls.wall, e);
      } else if (elementVisibility.wall2 && wall2.containsPoint(point.x, point.y)) {
        showControls(wall2, elementControls.wall2, e);
      } else if (elementVisibility.wall3 && wall3.containsPoint(point.x, point.y)) {
        showControls(wall3, elementControls.wall3, e);
      } else if (elementVisibility.wall4 && wall4.containsPoint(point.x, point.y)) {
        showControls(wall4, elementControls.wall4, e);
      } else if (elementVisibility.wall5 && wall5.containsPoint(point.x, point.y)) {
        showControls(wall5, elementControls.wall5, e);
      } else if (elementVisibility.wall6 && wall6.containsPoint(point.x, point.y)) {
        showControls(wall6, elementControls.wall6, e);
      } else if (elementVisibility.mirrorDome && mirrorDome.containsPoint(point.x, point.y)) {
        showControls(mirrorDome, elementControls.mirrorDome, e);
      } else if (elementVisibility.mirrorDome2 && mirrorDome2.containsPoint(point.x, point.y)) {
        showControls(mirrorDome2, elementControls.mirrorDome2, e);
      } else if (elementVisibility.mirrorDome3 && mirrorDome3.containsPoint(point.x, point.y)) {
        showControls(mirrorDome3, elementControls.mirrorDome3, e);
      } else if (elementVisibility.rectangularMirror && rectangularMirror.containsPoint(point.x, point.y)) {
        showControls(rectangularMirror, elementControls.rectangularMirror, e);
      } else if (elementVisibility.rectangularMirror2 && rectangularMirror2.containsPoint(point.x, point.y)) {
        showControls(rectangularMirror2, elementControls.rectangularMirror2, e);
      } else if (elementVisibility.rectangularMirror3 && rectangularMirror3.containsPoint(point.x, point.y)) {
        showControls(rectangularMirror3, elementControls.rectangularMirror3, e);
      } else if (elementVisibility.segmentedWall && segmentedWall.containsPoint(point.x, point.y)) {
        showControls(segmentedWall, elementControls.segmentedWall, e);
      } else if (elementVisibility.segmentedWall2 && segmentedWall2.containsPoint(point.x, point.y)) {
        showControls(segmentedWall2, elementControls.segmentedWall2, e);
      } else if (elementVisibility.segmentedWall3 && segmentedWall3.containsPoint(point.x, point.y)) {
        showControls(segmentedWall3, elementControls.segmentedWall3, e);
      } else if (elementVisibility.triangularMirror && triangularMirror.containsPoint(point.x, point.y)) {
        showControls(triangularMirror, elementControls.triangularMirror, e);
      } else if (elementVisibility.triangularMirror2 && triangularMirror2.containsPoint(point.x, point.y)) {
        showControls(triangularMirror2, elementControls.triangularMirror2, e);
      } else if (elementVisibility.triangularMirror3 && triangularMirror3.containsPoint(point.x, point.y)) {
        showControls(triangularMirror3, elementControls.triangularMirror3, e);
      } else if (elementVisibility.coloredWall && coloredWall.containsPoint(point.x, point.y)) {
        showControls(coloredWall, elementControls.coloredWall, e);
      } else if (elementVisibility.coloredWall2 && coloredWall2.containsPoint(point.x, point.y)) {
        showControls(coloredWall2, elementControls.coloredWall2, e);
      } else if (elementVisibility.coloredWall3 && coloredWall3.containsPoint(point.x, point.y)) {
        showControls(coloredWall3, elementControls.coloredWall3, e);
      } else if (elementVisibility.magnifyingGlass && magnifyingGlass.containsPoint(point.x, point.y)) {
        showControls(magnifyingGlass, elementControls.magnifyingGlass, e);
      } else if (elementVisibility.magnifyingGlass2 && magnifyingGlass2.containsPoint(point.x, point.y)) {
        showControls(magnifyingGlass2, elementControls.magnifyingGlass2, e);
      } else if (elementVisibility.magnifyingGlass3 && magnifyingGlass3.containsPoint(point.x, point.y)) {
        showControls(magnifyingGlass3, elementControls.magnifyingGlass3, e);
      } else if (elementVisibility.waterTube && waterTube.containsPoint(point.x, point.y)) {
        showControls(waterTube, elementControls.waterTube, e);
      } else if (elementVisibility.waterTube2 && waterTube2.containsPoint(point.x, point.y)) {
        showControls(waterTube2, elementControls.waterTube2, e);
      } else if (elementVisibility.waterTube3 && waterTube3.containsPoint(point.x, point.y)) {
        showControls(waterTube3, elementControls.waterTube3, e);
      } else if (elementVisibility.spinningCircle && spinningCircle.containsPoint(point.x, point.y)) {
        showControls(spinningCircle, elementControls.spinningCircle, e);
      } else if (elementVisibility.spinningCircle2 && spinningCircle2.containsPoint(point.x, point.y)) {
        showControls(spinningCircle2, elementControls.spinningCircle2, e);
      } else if (elementVisibility.spinningCircle3 && spinningCircle3.containsPoint(point.x, point.y)) {
        showControls(spinningCircle3, elementControls.spinningCircle3, e);
      } else if (elementVisibility.tintedGlass && tintedGlass.containsPoint(point.x, point.y)) {
        showControls(tintedGlass, elementControls.tintedGlass, e);
      } else if (elementVisibility.tintedGlass2 && tintedGlass2.containsPoint(point.x, point.y)) {
        showControls(tintedGlass2, elementControls.tintedGlass2, e);
      } else if (elementVisibility.tintedGlass3 && tintedGlass3.containsPoint(point.x, point.y)) {
        showControls(tintedGlass3, elementControls.tintedGlass3, e);
      } else if (elementVisibility.thermalVision && thermalVision.containsPoint(point.x, point.y)) {
        showControls(thermalVision, elementControls.thermalVision, e);
      } else if (elementVisibility.thermalVision2 && thermalVision2.containsPoint(point.x, point.y)) {
        showControls(thermalVision2, elementControls.thermalVision2, e);
      } else if (elementVisibility.thermalVision3 && thermalVision3.containsPoint(point.x, point.y)) {
        showControls(thermalVision3, elementControls.thermalVision3, e);
      } else if (elementVisibility.infraredFilter && infraredFilter.containsPoint(point.x, point.y)) {
        showControls(infraredFilter, elementControls.infraredFilter, e);
      } else if (elementVisibility.infraredFilter2 && infraredFilter2.containsPoint(point.x, point.y)) {
        showControls(infraredFilter2, elementControls.infraredFilter2, e);
      } else if (elementVisibility.infraredFilter3 && infraredFilter3.containsPoint(point.x, point.y)) {
        showControls(infraredFilter3, elementControls.infraredFilter3, e);
      } else if (elementVisibility.opticalMount && opticalMount.containsPoint(point.x, point.y)) {
        showControls(opticalMount, elementControls.opticalMount, e);
      } else if (elementVisibility.opticalMount2 && opticalMount2.containsPoint(point.x, point.y)) {
        showControls(opticalMount2, elementControls.opticalMount2, e);
      } else if (elementVisibility.opticalMount3 && opticalMount3.containsPoint(point.x, point.y)) {
        showControls(opticalMount3, elementControls.opticalMount3, e);
      } else if (elementVisibility.lightCentrifuge && lightCentrifuge.containsPoint(point.x, point.y)) {
        showControls(lightCentrifuge, elementControls.lightCentrifuge, e);
      } else if (elementVisibility.lightCentrifuge2 && lightCentrifuge2.containsPoint(point.x, point.y)) {
        showControls(lightCentrifuge2, elementControls.lightCentrifuge2, e);
      } else if (elementVisibility.lightCentrifuge3 && lightCentrifuge3.containsPoint(point.x, point.y)) {
        showControls(lightCentrifuge3, elementControls.lightCentrifuge3, e);
      } else if (elementVisibility.gravitationalField && gravitationalField.containsPoint(point.x, point.y)) {
        showControls(gravitationalField, elementControls.gravitationalField, e);
      } else if (elementVisibility.gravitationalField2 && gravitationalField2.containsPoint(point.x, point.y)) {
        showControls(gravitationalField2, elementControls.gravitationalField2, e);
      } else if (elementVisibility.gravitationalField3 && gravitationalField3.containsPoint(point.x, point.y)) {
        showControls(gravitationalField3, elementControls.gravitationalField3, e);
      } else if (elementVisibility.retroreflector && retroreflector.containsPoint(point.x, point.y)) {
        showControls(retroreflector, elementControls.retroreflector, e);
      } else if (elementVisibility.retroreflector2 && retroreflector2.containsPoint(point.x, point.y)) {
        showControls(retroreflector2, elementControls.retroreflector2, e);
      } else if (elementVisibility.retroreflector3 && retroreflector3.containsPoint(point.x, point.y)) {
        showControls(retroreflector3, elementControls.retroreflector3, e);
      } else {
        hideAllControls();
      }
    }

    // Reset all dragging states
    isDraggingPrism = false;
    isDraggingLight = false;
    isDraggingLight2 = false;
    isDraggingLight3 = false;
    isDraggingWall = false;
    isDraggingWall2 = false;
    isDraggingWall3 = false;
    isDraggingWall4 = false;
    isDraggingWall5 = false;
    isDraggingWall6 = false;
    isDraggingMirror = false;
    isDraggingMirror2 = false;
    isDraggingMirror3 = false;
    isDraggingRectangularMirror = false;
    isDraggingRectangularMirror2 = false;
    isDraggingRectangularMirror3 = false;
    isDraggingSegmentedWall = false;
    isDraggingSegmentedWall2 = false;
    isDraggingSegmentedWall3 = false;
    isDraggingTriangularMirror = false;
    isDraggingTriangularMirror2 = false;
    isDraggingTriangularMirror3 = false;
    isDraggingPrism2 = false;
    isDraggingPrism3 = false;
    isDraggingColoredWall = false;
    isDraggingColoredWall2 = false;
    isDraggingColoredWall3 = false;
    isDraggingMagnifyingGlass = false;
    isDraggingMagnifyingGlass2 = false;
    isDraggingMagnifyingGlass3 = false;
    isDraggingWaterTube = false;
    isDraggingWaterTube2 = false;
    isDraggingWaterTube3 = false;
    isDraggingSpinningCircle = false;
    isDraggingSpinningCircle2 = false;
    isDraggingSpinningCircle3 = false;
    isDraggingTintedGlass = false;
    isDraggingTintedGlass2 = false;
    isDraggingTintedGlass3 = false;
    isDraggingPhotoSensor = false;
    isDraggingPhotoSensor2 = false;
    isDraggingPhotoSensor3 = false;
    isDraggingThermalVision = false;
    isDraggingThermalVision2 = false;
    isDraggingThermalVision3 = false;
    isDraggingInfraredFilter = false;
    isDraggingInfraredFilter2 = false;
    isDraggingInfraredFilter3 = false;
    isDraggingOpticalMount = false;
    isDraggingOpticalMount2 = false;
    isDraggingOpticalMount3 = false;
    isDraggingWavelengthDetector = false;
    isDraggingLightCentrifuge = false;
    isDraggingLightCentrifuge2 = false;
    isDraggingLightCentrifuge3 = false;
    isDraggingSphereProjector = false;
    isDraggingSphereProjector2 = false;
    isDraggingSphereProjector3 = false;

    updateCursor(point.x, point.y);
  });

}

const spinningCircles = [spinningCircle, spinningCircle2, spinningCircle3];
const opticalMounts = [opticalMount, opticalMount2, opticalMount3];

function isCircleCollision(x1, y1, r1, x2, y2, r2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance <= (r1 + r2);
}

function checkAttachment(element) {
  // Optical mounts themselves should not auto-attach to sockets;
  // they must stay exactly where the user drops them.
  if (element instanceof OpticalMount) {
    element.attachedTo = null;
    return;
  }

  const placePos = element.getPlaceForSocketPosition();
  const socketRadius = 10;

  // Check spinning circles first
  for (let scIndex = 0; scIndex < spinningCircles.length; scIndex++) {
    const spinningCircle = spinningCircles[scIndex];
    if (!elementVisibility[`spinningCircle${scIndex > 0 ? scIndex + 1 : ''}`]) {
      continue;
    }
    const socketPositions = spinningCircle.getSocketPositions();
    for (let socketIndex = 0; socketIndex < socketPositions.length; socketIndex++) {
      const socketPos = socketPositions[socketIndex];
      if (isCircleCollision(placePos.x, placePos.y, socketRadius, socketPos.x, socketPos.y, socketRadius)) {
        // Attach the element
        element.attachedTo = {
          spinningCircle: spinningCircle,
          socketIndex: socketIndex
        };
        return;
      }
    }
  }

  // Check optical mounts
  for (let omIndex = 0; omIndex < opticalMounts.length; omIndex++) {
    const opticalMount = opticalMounts[omIndex];
    if (!elementVisibility[`opticalMount${omIndex > 0 ? omIndex + 1 : ''}`]) {
      continue;
    }
    const socketPositions = opticalMount.getSocketPositions();
    for (let socketIndex = 0; socketIndex < socketPositions.length; socketIndex++) {
      const socketPos = socketPositions[socketIndex];
      if (isCircleCollision(placePos.x, placePos.y, socketRadius, socketPos.x, socketPos.y, socketRadius)) {
        // Attach the element
        element.attachedTo = {
          opticalMount: opticalMount,
          socketIndex: socketIndex
        };
        return;
      }
    }
  }

  // If no attachment occurred
  element.attachedTo = null;
}

function updateAttachedElement(element) {
  if (element.attachedTo) {
    if (element.attachedTo.spinningCircle) {
      const spinningCircle = element.attachedTo.spinningCircle;
      const socketIndex = element.attachedTo.socketIndex;
      const socketPositions = spinningCircle.getSocketPositions();
      const socketPos = socketPositions[socketIndex];
      
      element.x = socketPos.x;
      element.y = socketPos.y;
      
      // When rotatingAttachments is enabled, overwrite element rotation with attachment rotation
      if (spinningCircle.rotatingAttachments) {
        const attachedAngleDeg = spinningCircle.attachmentRotation;

        // Special handling for light sources: overwrite "Direction" stat
        if (element instanceof LightSource) {
          element.angle = attachedAngleDeg;

          // Find the correct light controls panel
          let controls = null;
          if (element === lightSource) {
            controls = elementControls.light;
          } else if (element === lightSource2) {
            controls = elementControls.light2;
          } else if (element === lightSource3) {
            controls = elementControls.light3;
          }

          if (controls) {
            const directionSlider = controls.querySelector('.direction-slider');
            if (directionSlider) {
              directionSlider.value = attachedAngleDeg;
              // Trigger the existing input handler so any linked UI/stat stays in sync
              directionSlider.dispatchEvent(new Event('input'));
            }
          }
        } else if (element instanceof WavelengthDetector) {
          // Wavelength detector is circular; it can visually rotate but has no separate stat to sync
          element.angle = attachedAngleDeg;
        } else {
          // Default: overwrite generic rotation stat for non-light elements
          element.angle = attachedAngleDeg;

          // Update the rotation slider in the controls panel if it exists
          const elementKey = Object.keys(elementInstances).find(
            key => elementInstances[key] === element
          );
          if (elementKey) {
            const controls = elementControls[elementKey];
            if (controls) {
              const rotationSlider = controls.querySelector('.rotation-slider');
              if (rotationSlider) {
                rotationSlider.value = attachedAngleDeg;
                const rotationLabel = controls.querySelector('label .value');
                if (rotationLabel) {
                  rotationLabel.textContent = Math.round(attachedAngleDeg);
                }
              }
            }
          }
        }
      }
    } else if (element.attachedTo.opticalMount) {
      const opticalMount = element.attachedTo.opticalMount;
      const socketIndex = element.attachedTo.socketIndex;
      const socketPositions = opticalMount.getSocketPositions();
      const socketPos = socketPositions[socketIndex];
      
      element.x = socketPos.x;
      element.y = socketPos.y;

      // When rotatingAttachments is enabled, overwrite element rotation
      if (opticalMount.rotatingAttachments) {
        const attachedAngleDeg = opticalMount.angle;

        // Special handling for light sources: overwrite "Direction" stat
        if (element instanceof LightSource) {
          element.angle = attachedAngleDeg;

          // Find the correct light controls panel
          let controls = null;
          if (element === lightSource) {
            controls = elementControls.light;
          } else if (element === lightSource2) {
            controls = elementControls.light2;
          } else if (element === lightSource3) {
            controls = elementControls.light3;
          }

          if (controls) {
            const directionSlider = controls.querySelector('.direction-slider');
            if (directionSlider) {
              directionSlider.value = attachedAngleDeg;
              directionSlider.dispatchEvent(new Event('input'));
            }
          }
        } else if (element instanceof WavelengthDetector) {
          // Wavelength detector is circular; it can visually rotate but has no separate stat to sync
          element.angle = attachedAngleDeg;
        } else {
          // Default: overwrite generic rotation stat for non-light elements
          element.angle = attachedAngleDeg;

          // Update the rotation slider in the controls panel if it exists
          const elementKey = Object.keys(elementInstances).find(
            key => elementInstances[key] === element
          );
          if (elementKey) {
            const controls = elementControls[elementKey];
            if (controls) {
              const rotationSlider = controls.querySelector('.rotation-slider');
              if (rotationSlider) {
                rotationSlider.value = attachedAngleDeg;
                const rotationLabel = controls.querySelector('label .value');
                if (rotationLabel) {
                  rotationLabel.textContent = Math.round(attachedAngleDeg);
                }
              }
            }
          }
        }
      }
    }
  }
}

// Start simulation
update(performance.now());