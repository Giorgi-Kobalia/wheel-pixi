import { SECTOR_PALETTE } from "../config/constants.js";

export function getSectorColors(count) {
  return Array.from({ length: count }, (_, i) => SECTOR_PALETTE[i % SECTOR_PALETTE.length]);
}
