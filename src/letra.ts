/** Its letters and its colours. */
export const FONT = {
  serif: (px: number) => `${px}px "Instrument Serif"`,
  italic: (px: number) => `italic ${px}px "Instrument Serif"`,
  mono: (px: number) => `500 ${px}px "Geist Mono Variable"`,
  sans: (px: number) => `500 ${px}px "Geist Variable"`,
};
export const ink = (a = 1) => `rgba(236,231,219,${a})`;
/** You. */
export const ac = (a = 1) => `rgba(130,240,208,${a})`;
/** The voice. */
export const oro = (a = 1) => `rgba(255,209,128,${a})`;
export const angosto = (W: number, u: number) => W / u < 760;
