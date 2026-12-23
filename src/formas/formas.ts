import type { Forma } from '../motor/enjambre';
import { NFRASE, NLUG, NPAL } from './comun';
import { CASA } from './casa';
import { NUBE } from './nube';
import { TRAZOS } from '../material';

/** Mente's forms, acts opening to III: light that goes from one thing to the next. (How one is written: src/motor/enjambre.ts.) */
export const F = (nombre: string, cuerpo: string, antes = ''): Forma => ({ nombre, glsl: `${antes}\n  void ${nombre}(vec4 h, int id, float b, vec4 q, out vec3 p, out vec3 c, out float s, out float a) {\n    uint n = uint(id);\n${cuerpo}\n  }` });

/** Almost nothing: dust that turns round the middle. q.x how much. */
export const motas = F('motas', /* glsl */ `
    float r = 0.20 + 3.4 * h.y; p = esf(vec2(h.x, h.z)) * r; p.xz *= rot(uT * 0.05 / (0.3 + r)); p += flujo(p * 0.7 + uT * 0.05) * 0.12;
    float l = 1.0 / (0.30 + r * r * 2.2); c = mix(TU, vec3(0.72, 0.80, 1.0), ss(0.3, 2.2, r)) * (0.05 + 0.16 * l) * (0.6 + 0.4 * sin(uT * (0.5 + h.w) + h.x * 60.0)); s = 0.0042 + 0.006 * h.w * h.w; a = h1(n + 5u) < 0.012 ? 0.8 * q.x : 0.0;`);

/** What floats in front of a backdrop. q.x how much, q.y its colour (0 teal, 1 cold, 2 gold, 3 coral), q.z how wide the place is, q.w how fast it comes at us. */
export const aire = F('aire', /* glsl */ `
    vec3 L = vec3(2.0, 1.2, 2.0) * q.z, u = h.xyz; u.z = fract(u.z + q.w); p = Cam + (fract(u - Cam / L * vec3(1.0, 1.0, 1.0)) - 0.5) * L; p += flujo(p * 0.8 / q.z + uT * 0.06) * 0.05 * q.z;
    float vi = pow(h1(n * 3u), 6.0); vec3 k = q.y < 0.5 ? TU : q.y < 1.5 ? MAQ : q.y < 2.5 ? ORO : CORAL; c = mix(k, vec3(0.9, 0.92, 1.0), 0.35 * h.w) * (0.10 + 1.3 * vi) * (0.7 + 0.3 * sin(uT * (0.5 + h.w * 2.0) + h.x * 90.0)); s = (0.0020 + 0.0036 * vi) * q.z; float d = length(p - Cam) / q.z; a = h1(n * 43u) < 0.05 * q.x ? 0.6 * ss(0.06, 0.35, d) * ss(0.95, 0.6, d) : 0.0;`);

/** The forest: a hundred and seventy neurons, and the thread each one sends to another.
 *  q.x how alive, q.y how far from (0,0,1) the light has got to (it lights in a chain), q.z how far the replaced ones reach, q.w the sparks that run. */
export const bosque = F('bosque', /* glsl */ `
    uint m = uint(h1(n * 5u + 2u) * 170.0); vec3 u = h3(m * 3u + 1u) - 0.5, o = u * vec3(13.0, 7.2, 17.0) - vec3(0.0, 0.0, 5.0); if (length(o.xy) < 0.75) o.xy = nrm(vec3(o.xy, 0.01)).xy * (0.75 + h1(m)); float az = h1(m + 11u), tam = 1.15 + 0.9 * h1(m + 13u), br, g, dc = length(o - vec3(0.0, 0.0, 1.0)); vec3 x;
    // The ones that have been replaced: the same place, the same sparks, another matter.
    float nue = ss(dc, dc + 0.5, q.z), fl = onda(q.z - dc - 0.25, 0.22) * step(0.01, q.z);
    if (h1(n * 13u) < 0.84) { neu(m, n, h, tam, nue, x, br, g, s); p = o + x; }
    else { uint m2 = uint(h1(m * 13u + 5u) * 170.0); vec3 z = (h3(m2 * 3u + 1u) - 0.5) * vec3(13.0, 7.2, 17.0) - vec3(0.0, 0.0, 5.0); z = o + (z - o) * min(1.0, 5.0 / length(z - o)); p = mix(o, z, h.x) + (h3(n * 11u) - 0.5) * 0.004; br = 0.10; g = h.x * 2.0; s = 0.0024; }
    float e = step(0.001, g), chi = corre(g, 0.8, 0.32, az * 7.0) * e * q.w * step(0.40, h1(m + 3u + uint(int(uT * 0.32 + az * 7.0)))), d = length(p - vec3(0.0, 0.0, 1.0)), viva = ss(d, d + 0.9, q.y), fr = onda(q.y - d - 0.3, 0.45);
    vec3 base = mix(mix(ROSA, CORAL, az), MAQ, nue); c = base * (br * (0.05 + 0.95 * viva) + chi * 1.5 * viva) * q.x + mix(base, vec3(1.0), 0.4) * (fr * br * 2.2 * q.x + fl * br * 3.0);
    // (A thread too near the lens would turn into a string of beads: it goes out before that.)
    a = 0.75 * mix(ss(0.15, 1.1, length(p - Cam)), ss(1.3, 3.0, length(p - Cam)), e);`);

