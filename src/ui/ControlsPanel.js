export class ControlsPanel {
  constructor({ onRandomSpin }) {
    this.btnSpin = document.getElementById("btn-spin-random");
    this.onSpinClick = () => onRandomSpin?.();
    this.onKeyDown = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        onRandomSpin?.();
      }
    };

    this.btnSpin.addEventListener("click", this.onSpinClick);
    window.addEventListener("keydown", this.onKeyDown);
  }

  setSpinning(locked) {
    this.btnSpin.disabled = locked;
    this.btnSpin.classList.toggle("is-spinning", locked);
    this.btnSpin.querySelector(".spin-cta-text").textContent = locked
      ? "Spinning..."
      : "Random";
  }

  destroy() {
    this.btnSpin.removeEventListener("click", this.onSpinClick);
    window.removeEventListener("keydown", this.onKeyDown);
  }
}
