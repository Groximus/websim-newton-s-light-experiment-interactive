function duplicateElement(element) {
  let duplicate;
  let newX = element.x + 50; // Offset the duplicate position
  let newY = element.y + 50;

  // Create appropriate duplicate based on element type
  if (element === lightSource || element === lightSource2 || element === lightSource3) {
    duplicate = new LightSource(newX, newY);
    duplicate.angle = element.angle;
    duplicate.color = element.color;
  } else if (element === prism || element === prism2 || element === prism3) {
    duplicate = new Prism(newX, newY);
    duplicate.angle = element.angle;
    duplicate.size = element.size;
  } else if (element === wall || element === wall2 || element === wall3) {
    duplicate = new Wall(newX, newY, element.width, element.height);
    duplicate.angle = element.angle;
  } else if (element === mirrorDome || element === mirrorDome2 || element === mirrorDome3) {
    duplicate = new MirrorDome(newX, newY, element.radius);
    duplicate.angle = element.angle;
  } else if (element === rectangularMirror || element === rectangularMirror2 || element === rectangularMirror3) {
    duplicate = new RectangularMirror(newX, newY, element.width, element.height);
    duplicate.angle = element.angle;
  } else if (element === segmentedWall || element === segmentedWall2 || element === segmentedWall3) {
    duplicate = new SegmentedWall(newX, newY, element.segmentWidth, element.segmentHeight, element.spacing);
    duplicate.angle = element.angle;
  } else if (element === triangularMirror || element === triangularMirror2 || element === triangularMirror3) {
    duplicate = new TriangularMirror(newX, newY, element.size);
    duplicate.angle = element.angle;
  } else if (element === coloredWall || element === coloredWall2 || element === coloredWall3) {
    duplicate = new ColoredWall(newX, newY, element.width, element.height);
    duplicate.angle = element.angle;
    duplicate.color = element.color;
    duplicate.brightness = element.brightness;
  } else if (element === magnifyingGlass || element === magnifyingGlass2 || element === magnifyingGlass3) {
    duplicate = new MagnifyingGlass(newX, newY, element.radius);
    duplicate.angle = element.angle;
    duplicate.offsetX = element.offsetX;
    duplicate.offsetY = element.offsetY;
  } else if (element === waterTube || element === waterTube2 || element === waterTube3) {
    duplicate = new WaterTube(newX, newY, element.width, element.height);
    duplicate.angle = element.angle;
    duplicate.density = element.density;
  } else if (element === spinningCircle || element === spinningCircle2 || element === spinningCircle3) {
    duplicate = new SpinningCircle(newX, newY, element.radius);
    duplicate.isSpinning = element.isSpinning;
    duplicate.spinSpeed = element.spinSpeed;
  }

  return duplicate;
}