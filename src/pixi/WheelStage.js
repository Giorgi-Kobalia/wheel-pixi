import * as PIXI from "pixi.js";
import { CONFIG } from "../config/constants.js";
import { ConfettiSystem } from "./effects/ConfettiSystem.js";
import { SpinController } from "./SpinController.js";
import { WheelView } from "./wheel/WheelView.js";

export class WheelStage {
  constructor({
    mountEl,
    onHubClick,
    onPointerSectorChange,
    onSpinComplete,
    onWinCelebrationEnd,
  }) {
    this.mountEl = mountEl;
    this.onSpinComplete = onSpinComplete;
    this.onWinCelebrationEnd = onWinCelebrationEnd;
    this.wheelScale = 1;
    this.winUnlockTimeout = null;
    this.resizeRaf = 0;

    this.app = new PIXI.Application({
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      backgroundAlpha: 0,
      powerPreference: "high-performance",
    });

    this.app.view.setAttribute("aria-hidden", "true");
    this.mountEl.appendChild(this.app.view);

    this.wheel = new WheelView({ onHubClick });
    this.confetti = new ConfettiSystem();
    this.spin = new SpinController({
      onRotate: (angle) => {
        this.wheel.rotation = angle;
      },
      onSectorChange: (index) => onPointerSectorChange?.(index),
      onComplete: (winningIndex) => this.handleSpinComplete(winningIndex),
    });

    this.app.stage.addChild(this.wheel.root, this.confetti.container);

    this.scheduleResize = this.scheduleResize.bind(this);
    this.onTick = this.onTick.bind(this);

    this.resizeObserver = new ResizeObserver(this.scheduleResize);
    this.resizeObserver.observe(this.mountEl);
    window.addEventListener("resize", this.scheduleResize);
    window.addEventListener("orientationchange", this.scheduleResize);
    window.visualViewport?.addEventListener("resize", this.scheduleResize);

    this.resizeNow();
    this.app.ticker.add(this.onTick);
  }

  scheduleResize() {
    if (this.resizeRaf) return;
    this.resizeRaf = window.requestAnimationFrame(() => {
      this.resizeRaf = 0;
      this.resizeNow();
    });
  }

  resizeNow() {
    const rect = this.mountEl.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));

    this.app.renderer.resize(width, height);

    const horizontalSpan = (this.wheel.outerRadius + 20) * 2;
    const verticalSpan = (this.wheel.outerRadius + 30) * 2;
    const fitScale = Math.min(width / horizontalSpan, height / verticalSpan);
    this.wheelScale = Math.min(1.45, Math.max(0.22, fitScale));

    this.wheel.root.scale.set(this.wheelScale);
    this.wheel.root.position.set(width / 2, height / 2 + 8 * this.wheelScale);
  }

  setInteractive(enabled) {
    this.wheel.setInteractive(enabled);
    if (!enabled) {
      const events = this.app.renderer.events;
      if (events) {
        if (events.rootBoundary) {
          events.rootBoundary.cursor = "default";
        }
        events.setCursor("default");
      }
      this.app.view.style.cursor = "default";
    }
  }

  setSectors(sectors) {
    this.clearUnlockTimer();
    this.wheel.clearWinHighlight();
    this.setInteractive(true);
    this.wheel.setSectors(sectors);
    this.spin.reset(sectors.length);
  }

  spinToIndex(targetIndex, mode = "random") {
    if (this.spin.isSpinning) return false;
    this.clearUnlockTimer();
    this.wheel.clearWinHighlight();
    this.setInteractive(false);

    const started = this.spin.start({
      currentRotation: this.wheel.rotation,
      targetIndex,
      mode,
    });
    if (!started) {
      this.setInteractive(true);
    }
    return started;
  }

  handleSpinComplete(winningIndex) {
    this.setInteractive(false);
    this.wheel.startWinHighlight(winningIndex);
    this.confetti.burst(this.wheel.root.x, this.wheel.root.y, this.wheelScale);

    this.onSpinComplete?.(winningIndex);

    this.winUnlockTimeout = window.setTimeout(() => {
      this.winUnlockTimeout = null;
      this.wheel.clearWinHighlight();
      this.setInteractive(true);
      this.onWinCelebrationEnd?.();
    }, CONFIG.winCelebrationMs);
  }

  onTick(deltaFrames) {
    const dtSeconds = Math.min(deltaFrames / 60, 0.05);
    this.spin.update(dtSeconds);
    this.wheel.update(dtSeconds);
    this.confetti.update(dtSeconds);
  }

  clearUnlockTimer() {
    if (this.winUnlockTimeout) {
      window.clearTimeout(this.winUnlockTimeout);
      this.winUnlockTimeout = null;
    }
  }

  destroy() {
    this.clearUnlockTimer();
    if (this.resizeRaf) {
      window.cancelAnimationFrame(this.resizeRaf);
      this.resizeRaf = 0;
    }
    this.resizeObserver.disconnect();
    window.removeEventListener("resize", this.scheduleResize);
    window.removeEventListener("orientationchange", this.scheduleResize);
    window.visualViewport?.removeEventListener("resize", this.scheduleResize);
    this.app.ticker.remove(this.onTick);
    this.wheel.destroy();
    this.confetti.destroy();
    this.app.destroy(true, { children: true, texture: true, baseTexture: true });
  }
}
