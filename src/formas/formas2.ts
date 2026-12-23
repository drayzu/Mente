import { F } from './formas';
import { CASA } from './casa';
import { TRAZOS } from '../material';

/** Mente's forms, acts IV to the end. */

/** The tree of every mind there has been: straight branches, each one splits. Yours is one of them. q.x how far it has grown, q.y yours alone, q.z its light. */
export const arbol = F('arbol', /* glsl */ `
    int niv = int(pow(h.y, 0.42) * 10.0); uint cam = uh(n / 2u + 5u); vec3 d = vec3(0.04, 1.0, 0.0), x = vec3(0.0, -3.1, 0.0); float L = 1.15, t = h.x, len = 0.0; uint cod = 1u; bool mia = true;
    for (int i = 0; i <= niv; i++) { if (i > 0) { uint bi = (cam >> uint(i + 3)) & 1u; if (bi == 1u && i < 6) mia = false; cod = cod * 2u + bi; vec3 r = h3(cod * 97u + 3u) * 2.0 - 1.0; r.y = abs(r.y) * 0.35; vec3 la = nrm(vec3(r.x, 0.0, r.z)); d = nrm(d + (bi == 1u ? 1.0 : -0.75) * la * (0.50 + 0.12 * float(i)) * (0.6 + 0.7 * h1(cod * 31u)) + vec3(0.0, 0.16, 0.0)); L *= 0.86; } if (i == niv) { x += d * L * t; len += L * t; break; } x += d * L; len += L; }
    float gr = 0.010 * pow(0.76, float(niv)) + 0.002; p = x + (h3(n * 11u) - 0.5) * gr * 2.0; float g = len / 6.6, hoja = niv == 9 ? 1.0 : 0.0; if (niv == 9 && h.w < 0.5) { p = x + d * L * (1.0 - t) + bola(h3(n * 5u)) * 0.055; g = 1.0; }
    uint fam = cod >> uint(max(niv - 3, 0)); vec3 col = niv < 3 ? CORAL : mix(mix(ROSA, ORO, h1(fam * 7u)), vec3(0.62, 0.34, 0.95), step(0.72, h1(fam * 11u))); float viva = step(g, q.x), fr = onda(q.x - g, 0.05), sav = corre(g, 2.0, 0.22, h1(cod) * 0.4);
    float br = (0.10 + 0.22 * pow(0.86, float(niv)) + sav * 0.5 + hoja * (0.10 + 0.5 * h1(cod * 5u) * (0.7 + 0.3 * sin(uT * 1.3 + float(cod % 90u))))) * viva + fr * 1.4;
    c = mix(col, vec3(1.0, 0.9, 0.75), hoja * 0.4) * br * (1.0 - q.y * 0.86); if (mia) c = mix(c, TU * (niv < 6 ? 0.07 + 0.30 * sav : 0.20 + 0.6 * sav + hoja * 0.5) * viva, q.y); s = 0.0052 + 0.0030 * hoja; a = 0.62 * q.z * ss(0.2, 1.2, length(p - Cam));`);

/** The last hundred years, a floor for each: we go up through the middle. y = year − 1926. q.x the floor you look at, q.y how lit, q.z the present (nothing is built above it). */
export const torre = F('torre', /* glsl */ `
    float k = floor(h1(n * 3u) * 32.0), k0 = floor(Cam.y) - 9.0; k = k0 + mod(k - k0, 32.0); uint f = uint(int(k) + 512); float e = h1(n * 7u), lado = floor(h.y * 4.0), t = h.x * 2.0 - 1.0, hito = (abs(k - 71.0) < 0.5 || abs(k - 90.0) < 0.5 || abs(k - 94.0) < 0.5 || abs(k - 97.0) < 0.5 || abs(k - 99.0) < 0.5) ? 1.0 : 0.0; vec2 v; float R = 2.6, br, li = 0.0;
    float maq = ss(60.0, 100.0, k); vec3 gente = mix(ORO, CORAL, h1(f * 5u + uint(int(h.x * 40.0))) * 0.7), col = mix(gente, MAQ, step(h1(n * 23u), maq * maq * 0.85));
    if (e < 0.26) { v = vec2(t, 1.0) * R; br = 0.50 + 1.6 * hito; li = 1.0; p = vec3(0.0, (h.z - 0.5) * 0.012, 0.0); s = 0.0050; col = mix(col, hito > 0.5 ? ORO : col, 0.9); }
    else if (e < 0.34) { v = vec2(t, 1.0) * 7.0; br = 0.22; p = vec3(0.0); s = 0.006; }
    else if (e < 0.86) { // Its people, and later what is not: lights on each floor.
      vec2 g = vec2(floor(h.x * 46.0) / 46.0 * 2.0 - 1.0, floor(h.z * 11.0) / 11.0); float w = R + 0.35 + 4.2 * g.y; v = vec2(g.x * w, w); float az = hv(vec3(g * 77.0, k + lado * 200.0)), par = step(0.30 + 0.25 * sin(k), az); p = bola(h3(n * 5u)) * 0.026 + vec3(0.0, 0.10 + 0.32 * az, 0.0); br = par * (0.35 + 1.5 * pow(az, 6.0) + 0.8 * hito) * (0.85 + 0.15 * sin(uT * (1.0 + az) + az * 60.0)); s = 0.0062; }
    else { v = vec2(sign(t) * R, R); p = vec3(0.0, h.z, 0.0); br = 0.11; s = 0.0040; col = vec3(0.8, 0.75, 0.7); }
    v *= rot(lado * PI * 0.5); p += vec3(v.x, k, v.y); float yo = onda(k - q.x, 0.45); c = col * br * q.y + TU * yo * (li * 1.9 + br * 0.5) * q.y; a = k < -0.5 || k > q.z + 0.5 ? 0.0 : 0.62; float d = length(p - Cam); a *= ss(0.4, 1.6, d) * ss(26.0, 12.0, d); s *= 1.0 + 0.04 * d;`);

