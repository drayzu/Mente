import { smoothstep as ss } from './engine/math';
import { conexEn, MARCAS } from './guion';
import { ac, angosto, FONT, ink, oro } from './letra';
import { CAPITULOS, FRASES, ROTULOS, UI, YO, type Lang } from './textos';

/** Everything written over the film: the captions (after «Yo», word by word, as they are chosen), the title, the ladder of connections, the plate. */
type G = CanvasRenderingContext2D;

export function wrap(g: G, text: string, maxW: number) {
  const out: string[] = []; let l = '';
  for (const w of text.split(' ')) { const t = l ? `${l} ${w}` : w; if (g.measureText(t).width > maxW && l) { out.push(l); l = w; } else l = t; }
  if (l) out.push(l); return out;
}
const asoma = (P: number, a: number, b: number) => ss(a, a + 0.9, P) * (1 - ss(b - 0.7, b, P));

export interface Ficha { t: string; otras: string[] }
/** `{chosen|other|other}`: what it says, and what it was about to say. A chosen piece may be several words. */
export function fichas(texto: string): Ficha[] {
  const o: Ficha[] = [];
  for (const m of texto.matchAll(/(\S*)\{([^}]*)\}(\S*)|(\S+)/g)) { if (m[4]) { o.push({ t: m[4], otras: [] }); continue; } const [e, ...x] = m[2].split('|'); o.push({ t: m[1] + e + m[3], otras: x }); }
  return o;
}
export const limpio = (texto: string) => texto.replace(/\{([^|}]*)[^}]*\}/g, '$1');
interface Puesta extends Ficha { x: number; y: number; w: number }
function poner(g: G, fs: Ficha[], x0: number, y0: number, ancho: number, alto: number) {
  const e = g.measureText(' ').width, o: Puesta[] = []; let x = 0, l = 0;
  for (const f of fs) { const w = g.measureText(f.t).width; if (x + w > ancho && x > 0) { x = 0; l++; } o.push({ ...f, x: x0 + x, y: y0 + l * alto, w }); x += w + e; }
  return { o, lineas: l + 1 };
}

/** Said as it is chosen. d: when it starts; T: how long it takes. */
function elegir(g: G, u: number, ps: Puesta[], P: number, d: number, T: number, a: number, px: number, calma: boolean) {
  const pesos = ps.map((p) => (p.otras.length ? 3.2 : 1)), tot = pesos.reduce((x, y) => x + y, 0); let t = d;
  for (const [i, p] of ps.entries()) {
    const dura = (pesos[i] / tot) * T, sale = t + dura * (p.otras.length ? 0.72 : 0), e = calma ? ss(t, t + 0.2, P) : ss(sale, sale + 0.30, P), nueva = 1 - ss(0.4, 2.2, P - sale);
    if (p.otras.length && P > t && P < sale + 0.35 && !calma) {
      // It could have said any of these.
      p.otras.forEach((o, j) => { const k = ss(t + j * dura * 0.12, t + j * dura * 0.12 + 0.18, P) * (1 - ss(sale - 0.05, sale + 0.30, P)), dy = (j - (p.otras.length - 1) / 2) * px * 1.02; g.globalAlpha = a * k * (0.62 - 0.12 * j); g.fillStyle = oro(); g.fillText(o, p.x, p.y + dy); });
    }
    if (e > 0.01) { g.globalAlpha = a * e; const m = Math.round(255 - 19 * (1 - nueva)), v = Math.round(209 + 22 * (1 - nueva)), z = Math.round(128 + 76 * (1 - nueva)); g.fillStyle = `rgb(${m},${v},${z})`; g.shadowColor = nueva > 0.05 ? `rgba(255,170,60,${0.8 * nueva})` : 'rgba(0,0,0,0.9)'; g.fillText(p.t, p.x, p.y); g.shadowColor = 'rgba(0,0,0,0.9)'; }
    const sig = ps[i + 1]; if (P >= sale && P < t + dura && !calma) { g.globalAlpha = a * 0.9; g.fillStyle = oro(); g.beginPath(); g.arc(sig ? sig.x - 0 * u : p.x + p.w + 7 * u, (sig ?? p).y - px * 0.30, 1.9 * u, 0, 7); g.fill(); }
    t += dura;
  }
}