/** One neuron, alone in front. q.x how full it is, q.y since when it fired (< 0: not yet), q.z how much of the others is seen. */
export const una = F('una', /* glsl */ `
    float br, g; vec3 x; bool ella = h1(n * 13u) < 0.62;
    if (ella) {
      vec4 k = h; float cu = h1(n * 17u);
      if (cu < 0.10) { // Its long thread, straight down and away.
        float t = h.x; p = mix(vec3(0.05, -0.12, 0.0), vec3(1.9, -2.9, -1.6), t) + (h3(n * 11u) - 0.5) * 0.010; br = 0.30; g = 1.0 + t * 1.6; s = 0.0034;
        float v = q.y * 1.15 - 0.15; c = CORAL * br * 0.7 + mix(ORO, vec3(1.0), 0.5) * onda(t - v, 0.045) * 5.0 * step(0.0, q.y);
      } else {
        // (Its branches open like a fan, facing you: seen end on, one would be a curled stub.)
        neu(7u, n, k, 2.6, 0.0, p, br, g, s); if (g > 0.0) p.z *= 0.30; float cuerpo = step(g, 0.0001);
        // What reaches it: sparks that come in along its branches.
        float ll = corre(-g, 1.0, 0.42, h1(uint(int(h.x * 7.0)) * 31u + 3u) * 5.0) * (1.0 - cuerpo) * mix(1.0, 0.25, ss(-0.1, 0.35, q.y)), f = ss(-0.1, 0.6, q.y) * exp(-max(q.y - 0.3, 0.0) * 1.3), sale = q.y < 0.0 ? 0.0 : onda(g - q.y * 0.9, 0.12) * exp(-q.y * 0.6) * ss(0.0, 0.4, q.y);
        c = mix(ROSA, CORAL, 0.75) * br * (0.55 + 0.6 * q.x) + ORO * ll * 1.6 + cuerpo * mix(CORAL, vec3(1.0, 0.9, 0.7), q.x) * (0.05 + 0.20 * q.x * q.x) * (0.8 + 0.2 * sin(uT * 9.0) * q.x) + vec3(1.0, 0.88, 0.70) * (f * (cuerpo * 0.6 + br) + sale * 2.2);
      }
      a = 0.75;
    } else {
      uint m = 300u + uint(h1(n * 5u + 2u) * 70.0); vec3 u = h3(m * 3u + 1u) - 0.5, o = u * vec3(18.0, 10.0, 9.0) - vec3(0.0, 0.0, 6.8); neu(m, n, h, 1.5, 0.0, x, br, g, s); p = o + x; c = mix(ROSA, vec3(0.55, 0.16, 0.60), h1(m + 11u)) * (br + 1.2 * corre(g, 0.8, 0.25, h1(m) * 7.0) * step(0.001, g)) * 0.55; a = 0.6 * q.z;
    }`);