/** A net with a net in it, with a net in it. q.x how far in we are (each unit, one more), q.y how white. */
export const adentro = F('adentro', /* glsl */ `
    // (Each point stays with its shell from when it is born, tiny, until it goes past you: nothing jumps when the count turns.)
    float G = 6.0, f = fract(q.x), k = mod(floor(h1(n * 3u) * G) - floor(q.x), G), gen = k + floor(q.x), esc = pow(4.2, 2.0 - k + f); vec3 u = esf(h3(n * 5u).xy) * pow(h1(n * 9u), 0.5), gr = floor(u / 0.30 + 0.5); float en, kk; trama(n, h, gr, 0.86, p, en, kk); p *= 0.30; float r = length(p); uint se = uint(int(gen) + 300); p.xz *= rot(float(se) * 1.7 + uT * 0.05 * (1.0 + 0.3 * h1(se))); p.xy *= rot(float(se) * 0.9);
    vec3 col = mix(iris(gen * 0.17 + 0.10), MAQ, 0.35); float hue = ss(0.20, 0.30, r) * ss(1.12, 0.94, r), pu = onda(fract(uT * 0.55 - r * 0.6 - gen * 0.3) - 0.5, 0.06);
    c = mix(col, vec3(1.0), q.y * 0.5) * (0.040 + 0.30 * en + pu * (0.20 + 1.2 * en)) * hue; if (h1(n * 31u) < 0.05) { p = esf(h3(n * 7u).xy) * 0.235; c = mix(col, vec3(1.0), 0.6) * 0.30; } p *= esc; s = 0.0042 * esc; float d = length(p - Cam); a = 0.72 * ss(0.12, 0.9, d) * (k < 0.5 ? 1.0 - ss(0.5, 1.0, f) * 0.999 : 1.0) * (k > G - 1.5 ? ss(0.0, 0.5, f) : 1.0); s = min(s, 0.030 + 0.02 * d);`);

/** Everybody, piled up by what the ruler says, and the ruler, that goes on. One unit: fifteen points. q.x how far the ruler is lit. */
export const regla = F('regla', /* glsl */ `
    float e = h1(n * 7u);
    if (e < 0.60) { float g = (h.x + h.y + h1(n * 3u) + h1(n * 5u) - 2.0) * 1.75, fo = (h.w + h1(n * 13u) + h1(n * 15u) + h1(n * 21u) - 2.0) * 0.95, al = 2.3 * exp(-g * g * 0.5 - fo * fo * 1.7); p = vec3(g, al * pow(h1(n * 9u), 0.6) - 1.0, fo - 0.1); float tapa2 = ss(al - 0.10, al, p.y + 1.0); c = mix(mix(ROSA, CORAL, h.z), ORO, ss(-1.0, 3.0, g)) * (0.13 + 0.55 * tapa2 + 0.8 * step(0.985, h.z)); s = 0.0062; a = 0.62; }
    else if (e < 0.92) { // The ruler: one straight line, without end. (No marks: hanging from it in a row they were legs.)
      p = vec3(-5.0 + 900.0 * pow(h.y, 3.2), -1.06, 1.1) + (h3(n * 11u) - 0.5) * 0.008; c = MAQ * 0.16; float d = length(p - Cam); c *= ss(p.x - 2.0, p.x + 1.0, q.x) * (1.0 + 0.03 * d); c += vec3(0.9, 0.95, 1.0) * onda(q.x - p.x, 0.8 + 0.03 * p.x) * 1.2; s = 0.0056 * (1.0 + 0.10 * d); a = 0.62; }
    else { p = vec3(30.0 + 900.0 * h.x * h.x, -1.0 + 60.0 * pow(h.y, 2.0), (h.z - 0.5) * 300.0); c = MAQ * 0.35 * pow(h.w, 6.0); s = 0.12; a = 0.5 * ss(p.x - 20.0, p.x, q.x); }
    a *= ss(0.2, 1.0, length(p - Cam));`);

