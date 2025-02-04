export class SpinningCircle {
  constructor(x, y, radius = 100) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.isSpinning = false;
    this.spinSpeed = 1;
    
    // Define 4 slots at each corner
    this.slots = [
      { angle: 0, element: null },
      { angle: Math.PI/2, element: null },
      { angle: Math.PI, element: null },
      { angle: 3*Math.PI/2, element: null }
    ];
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // Draw main circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw slots
    this.slots.forEach(slot => {
      const slotX = Math.cos(slot.angle) * this.radius;
      const slotY = Math.sin(slot.angle) * this.radius;
      
      ctx.beginPath();
      ctx.arc(slotX, slotY, 10, 0, Math.PI * 2);
      ctx.fillStyle = slot.element ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.2)';
      ctx.fill();
    });

    ctx.restore();

    // Draw attached elements
    this.slots.forEach(slot => {
      if (slot.element) {
        const slotX = this.x + Math.cos(this.angle + slot.angle) * this.radius;
        const slotY = this.y + Math.sin(this.angle + slot.angle) * this.radius;
        
        slot.element.x = slotX;
        slot.element.y = slotY;
        slot.element.angle = (this.angle + slot.angle) * 180/Math.PI;
      }
    });
  }

  update() {
    if (this.isSpinning) {
      this.angle += this.spinSpeed * 0.02;
    }
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius + 10;
  }

  findNearestEmptySlot(x, y) {
    let nearestSlot = null;
    let minDistance = Infinity;

    this.slots.forEach(slot => {
      if (slot.element) return;
      
      const slotX = this.x + Math.cos(this.angle + slot.angle) * this.radius;
      const slotY = this.y + Math.sin(this.angle + slot.angle) * this.radius;
      
      const dx = x - slotX;
      const dy = y - slotY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < minDistance && distance < 50) { // 50px snap distance
        minDistance = distance;
        nearestSlot = slot;
      }
    });

    return nearestSlot;
  }

  attachElement(element, x, y) {
    const slot = this.findNearestEmptySlot(x, y);
    if (slot) {
      slot.element = element;
      return true;
    }
    return false;
  }

  detachElement(element) {
    this.slots.forEach(slot => {
      if (slot.element === element) {
        slot.element = null;
      }
    });
  }
}