/** The gap between two neurons, seen from inside it: one shore above, one below, and a rain of light. q.x how hard it rains, q.y how lit the far shore is. */
export const vacio = F('vacio', /* glsl */ `
    vec2 L = vec2(13.0, 16.0), cx = Cam.xz + vec2(0.0, -4.5); float e = h1(n * 7u);
    #define RELIEVE(v) (0.55 * n3(vec3((v) * 0.55, 3.0)) + 0.20 * n3(vec3((v) * 1.7, 9.0)) + 0.06 * n3(vec3((v) * 5.0, 1.0)))
    if (e < 0.66) {
      vec2 v = h.xy * L; v += L * floor((cx - v) / L + 0.5); bool ab = e < 0.40; float r = RELIEVE(v + (ab ? 0.0 : 40.0)); p = vec3(v.x, ab ? -1.55 + r : 1.75 - r, v.y);
      // Where each drop falls, and the ring it opens.
      float luz = 0.0, sal = 0.0; vec2 ce = floor(v / 0.62);
      for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 z = ce + vec2(i, j); float az = hv(vec3(z, 5.0)), T = uT * 0.21 + az * 9.0, f = fract(T); vec2 o = (z + 0.2 + 0.6 * vec2(hv(vec3(z, floor(T) + 20.0)), hv(vec3(z, floor(T) + 60.0)))) * 0.62; float d = length(v - o), cae = f - 0.62; if (hv(vec3(z, floor(T) + 90.0)) > q.x) continue; if (cae > 0.0) luz += onda(d - cae * 1.4, 0.17) * exp(-cae * 7.0) * 0.55 + onda(d, 0.06) * exp(-cae * 7.0) * 1.6; sal += onda(d, 0.07) * ss(0.0, 0.10, f) * ss(0.30, 0.12, f); }
      float dl = length(p - Cam), re = pow(n3(vec3(v * 9.0, 4.0)), 3.0); vec3 base = ab ? mix(vec3(0.42, 0.10, 0.44), CORAL, 0.35 + 0.5 * r) : mix(CORAL, ROSA, 0.4);
      c = base * (0.055 + 0.34 * re) * (ab ? 0.35 + 0.65 * q.y : 1.0) + ORO * (ab ? luz * 1.7 : sal * 2.4); s = 0.0065; a = 0.8 * ss(0.2, 0.9, dl) * ss(10.5, 5.0, dl);
      if (h.w < 0.10 && !ab) { vec2 g2 = (floor(v / 0.31) + 0.5) * 0.31; vec3 o = vec3(g2.x, 1.75 - RELIEVE(g2 + 40.0) + 0.16 + 0.10 * hv(vec3(g2 * 9.0, 2.0)), g2.y); p = o + esf(h3(n).xy) * 0.055; c = ORO * 0.30; s = 0.0042; }
    } else {
      // The rain itself: each drop, a pinch of light that opens as it falls.
      uint k = n / 28u; vec2 N0 = vec2(21.0, 26.0), z = floor(h2(k * 3u) * N0); z += N0 * floor((cx / 0.62 - z) / N0 + 0.5); float az = hv(vec3(z, 5.0)), T = uT * 0.21 + az * 9.0, f = fract(T), y = clamp((f - 0.12) / 0.50, 0.0, 1.0); vec2 o = (z + 0.2 + 0.6 * vec2(hv(vec3(z, floor(T) + 20.0)), hv(vec3(z, floor(T) + 60.0)))) * 0.62; float y0 = 1.75 - RELIEVE(o + 40.0), y1 = -1.55 + RELIEVE(o);
      vec3 w = bola(h.xyz) * (0.025 + 0.16 * y); p = vec3(o.x, mix(y0, y1, y * y * 0.5 + y * 0.5), o.y) + w; if (p.y < y1) p.y = y1; float dl = length(p - Cam); c = mix(ORO, vec3(1.0, 0.92, 0.80), h.w) * (0.7 + 0.8 * h.w); s = 0.0068; a = hv(vec3(z, floor(T) + 90.0)) > q.x || f < 0.12 || f > 0.64 ? 0.0 : 0.62 * ss(0.15, 0.7, dl) * ss(10.0, 5.0, dl);
    }`);

/** The whole net of a fly, opened like a dandelion: every light a cell, every thread goes from one to another nearer the middle.
 *  (Not the shape of a brain: that one is uneasy to look at, and the sheet says so.) q.x how far its light has got, q.y sparks. */
export const mosca = F('mosca', /* glsl */ `
    uint i = uint(h1(n * 3u) * 3600.0); float k; vec3 A = enMosca(i, k), z, B = A * 0.4; float me = 1e9, k2, t = h.x, g = 0.0;
    for (uint j = 0u; j < 6u; j++) { z = enMosca(uh(i * 13u + j * 977u) % 3600u, k2); float d = length(nrm(z) - nrm(A)) + 3.0 * step(k - 0.02, k2) + 0.6 * abs(k - k2 - 0.25); if (d < me) { me = d; B = z; } }
    if (me > 1.1) B = A * (0.45 + 0.3 * h1(i));
    bool luz = h.w < 0.16; if (luz) { vec3 e = esf(h3(n * 5u).xy); p = A + e * (0.004 + 0.020 * pow(h.y, 3.0)); } else { p = mix(A, B, t) + (h3(n * 11u) - 0.5) * 0.003; g = t; }
    float d = length(p), viva = ss(d, d + 0.35, q.x), fr = onda(q.x - d - 0.12, 0.13); vec3 col = mix(mix(vec3(1.0, 0.86, 0.60), CORAL, ss(0.1, 0.75, k)), mix(ROSA, vec3(0.62, 0.30, 1.0), h1(i + 5u)), ss(0.55, 1.0, k)); if (h1(i + 9u) > 0.90) col = ORO;
    float chi = corre(-g, 1.0, 0.6, h1(i) * 9.0) * step(0.55, h1(i + uint(int(uT * 0.6 + h1(i) * 9.0)))) * q.y;
    c = col * (luz ? 0.60 * ss(0.15, 1.0, k) : 0.20 * mix(1.0, 0.5, t)) * viva * ss(0.02, 0.9, d / 1.5) + mix(col, vec3(1.0, 0.95, 0.85), 0.5) * (chi * 0.8 * viva + fr * 0.7); s = luz ? 0.0040 : 0.0024; a = 0.75 * ss(0.15, 0.8, length(p - Cam));`, /* glsl */ `
  /** Cell i: k how far out it is (0…1). */
  vec3 enMosca(uint i, out float k) { vec3 u = h3(i * 5u + 3u); k = pow(u.z, 0.36); return esf(u.xy) * (0.10 + 1.45 * k); }`);