/** The rain when nothing moves: each one a small ball of water. (While it falls it is lines of light, never rows of dots: those, the sea, the clouds and the bolt are the backdrop `gota`.) q.x how far it has fallen, q.y how fast (0…1), q.z how much light the bolt gives. */
export const lluvia = F('lluvia', /* glsl */ `
    uint k = n / 72u; float fila = (float(n % 72u) + h.z) / 72.0; vec3 u = h3(k * 5u + 3u), L = vec3(12.0, 7.0, 12.0); float az = h1(k * 7u), R = 0.008 + 0.018 * az * az; u.y = fract(u.y - q.x * (0.85 + 0.3 * az) / L.y); vec3 o = Cam + (fract(u - Cam / L) - 0.5) * L; float d = length(o - Cam), qui = 1.0 - q.y;
    // At rest: the bright edge of a drop, thicker below, and the small light it holds.
    vec3 w = nrm(Cam - o), ex = nrm(cross(vec3(0.0, 1.0, 0.0), w)), ey = cross(w, ex); float an = h.x * TAU, r = h.w < 0.70 ? 1.0 - 0.10 * h.y * h.y : h.w < 0.88 ? 0.86 * sqrt(h.y) : 0.0; vec2 v = vec2(cos(an), sin(an)) * r; float br = h.w < 0.70 ? 0.10 + 0.75 * pow(0.5 - 0.5 * v.y, 2.5) : h.w < 0.88 ? 0.05 : 2.6; if (h.w >= 0.88) v = vec2(-0.34, 0.40) + (h.yz - 0.5) * 0.16;
    p = o + (ex * v.x + ey * v.y) * R * mix(0.10, 1.0, qui * qui) + vec3(0.0, (fila - 0.5) * (0.42 + 0.25 * az) * q.y, 0.0);
    c = mix(vec3(0.50, 0.62, 0.86) * 0.15 * (0.3 + 0.7 * sin(fila * 3.1416)), mix(vec3(0.62, 0.76, 1.0), vec3(1.0), 0.4) * br * (0.30 + 0.55 * q.z), qui); s = mix(0.0030, 0.0026, qui); a = 0.7 * ss(0.10, 0.004, q.y) * ss(0.30, 1.0, d) * ss(5.9, 3.2, d) * ss(-1.44, -1.30, p.y);`);

/** Every way there could be of thinking: each one small, made of lights, and unlike the rest (all of them balls, stars and crystals: a spiral this small reads as a curl). A corner of it is teal: everybody who has lived. q.x how many are lit, q.y the rest goes dark, q.z the corner. */
export const mentes = F('mentes', /* glsl */ `
    vec3 RIN = vec3(3.4, -0.9, -4.0); float e = h1(n * 7u);
    if (e < 0.14) { vec3 u = bola(h3(n * 5u)); p = RIN + u * 0.42 * (0.6 + 0.5 * n3(u * 3.0)); c = mix(TU, vec3(0.9, 1.0, 0.9), pow(h.w, 8.0)) * (0.012 + 0.9 * pow(h.w, 22.0)) * (0.8 + 0.2 * sin(uT * (0.6 + h.w) + h.x * 90.0)) * (0.075 + 0.06 * q.z); s = 0.0030; a = 0.62 * q.x; }
    else { uint m = uint(h1(n * 3u) * 2400.0); vec3 o = (h3(m * 5u + 1u) - 0.5) * vec3(30.0, 17.0, 30.0) - vec3(0.0, 0.0, 6.0); if (length(o - RIN) < 1.1) o += nrm(o - RIN) * 1.2; float az = h1(m * 7u), T = uT * (0.1 + 0.5 * h1(m * 9u)), R = 0.17 + 0.62 * pow(h1(m * 11u), 2.2), ca = floor(az * 6.0); vec3 v; float br = 0.4;
      if (ca < 1.0) { v = floor(h.xyz * 4.0) / 1.5 - 1.0; v = mix(v, v + ejeDe(h.zxy - 0.5) * 0.66 * h1(n * 13u), step(0.4, h.w)); v *= 0.8; br = h.w < 0.4 ? 0.9 : 0.2; }
      else if (ca < 2.0) { v = esf(h.xy); br = 0.2 + pow(0.5 + 0.5 * sin(v.y * 14.0 + uT + az * 50.0), 6.0); }
      else if (ca < 3.0) { v = esf(h2(uint(h.x * 26.0) + m * 31u)) * h.y; br = 0.15 + 1.3 * onda(h.y - fract(T), 0.1); }
      else if (ca < 4.0) { v = h.xyz - 0.5; v /= abs(v.x) + abs(v.y) + abs(v.z); v *= h.w < 0.7 ? 1.0 : 0.45; br = 0.25 + 0.8 * onda(v.y - 2.0 * fract(T) + 1.0, 0.12); }
      else if (ca < 5.0) { v = bola(h3(n * 5u)); v += flujo(v * 2.0 + T) * 0.16; br = 0.35; }
      else { float k = floor(h.x * 3.0); vec2 es = step(0.5, h3(n * 19u).xy) * 2.0 - 1.0; float l = h.y * 2.0 - 1.0; v = h.z < 0.333 ? vec3(l, es) : h.z < 0.667 ? vec3(es.x, l, es.y) : vec3(es, l); v *= 0.18 + 0.20 * k; v.xy *= rot(k * 0.62 + T); br = 0.45 + 0.7 * onda(fract(k / 3.0 - T) - 0.5, 0.15); }
      v.xz *= rot(T + az * 9.0); v.xy *= rot(az * 5.0); p = o + v * R; vec3 col = iris(az * 5.3 + 0.1); float en = ss(0.0, 0.12, q.x - h1(m * 17u) * 0.88); c = col * br * (0.34 + 0.5 * h1(m * 19u)) * en * (1.0 - 0.93 * q.y); s = 0.0052; a = 0.62; }
    a *= ss(0.25, 1.3, length(p - Cam));`);

