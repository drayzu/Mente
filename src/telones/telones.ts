import type { Telon } from '../motor/telon';
import { NUBE } from '../formas/nube';
import { tRed } from '../material';

/** Mente's backdrops: what is too large or too solid for the swarm. (How one is written: src/motor/telon.ts.) */
const T = (nombre: string, gana: number, glsl: string, uniforms?: Telon['uniforms']): Telon => ({ nombre, glsl, gana, uniforms });

/** The iris, near enough to get lost in: r from the middle (its rim at 1), pu the pupil. Light runs along its fibres. */
const IRIS = /* glsl */ `
  float onda(float x, float w) { return exp(-x * x / (w * w)); }
  vec3 fibras(vec2 p, float pu, float frio, float px) {
    float r = length(p), t = clamp((r - pu) / (1.0 - pu), 0.0, 1.0); vec2 d = p / max(r, 1e-4); vec3 w = vec3(d, 0.0); float onz = n3(vec3(d * 5.0, t * 2.2)) - 0.5; vec3 u = vec3(d * 1.0 + vec2(-d.y, d.x) * onz * 0.10, 0.0);
    float a = 1.0 - abs(2.0 * n3(vec3(u.xy * 15.0, t * 1.1)) - 1.0), b2 = 1.0 - abs(2.0 * n3(vec3(u.xy * 37.0, t * 1.7 + 5.0)) - 1.0), c2 = 1.0 - abs(2.0 * n3(vec3(u.xy * 88.0, t * 2.4 + 9.0)) - 1.0), d2 = 1.0 - abs(2.0 * n3(vec3(u.xy * 190.0, t * 3.0 + 2.0)) - 1.0);
    float fi = 0.34 * pow(a, 3.0) + 0.34 * pow(b2, 3.5) + 0.26 * pow(c2, 3.0) * ss(0.02, 0.004, px) + 0.20 * pow(d2, 3.0) * ss(0.008, 0.002, px), col = 0.30 + 0.035 * sin(atan(p.y, p.x) * 9.0 + onz * 6.0) + 0.05 * onz; float cr = ss(0.62, 0.80, n3(vec3(d * 6.5 + 3.0, t * 3.4)) ) * ss(col, col + 0.12, t) * ss(0.92, 0.7, t);
    vec3 hondo = mix(vec3(0.010, 0.10, 0.13), vec3(0.02, 0.05, 0.16), frio), medio = mix(vec3(0.05, 0.62, 0.52), vec3(0.20, 0.46, 0.95), frio), claro = mix(vec3(0.62, 1.0, 0.86), vec3(0.80, 0.93, 1.0), frio), calor = mix(vec3(1.0, 0.52, 0.18), vec3(0.75, 0.75, 1.0), frio);
    vec3 c = mix(hondo, medio, fi * 1.5); c = mix(c, claro, pow(fi, 2.4) * 1.5); c = mix(c, calor * (0.25 + 1.5 * fi), ss(col + 0.10, col - 0.16, t) * 0.85); c += claro * onda(t - col, 0.035) * (0.10 + 0.5 * fi) ; c *= 1.0 - 0.72 * cr;
    float se = floor(atan(p.y, p.x) * 14.0), T = uT * 0.32 + hv(vec3(se, 3.0, 1.0)) * 7.0; c += claro * onda(t - fract(T) * 1.3, 0.05) * step(0.72, hv(vec3(se, floor(T), 9.0))) * fi * 1.5;
    c *= ss(1.0, 0.86, r) * 0.92 + 0.08; c *= ss(pu, pu + 0.045, r) * 0.85 + 0.15; c *= 0.62 + 0.55 * ss(-0.9, 0.9, -p.y * 0.7 + p.x * 0.5); return c;
  }
`;