/** A memory: lights at every depth that, from one single place (0, 0, 5.2), are a house with its light on.
 *  q.x how far its light has got, q.y how bright, q.z how scattered in depth, q.w the traveller that opens the way (0…1). */
export const casa = F('casa', /* glsl */ `
    uint j = n / 3u, j2 = uh(j * 3u + 1u) % 1048576u; vec4 P = tex(tCasP, int(j2), 1024); if (P.w > 0.3 && P.w < 0.5) P.xyz += bola(h3(j2 * 3u + 5u)) * 0.085; vec3 nn = tex(tCasN, int(j2), 1024).xyz, V0 = vec3(0.0, 0.0, 5.2), Q = P.xyz * 1.18 + vec3(0.18, 0.14, 0.0), O = (V0 - vec3(0.18, 0.14, 0.0)) / 1.18;
    float hc = h1(j * 7u), m = exp((hc - 0.5) * 2.1 * q.z), L = 0.10 * q.z * (0.3 + h1(j * 11u)); m *= 1.0 + (h.x - 0.5) * L; p = V0 + (Q - V0) * m;
    // Its light goes from one to the next, from the nearest to the farthest.
    float camino = sat((log(m) + 1.05) / 2.1) * 0.75 + 0.25 * h1(j * 13u), viva = ss(camino, camino + 0.10, q.x), fre = onda(q.x - camino - 0.04, 0.05), via = onda(camino - q.w, 0.035) * step(h1(j * 17u), 0.30), ve = dot(nn, O - P.xyz) > 0.0 && P.w >= 0.0 ? libre(P.xyz, O) : 0.0;
    // (When the rest goes out, the window is the last to go.)
    vec3 som = luzCasa(P.xyz, nn, P.w, mix(CORAL, ORO, 0.45), vec3(1.0, 0.80, 0.66), 1.0) * (P.w > 0.7 ? sqrt(q.y) * 0.6 + 0.4 * q.y : q.y);
    c = som * viva + (som * fre * 1.2 + mix(ORO, vec3(1.0), 0.5) * via * (0.25 + dot(som, vec3(1.0)))) + ROSA * 0.018 * (1.0 - viva); s = 0.0052 * m; a = 0.72 * ve * (1.0 - ss(1.5, 2.45, length(P.xz * vec2(1.0, 1.55)))) * ss(0.25, 1.4, length(p - Cam));`, CASA);

/** The storm's own lights (the cloud itself is the backdrop `nube`). q.x how strong, q.y calm (1: there is room for someone inside), q.z how cold. */
export const tormenta = F('tormenta', /* glsl */ `
    float e = h1(n * 7u), on = 0.0; vec3 cla = mix(vec3(1.0, 0.86, 0.68), vec3(0.85, 0.94, 1.0), q.z), som = mix(vec3(0.80, 0.42, 0.52), MAQ, q.z);
    if (e < 0.90) {
      // Lights without number, each in its own time; the ones near a flash wake with it.
      uint l = n / 10u; vec4 k = cumulo(int(h1(l * 11u) * 9.99)); p = k.xyz + esf(h3(l * 5u + 1u).xy) * pow(h1(l * 23u), 0.40) * k.w * 0.85; p.y = max(p.y, -0.42 + 0.05 * h1(l)); p += flujo(p * 1.5 + uT * 0.06) * 0.03 + bola(h3(n * 9u)) * 0.007;
      for (int i = 0; i < 5; i++) { vec4 r = relampago(i, uT); vec3 d = p - r.xyz; on += r.w / (0.06 + 5.0 * dot(d, d)); } float t = fract(uT * (0.12 + 0.20 * h1(l * 3u)) + h1(l * 7u));
      float hueco = ss(0.10, 0.55, length(p - vec3(0.0, 0.12, 0.0)));
      c = mix(cla, ORO, h1(l + 5u) * 0.7) * (0.03 + 1.1 * pow(1.0 - t, 8.0) * ss(0.0, 0.05, t) + 0.12 * on) * step(0.72, h1(l * 29u)) * q.x * mix(1.0, 0.30 * hueco, q.y); s = 0.0036; a = 0.65;
    } else { // What falls from it.
      uint l = n / 30u; vec3 g = h3(l * 5u + 7u); float x = (g.x - 0.5) * 2.3, y = fract(g.y + uT * (0.30 + 0.2 * g.z)); p = vec3(x - 0.10 * y, -0.46 - 0.95 * y - 0.045 * h.x, (g.z - 0.5) * 0.8);
      c = mix(som, cla, 0.6) * 0.16 * ss(0.0, 0.1, y) * (1.0 - y) * q.x * (1.0 - q.y); s = 0.0026; a = 0.5; }
    a *= ss(0.15, 1.2, length(p - Cam));`, NUBE);

