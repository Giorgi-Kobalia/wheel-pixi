import * as PIXI from "pixi.js";
import { WHEEL_COLORS } from "../../config/constants.js";

export class WheelRim {
  constructor(radius, rimThickness) {
    this.outerRadius = radius + rimThickness;
    this.backdrop = new PIXI.Container();
    this.overlay = new PIXI.Graphics();

    this.buildBackdrop();
    this.buildRim(radius, rimThickness);
  }

  buildBackdrop() {
    const glow = new PIXI.Graphics();
    glow.beginFill(WHEEL_COLORS.gold, 0.08);
    glow.drawCircle(0, 0, this.outerRadius + 24);
    glow.endFill();

    const shadow = new PIXI.Graphics();
    shadow.beginFill(WHEEL_COLORS.backdropShadow, 0.52);
    shadow.drawCircle(0, 12, this.outerRadius + 2);
    shadow.endFill();

    this.backdrop.addChild(glow, shadow);
  }

  buildRim(radius, rimThickness) {
    this.overlay.lineStyle(rimThickness, WHEEL_COLORS.rimFill, 1);
    this.overlay.drawCircle(0, 0, radius + rimThickness / 2);

    this.overlay.lineStyle(2.5, WHEEL_COLORS.gold, 0.92);
    this.overlay.drawCircle(0, 0, this.outerRadius);

    this.overlay.lineStyle(2, WHEEL_COLORS.rimHighlight, 0.18);
    this.overlay.drawCircle(0, 0, radius + 0.5);
  }

  destroy() {
    this.backdrop.destroy({ children: true });
    this.overlay.destroy();
  }
}
