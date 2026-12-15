import { AudioContextProvider } from "./audioContext.js";
import { playClickTone, playWinChord } from "./tones.js";

export class SoundEngine {
  constructor() {
    this.provider = new AudioContextProvider();
  }

  getActiveContext() {
    return this.provider.getContext();
  }

  playUiClick() {
    const ctx = this.getActiveContext();
    if (ctx) playClickTone(ctx);
  }

  playWinFanfare() {
    const ctx = this.getActiveContext();
    if (ctx) playWinChord(ctx);
  }
}