/** A net just made: seven layers of lights, all their threads with a number each, and what it draws. q.x which of its drawings, q.y how much chance there is in the threads, q.z how far it is built. */
export const red = F('red', /* glsl */ `
    float e = h1(n * 7u);
    if (e < 0.24) {
      // What it draws: 80 by 80 lights.
      ivec2 px = ivec2(id % 80, (id / 80) % 80); int k = int(q.x); float v = texelFetch(tRed, ivec2((k % 8) * 80 + px.x, (k / 8) * 80 + px.y), 0).r; vec2 u = (vec2(px) + 0.5 + (h.xy - 0.5) * 0.62) / 80.0 - 0.5; p = vec3(3.6, 0.0, 0.0) + vec3(0.0, -u.y, 0.0) * 3.3 + vec3(0.72, 0.0, 0.69) * -u.x * 3.3; p += nrm(vec3(-0.69, 0.0, 0.72)) * v * 0.05; c = mix(MAQ, vec3(1.0), v * 0.6) * pow(v, 2.2) * 1.4; s = 0.0125; a = 0.55 * ss(0.8, 1.0, q.z);
    } else {
      float ca = floor(h1(n * 3u) * 6.0); uint i = uint(h1(n * 5u) * 81.0), j = uint(h1(n * 9u) * 81.0), l = uint(ca);
      #define NODO(c, i) (vec3(-4.4 + 1.12 * (c), (float((i) / 9u) - 4.0) * 0.40, (float((i) % 9u) - 4.0) * 0.40) * vec3(1.0, 1.0 - 0.03 * (c), 1.0 - 0.03 * (c)))
      vec3 A = NODO(ca, i), B = NODO(ca + 1.0, j); float w = h1(i * 97u + j * 8191u + l * 131071u), w2 = h1(i * 97u + j * 8191u + l * 131071u + uint(int(uT * 3.0 + w * 9.0)) * 7u), pe = pow(mix(w, w2, q.y), 9.0), hay = ss(ca / 6.5, ca / 6.5 + 0.16, q.z), pa = onda(fract(uT * 0.30) * 8.6 - 1.0 - ca - h.x, 0.22);
      if (e < 0.36) { p = A + bola(h.xyz) * 0.034; float lu = h1(i + l * 100u + uint(int(uT * 2.0 + h1(i) * 5.0)) * 13u); c = mix(MAQ, vec3(1.0), lu * 0.5) * (0.12 + 0.75 * lu * lu + 0.9 * onda(fract(uT * 0.30) * 8.6 - 1.0 - ca, 0.22)); s = 0.0056; a = 0.7 * hay; }
      else { p = mix(A, B, h.x) + (h3(n * 11u) - 0.5) * 0.003; c = mix(MAQ, vec3(0.42, 0.50, 1.0), w2) * (0.010 + 0.95 * pe) * (0.7 + 2.4 * pa); s = 0.0030; a = 0.62 * hay; }
      a *= ss(0.15, 0.9, length(p - Cam));
    }`);

