import { SoundEngine } from "./audio/soundEngine.js";
import { CONFIG } from "./config/constants.js";
import { WheelStage } from "./pixi/WheelStage.js";
import { WheelStore } from "./state/store.js";
import { UIController } from "./ui/UIController.js";

async function bootstrap() {
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, CONFIG.fontReadyTimeoutMs)),
    ]);
  }

  const store = new WheelStore();
  const sound = new SoundEngine();
  const mountEl = document.getElementById("wheel-stage");

  let stage;

  function triggerSpin(targetIndex, mode) {
    if (store.state.isSpinning) return;
    sound.playUiClick();
    store.setSpinning(true);
    const started = stage.spinToIndex(targetIndex, mode);
    if (!started) {
      store.setSpinning(false);
    }
  }

  function triggerRandomSpin() {
    if (store.state.isSpinning) return;
    const count = store.state.sectors.length;
    const randomIndex = Math.floor(Math.random() * count);
    triggerSpin(randomIndex, "random");
  }

  stage = new WheelStage({
    mountEl,
    onHubClick: () => triggerRandomSpin(),
    onPointerSectorChange: (index) => store.setActivePointerIndex(index),
    onSpinComplete: (winningIndex) => {
      sound.playWinFanfare();
      store.recordWin(winningIndex);
    },
    onWinCelebrationEnd: () => {
      store.setSpinning(false);
    },
  });

  const ui = new UIController({
    store,
    onRandomSpin: () => triggerRandomSpin(),
    onTargetSpin: (index) => triggerSpin(index, "targeted"),
  });

  stage.setSectors(store.state.sectors);

  store.subscribe((state, changeType) => {
    ui.handleStateChange(state, changeType);
  });
}

bootstrap();