/** A flock with nobody at the head: broad sheets that fold. */
export const bandada = F('bandada', /* glsl */ `
    uint k = n / 3u; vec3 u = bola(h3(k * 5u + 1u)); float T = uT * 0.22; p = u * vec3(3.6, 1.7, 2.6); for (int i = 0; i < 3; i++) p += flujo(p * (0.42 + 0.22 * float(i)) + vec3(T, T * 0.7 + float(i) * 3.0, -T * 0.8)) * vec3(0.95, 0.62, 0.95) * (0.9 - 0.2 * float(i)); vec3 v = flujo(p * 0.5 + T); p += (h3(n * 7u) - 0.5) * 0.030;
    // A wave of turning goes through them all: they show their side.
    float o = pow(0.5 + 0.5 * sin(dot(p, vec3(0.9, 0.6, 0.4)) * 1.6 - uT * 2.1 + v.x * 1.5), 3.0); c = mix(vec3(0.42, 0.34, 0.95), vec3(1.0, 0.72, 0.52), o) * (0.10 + 0.55 * o); s = 0.0058; a = 0.55 * q.x * ss(0.3, 1.4, length(p - Cam));`);

/** Inside a crystal: the same at every point, and at the same time. q.x its light. */
export const cristal = F('cristal', /* glsl */ `
    float e = 1.15; vec3 N0 = vec3(19.0, 13.0, 21.0), g = floor(h3(n * 3u + 1u) * N0); g += N0 * floor((Cam / e - vec3(0.0, 0.0, 5.0) - g) / N0 + 0.5); int k = int(h1(n * 7u) * 7.0); vec3 d = k < 3 ? (k == 0 ? vec3(1, 0, 0) : k == 1 ? vec3(0, 1, 0) : vec3(0, 0, 1)) : (k == 3 ? vec3(1, 1, 1) : k == 4 ? vec3(-1, 1, 1) : k == 5 ? vec3(1, -1, 1) : vec3(1, 1, -1)) * 0.5;
    float t = h.x, la = pow(0.5 + 0.5 * cos(TAU * uT * 0.28), 10.0), co = fract(uT * 0.28); vec3 o = g * e; if (h.w < 0.26) { vec3 w = h.xyz - 0.5; w /= (abs(w.x) + abs(w.y) + abs(w.z)) * 1.0; p = o + w * 0.062; c = mix(MAQ, vec3(1.0), 0.4) * (0.35 + 1.8 * la); s = 0.0052; } else { p = o + d * e * t + (h3(n * 11u) - 0.5) * 0.004; c = mix(MAQ, vec3(0.42, 0.95, 0.95), float(k) / 7.0) * (0.07 + 1.1 * onda(abs(t - 0.5) - abs(co - 0.5), 0.05)); s = 0.0040; }
    float dc = length(p - Cam); a = 0.66 * q.x * ss(0.2, 0.9, dc) * ss(14.0, 6.0, dc); s *= 1.0 + 0.05 * dc;`);