/** An eye. The middle of its iris is the origin, its rim is at 1, and it looks to +z. q.x the pupil, q.y how open, q.z how cold, q.w its light; z.xy where it looks. */
const ojo = T('ojo', 0.42, /* glsl */ `${IRIS}
  vec4 ojo(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec3 C = vec3(0.0, 0.0, -1.75), o = ro - C, e = rd; const float R = 2.02; vec2 g = z.xy; o.xz *= rot(-g.x); e.xz *= rot(-g.x); o.yz *= rot(g.y); e.yz *= rot(g.y); vec3 c = vec3(0.0); float al = 0.0;
    vec2 k = choca(o, e, R); vec3 lz = nrm(vec3(-0.45, 0.62, 0.70));
    if (k.x < k.y && k.y > 0.0) {
      vec3 s = o + e * max(k.x, 0.0), nn = s / R; al = 1.0; float rr = length(s.xy), bo = max(dot(nn, -e), 0.0);
      // The white, and it is hardly that: it is night.
      c = mix(vec3(0.10, 0.11, 0.13), vec3(0.34, 0.33, 0.33), ss(0.2, 0.95, dot(nn, lz))) * (0.20 + 0.8 * bo) * ss(1.0, 1.35, rr) * 0.55;
      float t = (1.75 - 0.03 - o.z) / e.z; vec3 h = o + e * t; float r = length(h.xy);
      if (e.z < 0.0 && r < 1.0) { vec3 f = fibras(h.xy, q.x, q.z, uPix * t / 1.0); float den = ss(q.x - 0.006, q.x + 0.006, r); c = mix(c * 0.0, f * 1.05, den) * ss(1.0, 0.985, r) + c * ss(0.985, 1.0, r); }
      // The window it has in front, twice.
      vec3 rf = reflect(e, nn); vec2 v = rf.xy / max(rf.z, 0.05) - vec2(-0.62, 0.95); float ve = ss(0.46, 0.40, abs(v.x)) * ss(0.40, 0.35, abs(v.y)) * step(0.0, rf.z) * (0.35 + 0.65 * step(0.035, abs(v.x + 0.02)) * step(0.03, abs(v.y - 0.05))); c += vec3(0.80, 0.92, 1.0) * ve * 0.34 * ss(1.2, 0.8, rr); c += vec3(0.4, 0.6, 0.7) * pow(1.0 - bo, 4.0) * 0.10;
    }
    // The lids: skin that barely takes the light, and lashes.
    vec2 k2 = choca(ro - C, rd, R + 0.10); if (k2.x < k2.y && k2.y > 0.0 && q.y < 3.0) { vec3 s = ro - C + rd * max(k2.x, 0.0); float x = s.x - 0.05, ar = (1.02 - 0.20 * x * x - 0.035 * x) * q.y - 0.02, ab = -(0.86 - 0.17 * x * x + 0.03 * x) * q.y, so = min(ar - s.y, s.y - ab); float piel = ss(0.012, -0.012, so); if (abs(x) < 2.4) { c *= ss(-0.05, 0.42, ar - s.y) * 0.8 + 0.2; vec3 pi = vec3(0.115, 0.062, 0.046) * (0.10 + 0.9 * ss(0.0, 1.0, dot(nrm(s), lz))) * (0.55 + 0.45 * n3(s * 16.0)) * (0.35 + 0.65 * ss(0.0, -0.5, so)) + vec3(0.42, 0.22, 0.15) * onda(so + 0.03, 0.028) * 0.35; c = mix(c, pi, piel); al = max(al, piel); } }
    else if (k2.x > k2.y) { al = 0.0; }
    return vec4(c * q.w, al * min(1.0, q.w * 4.0));
  }`);

/** The mountain range of error; in its sky, what the net draws. q.x which drawing, q.y how clear the sky is, q.zw where the eye looks. */
const cordillera = T('cordillera', 1, /* glsl */ `
  uniform sampler2D tRed;
  float cresta(vec2 p) { return 1.0 - abs(2.0 * n3(vec3(p, 7.0)) - 1.0); }
  float suelo(vec2 p, int oct) { float a = 1.0, f = 0.115, h = 0.0, pe = 1.0; vec2 v = p + 3.0; for (int i = 0; i < 7; i++) { if (i >= oct) break; float c = cresta(v * f); c *= c; h += c * a * pe; pe = clamp(c * 1.3, 0.25, 1.0); a *= 0.47; f *= 2.07; v = mat2(0.80, 0.60, -0.60, 0.80) * v; }
    float ca = abs(p.x - 2.6 * sin(p.y * 0.075)); return h * (0.9 + 5.2 * ss(0.5, 13.0, ca)) + 0.155 * (p.y + 40.0) * ss(-46.0, -20.0, p.y) + 0.05 * ca; }
  float cuadroDe(float k, vec2 u) { ivec2 px = ivec2(int(mod(k, 8.0)), int(k / 8.0)); vec2 v = clamp(u, 0.006, 0.994); return texture2D(tRed, (vec2(px) + v) / vec2(8.0, 5.0)).r; }
  vec3 cieloDe(vec3 rd, vec4 q) {
    vec3 c = mix(vec3(0.010, 0.012, 0.034), vec3(0.002, 0.003, 0.010), ss(0.0, 0.6, rd.y)) ; if (rd.z > -0.05) return c; vec2 u = rd.xy / -rd.z; u = (u - vec2(0.0, 0.40)) / 0.78; vec2 g = q.zw * 0.10; float r0 = length(u); u -= g * exp(-r0 * r0 * 9.0) * 1.0; vec2 v = vec2(u.x + 0.5, 0.5 - u.y); float ed = ss(0.52, 0.36, max(abs(u.x), abs(u.y)));
    if (ed > 0.0) { float k = floor(q.x), f = q.x - k; vec2 ce = v * 80.0; vec2 gr = fract(ce) - 0.5; float px = uPix * 80.0 / 0.78, w = mix(cuadroDe(k, v), cuadroDe(min(k + 1.0, 39.0), v), f), pt = mix(exp(-dot(gr, gr) * 9.0) * 1.7, 0.62, ss(0.10, 0.6, px)); c += mix(vec3(0.34, 0.60, 1.0), vec3(1.0, 0.96, 0.90), w) * pow(w, 1.9) * pt * ed * 1.15 * q.y; }
    return c; }
  vec4 cordillera(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec3 ci = cieloDe(rd, q); float t = 0.15, h = 0.0; bool da = false; for (int i = 0; i < 84; i++) { vec3 p = ro + rd * t; h = p.y - suelo(p.xz, 4); if (h < 0.0016 * t) { da = true; break; } if (p.y > 16.0 && rd.y > 0.0) break; t += max(h * 0.42, 0.010 * t); if (t > 95.0) break; }
    if (!da) return vec4(ci, 1.0);
    vec3 p = ro + rd * t; vec2 e = vec2(max(0.02, t * uPix * 1.5), 0.0); float H = suelo(p.xz, 7); vec3 n = nrm(vec3(H - suelo(p.xz + e.xy, 7), e.x, H - suelo(p.xz + e.yx, 7)));
    // Every height has its line: how wrong it is there.
    float al = H * 2.6, w = max(fwidth(al), 0.02), li = 1.0 - ss(0.0, 1.5, abs(fract(al) - 0.5) / w - 0.4), gr = 1.0 - ss(0.0, 1.5, abs(fract(al * 0.2) - 0.5) / (w * 0.2) - 0.5); vec3 tono = mix(vec3(0.16, 0.36, 1.0), vec3(1.0, 0.30, 0.36), ss(0.5, 7.5, H)); float cie = max(dot(n, nrm(vec3(0.0, 0.42, -1.0))), 0.0), arr = max(n.y, 0.0);
    vec3 c = tono * (0.012 + 0.030 * arr) + mix(vec3(0.45, 0.62, 1.0), vec3(1.0), 0.3) * pow(cie, 1.6) * 0.16 * q.y + tono * (li * 0.20 + gr * 0.55) * exp(-t * 0.045); float bo = pow(1.0 - max(dot(n, -rd), 0.0), 3.0); c += tono * bo * 0.10; return vec4(mix(ci * 0.6 + vec3(0.010, 0.012, 0.034), c, exp(-t * t * 0.0011)), 1.0);
  }`, { tRed: { value: tRed } });

