/** True when movement is welcome: the reader has not asked for less, and the last thing they used was not the keyboard. */
export const moves = () =>
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches && document.documentElement.dataset.input !== "keys";