/** One alone, and slow: while a thought crosses it the sky goes round. q.x where its thought is (−1…1), q.y how far the sky has turned. */
export const lenta = F('lenta', /* glsl */ `
    if (h1(n * 7u) < 0.68) { float R = 5.0, k, en; vec3 u = bola(h3(n * 3u + 1u)); u = nrm(u) * (h.y < 0.75 ? 1.0 : 0.80); vec3 g = floor(u * R / 0.62 + 0.5); trama(n, h, g, 0.95, p, en, k); p *= 0.62; float r = length(p); p *= mix(1.0, (h.y < 0.75 ? R : R * 0.86) / max(r, 0.5), 0.86); vec3 nn = nrm(p); float cara = dot(nn, nrm(Cam - p)), id2 = onda(nn.x * 0.8 + nn.y * 0.45 + 0.18 * n3(nn * 4.0) - q.x, 0.13); c = vec3(0.62, 0.20, 0.95) * (0.020 + 0.13 * en + 0.22 * pow(1.0 - abs(cara), 3.0)) + mix(vec3(1.0, 0.55, 0.95), vec3(1.0, 0.9, 0.9), id2) * id2 * (0.20 + 1.0 * en); s = 0.0082; a = cara > -0.05 ? 0.66 : 0.10; }
    else { uint k = n / 26u; vec3 u = esf(h2(k * 5u + 1u)); float im = pow(h1(k * 7u), 5.0); u.xy *= rot(0.0); vec3 ej = nrm(vec3(0.2, 0.9, -0.3)); float an = q.y - 0.34 * h.x; u = u * cos(an) + cross(ej, u) * sin(an) + ej * dot(ej, u) * (1.0 - cos(an)); p = Cam + u * 60.0; vec3 v = nrm(p - Cam); float t = -dot(Cam, v); vec3 z = Cam + v * t; if (t > 0.0 && dot(z, z) < 25.6) a = 0.0; else a = 0.5 * (1.0 - h.x) ; c = mix(vec3(1.0, 0.82, 0.66), MAQ, h1(k * 9u)) * (0.12 + 1.2 * im); s = 0.06; }`);

/** Letters that rain in to one point: everything that was ever written. q.x how many, q.y how far in time, q.z the light they make. */
export const letras = F('letras', /* glsl */ `
    uint k = n / 300u; int l = int(h1(k * 3u) * ${[...TRAZOS.letras].length}.0); vec2 t = trazo(${TRAZOS.letra} + l * ${TRAZOS.nLetra}, ${TRAZOS.nLetra}, uint(h.x * 512.0)); float az = h1(k * 7u), f = fract(az * 7.0 + q.y * (0.6 + 0.6 * h1(k * 9u))); vec3 u = esf(h2(k * 5u)); u.y *= 0.72; float r = 9.5 * pow(1.0 - f, 1.5) + 0.04; vec3 o = u * r; o.xz *= rot(1.6 * f * f);
    float esc = (0.16 + 0.12 * pow(az, 3.0)) * ss(0.0, 0.35, 1.0 - f); vec3 fw = nrm(Cam - o), ri = nrm(cross(vec3(0.0, 1.0, 0.0), fw)), up = cross(fw, ri); float gi = (h1(k * 13u) - 0.5) * 0.9; t *= rot(gi); p = o + (ri * t.x + up * t.y) * esc;
    vec3 col = mix(ORO, vec3(1.0, 0.93, 0.84), h1(k * 17u)); c = mix(TU, col, ss(0.2, 2.6, r)) * (0.16 + 0.55 * f) ; c *= 0.05 + 0.95 * ss(0.1, 2.4, r); s = 0.0050 * (0.7 + esc * 2.0); a = h1(k * 19u) > q.x ? 0.0 : 0.62 * ss(0.0, 0.10, f) * ss(1.3, 2.8, length(o - Cam));`);

/** A plain that parts in two along a straight line. Near it you would say it is whole. q.x how far it is lit, q.y how deep it is between the halves. */
export const caminos = F('caminos', /* glsl */ `
    float e = h1(n * 7u), z = (e < 0.16 ? 70.0 : 60.0) * pow(h.x, 1.6), sep = 0.010 + 0.0016 * z * z / (1.0 + 0.02 * z), la = h.y < 0.5 ? -1.0 : 1.0, viva = ss(z, z + 3.0, q.x), fr = onda(q.x - z - 1.4, 1.2), hon = 9.0 * q.y * sat(sep * 0.9); vec3 col = la < 0.0 ? TU : MAQ;
    if (e < 0.16) { p = vec3(la * sep, (h3(n * 11u).x - 0.5) * 0.004, -z); c = mix(col, vec3(1.0), 0.35) * (0.55 + 1.4 * corre(z * 0.05, 1.0, 0.12, la * 0.2)) * viva; s = 0.0050 * (1.0 + 0.05 * z); }
    else if (e < 0.72) { // The two halves: the same tiles.
      float x = pow(h.z, 1.7) * (5.0 + 0.9 * z), E = 0.42; vec2 v = vec2(x, z); if (h.w < 0.40) v.x = floor(v.x / E) * E; else if (h.w < 0.80) v.y = floor(v.y / E) * E; else v = (floor(v / E) + 0.5) * E + (h3(n * 11u).xy - 0.5) * 0.10; float az = hv(vec3(floor(v / E), 3.0)); p = vec3(la * (sep + v.x), 0.0, -v.y); float pu = onda(fract(uT * 0.10 + az) - 0.5, 0.05) * step(0.7, az);
      c = mix(col, vec3(0.40, 0.32, 0.80), sat(v.x * 0.14)) * (h.w < 0.80 ? 0.16 : 0.20 + 1.6 * pu + 0.9 * pow(az, 9.0)) * viva * exp(-v.x * 0.07) + col * fr * 0.35; s = 0.0048 * (1.0 + 0.07 * z); }
    else { // What is between them.
      float y = pow(h.z, 1.3); float ve = n3(vec3(la * 3.0, y * 26.0, z * 0.8)), cap = step(0.55, ve); p = vec3(la * sep * (1.0 - 0.72 * y), -hon * y, -z); c = mix(col, vec3(0.62, 0.16, 0.42), sat(y * 1.6)) * (0.06 + 0.50 * cap * h.w) * exp(-y * 2.2) * viva * sat(hon); s = 0.0060 * (1.0 + 0.06 * z); }
    a = 0.62 * ss(0.3, 1.4, length(p - Cam)) * ss(60.0, 36.0, z);`);

