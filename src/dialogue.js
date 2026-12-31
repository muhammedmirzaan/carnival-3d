import * as THREE from 'three';

/**
 * Projects the boy character's 3D head world position onto 2D screen coordinates
 * every frame so the HTML speech bubble smoothly tracks above him.
 */
export class DialogueController {
  constructor() {
    this.bubbleEl = document.getElementById('boy-bubble');
    this.speakerEl = document.getElementById('boy-speaker-label');
    this.textEl = document.getElementById('boy-dialogue-text');
    this.projected = new THREE.Vector3();
    this.isVisible = false;
  }

  /**
   * Shows the boy's speech bubble with the supplied line.
   */
  show(text, speakerName = 'Leo') {
    if (!this.bubbleEl || !this.textEl) return;
    if (this.speakerEl) {
      this.speakerEl.textContent = speakerName;
    }
    this.textEl.textContent = text;
    this.isVisible = true;
    this.bubbleEl.classList.add('is-visible');
  }

  /**
   * Smoothly hides the speech bubble.
   */
  hide() {
    if (!this.bubbleEl) return;
    this.isVisible = false;
    this.bubbleEl.classList.remove('is-visible');
  }

  /**
   * Updates the 2D screen position of the bubble from the boy's 3D head world coordinates.
   */
  update(worldPos, camera, viewportWidth, viewportHeight) {
    if (!this.bubbleEl || !this.isVisible) return;

    this.projected.copy(worldPos).project(camera);

    // Hide temporarily if behind the camera frustum
    if (this.projected.z > 1 || this.projected.z < -1) {
      this.bubbleEl.style.opacity = '0';
      return;
    }
    this.bubbleEl.style.opacity = '';

    const rawX = (this.projected.x * 0.5 + 0.5) * viewportWidth;
    const rawY = (-this.projected.y * 0.5 + 0.5) * viewportHeight;

    const bubbleW = this.bubbleEl.offsetWidth || 240;
    const bubbleH = this.bubbleEl.offsetHeight || 72;
    const halfW = bubbleW / 2;
    const edgePad = 18;
    const topPad = 76;
    const tailGap = 18;

    // Clamp horizontally inside viewport and counter-shift the pointer tail so it stays aimed at him
    const clampedX = Math.max(edgePad + halfW, Math.min(viewportWidth - edgePad - halfW, rawX));
    const maxTailShift = Math.max(0, halfW - 24);
    const tailOffset = Math.max(-maxTailShift, Math.min(maxTailShift, rawX - clampedX));

    // Anchor bottom edge of bubble slightly above the head anchor
    const targetTop = Math.max(topPad, rawY - bubbleH - tailGap);
    const leftPx = clampedX - halfW;

    this.bubbleEl.style.setProperty('--tail-offset', `${tailOffset.toFixed(1)}px`);
    this.bubbleEl.style.transform = `translate3d(${leftPx.toFixed(1)}px, ${targetTop.toFixed(1)}px, 0) scale(1)`;
  }
}
