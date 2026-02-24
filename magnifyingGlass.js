export class MagnifyingGlass {
  constructor(x, y, radius = 50) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.angle = 0;

    /**
     * Radius factor for the small "focal core" area in the center.
     * All color‑mixing and absorption effects are confined to this area;
     * outside of it, the glass only redirects particles toward the center.
     */
    this.coreRadiusFactor = 0.3;

    /**
     * Array of "recently seen" colors.
     * Each entry is { color: '#RRGGBB' | 'white', timestamp: number }.
     *
     * The magnifying glass uses this list to:
     *  - remember which wavelengths (colors) have passed through recently,
     *  - compute an "average" color out of them,
     *  - decide when it has effectively recombined a full rainbow into white.
     */
    this.touchedColors = [];

    /**
     * Counter used to slowly remove extra decomposed particles
     * once the glass starts emitting white light.
     *
     * Idea:
     *  - When enough different colors enter in a short time, the glass
     *    treats that as "white light" and emits white.
     *  - At the same time, we don't want infinite colored particles
     *    hanging around, so we occasionally absorb (remove) them once
     *    they have contributed to white.
     */
    this.particleCounter = 0;

    /**
     * Offset of the focal point inside the glass.
     * These are user-controlled (via sliders) and scaled by radius.
     *
     * The focal point is where particles are pulled toward
     * (simulating converging light inside a lens).
     */
    this.offsetX = 0;
    this.offsetY = 0;

    /**
     * Whether to draw the focal point indicator (small circle)
     * inside the magnifying glass. This is toggled by the UI when the
     * magnifying glass controls panel is open.
     */
    this.controlsVisible = false;

    /**
     * Attachment information when the glass is plugged into a spinning circle socket.
     * (Not used in color logic, but needed for positioning.)
     */
    this.attachedTo = null;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate((this.angle * Math.PI) / 180);

    // Draw outer ring of the magnifying glass
    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw inner glass effect (soft circular highlight)
    const gradient = ctx.createRadialGradient(
      0, 0,
      this.radius * 0.3,
      0, 0,
      this.radius
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw focal point (the "target" that particles are attracted to)
    // only when controls are visible, so it doesn't clutter the view.
    if (this.controlsVisible) {
      // Make the offset scale with the radius so that the same slider values
      // behave similarly for different glass sizes.
      const sizeRatio = this.radius / 50;
      const scaledOffsetX = this.offsetX * sizeRatio;

      // Y offset is inverted (UI has "up" as positive, canvas has "down" as positive).
      const scaledOffsetY = -this.offsetY * sizeRatio;

      ctx.save();
      ctx.translate(scaledOffsetX, scaledOffsetY);

      // Small circle marking the focal point
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();

      ctx.restore();
    }

    // Draw 'place for socket' if connection guides are enabled.
    // This is purely UI and does not affect color behavior.
    if (!window.hideConnections) {
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.fill();
    }

    ctx.restore();
  }

  getPlaceForSocketPosition() {
    return { x: this.x, y: this.y };
  }

  /**
   * Test if a particle is currently colliding with the magnifying glass.
   *
   * This uses the full outer radius and is used for geometric redirection,
   * regardless of whether the particle is inside the small focal core.
   */
  checkCollision(particle) {
    const dx = particle.x - this.x;
    const dy = particle.y - this.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance <= this.radius;
  }

  /**
   * Test if a particle is inside the small focal core (where color effects apply).
   * The core is centered at the focal point (offset X/Y) and scaled with radius.
   */
  isInFocalArea(particle) {
    const sizeRatio = this.radius / 50;
    const scaledOffsetX = this.offsetX * sizeRatio;
    const scaledOffsetY = -this.offsetY * sizeRatio; // Y inverted for UI

    const cx = this.x + scaledOffsetX;
    const cy = this.y + scaledOffsetY;

    const dx = particle.x - cx;
    const dy = particle.y - cy;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const coreRadius = this.radius * this.coreRadiusFactor;
    return distance <= coreRadius;
  }

  /**
   * Main interaction function:
   *  - PULLS the particle toward the focal point (simulates focusing).
   *  - RECORDS the particle's color into the recent color list.
   *  - COMPUTES a combined color from all recent colors.
   *  - RECOLORS the particle to that combined color.
   *  - When enough different colors pass through (full spectrum),
   *    the magnifying glass emits white light and starts absorbing
   *    some of the decomposed colored particles.
   *
   * Returns:
   *  - { remove: true }  -> caller should delete this particle.
   *  - { remove: false } -> particle stays in the simulation.
   */
  handleParticle(particle, inCore = this.isInFocalArea(particle)) {
    // --- 1. Pull particle toward focal point (geometric part) ---
    // This always happens when the glass is hit, even outside the core.

    // Scale the user-defined offset by the current radius so that the same
    // slider values feel consistent across glass sizes.
    const sizeRatio = this.radius / 50;
    const scaledOffsetX = this.offsetX * sizeRatio;
    const scaledOffsetY = -this.offsetY * sizeRatio; // Y inverted for UI

    // Compute vector from particle to focal point
    const dx = (this.x + scaledOffsetX) - particle.x;
    const dy = (this.y + scaledOffsetY) - particle.y;
    const distance = Math.sqrt(dx * dx + dy * dy) || 1;

    // Direction toward focal point
    const dirX = dx / distance;
    const dirY = dy / distance;

    // Redirect particle velocity straight toward focal point,
    // but keep the same speed so it doesn't suddenly slow down/speed up.
    particle.velocity.x = dirX * particle.speed;
    particle.velocity.y = dirY * particle.speed;

    // If the particle is not inside the small core, only redirect it.
    if (!inCore) {
      return { remove: false };
    }

    // From this point on, we are inside the focal core and apply color logic.

    // If it has already interacted with this glass and did not
    // touch any other element since then, don't process again.
    if (particle.touchedMagnifyingGlass && !particle.touchedOtherElement) {
      return { remove: false };
    }

    // Mark that the last element we touched is the magnifying glass.
    // As soon as the particle hits something else, script.js sets
    // touchedOtherElement when another element is processed.
    particle.touchedOtherElement = false;
    particle.touchedMagnifyingGlass = true;

    // --- 2. Remember which colors have entered recently (color memory) ---

    const timestamp = performance.now();

    /**
     * Special case: non-decomposed white light
     *  - If the particle is "pure white" (emitted from light source and
     *    not yet split by a prism), we want the magnifying glass to behave
     *    as if all rainbow components are present.
     *  - So instead of recording a single '#FFFFFF', we push one entry
     *    for each rainbow color, all at the same timestamp.
     *  - This makes computeCombinedColor() later see a full spectrum.
     */
    if (particle.color === 'white' && !particle.isRefracted) {
      this.touchedColors = []; // clear old memory
      const whiteColors = [
        '#FF0000', // Red
        '#FF7F00', // Orange
        '#FFFF00', // Yellow
        '#00FF00', // Green
        '#0000FF', // Blue
        '#4B0082', // Indigo
        '#8B00FF'  // Violet
      ];
      whiteColors.forEach(color => {
        this.touchedColors.push({ color: color, timestamp: timestamp });
      });
    } else {
      // For any colored (or already recombined) particle:
      // just record its current color once.
      this.touchedColors.push({ color: particle.color, timestamp: timestamp });
    }

    // Only keep colors that are very recent (within the last 200 ms).
    // This gives a short "memory window", so the combined color reflects
    // what's currently going through the lens, not the distant past.
    const recentTime = timestamp - 200;
    this.touchedColors = this.touchedColors.filter(
      entry => entry.timestamp >= recentTime
    );

    // --- 3. Compute the combined color from all recent entries ---

    const combinedColor = this.computeCombinedColor();

    // Determine whether that combined color is "white enough".
    const isWhiteLight = this.isWhiteLight(combinedColor);

    /**
     * --- 4. Absorb extra decomposed particles when emitting white ---
     *
     * When the combined color becomes white, it means:
     *   - either a pure white particle came in,
     *   - or enough different rainbow colors passed through in a short time.
     *
     * At this point we want the magnifying glass to:
     *   - output a clean white particle stream, and
     *   - gradually remove the extra colored particles that contributed
     *     to that white (so they don't visually pile up).
     *
     * Logic:
     *   - If we are now emitting white (combinedColor is white) and the
     *     current particle is *not* originally a white source particle,
     *     then we let some of these colored particles be absorbed.
     */
    if (isWhiteLight && particle.color !== 'white') {
      // Increment a small counter mod 7 so that we only occasionally
      // remove a particle (not every single one).
      this.particleCounter = (this.particleCounter + 1) % 7;
      if (this.particleCounter >= 1) {
        // Tell the caller to remove this particle.
        // This simulates "the lens absorbed the colored fragments
        // and now emits a simpler white beam".
        return { remove: true };
      }
    }

    // --- 5. Recolor the particle to the combined color ---

    particle.color = combinedColor;

    // If the combined color is white, treat this particle as non-refracted
    // white light again (like coming from a lamp).
    // This matters for other elements like prisms and mirrors that handle
    // "original white" differently from decomposed colors.
    if (this.isWhiteLight(combinedColor)) {
      particle.isRefracted = false;
    }

    return { remove: false };
  }

  /**
   * Decide if a color is "white enough".
   * We take the RGB values and require each channel to be very high.
   *
   * This is intentionally a bit tolerant: slightly off-white still counts.
   */
  isWhiteLight(color) {
    const { r, g, b } = this.hexToRgb(color);
    const threshold = 240; // 0..255
    return r >= threshold && g >= threshold && b >= threshold;
  }

  /**
   * Combine all recently recorded colors into a single output color.
   *
   * Steps:
   *  1. If there are no colors, default to 'white'.
   *  2. Convert all recorded colors to RGB and accumulate them.
   *  3. Detect if we have *all* rainbow colors present (full spectrum).
   *     - If yes, return pure white '#FFFFFF'.
   *  4. Otherwise, compute an averaged, slightly brightened RGB color.
   *  5. If there are 3 or more distinct colors, boost brightness a bit more
   *     (makes mixtures look more vivid).
   */
  computeCombinedColor() {
    if (this.touchedColors.length === 0) {
      // No input yet -> treat as white (neutral)
      return 'white';
    }

    let totalR = 0;
    let totalG = 0;
    let totalB = 0;

    // Track how many *distinct* colors we have in the recent window.
    const uniqueColors = new Set();

    // Sum up RGB components from all recent colors.
    this.touchedColors.forEach(entry => {
      const { r, g, b } = this.hexToRgb(entry.color);
      uniqueColors.add(entry.color);

      // Slight multiplier (1.2x) to make the result a bit brighter, so
      // combined colors don't look too dull.
      totalR += r * 1.2;
      totalG += g * 1.2;
      totalB += b * 1.2;
    });

    const count = this.touchedColors.length;

    // Define the canonical "full rainbow" set we care about.
    const rainbowColors = new Set([
      '#FF0000', // Red
      '#FF7F00', // Orange
      '#FFFF00', // Yellow
      '#00FF00', // Green
      '#0000FF', // Blue
      '#4B0082', // Indigo
      '#8B00FF'  // Violet
    ]);

    // Check whether all rainbow colors are present (within the last 200 ms).
    let hasAllRainbowColors = true;
    for (const color of rainbowColors) {
      if (
        !this.touchedColors.some(
          entry =>
            this.normalizeColor(entry.color) === this.normalizeColor(color)
        )
      ) {
        hasAllRainbowColors = false;
        break;
      }
    }

    // If we have the full spectrum, consider this perfect white light.
    if (hasAllRainbowColors) {
      return '#FFFFFF';
    }

    // Otherwise average RGB with an extra brightness factor.
    let avgR = Math.min(255, Math.round((totalR / count) * 1.2));
    let avgG = Math.min(255, Math.round((totalG / count) * 1.2));
    let avgB = Math.min(255, Math.round((totalB / count) * 1.2));

    // If we saw at least 3 different colors, it's a richer mix.
    // Boost brightness depending on how many different colors we have.
    if (uniqueColors.size >= 3) {
      const boost = 1 + (uniqueColors.size - 3) * 0.15;
      avgR = Math.min(255, Math.round(avgR * boost));
      avgG = Math.min(255, Math.round(avgG * boost));
      avgB = Math.min(255, Math.round(avgB * boost));
    }

    return this.rgbToHex(avgR, avgG, avgB);
  }

  /**
   * Normalize any color string (like '#fff' or '#FFFFFF') to a consistent
   * '#RRGGBB' form, so comparisons work reliably.
   */
  normalizeColor(color) {
    const { r, g, b } = this.hexToRgb(color);
    return this.rgbToHex(r, g, b);
  }

  /**
   * Convert '#RRGGBB' or '#RGB' to {r,g,b}.
   */
  hexToRgb(hex) {
    hex = hex.replace('#', '');

    // Expand shorthand '#RGB' form to '#RRGGBB'
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }

    const bigint = parseInt(hex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;

    return { r, g, b };
  }

  /**
   * Convert numeric r,g,b to '#RRGGBB'.
   */
  rgbToHex(r, g, b) {
    return (
      '#' +
      this.componentToHex(r) +
      this.componentToHex(g) +
      this.componentToHex(b)
    );
  }

  /**
   * Helper for rgbToHex: ensure two-digit hex for each component.
   */
  componentToHex(c) {
    const hex = c.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }

  /**
   * Reflect a particle away from the focal point.
   * (Currently not used by the main magnifier behavior in script.js,
   * but kept here for possible future variations where the lens can
   * act like a curved mirror.)
   */
  reflectParticle(particle) {
    const dx = particle.x - (this.x + this.offsetX);
    const dy = particle.y - (this.y + this.offsetY);
    const distance = Math.sqrt(dx * dx + dy * dy);

    const nx = dx / distance;
    const ny = dy / distance;

    const vx = particle.velocity.x;
    const vy = particle.velocity.y;

    const dot = vx * nx + vy * ny;

    particle.velocity.x = vx - 2 * dot * nx;
    particle.velocity.y = vy - 2 * dot * ny;
  }

  /**
   * Used for mouse/touch "grab" detection.
   * Slightly larger than the actual radius to make grabbing easier.
   */
  containsPoint(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance <= this.radius + 10;
  }
}