/** Halls and halls of layers. q.x how many threads (0…1), q.y how far the light runs. */
export const salas = F('salas', /* glsl */ `
    float D = 2.6, k = floor(h1(n * 3u) * 16.0), k1 = floor(Cam.z / D) + 1.0; k = k1 - mod(k1 - k, 16.0); uint l = uint(int(k) + 4096); float an = 5.4, e = 0.56; vec2 u = floor((h2(n * 5u) - 0.5) * vec2(2.0 * an, 1.24 * an) / e), v = u + floor((h2(n * 9u) - 0.5) * 6.0 + 0.5);
    #define PASO(z) if (max(abs((z).x + 0.5) * e, abs((z).y + 0.5) * e * 1.4) < 1.1) (z) += vec2(4.0, 0.0) * sign((z).x + 0.5);
    PASO(u) PASO(v) vec3 A = vec3((u + 0.5) * e, k * D), B = vec3((v + 0.5) * e, (k - 1.0) * D); A.xy += (h2(l * 31u) - 0.5) * 0.3; B.xy += (h2((l - 1u) * 31u) - 0.5) * 0.3; float w = h1(uint(int(u.x + 60.0) * 131 + int(u.y + 60.0) * 7919 + int(v.x + 60.0) * 17 + int(v.y + 60.0) * 104729) + l), pul = onda(fract(-uT * 0.55 + (k - h.x) * 0.16 + 0.5) - 0.5, 0.055);
    if (h.w < 0.26) { vec3 q3 = (h3(n * 11u) - 0.5); p = A + q3 * vec3(0.10, 0.10, 0.02); float lu = h1(uint(int(u.x + 60.0) * 131 + int(u.y + 60.0) * 7919) + l + uint(int(uT * 1.6 + w * 7.0)) * 13u); c = mix(MAQ, vec3(1.0), lu * 0.5) * (0.10 + 1.1 * pow(lu, 5.0) + 1.2 * onda(fract(-uT * 0.55 + k * 0.16 + 0.5) - 0.5, 0.05)); s = 0.0085; a = 0.6; }
    else { p = mix(A, B, h.x) + (h3(n * 11u) - 0.5) * 0.003; c = mix(MAQ, vec3(0.45, 0.42, 1.0), w) * (0.030 + 0.50 * pow(w, 6.0)) * (0.8 + 3.2 * pul); s = 0.0040; a = w < q.x ? 0.6 : 0.0; }
    float d = Cam.z - p.z; a *= ss(0.3, 1.6, d) * ss(36.0, 14.0, d); s *= 1.0 + 0.05 * d;`);

/** A wall: a word made of what they said, and behind it row upon row of the same. It stands at z = 0.
 *  q.x which, q.y how far it has broken (it breaks from where you come through), q.z its light, q.w the light that runs over it. */
export const muro = F('muro', /* glsl */ `
    float e = h1(n * 7u); int w = int(q.x + 0.5); vec3 r = h3(n * 5u + 9u) - 0.5; float gr;
    if (e < 0.52) { vec2 t = trazo(w * ${TRAZOS.muro}, ${TRAZOS.muro}, n * 7u + 3u); p = vec3(t * 1.28, 0.0) + vec3(0.0, -0.30, 0.02 + 0.05 * h.x); gr = 1.0; }
    else { vec2 ce = floor((h.xy - 0.5) * vec2(11.0, 26.0)), t = trazo(${TRAZOS.fila}, ${TRAZOS.nFila}, uint(h.z * 32768.0)); p = vec3((t / vec2(4.0, 1.0) + ce * vec2(1.0, 1.0)) * vec2(2.6, 0.66), -0.03 * h.w); p.y *= 0.78; gr = 0.0; }
    float d = length(p.xy * vec2(0.62, 1.0)), t = (q.y - d * 0.30 - 0.25 * hv(vec3(floor(p.xy * 5.0), 3.0)) * step(0.001, q.y)); vec3 col = mix(vec3(0.72, 0.70, 0.66), w == 3 ? ORO : vec3(1.0, 0.62, 0.42), 0.35);
    float pasa = onda(p.x + p.y * 0.3 - q.w, 0.9); c = gr > 0.5 ? col * (0.40 + 0.50 * pasa) : col * (0.030 + 0.09 * pasa * h.w + 0.05 * hv(vec3(floor(p.xy * vec2(1.1, 4.0)), 1.0))); s = gr > 0.5 ? 0.0066 : 0.0052; a = q.z * 0.8;
    if (t > 0.0 && q.y > 0.0) { vec3 v = vec3(nrm(vec3(p.xy + r.xy * 0.6, 0.0)).xy * (0.5 + 1.3 * h1(n)), -1.6 + 3.0 * r.z) ; p += v * t * t * 2.0 + flujo(p * 1.4 + t) * 0.30 * t; c += ORO * exp(-t * 1.6) * 0.9 * (0.3 + gr); a *= exp(-t * 0.1); s *= 1.0 + t * 0.8; }
    a *= ss(0.15, 1.0, length(p - Cam));`);