/** What goes in to a dark place, and from there nothing is seen to come. The place is at the origin, radius 1. q.x how much. */
export const corriente = F('corriente', /* glsl */ `
    float f = fract(h.x + uT * (0.03 + 0.03 * h.w)), r = 1.0 + 9.0 * pow(1.0 - f, 1.6), th = h.y * TAU + 0.7 * f * f, e = h1(n * 7u); vec3 u = vec3(cos(th), sin(th), 0.0);
    if (e < 0.34) { float ho = pow(h.z, 3.0); p = u * (1.0 + 0.10 * ho) + vec3(0.0, 0.0, (h.w - 0.5) * 0.05); c = ORO * (0.05 + 0.42 * (1.0 - ho)) * (0.5 + 0.8 * pow(0.5 + 0.5 * sin(th * 3.0 - uT * 0.7 + 2.0 * n3(vec3(u.xy * 3.0, uT * 0.2))), 2.0)); s = 0.0050; a = 0.6; }
    else { p = u * r + vec3(0.0, 0.0, (1.0 - f) * 7.0 * (h.z - 0.25)); c = mix(ORO, vec3(1.0, 0.92, 0.82), h.w) * (0.05 + 0.9 * pow(h1(n * 3u), 9.0)) * ss(0.0, 0.2, f); s = 0.0062; a = 0.6 * step(h1(n * 9u), 0.30); }
    a *= q.x * ss(0.2, 1.2, length(p - Cam));`);

/** The house you remember, twice: the same one. q.x how far apart (0: only one), q.y how much of the second there is. */
export const dos = F('dos', /* glsl */ `
    bool otra = (id & 1) == 1; int j = id >> 1; j = int(uh(uint(j) * 3u + 1u) % 1048576u); vec4 P = tex(tCasP, j, 1024); vec3 nn = tex(tCasN, j, 1024).xyz, D = vec3((otra ? 1.0 : -1.0) * 1.78 * q.x, 0.22, 0.0), O = (Cam - D) / 0.88; if (P.w > 0.3 && P.w < 0.5) P.xyz += bola(h3(uint(j) * 3u + 5u)) * 0.085; p = P.xyz * 0.88 + D;
    float z = length(P.xyz - vec3(0.3, -0.3, 0.0)), pu = onda(fract(uT * 0.20) * 3.4 - z, 0.09), ve = dot(nn, O - P.xyz) > 0.0 && P.w >= 0.0 ? libre(P.xyz, O) : 0.0; ve *= 1.0 - ss(1.2, 1.95, length(P.xz * vec2(1.0, 1.55)));
    c = luzCasa(P.xyz, nn, P.w, TU, mix(TU, vec3(1.0), 0.25), 1.0) * (P.w > 0.7 ? 1.0 : 1.35) + vec3(0.8, 1.0, 0.94) * pu * 0.16 * (P.w > 0.7 ? 0.0 : 1.0); s = 0.0046; a = 0.6 * ve * (otra ? q.y : 1.0);`, CASA);

