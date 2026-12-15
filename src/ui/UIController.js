import { ControlsPanel } from "./ControlsPanel.js";
import { SectorGrid } from "./SectorGrid.js";
import { StatusPill } from "./StatusPill.js";

export class UIController {
  constructor({ store, onRandomSpin, onTargetSpin }) {
    this.store = store;
    this.showingWinner = false;

    this.statusPill = new StatusPill();
    this.sectorGrid = new SectorGrid((index) => onTargetSpin?.(index));
    this.controls = new ControlsPanel({ onRandomSpin });

    this.renderAll(this.store.state);
  }

  handleStateChange(state, changeType) {
    if (changeType === "pointer") {
      if (!this.showingWinner) {
        this.updateStatus(state);
      }
      return;
    }

    if (changeType === "spinState") {
      if (state.isSpinning) {
        this.showingWinner = false;
      }
      this.controls.setSpinning(state.isSpinning);
      this.sectorGrid.setDisabled(state.isSpinning);
      this.updateStatus(state);
      return;
    }

    if (changeType === "win") {
      this.showingWinner = true;
      this.updateStatus(state);
      this.sectorGrid.highlightWinner(state.lastWinner?.sectorIndex ?? -1);
      return;
    }

    this.showingWinner = false;
    this.renderAll(state);
  }

  renderAll(state) {
    this.controls.setSpinning(state.isSpinning);
    this.sectorGrid.render(state.sectors, state.isSpinning);
    this.updateStatus(state);
  }

  updateStatus(state) {
    if (this.showingWinner && state.lastWinner) {
      this.statusPill.showWinner(state.lastWinner.label);
      return;
    }
    const sector = state.sectors[state.activePointerIndex] ?? state.sectors[0];
    if (sector) {
      this.statusPill.showSector(sector.label);
    }
  }

  destroy() {
    this.controls.destroy();
  }
}