/** The galaxy of words: each star a word, where reading left it. q.x how far it has lit, q.y the thread of the sentence (words written), q.z the ideas beyond it, q.w its strength. */
export const palabras = F('palabras', /* glsl */ `
    float e = h1(n * 7u); a = 0.62 * q.w;
    if (e < 0.76) {
      int k = int(h1(n * 3u) * ${NPAL}.0); vec4 W = tex(tPal, k, 128); vec3 o = W.xyz * 6.0; float im = pow(h1(uint(k) * 13u), 7.0), gr = W.w; vec3 col = mix(iris(gr * 0.137 + 0.30), ORO, 0.30 + 0.35 * h1(uint(int(gr)) + 3u)); vec3 v = bola(h.xyz);
      if (h.w < 0.55) { p = o + v * (0.010 + 0.022 * im); c = mix(col, vec3(1.0), 0.35) * (0.16 + 1.3 * im) * (0.75 + 0.25 * sin(uT * (0.6 + h1(uint(k))) + float(k))); s = 0.0056 + 0.006 * im; }
      else { p = o + v * 0.34 * (0.4 + h.x); c = col * 0.030; s = 0.012; }
      float d = length(o - uFrase[3]), vi = ss(d, d + 0.8, q.x); c = c * vi + ORO * onda(q.x - d - 0.4, 0.4) * 0.35;
    } else if (e < 0.86) {
      // The sentence being written: each word opens many ways, and one is taken.
      int i = int(h1(n * 3u) * ${NFRASE - 1}.0); float of = q.y - float(i) - 1.0, on = (of + 0.52) / 0.50; vec3 A = uFrase[i], B = uFrase[i + 1];
      if (h.w < 0.55) { p = mix(A, B, h.x) + (h3(n * 11u) - 0.5) * 0.006; c = ORO * (0.16 + 0.8 * corre(h.x, 1.0, 0.35, float(i) * 0.3) + 2.6 * onda(h.x - on, 0.05)); s = 0.0046; a *= step(h.x, on) * step(0.0, on); }
      else if (h.w < 0.75) { p = A + bola(h3(n * 5u)) * 0.05; c = mix(ORO, vec3(1.0), 0.4) * 1.3; s = 0.0060; a *= ss(-1.0, -0.9, of); }
      else { uint r = uint(h1(n * 19u) * 16.0); vec4 W = tex(tPal, int(h1(uint(i) * 91u + r * 7u) * ${NPAL}.0), 128); vec3 d = W.xyz * 6.0 - A; d *= min(1.0, 1.7 / length(d)); float t = h.x; p = A + d * t + (h3(n * 11u) - 0.5) * 0.004; float vi = ss(-1.0, -0.75, of) * ss(0.30, -0.25, of) * step(t, (of + 1.0) * 2.6); c = mix(ORO, vec3(1.0), 0.2) * (0.26 + 0.7 * onda(t - (of + 1.0) * 2.0, 0.10)) * (1.0 - 0.6 * t); s = 0.0038; a *= vi; }
    } else {
      // What nobody has thought: out beyond the last word.
      uint k = n / 14u; vec3 u = esf(h2(k * 5u)); float r = 6.4 + 22.0 * pow(h1(k * 7u), 1.4), im = pow(h1(k * 13u), 5.0); p = u * r + bola(h.xyz) * (0.03 + 0.09 * im); c = mix(MAQ, vec3(0.62, 0.42, 1.0), h1(k * 17u)) * (0.45 + 3.5 * im); float fre = onda(q.z - r - 0.5, 0.9); c += vec3(0.8, 0.9, 1.0) * fre * 0.8; s = 0.011 + 0.018 * im; a *= ss(r, r + 1.0, q.z);
    }
    a *= ss(0.12, 0.9, length(p - Cam));`);

/** From one word to another, the same step. q.x how far the arrows have got. */
export const flechas = F('flechas', /* glsl */ `
    float e = h1(n * 7u);
    if (e < 0.34) { int i = int(h1(n * 3u) * 9.0); vec3 A = uPares[i * 2], B = uPares[i * 2 + 1]; float on = q.x - float(i) * 0.34, t = h.x;
      if (h.w < 0.22) { bool z = h.y < 0.5; p = (z ? A : B) + bola(h3(n * 5u)) * 0.075; c = (z ? CORAL : MAQ) * 1.0; s = 0.0085; a = 0.8 * (z ? ss(-0.3, 0.1, on) : ss(0.9, 1.1, on)); }
      else { p = mix(A, B, t) + (h3(n * 11u) - 0.5) * 0.007; c = mix(CORAL, MAQ, t) * 0.28 + vec3(1.0, 0.92, 0.8) * (1.3 * corre(t, 1.0, 0.30, 0.0) + 2.4 * onda(t - on, 0.04)); s = 0.0066; a = 0.7 * step(t, on); } }
    else { int k = int(h1(n * 3u) * ${NPAL}.0); vec4 W = tex(tPal, k, 128); p = W.xyz * 6.0 + bola(h.xyz) * 0.030; float im = pow(h1(uint(k) * 13u), 7.0); c = mix(iris(W.w * 0.137 + 0.30), ORO, 0.4) * (0.05 + 0.8 * im); s = 0.0052; a = 0.55; }
    a *= ss(0.2, 1.2, length(p - Cam));`);

