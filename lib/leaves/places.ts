import type { Air, Zone } from "./flight";

/** The parts of the opening picture with words in or behind them, how far down the tree's crown reaches, how far back the paper wall stands, where a leaf that blows out at the bottom starts to fade and is gone, and the air. On a phone the email begins right under the picture, so there it is gone sooner. The phone picture is narrow, so its gust is softer. */
export const WIDE = { crown: 0.66, wall: 1, out: [1.044, 1.14] as [number, number], keep: [[-1, -1, 0.63, 0.405], [-1, -1, 0.4, 0.66], [0.13, 0.92, 0.28, 1.2]] as Zone[], air: { side: 1, close: 5, pull: 1.5, show: [0.12, 0.68, 0.3, 0.95] } as Air };
export const PHONE = { crown: 0.7, wall: 1, out: [0.97, 1.05] as [number, number], keep: [[0.02, 0.87, 0.4, 1.2]] as Zone[], air: { side: 0.42, close: 5, pull: 1.35, show: [0.1, 0.6, 0.34, 0.9] } as Air };
