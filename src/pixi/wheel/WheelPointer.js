import * as PIXI from "pixi.js";
import { WHEEL_COLORS } from "../../config/constants.js";

export class WheelPointer {
  constructor(wheelRadius) {
    this.container = new PIXI.Container();
    this.container.position.set(0, -(wheelRadius + 15));

    this.buildGraphic();
  }

  buildGraphic() {
    const shadow = new PIXI.Graphics();
    shadow.beginFill(0x000000, 0.34);
    shadow.moveTo(-12, 2);
    shadow.lineTo(12, 2);
    shadow.lineTo(0, 40);
    shadow.closePath();
    shadow.endFill();
    shadow.position.set(2, 3);
    this.container.addChild(shadow);

    const body = new PIXI.Graphics();
    body.lineStyle(2, WHEEL_COLORS.goldCream, 0.92);
    body.beginFill(WHEEL_COLORS.gold);
    body.moveTo(-12, 0);
    body.quadraticCurveTo(0, -10, 12, 0);
    body.lineTo(0, 38);
    body.closePath();
    body.endFill();
    this.container.addChild(body);

    const ridge = new PIXI.Graphics();
    ridge.beginFill(0xffffff, 0.25);
    ridge.moveTo(-8, 1);
    ridge.lineTo(0, 1);
    ridge.lineTo(0, 33);
    ridge.closePath();
    ridge.endFill();
    this.container.addChild(ridge);

    const mount = new PIXI.Graphics();
    mount.lineStyle(2, WHEEL_COLORS.goldCream, 0.85);
    mount.beginFill(WHEEL_COLORS.pointerMount);
    mount.drawCircle(0, 0, 6);
    mount.endFill();
    mount.beginFill(WHEEL_COLORS.gold);
    mount.drawCircle(0, 0, 2.5);
    mount.endFill();
    this.container.addChild(mount);
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