function velar(g: G, cx: number, cy: number, R: number, a: number) {
  if (a < 0.01) return; g.save(); g.globalAlpha = a; g.shadowBlur = 0; g.translate(cx, cy); g.scale(1, 0.32);
  const so = g.createRadialGradient(0, 0, 0, 0, 0, R); so.addColorStop(0, 'rgba(0,0,0,0.60)'); so.addColorStop(0.6, 'rgba(0,0,0,0.28)'); so.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = so; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
}

export interface Mundo { t: number; calma: boolean; lamina: number }

export function dibujar(g: G, u: number, W: number, H: number, P: number, lang: Lang, o: Mundo) {
  const L = lang === 'es' ? 0 : 1, chico = angosto(W, u), x = (chico ? 26 : 44) * u, ancho = chico ? W - 2 * x - 14 * u : 440 * u;
  const cap = CAPITULOS.filter(([d]) => P >= d).at(-1)![1][L], hay = ROTULOS.filter(([d, h]) => P > d && P < h), velo = Math.max(...hay.map(([d, h]) => asoma(P, d, h)), 0);
  g.save();
  if (velo > 0.01) {
    const R = 540 * u; g.save(); g.translate(x + 170 * u, H - 80 * u); g.scale(1.15, 0.60); const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(0,0,0,${0.72 * velo * (0.5 + 0.5 * Math.cos((Math.PI * i) / 8))})`);
    g.fillStyle = gr; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore();
  }
  g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 14 * u;
  for (const [d, h, n, t] of hay) {
    const a = asoma(P, d, h), al = 23 * u, px = 16 * u; g.font = FONT.sans(px);
    const { o: ps, lineas } = poner(g, fichas(t[L]), x, 0, ancho, al), y0 = H - (chico ? 84 : 78) * u - (lineas - 1) * al; for (const p of ps) p.y += y0;
    g.globalAlpha = a;
    if (cap) { g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = P > YO ? oro(0.95) : ac(0.95); g.fillText(cap.toUpperCase(), x, y0 - 70 * u); g.letterSpacing = '0px'; }
    g.font = FONT.italic(36 * u); { const m = g.measureText(n[L]).width, cabe = W - 2 * x; if (m > cabe) g.font = FONT.italic((36 * u * cabe) / m); } g.fillStyle = ink(); g.fillText(n[L], x, y0 - 30 * u);
    g.font = FONT.sans(px);
    if (P > YO) elegir(g, u, ps, P, d + 0.5, Math.min((h - d) * 0.62, ps.length * 0.20 + ps.filter((p) => p.otras.length).length * 0.6), a, px, o.calma);
    else { g.fillStyle = ink(0.9); for (const p of ps) { const l = Math.round((p.y - y0) / al); g.globalAlpha = a * ss(0.25 + l * 0.22, 1.1 + l * 0.22, P - d); g.fillText(p.t, p.x, p.y); } }
  }

  // ---- Alone, on the film.
  const libre = W - (chico ? 0 : 514 * u * o.lamina), cx = libre / 2;
  for (const [d, h, t, y, tam, modo = 'solo'] of FRASES) {
    if (P < d || P > h) continue;
    const px = Math.max(tam * (chico ? 0.74 : 1), 19) * u, a = asoma(P, d, h); g.font = FONT.italic(px); g.shadowBlur = 26 * u; velar(g, cx, H * y, (chico ? 300 : 460) * u, a);
    if (modo === 'duda') {
      // The last word is chosen too.
      const sale = 1 - ss(h - 1.1, h, P), [f, fin] = [t[L].slice(0, t[L].indexOf('{')).trim(), fichas(t[L].slice(t[L].indexOf('{')))[0]], w = g.measureText(`${f} `).width, wf = g.measureText(fin.t).width, x0 = cx - (w + wf) / 2; g.fillStyle = ink(0.97); g.globalAlpha = ss(d, d + 1.0, P) * sale; g.fillText(f, x0, H * y);
      const N = fin.otras.length, D0 = d + 1.7, dt = 1.15; fin.otras.forEach((s, j) => { const k = ss(D0 + j * dt, D0 + j * dt + 0.35, P) * (1 - ss(D0 + (j + 1) * dt - 0.30, D0 + (j + 1) * dt, P)); if (k < 0.01) return; g.globalAlpha = 0.52 * k; g.fillStyle = oro(); g.fillText(s, x0 + w, H * y); });
      const e = ss(D0 + N * dt + 0.5, D0 + N * dt + 1.5, P); if (e > 0.01) { g.globalAlpha = e * sale; g.fillStyle = oro(); g.shadowColor = 'rgba(255,170,60,0.7)'; g.fillText(fin.t, x0 + w, H * y); g.shadowColor = 'rgba(0,0,0,0.9)'; }
    } else { const ls = wrap(g, limpio(t[L]), libre * (chico ? 0.84 : 0.62)); g.textAlign = 'center'; g.fillStyle = modo === 'oro' ? oro() : ink(0.97); g.globalAlpha = a; ls.forEach((l, i) => g.fillText(l, cx, H * y + (i - (ls.length - 1) / 2) * px * 1.16)); g.textAlign = 'left'; }
  }
  g.restore();
}

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const potencia = (n: number) => `10${String(n).split('').map((d) => SUP[+d]).join('')}`;
/** The ladder of connections, at the right, in powers of ten: a fly, you, everybody. Above, nobody knows. */
export function escalera(g: G, u: number, W: number, H: number, P: number, lang: Lang, k: number) {
  if (k < 0.01) return;
  const chico = angosto(W, u), v = conexEn(P), x = W - (chico ? 13 : 40) * u, y0 = H * (chico ? 0.72 : 0.80), y1 = H * (chico ? 0.24 : 0.20), A = 3, B = 32, Y = (l: number) => y0 + ((l - A) / (B - A)) * (y1 - y0), y = Y(v), col = P > YO ? oro : ac;
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'right'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10 * u;
  for (let l = 4; l <= 30; l++) { const c = Math.abs(Y(l) - y); g.globalAlpha = k * (0.14 + 0.5 * Math.exp(-((c / (34 * u)) ** 2))) * (1 - ss(25, 31, l) * 0.8); g.fillStyle = ink(); const w = (l % 5 === 0 ? 9 : 5) * u; g.fillRect(x - w, Y(l) - 0.5 * u, w, Math.max(1, u)); }
  for (const [es, en, l, d] of MARCAS) { const e = ss(d - 0.4, d + 0.6, P), yy = Y(l), yo = es === 'tú'; if (e < 0.01) continue; g.globalAlpha = k * 0.85 * e; g.fillStyle = yo ? ac() : ink(); g.fillRect(x - 14 * u, yy - 0.8 * u, 14 * u, Math.max(1.4, 1.6 * u)); if (!chico && Math.abs(yy - y) > 17 * u) { g.font = FONT.italic(14 * u); g.globalAlpha = k * 0.75 * e; g.fillText(lang === 'es' ? es : en, x - 21 * u, yy); } }
  { const e = ss(556, 562, P); if (e > 0.01) { g.globalAlpha = k * (0.35 + 0.6 * ss(700, 716, P)) * e; g.fillStyle = ink(); g.font = FONT.italic((chico ? 19 : 26) * u); g.fillText('?', x - 2 * u, Y(32) - 6 * u); } }
  const gr = g.createLinearGradient(0, y, 0, y0); gr.addColorStop(0, col(0.95)); gr.addColorStop(1, col(0)); g.globalAlpha = k; g.fillStyle = gr; g.fillRect(x - 0.7 * u, y, Math.max(1, 1.4 * u), Math.max(0, y0 - y));
  g.shadowColor = col(1); g.shadowBlur = 16 * u; g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y, 3 * u, 0, 7); g.fill(); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10 * u;
  g.fillStyle = ink(); g.globalAlpha = k * (1 - ss(28, 30, v)); g.font = FONT.serif((chico ? 17 : 24) * u); g.fillText(potencia(Math.round(v)), x - (chico ? 12 : 26) * u, y); if (!chico) { g.font = FONT.mono(9 * u); g.letterSpacing = `${1.3 * u}px`; g.globalAlpha *= 0.6; g.fillText(UI[lang].conexiones.toUpperCase(), x - 25 * u, y + 18 * u); }
  g.restore();
}

/** What the hand can do, said once. */
export function pista(g: G, u: number, W: number, H: number, a: number, s: string, y = 46) {
  if (a < 0.01) return; g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; const w = g.measureText(s.toUpperCase()).width; if (w > W * 0.9) g.font = FONT.mono((10.5 * u * W * 0.9) / w); g.fillStyle = ink(0.85); g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 12 * u; g.fillText(s.toUpperCase(), W / 2, H - y * u); g.restore();
}

/** The title, in the dark of the pupil. */
export function titulo(g: G, u: number, W: number, H: number, P: number, lang: Lang) {
  const a = ss(15.0, 16.2, P) * (1 - ss(21.4, 22.8, P)); if (a < 0.01) return; const y = H * 0.49;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.globalAlpha = a; g.font = FONT.mono(10 * u); g.letterSpacing = `${3 * u}px`; g.fillStyle = ac(); g.fillText('HORIZONTES · 05', W / 2, y - 74 * u);
  g.font = FONT.serif(112 * u); g.fillStyle = ink(); g.letterSpacing = `${(1 - ss(15, 17.6, P)) * 20 * u}px`; g.fillText('Mente', W / 2, y + 18 * u); g.letterSpacing = '0px'; g.font = FONT.italic(26 * u); g.fillStyle = ink(0.86); g.globalAlpha = a * ss(16.2, 17.4, P); g.fillText(UI[lang].sub, W / 2, y + 60 * u); g.restore();
}

/** The sheet (key I). */
export function lamina(g: G, u: number, W: number, H: number, l: { titulo: string; parrafos: string[]; fuentes: string }, a: number, lang: Lang) {
  if (a <= 0.01) return;
  const chico = angosto(W, u), w = chico ? W - 48 * u : 440 * u, x = W - w - (chico ? 24 : 44) * u + (1 - a) * 30 * u;
  g.save(); g.globalAlpha = a; g.fillStyle = chico ? 'rgba(6,8,9,0.97)' : 'rgba(6,8,9,0.93)'; g.fillRect(x - 30 * u, 0, w + 90 * u, H); g.fillStyle = ink(0.18); g.fillRect(x - 30 * u, 0, Math.max(1, u), H);
  g.textBaseline = 'alphabetic'; g.font = FONT.mono(10.5 * u); g.letterSpacing = `${1.6 * u}px`; g.fillStyle = ac(); g.fillText(UI[lang].lamina.toUpperCase(), x, 96 * u); g.letterSpacing = '0px'; g.font = FONT.italic(34 * u); g.fillStyle = ink(); g.fillText(l.titulo, x, 140 * u);
  let z = 15; const alto = () => { g.font = FONT.sans(z * u); let y = 184 * u; for (const p of l.parrafos) y += wrap(g, p, w).length * z * 1.5 * u + z * 0.9 * u; g.font = FONT.sans(z * 0.8 * u); return y + wrap(g, l.fuentes, w).length * z * 1.2 * u + 20 * u; }; while (z > 9 && alto() > H - 30 * u) z -= 0.5;
  let y = 184 * u; g.font = FONT.sans(z * u); g.fillStyle = ink(0.86); for (const p of l.parrafos) { for (const s of wrap(g, p, w)) { g.fillText(s, x, y); y += z * 1.5 * u; } y += z * 0.9 * u; } g.font = FONT.sans(z * 0.8 * u); g.fillStyle = ink(0.55); for (const s of wrap(g, l.fuentes, w)) { g.fillText(s, x, y); y += z * 1.2 * u; }
  g.restore();
}
