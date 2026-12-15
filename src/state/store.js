import { CONFIG } from "../config/constants.js";
import { getSectorColors } from "../utils/colors.js";

function buildSectors(count) {
  const colors = getSectorColors(count);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    label: `${i + 1}`,
    color: colors[i],
  }));
}

export class WheelStore {
  constructor() {
    this.listeners = new Set();

    const count = CONFIG.sectorCount;
    this.state = {
      sectorCount: count,
      sectors: buildSectors(count),
      isSpinning: false,
      activePointerIndex: 0,
      lastWinner: null,
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(changeType = "all") {
    for (const fn of this.listeners) {
      fn(this.state, changeType);
    }
  }

  setSpinning(isSpinning) {
    this.state = { ...this.state, isSpinning };
    this.emit("spinState");
  }

  setActivePointerIndex(index) {
    if (index === this.state.activePointerIndex) return;
    this.state = { ...this.state, activePointerIndex: index };
    this.emit("pointer");
  }

  recordWin(sectorIndex) {
    const sector = this.state.sectors[sectorIndex];
    if (!sector) return;

    this.state = {
      ...this.state,
      lastWinner: {
        sectorIndex,
        label: sector.label,
        colorCss: sector.color.css,
      },
    };
    this.emit("win");
  }
}