/** A city at night: every window, somebody working. q.x how far the cold ones have got (from the middle out), q.y its light. */
const ciudad = T('ciudad', 1, /* glsl */ `
  float alto(vec2 c) { float a = hv(vec3(c, 3.0)), lej = length(c - vec2(0.0, -26.0)); return 0.35 + 1.3 * a + 6.5 * pow(hv(vec3(c, 11.0)), 5.0) * exp(-lej * lej * 0.0012) + 3.0 * exp(-lej * lej * 0.010) * a; }
  vec4 ciudad(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec3 fo = mix(vec3(0.050, 0.030, 0.040), vec3(0.003, 0.004, 0.012), ss(-0.02, 0.42, rd.y)) + mix(vec3(0.16, 0.07, 0.03), vec3(0.04, 0.09, 0.18), ss(10.0, 60.0, q.x)) * exp(-abs(rd.y) * 14.0) * 0.6; fo += vec3(0.8) * astros(rd, 90.0, 3.0, uPix) * ss(0.05, 0.4, rd.y) * 0.5;
    vec2 c = floor(ro.xz), st = sign(rd.xz), dl = abs(1.0 / (rd.xz + vec2(1e-6))), td = (st * (c - ro.xz) + st * 0.5 + 0.5) * dl; float t = 0.0; vec3 res = fo; bool hit = false; float tp = ro.y / max(-rd.y, 1e-5);
    if (ro.y > 9.0 && rd.y < 0.0) { t = (ro.y - 9.0) / -rd.y; vec2 p = ro.xz + rd.xz * t; c = floor(p); td = t + (st * (c - p) + st * 0.5 + 0.5) * dl; }
    for (int i = 0; i < 90; i++) {
      float ts = min(td.x, td.y); bool av = mod(c.x, 6.0) < 0.5 || mod(c.y, 9.0) < 0.5;
      if (!av) { float H = alto(c), m = 0.10 + 0.12 * hv(vec3(c, 21.0)); vec3 A = vec3(c.x + m, 0.0, c.y + m), B = vec3(c.x + 1.0 - m, H, c.y + 1.0 - m), iv = 1.0 / (rd + vec3(1e-6)), a1 = (A - ro) * iv, a2 = (B - ro) * iv, mn = min(a1, a2), mx = max(a1, a2); float ta = max(max(mn.x, mn.y), mn.z), tb = min(min(mx.x, mx.y), mx.z);
        if (ta < tb && ta > 0.0) { vec3 p = ro + rd * ta; res = vec3(0.004, 0.005, 0.010);
          if (mn.y < ta - 1e-4) { bool lx = mn.x > mn.z; vec2 u = vec2(lx ? p.z : p.x, p.y), es = vec2(0.075 + 0.03 * hv(vec3(c, 5.0)), 0.095), g = u / es, ce = floor(g), f = fract(g); float px = uPix * ta / max(abs(lx ? rd.x : rd.z), 0.15) / 0.08, az = hv(vec3(ce, c.x * 31.0 + c.y * 7.0 + (lx ? 3.0 : 0.0))), pren = step(0.52 + 0.22 * hv(vec3(c, 41.0)), az), v = mix(ss(0.10, 0.20, f.x) * ss(0.92, 0.82, f.x) * ss(0.16, 0.28, f.y) * ss(0.90, 0.78, f.y), 0.45, ss(0.35, 1.1, px)); float d = length(c + 0.5 - vec2(0.0, -26.0)) + 14.0 * hv(vec3(ce, 77.0 + c.x + c.y * 3.0)), fr = ss(d, d + 0.8, q.x), av2 = onda2(q.x - d - 0.5, 0.7); vec3 cal = mix(vec3(1.0, 0.55, 0.22), vec3(1.0, 0.80, 0.52), hv(vec3(ce, 8.0))), k = mix(cal, vec3(0.42, 0.74, 1.0), fr);
            res += k * pren * v * (0.25 + 1.3 * pow(hv(vec3(ce, 51.0)), 3.0)) * (1.0 + 0.4 * fr) + vec3(0.9, 0.96, 1.0) * av2 * v * pren * 1.0; res += cal * exp(-p.y * 3.0) * 0.045; }
          else res += vec3(0.010, 0.012, 0.020); if (H > 4.6) res += vec3(1.0, 0.10, 0.05) * exp(-dot(p - vec3(c.x + 0.5, H, c.y + 0.5), p - vec3(c.x + 0.5, H, c.y + 0.5)) * 90.0) * (0.5 + 0.5 * sin(uT * 2.2 + c.x)) * 2.0;
          t = ta; hit = true; break; } }
      if (rd.y < 0.0 && ts > tp) { vec3 p = ro + rd * tp; vec2 u = abs(fract(p.xz) - 0.5); float ca = ss(0.36, 0.5, max(u.x, u.y)), au = step(0.80, hv(vec3(floor(p.xz * 9.0), floor(uT * 3.0) * 0.0 + 4.0))) * (0.5 + 0.5 * sin(uT * 2.0 + p.x * 3.0 + p.z * 3.0)); res = vec3(1.0, 0.52, 0.20) * (0.018 + 0.11 * ca + (av ? 0.16 + 0.55 * au : 0.0)); t = tp; hit = true; break; }
      if (td.x < td.y) { td.x += dl.x; c.x += st.x; } else { td.y += dl.y; c.y += st.y; } t = ts; if (t > 85.0 || (rd.y > 0.0 && ro.y + rd.y * t > 9.0)) break;
    }
    return vec4(mix(fo, res, hit ? exp(-t * t * 0.00055) : 0.0) * q.y, 1.0);
  }`.replace('float alto(', 'float onda2(float x, float w) { return exp(-x * x / (w * w)); }\n  float alto('));

