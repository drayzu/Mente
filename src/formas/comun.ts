/** What the forms share: their data (textures and places that JavaScript puts there) and a few ways of drawing. */

/** How many words the machine's sentence has. */
export const NFRASE = 11;
export const NPARES = 9;
export const NLUG = 155;
export const NPAL = 16000;

export const PROPIO = /* glsl */ `
  precision highp sampler2D;
  uniform sampler2D tCasP, tCasN, tPal, tTierra, tLug, tRed, tTrazo;
  /** The sentence, star by star; the pairs of words. */
  uniform vec3 uFrase[${NFRASE}];
  uniform vec3 uPares[${NPARES * 2}];
  const vec3 CORAL = vec3(1.0, 0.40, 0.20);
  const vec3 ROSA = vec3(0.92, 0.22, 0.42);
  const vec3 MAQ = vec3(0.50, 0.76, 1.0);
  const vec3 ORO = vec3(1.0, 0.70, 0.30);
  vec4 tex(sampler2D t, int k, int lado) { return texelFetch(t, ivec2(k % lado, k / lado), 0); }
  vec2 trazo(int base, int cuantos, uint k) { int i = base + int(k % uint(cuantos)); return texelFetch(tTrazo, ivec2(i % 256, i / 256), 0).xy; }
  vec3 ejeDe(vec3 d) { vec3 a = abs(d); return a.x > a.y && a.x > a.z ? vec3(sign(d.x), 0.0, 0.0) : a.y > a.z ? vec3(0.0, sign(d.y), 0.0) : vec3(0.0, 0.0, sign(d.z)); }
  float onda(float x, float w) { return exp(-x * x / (w * w)); }
  /** Pulses that run along something: g where on it, k how many, v how fast, az its own time. */
  float corre(float g, float k, float v, float az) { return pow(0.5 + 0.5 * cos(TAU * (g * k - uT * v - az)), 40.0); }
  /** A neuron about the origin, m its number: a body and branches that split, straight and ever thinner.
   *  orto 1: the same thing made as a crystal, at right angles. g how far along its branch. */
  void neu(uint m, uint n, vec4 h, float tam, float orto, out vec3 x, out float br, out float g, out float s) {
    float az = h1(m + 11u); g = 0.0;
    if (h.w < 0.11) { vec3 v = bola(h.xyz); vec3 cu = (h.xyz - 0.5) * 1.5; cu = ejeDe(cu) * 0.75 + cu * (1.0 - abs(ejeDe(cu))); v = mix(v, cu, orto); x = v * (0.060 + 0.028 * az) * tam; br = 0.9 + 0.7 * (1.0 - length(v)); s = 0.0050 * tam; return; }
    int ra = int(h.x * 7.0), niv = int(pow(h.y, 0.70) * 5.0); vec3 d = esf(h2(m * 31u + uint(ra) * 7u)); if (orto > 0.0) d = nrm(mix(d, ejeDe(d), orto)); x = d * 0.05 * tam; uint cam = uh(n / 3u + 77u); float L = 0.40 * tam * (0.7 + 0.6 * az); uint cod = 1u;
    for (int i = 0; i <= niv; i++) { if (i > 0) { cod = cod * 2u + ((cam >> uint(i + 9)) & 1u); d = nrm(d + 0.62 * (h3(m * 131u + uint(ra) * 17u + cod * 97u) * 2.0 - 1.0) * (1.0 + orto)); if (orto > 0.0) d = nrm(mix(d, ejeDe(d), orto)); L *= 0.80; } if (i == niv) { x += d * L * h.z; break; } x += d * L; }
    g = (float(niv) + h.z) / 5.0; float gr = (tam > 2.5 ? 0.0018 : 0.0060) * pow(0.62, float(niv)) * tam; x += (h3(n * 11u) - 0.5) * gr * 2.0 + (tam > 2.5 ? 0.0 : 0.006) * flujo(x * 9.0) * (1.0 - orto); br = 0.42 * pow(0.72, float(niv)) + 0.05; s = (0.0026 + 0.0016 * (1.0 - g)) * (tam > 2.5 ? 1.0 : mix(1.0, tam, 0.5));
  }
  /** A web of light on a loose grid of side e: nodes and straight threads. azar: how far from the grid. */
  vec3 nudoEn(vec3 g, float azar) { return g + (h3(uint(int(g.x) + 64) * 7919u ^ uint(int(g.y) + 64) * 104729u ^ uint(int(g.z) + 64) * 1299709u) - 0.5) * azar; }
  void trama(uint n, vec4 h, vec3 g, float azar, out vec3 p, out float en, out float k) {
    int e = int(h1(n * 7u + 5u) * 6.0); vec3 v = e == 0 ? vec3(1, 0, 0) : e == 1 ? vec3(0, 1, 0) : e == 2 ? vec3(0, 0, 1) : e == 3 ? vec3(1, 1, 0) : e == 4 ? vec3(0, 1, 1) : vec3(1, 0, 1); if (azar < 0.1) v = e < 2 ? vec3(1, 0, 0) : e < 4 ? vec3(0, 1, 0) : vec3(0, 0, 1);
    vec3 A = nudoEn(g, azar), B = nudoEn(g + v, azar); k = h.x; k = k < 0.5 ? 2.0 * k * k : 1.0 - 2.0 * (1.0 - k) * (1.0 - k); p = mix(A, B, k); en = pow(abs(k - 0.5) * 2.0, 10.0);
    if (h.w < 0.16) { p = A + bola(h3(n * 5u + 2u)) * 0.075; en = 1.0; k = 0.0; }
  }
  float brazo(float r, float th) { float a = 2.0 * th - 5.4 * log(r + 0.22) , c = 0.5 + 0.5 * cos(a), d = 0.5 + 0.5 * cos(a * 2.0 + 1.1); return (pow(c, 2.6) * 0.82 + 0.30 * pow(d, 4.0) * smoothstep(0.7, 1.6, r)) * smoothstep(0.18, 0.62, r); }
`;
