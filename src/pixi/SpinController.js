import { CONFIG } from "../config/constants.js";
import {
  computeSpinDelta,
  easeWheelSpin,
  getSectorIndexAtRotation,
  normalizeAngle,
} from "../utils/math.js";

export class SpinController {
  constructor({ onRotate, onSectorChange, onComplete }) {
    this.onRotate = onRotate;
    this.onSectorChange = onSectorChange;
    this.onComplete = onComplete;

    this.sectorCount = 0;
    this.active = null;
    this.lastPointerIndex = 0;
  }

  get isSpinning() {
    return this.active !== null;
  }

  reset(sectorCount) {
    this.sectorCount = sectorCount;
    this.active = null;
    this.lastPointerIndex = 0;
    this.onRotate?.(0);
    this.onSectorChange?.(0);
  }

  start({ currentRotation, targetIndex, mode = "random" }) {
    if (this.active || this.sectorCount <= 0) return false;

    const totalDelta = computeSpinDelta({
      currentRotation,
      targetIndex,
      sectorCount: this.sectorCount,
      minRevolutions: CONFIG.spinMinRevolutions,
      maxRevolutions: CONFIG.spinMaxRevolutions,
      jitterFactor: mode === "random" ? 0.28 : 0.12,
    });

    this.active = {
      startRotation: currentRotation,
      totalDelta,
      elapsed: 0,
      durationSec: CONFIG.spinDurationMs / 1000,
    };

    return true;
  }

  update(dtSeconds) {
    if (!this.active) return;

    const s = this.active;
    s.elapsed += dtSeconds;
    const progress = Math.min(1, s.elapsed / s.durationSec);
    const eased = easeWheelSpin(progress);
    const nextRotation = s.startRotation + s.totalDelta * eased;

    this.onRotate?.(nextRotation);

    const currentIdx = getSectorIndexAtRotation(nextRotation, this.sectorCount);
    if (currentIdx !== this.lastPointerIndex) {
      this.lastPointerIndex = currentIdx;
      this.onSectorChange?.(currentIdx);
    }

    if (progress >= 1) {
      const settled = normalizeAngle(nextRotation);
      this.onRotate?.(settled);
      const winningIndex = getSectorIndexAtRotation(settled, this.sectorCount);
      this.active = null;
      this.onComplete?.(winningIndex);
    }
  }
}
