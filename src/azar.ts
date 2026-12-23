/** The same chance the shaders use (src/motor/glsl.ts). */
const uh = (x: number) => { x >>>= 0; x ^= x >>> 16; x = Math.imul(x, 0x7feb352d) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x846ca68b) >>> 0; x ^= x >>> 16; return x >>> 0; };
export const h1 = (n: number) => (uh(n) >>> 8) / 16777216;
export const h3 = (n: number): [number, number, number] => [h1(n * 3 + 5), h1(n * 3 + 71), h1(n * 3 + 333)];
