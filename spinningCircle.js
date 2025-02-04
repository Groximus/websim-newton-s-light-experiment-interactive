export class SpinningCircle {
  constructor(x, y, radius = 100) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.speed = 0.02; // Default rotation speed in radians per frame
    this.isSpinning = true;
    this.slots = [];
    this.elementsAttached = [];
    this.createSlots();
  }

  createSlots() {
    // Create 4 slots at 0°, 90°, 180°, and 270°
    const slotAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    for (let angle of slotAngles) {
      this.slots.push({
        angle: angle,
        element: null
      });
    }
  }

  update() {
    if (this.isSpinning) {
      this.angle += this.speed; // Speed is in radians per frame
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Draw the circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw the slots
    for (let slot of this.slots) {
      const slotX = this.radius * Math.cos(slot.angle);
      const slotY = this.radius * Math.sin(slot.angle);

      ctx.beginPath();
      ctx.arc(slotX, slotY, 12, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fill();

      // Draw attached elements
      if (slot.element) {
        ctx.save();
        ctx.translate(slotX, slotY);
        ctx.rotate(-this.angle);
        slot.element.x = 0;
        slot.element.y = 0;
        slot.element.draw(ctx);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return Math.sqrt(dx * dx + dy * dy) <= this.radius + 20;
  }

  tryAttachElement(element) {
    // Check if the element is near any empty slots
    for (let slot of this.slots) {
      if (!slot.element) {
        const slotGlobalAngle = slot.angle + this.angle;
        const slotX = this.x + this.radius * Math.cos(slotGlobalAngle);
        const slotY = this.y + this.radius * Math.sin(slotGlobalAngle);
        const dx = element.x - slotX;
        const dy = element.y - slotY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < 30) { // Attachment threshold
          slot.element = element;
          element.attachedToSpinningCircle = true;
          this.elementsAttached.push(element);
          return true;
        }
      }
    }
    return false;
  }

  detachElement(element) {
    for (let slot of this.slots) {
      if (slot.element === element) {
        slot.element = null;
        element.attachedToSpinningCircle = false;
        this.elementsAttached = this.elementsAttached.filter(e => e !== element);
        return true;
      }
    }
    return false;
  }

  move(x, y) {
    this.x = x;
    this.y = y;
  }
}