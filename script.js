if (!grabbed && elementVisibility.wavelengthDetector2 && wavelengthDetector2.containsPoint(point.x, point.y)) {
  isDraggingWavelengthDetector2 = true;
  dragOffset.x = point.x - wavelengthDetector2.x;
  dragOffset.y = point.y - wavelengthDetector2.y;
  wavelengthDetector2.attachedTo = null;
  grabbed = true;
}

if (!grabbed && elementVisibility.wavelengthDetector3 && wavelengthDetector3.containsPoint(point.x, point.y)) {
  isDraggingWavelengthDetector3 = true;
  dragOffset.x = point.x - wavelengthDetector3.x;
  dragOffset.y = point.y - wavelengthDetector3.y;
  wavelengthDetector3.attachedTo = null;
  grabbed = true;
}

if (isDraggingWavelengthDetector2) {
  wavelengthDetector2.x = point.x - dragOffset.x;
  wavelengthDetector2.y = point.y - dragOffset.y;
}

if (isDraggingWavelengthDetector3) {
  wavelengthDetector3.x = point.x - dragOffset.x;
  wavelengthDetector3.y = point.y - dragOffset.y;
}

if (isDraggingWavelengthDetector2) {
  checkAttachment(wavelengthDetector2);
  isDraggingWavelengthDetector2 = false;
}

if (isDraggingWavelengthDetector3) {
  checkAttachment(wavelengthDetector3);
  isDraggingWavelengthDetector3 = false;
}