/** Her eye: nothing but straight threads, and where they cross there is an iris. The pupil is a dashed line. q.x how far it is drawn, q.y its light, q.zw where it looks. */
export const ella = F('ella', /* glsl */ `
    float e = h1(n * 7u), t = h.x, lu = 0.0; vec3 k;
    if (e < 0.74) {
      float N = 180.0, i = floor(h.y * N), fa = floor(h1(n * 3u) * 5.0), an = 2.0 * acos(0.40 + 0.115 * fa), th = i / N * TAU, L = fa < 0.5 ? 1.0 : 0.985; vec2 A = vec2(cos(th), sin(th)), B = vec2(cos(th + an), sin(th + an)); p = vec3(mix(A, B, t) * L, 0.0); float r = length(p.xy); p.z = -0.10 * (1.0 - r) * 1.6; float T = uT * 0.12 + h1(uint(i) + uint(fa) * 200u) * 11.0, ch = onda(t - fract(T) * 1.2 + 0.1, 0.05) * step(0.62, h1(uint(i) * 7u + uint(int(T)) * 13u + uint(fa)));
      k = mix(ORO, mix(MAQ, vec3(1.0), 0.4), 0.16 * fa); lu = 0.050 + 1.1 * ch + 0.05 * ss(0.62, 0.42, r); s = 0.0030; a = step(t, q.x * 1.6 - 0.6 * h1(uint(i) + 9u));
    } else if (e < 0.83) { float th = h.y * TAU; p = vec3(vec2(cos(th), sin(th)) * (1.0 - 0.09 * h.x * h.x), 0.0); k = ORO; lu = 0.34; s = 0.0038; a = ss(0.0, 0.3, q.x); }
    else if (e < 0.88) { float N = 30.0, i = floor(h.y * N), th = (i + 0.56 * h.x) / N * TAU; p = vec3(vec2(cos(th), sin(th)) * 0.335, 0.05); p.xy *= rot(uT * 0.03); k = vec3(1.0, 0.95, 0.86); lu = 0.40; s = 0.0034; a = ss(0.5, 1.0, q.x); }
    else { // The lids: straight threads too, and the curve is what they leave.
      float N = 34.0, i = floor(h.y * N) / (N - 1.0), al = h.z < 0.56 ? 2.55 : -2.15; vec2 A = vec2(-2.35, -0.06), B = vec2(2.35, 0.10), C = vec2(0.15, al); p = vec3(mix(mix(A, C, i), mix(C, B, i), t), -0.12); k = mix(ORO, CORAL, 0.4); lu = 0.10 + 0.5 * onda(t - fract(uT * 0.06 + i), 0.05); s = 0.0036; a = step(t, q.x * 1.5 - 0.3); }
    if (e < 0.88) { p += vec3(q.zw * 0.30, 0.0); p.z -= 0.5 * dot(p.xy, q.zw) * 0.30; } p += (h3(n * 11u) - 0.5) * 0.0024; c = k * lu * q.y; a *= 0.7;`);

/** All there is, and nobody to look at it: it is lit only where you look. q.x how far the light has gone out from you, q.y how bright where you look. */
export const universo = F('universo', /* glsl */ `
    float e = 2.6, k, en; // (Each star has its place for good: only the ones too far to see come round again.)
    vec3 N0 = vec3(18.0, 14.0, 18.0), g = floor(h3(n * 3u + 1u) * N0); g += N0 * floor((Cam / e - g) / N0 + 0.5); trama(n, h, g, 0.98, p, en, k); p += flujo(p * 0.9) * 0.10 + bola(h3(n * 13u)) * 0.16 * (0.25 + en); p *= e; float d = length(p - Cam), im = pow(h1(n * 17u), 12.0), mi = ss(0.80, 0.985, dot(nrm(p - Cam), uMano.xyz)) * uMano.w * q.y; vec3 col = mix(mix(ORO, CORAL, 0.35), vec3(0.50, 0.55, 1.0), ss(0.2, 0.9, h1(uint(int(g.x + 64.0) * 91 + int(g.y + 64.0) * 7 + int(g.z + 64.0)))));
    c = col * (0.07 + 0.30 * en + 3.4 * im) * (0.09 + mi * 1.3 + 1.1 * ss(d, d + 3.0, q.x)) + TU * onda(q.x - d - 1.0, 1.2) * 0.10; s = 0.015 + 0.040 * im; a = 0.6 * ss(0.5, 2.5, d) * ss(23.0, 12.0, d);`);

