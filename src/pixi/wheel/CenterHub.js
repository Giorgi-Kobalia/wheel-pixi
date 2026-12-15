import * as PIXI from "pixi.js";
import { WHEEL_COLORS } from "../../config/constants.js";

export class CenterHub {
  constructor(radius, onClick) {
    this.radius = radius;
    this.onClick = onClick;
    this.isInteractive = true;
    this.hovered = false;
    this.pressed = false;
    this.scale = 1;

    this.container = new PIXI.Container();
    this.container.eventMode = "static";
    this.container.cursor = "pointer";

    this.buildGraphic();
    this.bindEvents();
  }

  buildGraphic() {
    const shadow = new PIXI.Graphics();
    shadow.beginFill(0x000000, 0.45);
    shadow.drawCircle(0, 3, this.radius + 2);
    shadow.endFill();
    this.container.addChild(shadow);

    this.face = new PIXI.Graphics();
    this.drawFace(WHEEL_COLORS.hubIdle, 0.95);
    this.container.addChild(this.face);

    this.label = new PIXI.Text("SPIN", {
      fontFamily: "Outfit, system-ui, -apple-system, sans-serif",
      fontSize: 16,
      fontWeight: "700",
      fill: WHEEL_COLORS.textLight,
      letterSpacing: 1.5,
    });
    this.label.anchor.set(0.5);
    this.container.addChild(this.label);
  }

  drawFace(fillColor, borderAlpha = 0.95) {
    this.face.clear();
    this.face.lineStyle(3, WHEEL_COLORS.gold, borderAlpha);
    this.face.beginFill(fillColor);
    this.face.drawCircle(0, 0, this.radius);
    this.face.endFill();
  }

  bindEvents() {
    this.container.on("pointerover", (e) => {
      if (!this.isInteractive || e.pointerType === "touch") return;
      this.hovered = true;
      this.drawFace(WHEEL_COLORS.hubHover, 0.95);
    });

    this.container.on("pointerout", () => {
      this.hovered = false;
      this.pressed = false;
      if (this.isInteractive) {
        this.drawFace(WHEEL_COLORS.hubIdle, 0.95);
      }
    });

    this.container.on("pointerdown", () => {
      if (!this.isInteractive) return;
      this.pressed = true;
    });

    this.container.on("pointerup", () => {
      const wasPressed = this.pressed;
      this.pressed = false;
      if (wasPressed && this.isInteractive && this.onClick) {
        this.onClick();
      }
    });

    const resetPointer = () => {
      this.pressed = false;
      this.hovered = false;
      if (this.isInteractive) {
        this.drawFace(WHEEL_COLORS.hubIdle, 0.95);
      }
    };

    this.container.on("pointerupoutside", resetPointer);
    this.container.on("pointercancel", resetPointer);
  }

  setInteractive(enabled) {
    this.isInteractive = enabled;
    this.container.eventMode = enabled ? "static" : "none";
    this.container.cursor = enabled ? "pointer" : "default";
    this.container.alpha = enabled ? 1 : 0.55;
    this.label.text = enabled ? "SPIN" : "•••";
    if (!enabled) {
      this.hovered = false;
      this.pressed = false;
      this.drawFace(WHEEL_COLORS.hubLocked, 0.35);
    } else {
      this.drawFace(WHEEL_COLORS.hubIdle, 0.95);
    }
  }

  update(dtSeconds) {
    const targetScale = !this.isInteractive
      ? 0.95
      : this.pressed
        ? 0.93
        : this.hovered
          ? 1.06
          : 1;
    this.scale += (targetScale - this.scale) * Math.min(1, dtSeconds * 16);
    this.container.scale.set(this.scale);
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
