export class SpinningCircle {
  constructor(x, y, radius = 100) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;
    this.speed = 0.01;    // Spinning speed in radians per update
    this.spinning = true; // Whether the circle is spinning
    this.slots = [];      // Array of slots

    // Initialize slots (assuming three slots at 120 degrees apart)
    const slotAngles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
    this.slots = slotAngles.map(angle => ({
      angle: angle,
      attachedElement: null
    }));
  }

  update() {
    if (this.spinning) {
      this.angle += this.speed;
      this.angle %= Math.PI * 2;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Draw the circle
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw the slots
    this.slots.forEach(slot => {
      ctx.save();
      ctx.rotate(slot.angle);

      // Small rectangle to represent the slot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillRect(this.radius - 10, -10, 20, 20);

      ctx.restore();

      // Draw attached elements
      if (slot.attachedElement) {
        const globalAngle = this.angle + slot.angle;
        const elementX = this.x + Math.cos(globalAngle) * this.radius;
        const elementY = this.y + Math.sin(globalAngle) * this.radius;

        slot.attachedElement.x = elementX;
        slot.attachedElement.y = elementY;
        slot.attachedElement.angle = (slot.attachedElement.angle || 0) + this.speed;

        slot.attachedElement.draw(ctx);
      }
    });

    ctx.restore();
  }

  // Check if a point is near a slot
  slotAtPoint(x, y) {
    for (const slot of this.slots) {
      const globalAngle = this.angle + slot.angle;
      const slotX = this.x + Math.cos(globalAngle) * this.radius;
      const slotY = this.y + Math.sin(globalAngle) * this.radius;
      const dx = x - slotX;
      const dy = y - slotY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 20) { // Assuming slot size is ~20
        return slot;
      }
    }
    return null;
  }

  // Check if a point is inside the circle for dragging
  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance <= this.radius;
  }
}