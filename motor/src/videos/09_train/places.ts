// 09_train layout: a train of cars seen from inside (a corridor along z, a window on each side) and from outside (the train
// on the snow). The camera works in the car: W is the half width of the car, CH its height, car ends at ZB (back) and ZF (front).
export type V3 = [number, number, number];
export const W = 2.6;        // half width of the car interior (walls at x = +-W)
export const CH = 3.4;       // ceiling height (m)
export const ZB = -20, ZF = 20;   // the car interior runs from ZB to ZF
export const WIN_Y0 = 1.0, WIN_Y1 = 2.6;   // window band on each side wall
export const TRAIN_W = 1.5;  // half width of the outside train body
