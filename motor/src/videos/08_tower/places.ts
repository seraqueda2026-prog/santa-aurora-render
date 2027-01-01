// 08_tower layout: a shaft seen from its open front. A food tray hangs in front of the shaft on two cables. It comes
// down past the storeys, stops at the cell floor, goes to the bottom, carries the two of them up, down and up again.
export type V3 = [number, number, number];
export const H = 3.2;          // storey height (m)
export const NSTORY = 40;      // storeys 0..39 (y = k*H)
export const SHAFT_X = 3.4;    // half width of the shaft
export const SHAFT_Z0 = -2.4;  // back wall
export const SHAFT_Z1 = 2.4;   // open front edge
export const TOP = 120;        // top of the shaft (the sky is above it)
export const TRAY_Z = 3.5;     // the tray's centre, in front of the open front
export const TRAY_W = 3.2, TRAY_D = 1.8;
export const TRAY_TOP = 0.14;  // the deck's top surface above the tray's centre height
export const CELL_H = 21 * H;  // 67.2: the cell floor (storey 21)
/** tray height (world y) by real seconds, linear between keys */
export const TRAY_KEYS: [number, number][] = [[0, 118], [3.5, 96], [14.5, 96], [20, CELL_H], [23, CELL_H], [27, 0], [37, 0], [40.5, 96], [46, 0], [64.39, 0]];
export const trayH = (t: number): number => {
  if (t <= TRAY_KEYS[0][0]) return TRAY_KEYS[0][1];
  for (let i = 1; i < TRAY_KEYS.length; i++) {
    const [t0, h0] = TRAY_KEYS[i - 1], [t1, h1] = TRAY_KEYS[i];
    if (t <= t1) return h0 + (h1 - h0) * (t - t0) / (t1 - t0);
  }
  return TRAY_KEYS[TRAY_KEYS.length - 1][1];
};
/** the deck's top surface (where feet stand) */
export const trayTop = (t: number) => trayH(t) + TRAY_TOP;
