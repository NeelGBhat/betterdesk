// Written by scripts/reel.py. One file holds every frame of a film: how many, then the number and length of each, then the frames.
export type Reel = { src: string; frames: number; width: number; height: number };

export const REELS = {
  wide: { src: "/film/wide.ca1ea2b1fc.bin", frames: 41, width: 1600, height: 941 },
  phone: { src: "/film/phone.a8501d5810.bin", frames: 31, width: 760, height: 1357 },
} satisfies Record<string, Reel>;