/** A field of radio telescopes that listens. q.x how lit, q.y how far they have turned. */
export const antenas = F('antenas', /* glsl */ `
    float e = h1(n * 7u);
    if (e < 0.72) { uint m = uint(h1(n * 3u) * 99.0); vec2 g = vec2(float(m % 11u) - 5.0, float(m / 11u)); vec3 o = vec3(g.x * 4.6 + (mod(g.y, 2.0) - 0.5) * 2.3, 0.0, 1.0 - g.y * 4.4); vec3 D = nrm(vec3(0.75 * sin(q.y * 1.2 - 1.3), 0.66, 0.62)), X = nrm(cross(D, vec3(0.0, 0.0, 1.0))), Y = cross(D, X), ce = o + vec3(0.0, 1.55, 0.0); float az = h.w, br;
      if (az < 0.70) { float r = sqrt(h.x), th = h.y * TAU; if (h1(n * 9u) < 0.10) r = 1.0 + 0.02 * h.z; p = ce + (X * cos(th) + Y * sin(th)) * r * 1.62 + D * 0.52 * r * r; vec3 nn = nrm(D - (X * cos(th) + Y * sin(th)) * 0.64 * r); br = 0.05 + 0.75 * pow(max(dot(nn, nrm(vec3(-0.75, 0.45, 0.48))), 0.0), 3.0) + 0.10 * ss(0.93, 1.0, r); }
      else if (az < 0.84) { float th = floor(h.x * 3.0) / 3.0 * TAU + 0.5; p = mix(ce + (X * cos(th) + Y * sin(th)) * 1.45 + D * 0.42, ce + D * 1.50, h.y); br = 0.20; if (h.z < 0.15) { p = ce + D * 1.50 + bola(h3(n * 5u)) * 0.05; br = 1.0; } }
      else { float l = floor(h.x * 4.0); vec2 z = vec2(mod(l, 2.0) - 0.5, floor(l * 0.5) - 0.5); p = mix(o + vec3(z.x * 0.9, 0.0, z.y * 0.9), ce, h.y); br = 0.13; }
      p += (h3(n * 11u) - 0.5) * 0.006; c = mix(vec3(0.62, 0.72, 1.0), vec3(1.0, 0.86, 0.70), 0.25) * br * q.x; if (az >= 0.70 && az < 0.84 && h.z < 0.15) c = vec3(1.0, 0.25, 0.15) * (0.3 + 1.2 * step(0.75, fract(uT * 0.4 + h1(m)))) * q.x; s = 0.0072; a = 0.66; }
    else if (e < 0.84) { vec2 v = (h.xy - vec2(0.5, 0.9)) * vec2(60.0, 80.0); p = vec3(v.x, 0.10 * n3(vec3(v * 0.7, 1.0)) - 0.03, v.y); c = vec3(0.24, 0.30, 0.52) * (0.10 + 0.30 * pow(n3(vec3(v * 2.0, 3.0)), 3.0)) * q.x; s = 0.018; a = 0.6; }
    else { vec3 u = esf(h.xy); u.y = abs(u.y); p = Cam + u * 90.0; float im = pow(h.z, 14.0), ba = onda(dot(u, nrm(vec3(0.75, 0.42, 0.35))), 0.20) * n3(u * 7.0); c = mix(vec3(1.0, 0.80, 0.62), MAQ, h.w) * (0.10 + 3.0 * im + 0.35 * ba); s = 0.075 + 0.10 * im; a = 0.55 * step(h1(n * 5u), 0.35 + ba); }
    a *= ss(0.3, 1.6, length(p - Cam));`);

/** A galaxy (radius about 3) that lights in a chain from where you stand. q.x how far, q.y how strong. */
export const galaxia = F('galaxia', /* glsl */ `
    float e = h1(n * 3u + 7u), r = -log(1.0 - h.x * 0.985) * 0.82, th = h.y * TAU; vec3 col; float bri;
    if (e < 0.14) { vec3 u = bola(vec3(h.x, h.y, h.z)); p = u * vec3(1.0, 0.62, 1.0) * 0.62 * pow(h.w, 1.3); r = length(p.xz); col = mix(vec3(1.0, 0.60, 0.30), vec3(1.0, 0.86, 0.62), h.w); bri = 0.05 + 0.06 * h.w; }
    else { float me = -1.0; for (int i = 0; i < 2; i++) { float t2 = h1(n * 9u + uint(i) * 77u) * TAU, w = brazo(r, t2) + 0.20 * h1(n * 13u + uint(i)); if (w > me) { me = w; th = t2; } } float br = brazo(r, th); p = vec3(cos(th) * r, 0.0, sin(th) * r); p.y = (h.z - 0.5) * (h.w - 0.5) * 0.30 * (0.6 + 0.4 * r) * (1.6 - br); p += (h3(n * 17u) - 0.5) * 0.05; float jov = step(h1(n * 19u), br * 0.7); col = mix(mix(ORO, vec3(1.0, 0.88, 0.72), h.z), mix(MAQ, vec3(0.62, 0.45, 1.0), h.w * 0.6), jov); bri = (0.22 + 0.42 * br * (0.35 + 0.9 * n3(vec3(p.xz * 3.1, 2.0)))) * exp(-r * 0.10) * ss(0.0, 2.2, r); }
    float m = pow(h1(n * 23u), 22.0); bri *= 0.55 + 7.0 * m; s = 0.0030 + 0.0050 * m; float d = length(p - vec3(1.62, 0.0, 0.62)) + 0.5 * (n3(p * 2.2 + 3.0) - 0.5), viva = ss(d, d + 0.6, q.x), fr = onda(q.x - d - 0.15, 0.13);
    c = mix(vec3(0.30, 0.10, 0.12) * bri * 0.40, col * bri, viva) + ORO * fr * (0.10 + bri) * 1.5; a = 0.62 * q.y * ss(0.0, 0.16, length(p - Cam));`);