/** The map its words made: the real land, and each city where the language says it is. x = longitude / 15, z = −latitude / 15. q.x how far it has lit, q.y the threads to where they really are. */
export const mapa = F('mapa', /* glsl */ `
    float e = h1(n * 7u);
    #define ENMAPA(la, lo) vec3((lo) / 15.0, 0.0, -(la) / 15.0)
    if (e < 0.55) { vec4 T = tex(tTierra, int(h1(n * 3u) * 26000.0), 256); p = ENMAPA(T.x, T.y) + vec3(h.x - 0.5, (h.w - 0.5) * 0.012, h.z - 0.5) * vec3(0.10, 1.0, 0.10); if (abs(T.x) + abs(T.y) < 0.01) a = 0.0; c = mix(vec3(0.16, 0.24, 0.62), vec3(0.42, 0.28, 0.62), n3(p * 1.3)) * (0.75 + 0.8 * h.y); s = 0.0080; a = 0.62; }
    else { int i = int(h1(n * 5u) * ${NLUG}.0); vec4 L = texelFetch(tLug, ivec2(i, 0), 0); vec3 A = ENMAPA(L.x, L.y), B = ENMAPA(L.z, L.w); float d = length(A - vec3(0.0, 0.0, -3.0)), vi = ss(d, d + 1.2, q.x);
      if (h.w < 0.62) { vec3 v = bola(h.xyz); v.y = abs(v.y) * 0.25; float r = h1(n * 19u); p = A + v * (r < 0.4 ? 0.05 : 0.30); c = ORO * (r < 0.4 ? 1.2 : 0.16 * (1.0 - length(v))) + vec3(1.0) * onda(q.x - d - 0.5, 0.4) * 0.6; s = 0.0085; }
      else if (h.w < 0.74) { p = A + vec3(0.0, h.x * 0.55, 0.0); c = ORO * 0.5 * (1.0 - h.x); s = 0.0050; }
      else { float t = h.x; p = mix(A, B, t) + vec3(0.0, 0.22 * sin(PI * t), 0.0); c = mix(ORO, vec3(0.6, 0.7, 1.0), t) * 0.26 * q.y; s = 0.0044; }
      a = 0.7 * vi; }
    float dc = length(p - Cam); a *= ss(0.2, 1.2, dc) * ss(26.0, 12.0, dc);`);

/** Before the same idea: your net, and the other one. The same drawing lights in both. q.x how far they are built, q.y which idea (its time). */
export const espejo = F('espejo', /* glsl */ `
    bool yo = (id & 1) == 0; float e = 0.36, R = 1.75; vec3 u = bola(h3(n * 3u + 1u)) * R; u = floor(u / e + 0.5); float en, k; trama(n, h, u, yo ? 0.95 : 0.02, p, en, k); p *= e; vec3 z = (u + 0.0) * e; if (length(p) > R * 1.04) p *= 0.0;
    // The drawing: the same in both, and it changes.
    float T = q.y, f = fract(T), i = floor(T); vec3 o1 = (h3(uint(i) * 5u + 2u) - 0.5) * 1.9, w = z * 0.9 + i * 7.3; float pat = ss(0.52, 0.66, n3(w * 1.15 + 4.0)) * ss(length(z - o1) * 0.16, length(z - o1) * 0.16 + 0.12, f) * ss(1.0, 0.58, f);
    if (!yo) p.x = -p.x; p.xz *= rot(yo ? 0.20 * sin(uT * 0.13) : -0.20 * sin(uT * 0.13)); p.x += yo ? -2.15 : 2.15;
    vec3 col = yo ? mix(ROSA, CORAL, h1(uint(int(u.x + 40.0) * 91 + int(u.y + 40.0) * 7 + int(u.z + 40.0)))) : MAQ; c = col * (0.030 + 0.20 * en) + (yo ? vec3(1.0, 0.72, 0.42) : vec3(0.78, 0.92, 1.0)) * pat * (0.22 + 1.5 * en); s = 0.0036 + 0.0024 * en; a = 0.72 * ss(0.0, 0.25, q.x - length(z) * 0.4);`);