/** A million copies: eyes without end. q.x how far they have turned to you, q.y what one learns and all know (0…1 crossing them), q.z their light. */
const millon = T('millon', 0.5, /* glsl */ `${IRIS}
  vec4 millon(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec3 c = floor(ro), st = sign(rd), dl = abs(1.0 / (rd + vec3(1e-6))), td = (st * (c - ro) + st * 0.5 + 0.5) * dl, col = vec3(0.0); float cov = 0.0;
    for (int i = 0; i < 58; i++) {
      vec3 o = c + 0.5; const float R = 0.30; vec3 v = ro - o; float B = dot(v, rd), D = B * B - dot(v, v) + R * R, dc = length(v);
      if (D > 0.0 && dc > 0.62) { float t = -B - sqrt(D); if (t > 0.0) { vec3 n = (v + rd * t) / R, al = nrm(esf(vec2(hv(c + 3.0), hv(c + 9.0)))), mi = nrm(ro + vec3(z.xy, 0.0) - o); float gi = ss(dc, dc + 1.6, q.x + 1.2 * hv(c + 21.0)); vec3 g = nrm(mix(al + vec3(0.0, 0.0, 0.001), mi, gi)); float w = acos(clamp(dot(n, g), -1.0, 1.0)), px = uPix * t / R; vec3 k = vec3(0.0016, 0.0022, 0.0040) + vec3(0.10, 0.16, 0.30) * pow(1.0 - max(dot(n, -rd), 0.0), 4.0) * 0.5;
            vec3 X = nrm(cross(g, vec3(0.1, 1.0, 0.05))), Y = cross(g, X); vec2 u = vec2(dot(n, X), dot(n, Y)); float r = sin(min(w, 1.57)) / 0.80; if (w < 0.93 && r < 1.0) { float pu = 0.34 + 0.05 * sin(uT * 0.7 + hv(c) * 6.0) - 0.06 * gi, s = ss(pu - px * 1.4, pu + px * 1.4, r) * ss(1.0, 1.0 - px * 2.0 - 0.02, r); vec3 f = px < 0.030 ? fibras(u / 0.80, pu, 1.0, px * 1.5) : vec3(0.22, 0.44, 0.85) * (0.30 + 0.5 * onda(r - 0.55, 0.22)); float lo = onda(fract(q.y) * 34.0 - dc, 1.8) * step(0.001, q.y); k = mix(k, f * (0.32 + 0.75 * gi) + mix(ORO2, vec3(1.0), 0.15) * lo * 0.32 * (0.3 + 1.2 * onda(r - 0.6, 0.2)), s); }
            vec3 h = nrm(nrm(vec3(-0.5, 0.8, 0.5)) - rd); k += vec3(0.8, 0.9, 1.0) * pow(max(dot(n, h), 0.0), 140.0) * 0.6; float ed = ss(0.0, px * 2.5, sqrt(D) / R); k *= exp(-t * 0.075); col = k * ed; cov = 1.0; break; } }
      if (td.x < td.y && td.x < td.z) { td.x += dl.x; c.x += st.x; } else if (td.y < td.z) { td.y += dl.y; c.y += st.y; } else { td.z += dl.z; c.z += st.z; }
    }
    vec3 fo = vec3(0.006, 0.011, 0.024); return vec4((cov > 0.5 ? col : fo) * q.z, 1.0);
  }`.replace('vec4 millon(', 'const vec3 ORO2 = vec3(1.0, 0.70, 0.30);\n  vec4 millon('));

