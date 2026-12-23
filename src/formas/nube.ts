/** A storm cloud: its heaps and its flashes, shared by the backdrop that draws it (telones.ts, `nube`) and the swarm that lives in it (formas.ts, `tormenta`). */
export const NUBE = /* glsl */ `
  /** Heap i: where it is, and its radius. Flat below, tall in the middle, leaning a little with the wind. */
  vec4 cumulo(int i) {
    if (i == 0) return vec4(-0.10, -0.02, 0.0, 0.62); if (i == 1) return vec4(-0.68, -0.10, 0.08, 0.52); if (i == 2) return vec4(0.58, -0.08, -0.05, 0.56);
    if (i == 3) return vec4(0.16, 0.38, -0.05, 0.50); if (i == 4) return vec4(-1.22, -0.24, -0.08, 0.38); if (i == 5) return vec4(1.18, -0.22, 0.08, 0.42);
    if (i == 6) return vec4(0.50, 0.52, 0.05, 0.38); if (i == 7) return vec4(-0.40, 0.36, 0.10, 0.42); if (i == 8) return vec4(0.88, 0.18, 0.0, 0.34); return vec4(-0.92, 0.14, 0.0, 0.32);
  }
  /** Flash i at this moment: where, and how strong. Slow and soft: it never blinks. */
  vec4 relampago(int i, float t) {
    float T = t * 0.26 + float(i) * 0.217 + 3.0, f = fract(T); uint z = uint(int(floor(T))) * 7u + uint(i); vec4 k = cumulo(int(h1(z * 3u + 1u) * 9.99)); vec3 o = k.xyz + (h3(z * 5u + 2u) - 0.5) * k.w * 0.9; o.y = max(o.y, -0.34);
    return vec4(o, ss(0.0, 0.16, f) * exp(-max(f - 0.12, 0.0) * 5.0) * (0.45 + 0.55 * h1(z + 9u)));
  }`;
