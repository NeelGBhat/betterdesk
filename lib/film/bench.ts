// Written by scripts/bench.py places. The camera of the opening and where things stand in it, in metres.
export type Shot = { ratio: number; /** In widths of the picture. */ lens: number; shift: number; eye: number[][]; paper: { at: number[]; turn: number; lean: number; low: number; size: number[] }; tape: number[]; boxes: number[] };
export const SHOTS: { wide: Shot; phone: Shot } = {
  wide: { ratio: 1.7, lens: 1.33333, shift: -0.2, eye: [[0, -3.9, 1.26], [0.05, -3.62, 1.22]], paper: { at: [0.005, 0.175, 0], turn: 0.12, lean: 1.34390, low: 0.078, size: [0.216, 0.206] }, tape: [0.285, 0.12, 0.4], boxes: [0.985, 0.3, 0.846] },
  phone: { ratio: 0.56, lens: 2.80556, shift: -0.055, eye: [[0.04, -4.6, 1.3], [0.04, -4.36, 1.27]], paper: { at: [-0.3, -0.16, 0], turn: 0.16, lean: 1.34390, low: 0.078, size: [0.216, 0.206] }, tape: [-0.36, -0.02, 0.38], boxes: [0.26, 0.3, 0.846] },
};
/** How far down the run, what the scene's own clock says there, and which share of the frames belongs to it. */
export const PACE = [[0, 0, 0], [0.76, 0.48, 0.36], [0.99, 0.74, 0.984], [1, 0.75926, 1]];