/** A storm over the sea, and one drop of it, near. q.x the lightning, q.y the drop, q.z how far the rain has fallen (when it stops, the sea stops with it), q.w how fast it falls. */
const gota = T('gota', 0.5, /* glsl */ `
  float onda3(float x, float w) { return exp(-x * x / (w * w)); }
  /** A crooked line: straight pieces, and smaller ones in them. */
  float quiebra(float y, float se) { float o = 0.0, a = 0.11, f = 5.0; for (int i = 0; i < 5; i++) { float g = y * f + se * 7.3, c = floor(g); o += a * (mix(hv(vec3(c, se, float(i))), hv(vec3(c + 1.0, se, float(i))), g - c) - 0.5); a *= 0.52; f *= 2.1; } return o; }
  /** The bolt, on the far sky: one trunk down to the sea and its branches. an: how thick (thin on the sky, wide on the water). */
  float rayo(vec3 d, float an) {
    if (d.z > -0.05) return 0.0; vec2 u = vec2(d.x / -d.z - 0.16, d.y / -d.z); if (u.y < -0.01 || u.y > 1.2) return 0.0; float x = quiebra(u.y, 3.0) + 0.10 * u.y, e = abs(u.x - x), l = an / (e + an * 0.35) * exp(-e * 16.0) * 0.40 + exp(-e * 30.0) * 0.03;
    for (int i = 0; i < 7; i++) { float fi = float(i), y0 = 0.86 - 0.105 * fi, la = (0.42 - 0.03 * fi) * (0.55 + 0.7 * hv(vec3(fi, 5.0, 1.0))), w = (y0 - u.y) / la; if (w < 0.0 || w > 1.0) continue; float lado = i % 2 == 0 ? -1.0 : 1.0, xr = quiebra(y0, 3.0) + 0.10 * y0 + lado * (y0 - u.y) * (0.55 + 0.75 * hv(vec3(fi, 9.0, 2.0))) + (quiebra(u.y, 11.0 + fi) - quiebra(y0, 11.0 + fi)) * 0.8; e = abs(u.x - xr); l += an * 0.5 * (1.0 - w) / (e + an * 0.5) * exp(-e * 22.0) * 0.30; }
    return l * ss(1.2, 0.75, u.y);
  }
  /** The clouds: a low ceiling that goes away to the horizon, a clearing far off, and the light of the bolt inside them. */
  vec3 cielo3(vec3 d, float bo, float an) {
    float y = max(d.y, 0.0); vec2 v = d.xz / (y + 0.16); vec3 w = vec3(v * 0.85, uQ.z * 0.0016); float a = fbm(w + 1.7), n = fbm(w * 1.7 + vec3(a * 2.2, a * 1.4, 3.0)), m = fbm(w * 4.3 + vec3(n * 2.0, 5.0, a * 2.0)), nu = n * 0.72 + m * 0.28, bulto = mix(ss(0.30, 0.70, nu), 0.45, exp(-y * 16.0)); nu = mix(nu, 0.45, exp(-y * 16.0));
    float cl = exp(-pow((d.x / max(-d.z, 0.1) + 0.30) * 1.25, 2.0)) * step(d.z, 0.0), hor = exp(-y * 7.0);
    vec3 c = mix(vec3(0.010, 0.015, 0.032), vec3(0.055, 0.078, 0.140), bulto * bulto) * (0.45 + 0.55 * exp(-y * 1.6)); c += mix(vec3(0.07, 0.11, 0.20), vec3(0.24, 0.27, 0.36), cl) * hor * (0.18 + 0.60 * cl) * (0.55 + 0.75 * bulto);
    vec2 r = vec2(d.x / max(-d.z, 0.12) - 0.20, (d.y - 0.42) * 1.1); float ce = exp(-dot(r, r) * 3.2) * step(d.z, 0.0) + 0.10; c += mix(vec3(0.20, 0.26, 0.55), vec3(0.62, 0.72, 1.0), bulto) * ce * bo * (0.02 + 0.62 * bulto * bulto * nu); return c + vec3(0.80, 0.87, 1.0) * rayo(d, an) * bo * ss(0.30, 1.0, bo) * 5.8;
  }
  /** The sea's height; px: how wide a pixel is there (what is smaller than that is not drawn). */
  float ola(vec2 p, float px) {
    float T = uQ.z * 0.085, h = 0.0, k = 0.085, f = 0.62; vec2 d = vec2(0.45, 0.89);
    for (int i = 0; i < 8; i++) { float fi = float(i), v = dot(p, d) * f + T * sqrt(f) * 1.7 + fi * 2.1 + 1.2 * n3(vec3(p * f * 0.32, fi * 3.0)); h += k * (exp(sin(v) - 1.0) * 1.5 - 0.7) * ss(2.2, 0.6, f * px); d = mat2(0.62, -0.785, 0.785, 0.62) * d; d = nrm(vec3(d + vec2(0.10, 0.34), 0.0)).xy; f *= 1.68; k *= 0.56; }
    return h; }
  /** Where the rain has touched it: rings that open, and stay when it stays. */
  vec2 anillos(vec2 p, float px) { vec2 g = vec2(0.0); for (int l = 0; l < 3; l++) { float e = 0.42 + 0.21 * float(l), se = float(l) * 13.0; vec2 q = p + float(l) * 3.7, c = floor(q / e); float az = hv(vec3(c, se)), T = uQ.z * 0.075 + az * 7.0, f = fract(T); vec2 o = (c + 0.32 + 0.36 * vec2(hv(vec3(c, floor(T) + se + 20.0)), hv(vec3(c, floor(T) + se + 60.0)))) * e - q; float r = length(o), R = f * e * 0.32, an = 0.012 + 0.006 * f; g += o / max(r, 1e-3) * sin(clamp((r - R) / an, -3.1416, 3.1416)) * (1.0 - f) * (1.0 - f) * ss(0.035, 0.008, px); } return g * 0.55; }
  vec3 lejos3(vec3 d, float bo) { float x = d.x / max(-d.z, 0.1), cl = exp(-pow((x + 0.30) * 1.25, 2.0)) * step(d.z, 0.0); return vec3(0.026, 0.036, 0.066) + mix(vec3(0.07, 0.11, 0.20), vec3(0.24, 0.27, 0.36), cl) * (0.18 + 0.60 * cl) * 0.89 + vec3(0.20, 0.26, 0.50) * bo * (0.03 + 0.16 * exp(-pow((x - 0.18) * 2.0, 2.0)) * step(d.z, 0.0)); }
  /** The rain that falls: thin lines of light, at five distances. */
  float cae(vec3 d, float ve) {
    float s = 0.0, an = atan(d.x, -d.z); for (int i = 0; i < 5; i++) { float fi = float(i), D = 1.3 + 1.25 * fi, x = an * D * 9.0 + fi * 5.3, col = floor(x), az = hv(vec3(col, fi, 3.0)), y = d.y / max(length(d.xz), 0.2) * D / 2.6 + (uQ.z * (0.85 + 0.3 * az)) / 2.6 + az * 17.0, ce = floor(y), w = hv(vec3(col, ce, fi + 9.0)), la = 0.05 + 0.24 * ve * (0.6 + 0.6 * az), v = (y - ce - 0.5) / la, px = max(uPix * D * 9.0, 0.010 + 0.008 * w), u = abs(x - col - 0.25 - 0.5 * hv(vec3(col, ce, fi + 31.0)));
      s += step(0.42, w) * ss(px * 1.6, 0.0, u) * ss(1.0, 0.0, abs(v)) * (0.35 + 0.65 * w) * exp(-fi * 0.28) * min(1.0, (0.010 + 0.008 * w) / px + 0.35); }
    return s; }
  vec4 gota(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    // One ray, whatever it goes through: first the drop, then the sea, and at the end the sky (so there is only one sky to work out).
    vec3 o = ro, d = rd, mas = vec3(0.0); float por = 1.0, bo = q.x, fino = max(0.0022, uPix * 1.3), pix = uPix; vec2 k = choca(ro, rd, 1.0);
    if (k.x < k.y && k.x > 0.0 && q.y > 0.001) {
      vec3 s = ro + rd * k.x, n = nrm(s + 0.010 * flujo(s * 2.2)), r1 = refract(rd, n, mix(1.0, 0.75, q.y)); float t = -2.0 * dot(n, r1); vec3 p2 = n + r1 * t, r2 = refract(r1, -p2, mix(1.0, 1.333, q.y)); if (dot(r2, r2) < 0.1) r2 = reflect(r1, -p2); float mu = max(dot(n, -rd), 0.0), fr = pow(1.0 - mu, 4.0); vec3 re = reflect(rd, n);
      por = mix(1.0, 1.3 * (1.0 - fr) * ss(0.0, 0.32, mu), q.y); mas = (lejos3(re, bo) * (0.02 + fr) * (0.55 + 0.45 * ss(-0.2, 0.6, re.y)) + vec3(0.85, 0.92, 1.0) * pow(max(dot(re, nrm(vec3(-0.5, 0.8, 0.45))), 0.0), 900.0) * 2.6) * q.y; o = p2; d = nrm(r2); fino = 0.006; pix *= 1.8; }
    vec3 agua = vec3(0.0); float espejo = 1.0, bru = 1.0; vec3 lj = lejos3(d, bo);
    if (d.y < -0.0004) {
      float t = min((-2.0 - o.y) / d.y, 400.0); vec2 p = (o + d * t).xz; float px = t * pix / max(-d.y, 0.02) * 0.5, e = max(0.012, px * 0.7), h = ola(p, px); vec2 g = vec2(ola(p + vec2(e, 0.0), px) - h, ola(p + vec2(0.0, e), px) - h) / e; g += anillos(p, t * pix); vec3 n = nrm(vec3(-g.x, 1.0, -g.y)); n = nrm(mix(n, vec3(0.0, 1.0, 0.0), 0.75 * ss(12.0, 90.0, t)));
      espejo = (0.03 + 0.97 * pow(1.0 - max(dot(n, -d), 0.0), 5.0)) * 1.15; bru = exp(-t * 0.018); agua = vec3(0.004, 0.010, 0.016) * (1.0 + 2.0 * bo) + vec3(0.010, 0.030, 0.036) * ss(-0.02, 0.12, h) * (0.5 + 1.8 * bo); d = reflect(d, n); d.y = abs(d.y) + 0.004; d = nrm(d); fino = 0.030; }
    d.y = max(d.y, 0.0); vec3 c = mix(lj, cielo3(d, bo, fino) * espejo + agua, bru); c = c * por + mas; if (q.w > 0.004) c += vec3(0.50, 0.62, 0.86) * (0.34 + 0.5 * bo) * cae(rd, q.w) * ss(0.004, 0.09, q.w); return vec4(c, 1.0);
  }`);

