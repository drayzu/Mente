/** A house at night with its light on, for the oven: a tree, a path, some hills. No one's. The ground is at y = −0.9; it looks to +z, a little turned.
 *  `region`: 0 wall and roof, 0.2 ground, 0.4 leaves, 1 a pane with light behind it. */
const PONER = /* glsl */ `
  vec3 enCasa(vec3 p) { p -= vec3(0.35, -0.9, -0.05); p.xz *= rot(0.52); return p; }`;

export const SDF_CASA = /* glsl */ `
  ${PONER}
  float caja(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
  float suelo(vec3 p) { return p.y + 0.9 - 0.10 * ss(1.2, 2.6, abs(p.x)) - 0.05 * (n3(vec3(p.xz * 1.3, 2.0)) - 0.5) * ss(0.5, 1.3, length(p.xz)); }
  float copa(vec3 p) { vec3 c = p - vec3(-1.42, 0.12, -0.30); float d = length(c * vec3(1.0, 0.92, 1.0)) - 0.52; return d + 0.14 * (n3(p * 3.2) - 0.5); }
  float sdf(vec3 p) {
    vec3 q = enCasa(p); vec2 u = vec2(abs(q.x), q.y);
    float cuerpo = max(max(dot(u - vec2(0.0, 1.27), vec2(0.62, 0.785)), abs(q.z) - 0.72), max(abs(q.x) - 0.62, -q.y - 0.05));
    float techo = max(max(abs(dot(u - vec2(0.0, 1.33), vec2(0.62, 0.785))) - 0.030, abs(q.z) - 0.84), abs(q.x) - 0.80);
    float d = min(cuerpo, techo); d = min(d, caja(q - vec3(0.34, 1.22, -0.30), vec3(0.085, 0.26, 0.085)));
    d = min(d, caja(q - vec3(0.0, 0.02, 0.80), vec3(0.20, 0.035, 0.10)));
    d = min(d, copa(p)); d = min(d, cap(p, vec3(-1.40, -0.95, -0.30), vec3(-1.42, -0.20, -0.30), 0.075, 0.045));
    return min(d, max(suelo(p), length(p.xz * vec2(1.0, 1.55)) - 2.55));
  }
  float vano(vec2 v, vec2 c, vec2 m) { v = abs(v - c); return step(v.x, m.x) * step(v.y, m.y) * (1.0 - step(min(v.x, v.y), 0.010)); }
  float region(vec3 p) {
    vec3 q = enCasa(p); if (suelo(p) < 0.012) return 0.2; if (copa(p) < 0.03) return 0.4;
    float v = 0.0; if (abs(q.z - 0.72) < 0.02) v = vano(q.xy, vec2(-0.34, 0.46), vec2(0.125, 0.150)) + vano(q.xy, vec2(0.34, 0.46), vec2(0.125, 0.150)) + vano(q.xy, vec2(0.0, 0.93), vec2(0.085, 0.095));
    if (abs(abs(q.x) - 0.62) < 0.02) v += vano(q.zy, vec2(0.28, 0.46), vec2(0.130, 0.150)) + vano(q.zy, vec2(-0.28, 0.46), vec2(0.130, 0.150));
    return min(v, 1.0);
  }`;

/** For the forms: the light of the place, and what the house hides from where you are. */
export const CASA = /* glsl */ `
  ${PONER}
  /** 0 if the house or the tree stands between p and the eye. */
  float libre(vec3 p, vec3 ojo) {
    vec3 a = enCasa(p), d = enCasa(ojo) - a, m = 1.0 / (d + vec3(1e-5)); a += d * 0.012; vec3 c = a - vec3(0.0, 0.48, 0.0), k = abs(m) * vec3(0.60, 0.50, 0.70), t0 = -m * c - k, t1 = -m * c + k; float n0 = max(max(t0.x, t0.y), t0.z), n1 = min(min(t1.x, t1.y), t1.z);
    float ve = n0 < n1 && n1 > 0.004 && n0 > -0.002 ? 0.0 : 1.0; vec3 r = ojo - p, o = p - vec3(-1.42, 0.12, -0.30); float h = clamp(-dot(o, r) / dot(r, r), 0.0, 1.0); if (length(o) > 0.66 && length(o + r * h) < 0.44) ve *= 0.15; return ve;
  }
  /** Its colour: the moon on it, the light of its windows, and what falls on the ground. que: what it is (region). */
  vec3 luzCasa(vec3 p, vec3 nn, float que, vec3 pared, vec3 luna, float prendida) {
    vec3 q = enCasa(p); float lu = pow(max(dot(nn, nrm(vec3(-0.55, 0.62, 0.56))), 0.0), 1.2), ca = 0.0; vec3 c;
    if (que > 0.7) return vec3(1.0, 0.72, 0.36) * 3.6 * prendida + pared * 0.04;
    if (que > 0.3) return luna * (0.030 + 0.26 * lu) * (0.3 + 1.1 * h1(uint(int(p.x * 900.0) + 9000) * 31u + uint(int(p.y * 900.0) + 9000)));
    float camino = ss(0.20, 0.13, abs(q.x + 0.10 * sin(q.z * 2.2))) * step(0.7, q.z);
    if (que > 0.1) { ca = exp(-pow((abs(q.x) - 0.36) * 3.4 / (0.7 + 0.5 * max(q.z - 0.7, 0.0)), 2.0)) * exp(-max(q.z - 0.72, 0.0) * 1.5) * step(0.72, q.z); return luna * (0.030 + 0.07 * lu + 0.12 * camino) * (0.5 + n3(vec3(p.xz * 20.0, 1.0))) + vec3(1.0, 0.62, 0.28) * ca * 0.55 * prendida; }
    float puerta = step(abs(q.x), 0.10) * step(q.y, 0.42) * step(0.70, q.z) * step(q.z, 0.74), marco = step(0.70, q.z) * step(q.z, 0.74) * step(q.y, 0.95);
    c = mix(pared, luna, q.y > 0.72 ? 0.5 : 0.15) * (0.05 + 0.62 * lu) * (1.0 - 0.75 * puerta); return c + vec3(1.0, 0.62, 0.28) * 0.12 * marco * prendida * exp(-pow((q.y - 0.46) * 3.0, 2.0));
  }`;