/** A lagoon at night. q.x where the boat is on its circle (angle), q.y how strong its trail is, q.z the radius. */
const laguna = T('laguna', 1.5, /* glsl */ `
  float onda3(float x, float w) { return exp(-x * x / (w * w)); }
  float ola(vec2 p) { float h = 0.0; vec2 d = vec2(1.0, 0.25); float f = 0.75, k = 0.055; for (int i = 0; i < 5; i++) { h += k * sin(dot(p, d) * f + uT * (0.42 + 0.23 * float(i)) + 1.5 * sin(dot(p, d.yx) * f * 0.37)); d = mat2(0.72, -0.69, 0.69, 0.72) * d; f *= 1.72; k *= 0.52; } h += 0.012 * (n3(vec3(p * 5.0, uT * 0.5)) - 0.5) + 0.006 * (n3(vec3(p * 13.0, uT * 0.8)) - 0.5);
    float r = length(p), an = mod(uQ.x - atan(p.y, p.x), TAU), ed = an * uQ.z; h += 0.030 * uQ.y * sin(abs(r - uQ.z) * 9.0 - ed * 1.4) * exp(-abs(r - uQ.z) * (3.4 / (0.25 + ed * 0.16))) * exp(-ed * 0.10); return h; }
  vec3 techo(vec3 r) { vec3 v = r; v.xy *= rot(0.5); float ba = exp(-pow(v.x / 0.30, 2.0)); vec3 c = mix(vec3(0.020, 0.026, 0.050), vec3(0.003, 0.004, 0.012), ss(0.0, 0.5, r.y)) + vec3(0.30, 0.34, 0.62) * ba * 0.20 * pow(fbm(v * 5.0 + 3.0), 3.0); return c + vec3(1.0, 0.9, 0.8) * (astros(r, 60.0, 0.0, uPix * 1.2) + astros(r, 120.0, 5.0, uPix * 1.2) * (0.2 + ba)) * 1.0; }
  vec4 laguna(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec4 sale = vec4(0.0, 0.0, 0.0, 1.0); if (rd.y > -0.002) sale.rgb = techo(rd); else {
    float t = -ro.y / rd.y; for (int i = 0; i < 4; i++) { vec3 p = ro + rd * t; t += (p.y - ola(p.xz)) / max(-rd.y, 0.10) * 0.72; } t = max(t, 0.05); vec3 p = ro + rd * t; vec2 e = vec2(max(0.010, t * uPix * 1.6), 0.0); float h = ola(p.xz); vec3 n = nrm(vec3(h - ola(p.xz + e.xy), e.x, h - ola(p.xz + e.yx))); n = nrm(mix(n, vec3(0.0, 1.0, 0.0), ss(8.0, 60.0, t) * 0.8)); vec3 r = reflect(rd, n); r.y = abs(r.y) + 0.01; r = nrm(r); float fr = 0.03 + 0.97 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
    vec3 c = techo(r) * fr * 1.6 + vec3(0.001, 0.004, 0.008); float R = length(p.xz), an = mod(q.x - atan(p.z, p.x), TAU), ed = an * q.z; vec3 bo = vec3(cos(q.x) * q.z, 0.16, sin(q.x) * q.z), l = bo - p; float d = length(l); l /= d;
    // Its light on the water, and the circles it leaves: whole ones, thin, one inside another (a trail with a head would be a body).
    c += vec3(1.0, 0.72, 0.42) * (pow(max(dot(r, l), 0.0), 60.0) * 2.4 + 0.05 * max(dot(n, l), 0.0)) / (0.5 + d * d * 0.5); c += vec3(0.55, 0.75, 1.0) * (onda3(fract(length(ro.xz - rd.xz * ro.y / rd.y) / 0.42 + 0.05) - 0.5, max(0.060, t * uPix * 3.0)) * onda3(R - q.z, 1.25) * (0.07 + 0.17 * exp(-min(ed, 15.7 - ed) * 0.35)) + 0.020 * onda3(R - q.z, 1.6)) * q.y;
    sale.rgb = mix(c, vec3(0.020, 0.026, 0.050), 1.0 - exp(-t * 0.02)); }
    return sale;
  }`);

/** The edge: a light that nobody sees over. q.x how near. */
const horizonte = T('horizonte', 0.32, /* glsl */ `
  vec4 horizonte(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    float y = rd.y + 0.010 * (rd.x * rd.x), an = 0.004 + 0.11 * q.x * q.x; vec3 c = mix(vec3(0.004, 0.007, 0.020), vec3(0.020, 0.030, 0.070), exp(-abs(y) * 5.0)); float lu = exp(-abs(y) / an) * (0.35 + 1.0 * q.x) + exp(-abs(y) * 9.0) * 0.16 * (0.3 + q.x), ra = 0.5 + 0.5 * n3(vec3(rd.x * 18.0, uT * 0.12, 3.0)); if (y > 0.0) lu += exp(-y * (3.6 - 2.0 * q.x)) * 0.13 * ra * (0.3 + q.x); c += mix(vec3(0.60, 0.78, 1.0), vec3(1.0, 0.97, 0.92), sat(lu)) * lu;
    if (y < -0.0005) { float t = ro.y / max(-rd.y, 1e-4); vec2 p = (ro + rd * t).xz; vec2 g = abs(fract(p * 0.5) - 0.5) / max(fwidth(p * 0.5), 1e-4); float lx = 1.0 - ss(0.2, 1.4, min(g.x, 1e3)), lz = 1.0 - ss(0.2, 1.4, min(g.y, 1e3)); c += vec3(0.42, 0.66, 1.0) * (lx + lz * 0.7) * exp(-t * 0.035) * 0.22 + vec3(0.7, 0.85, 1.0) * exp(-abs(rd.x) * 5.0) * exp(y * 5.0) * 0.20 * q.x; }
    return vec4(c, 1.0);
  }`);

/** A storm cloud, whole: the moon on its back, flashes inside. q.x how strong the flashes, q.y calm (a light of someone's inside), q.z how cold. */
const nube = T('nube', 0.20, /* glsl */ `${NUBE}
  float espesor(vec3 p, bool fino) {
    float e = 0.0; for (int i = 0; i < 10; i++) { vec4 k = cumulo(i); vec3 d = (p - k.xyz) / k.w; e = max(e, 1.0 - dot(d, d) * 0.55) + 0.12 * max(1.0 - dot(d, d), 0.0); }
    if (e <= 0.0) return 0.0; vec3 w = p + vec3(uT * 0.010, 0.0, 0.0); float r = n3(w * 3.1) * 0.50 + n3(w * 6.7 + 7.1) * 0.28; if (fino) r += n3(w * 14.0 + 3.7) * 0.15 + n3(w * 31.0 + 1.3) * 0.07; else r += 0.11;
    return max(min(e, 0.95) * 1.05 - r * 1.75 + 0.22, 0.0) * ss(-0.52, -0.40, p.y + 0.05 * (r - 0.5));
  }
  vec4 nube(vec3 ro, vec3 rd, float b, vec4 q, vec4 z) {
    vec3 m = 1.0 / (rd + vec3(1e-5)), c0 = vec3(0.0, 0.22, 0.0), n0 = m * (ro - c0), k = abs(m) * vec3(1.80, 0.90, 0.82); float A = max(max(-n0.x - k.x, -n0.y - k.y), -n0.z - k.z), B = min(min(-n0.x + k.x, -n0.y + k.y), -n0.z + k.z); A = max(A, 0.0); if (B <= A) return vec4(0.0);
    vec4 R[5]; for (int i = 0; i < 5; i++) R[i] = relampago(i, uT);
    vec3 luna = nrm(vec3(-0.55, 0.75, 0.35)), som = mix(vec3(0.20, 0.10, 0.17), vec3(0.08, 0.13, 0.17), q.z), pla = mix(vec3(0.95, 0.72, 0.74), vec3(0.62, 0.86, 0.95), q.z), cla = mix(vec3(1.0, 0.80, 0.56), vec3(0.82, 0.94, 1.0), q.z), c = vec3(0.0); float T = 1.0, paso = (B - A) / 44.0, t = A + paso * hv(vec3(gl_FragCoord.xy, 3.0));
    for (int j = 0; j < 44; j++) { if (T < 0.02) break; vec3 p = ro + rd * t; t += paso; float d = espesor(p, true); if (d < 0.004) continue;
      float s1 = espesor(p + luna * 0.13, false) + 1.4 * espesor(p + luna * 0.34, false), lu = exp(-s1 * 3.6), al = ss(-0.5, 0.9, p.y); vec3 l = som * (0.10 + 0.34 * al) + pla * lu * (0.14 + 0.50 * al) * (1.0 + 0.7 * q.y) * (1.0 - 0.35 * q.y);
      for (int i = 0; i < 5; i++) { vec3 v = p - R[i].xyz; float g = dot(v, v); l += mix(cla, som * 3.4, ss(0.05, 0.75, g)) * R[i].w * q.x * 0.40 * exp(-g * 2.0) / (0.16 + 3.6 * g); }
      vec3 v = p - vec3(0.0, 0.12, 0.0); float g = dot(v, v); l += TU * 0.20 * q.y * exp(-g * 2.2) / (0.16 + 3.0 * g);
      float o = 1.0 - exp(-d * paso * 24.0 * (1.0 - 0.55 * q.y * exp(-dot(v.xy, v.xy) * 7.0))); c += l * o * T; T *= 1.0 - o; }
    return vec4(c, 1.0 - T);
  }`);

export const TELONES: Telon[] = [ojo, cordillera, ciudad, millon, gota, laguna, horizonte, nube];
