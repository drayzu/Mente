// The README's cards, made by the piece itself (headless Chrome, dev server on) and ffmpeg:
//   node tools/readme.mjs cover fly eye words branches still swap descendants
// Each: a clip on one side and, on the other, its count of connections, title and line; dark and light.
// Leaves media/<name>-<theme>.avif (1840 px, 30 per second) and .webp (920 px, 15 per second).
import { abrir } from './cromo.mjs';
import { execFile } from 'node:child_process';
import { rmSync, statSync } from 'node:fs';
import { promisify } from 'node:util';
const correr = promisify(execFile);
// name: [from, to (beats), seconds, count, power, unit, title, line]. (The cover: only the clip, under its title.)
const T = {
  cover: [7.6, 37, 13, '', '', '', 'Mente', 'Who is watching?'],
  fly: [107, 122, 5.5, '139 255', '', 'neurons', 'The brain of a fly', 'It is less than a millimetre wide. With it, a fly takes flight, finds food and dodges your hand.'],
  eye: [219, 246, 6, '21 793', '', 'connections', 'No one told it how', 'It draws an eye. No one explained what an eye is. It was only told, millions of times, how wrong it was.'],
  words: [296, 322, 6, '16 000', '', 'words', 'A galaxy of meaning', 'Each one in its place. No one put them in order. They ordered themselves, out of so much reading.'],
  branches: [471.5, 497, 6, '10', '14', 'connections', 'Six hundred million years', 'Perhaps thinking was invented only once. Almost everything that thinks on Earth comes from here.'],
  still: [628, 648, 5.5, '10', '22', 'connections', 'The rain stops', 'For a mind like that, the rain would hang in the air. One day of yours, three thousand years of its own.'],
  swap: [887.5, 912, 6, '10', '14', 'connections', 'One by one', 'Your neurons are swapped for others that do the same. Are you still there?'],
  descendants: [990.8, 1000.5, 6, '?', '', '', 'Descendants', 'Whatever comes to fill this galaxy may not have your body. But it will carry your words.'],
};
const ORDEN = Object.keys(T).slice(1), FPS = 30, FUNDE = 18, W = 1840;
const cuales = process.argv.slice(2);
const c = await abrir({ port: Number(process.env.PUERTO ?? 10361) });
await c.ir('index.html?debug&lang=en&cap=1840x1150', 300); await c.evaluar('viaje.listo()');
// The page draws each card whole: clip, feather, words.
const PINTOR = `(() => {
  const W = 1840, lz = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const pluma = (w, h, p, d) => { const o = lz(w, h), x = o.getContext('2d'), im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = Math.abs(i / w * 2 - 1), v = Math.abs(j / h * 2 - 1), t = Math.min(1, Math.max(0, ((u ** p + v ** p) ** (1 / p) - d) / (1 - d))); im.data[(j * w + i) * 4 + 3] = 255 * (1 - t * t * (3 - 2 * t)); } x.putImageData(im, 0, 0); return o; };
  const partir = (x, s, w) => { const o = []; let l = ''; for (const p of s.split(' ')) { const q = l ? l + ' ' + p : p; if (x.measureText(q).width > w && l) { o.push(l); l = p; } else l = q; } return [...o, l]; };
  window.tarjeta = async (n, [a, b, seg, cu, pot, uni, tit, lin], izq) => {
    const N = Math.round(seg * ${FPS}), F = ${FUNDE}, tapa = n === 'cover', cw = tapa ? W : 1112, ch = tapa ? 1035 : 625, H = tapa ? 330 + ch : 690, cx = tapa || izq ? 0 : W - cw, cy = tapa ? 330 : (H - ch) / 2, m = pluma(cw, ch, 3, tapa ? 0.72 : 0.6), y0 = (1150 - 1035) / 2;
    const uno = (k) => { const o = lz(cw, ch), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(viaje.foto(a + (b - a) * k / (N - 1), 60 + k / ${FPS}, false), 0, y0, W, 1035, 0, 0, cw, ch); return o; };
    for (let k = 0; k < 6; k++) viaje.foto(a, 60 - (6 - k) / ${FPS}, false);
    const cabeza = []; const pinta = async (o, k) => { for (const tema of ['dark', 'light']) {
      const os = tema === 'dark', q = lz(W, H), x = q.getContext('2d'), tinta = os ? '236,231,219' : '31,29,26'; x.fillStyle = os ? '#0d1117' : '#fff'; x.fillRect(0, 0, W, H);
      if (os) { const f = lz(cw, ch), y = f.getContext('2d'); y.drawImage(o, 0, 0); y.globalCompositeOperation = 'destination-in'; y.drawImage(m, 0, 0); x.globalCompositeOperation = 'screen'; x.drawImage(f, cx, cy); x.globalCompositeOperation = 'source-over'; }
      else { x.save(); x.beginPath(); x.roundRect(cx, cy, cw, ch, 42); x.clip(); x.drawImage(o, cx, cy); x.restore(); }
      x.textBaseline = 'alphabetic';
      if (tapa) { x.textAlign = 'center'; x.fillStyle = 'rgb(' + tinta + ')'; x.font = '196px "Instrument Serif"'; x.fillText(tit, W / 2, 205); x.font = 'italic 46px "Instrument Serif"'; x.fillStyle = 'rgba(' + tinta + ',.7)'; x.fillText(lin, W / 2, 285); }
      else { const tx = izq ? 1131 : 58, an = 620; x.font = '96px "Instrument Serif"'; const tl = partir(x, tit, an); x.font = 'italic 50px "Instrument Serif"'; const ll = partir(x, lin, an); let y = (H - (84 + 98 * tl.length + 26 + 60 * ll.length)) / 2 + 36;
        x.fillStyle = os ? '#ffd180' : '#966818'; x.font = '42px "Geist Mono Variable"'; x.fillText(cu, tx, y); let z = tx + x.measureText(cu).width; if (pot) { x.font = '27px "Geist Mono Variable"'; x.fillText(pot, z + 2, y - 20); z += x.measureText(pot).width; } x.font = '42px "Geist Mono Variable"'; x.fillText(uni, z + 18, y);
        y += 100; x.fillStyle = 'rgb(' + tinta + ')'; x.font = '96px "Instrument Serif"'; for (const l of tl) { x.fillText(l, tx, y); y += 98; } y -= 12; x.fillStyle = 'rgba(' + tinta + ',.6)'; x.font = 'italic 50px "Instrument Serif"'; for (const l of ll) { x.fillText(l, tx, y); y += 60; } }
      const d = await new Promise((r) => q.toBlob(r, 'image/jpeg', 0.96)); await fetch('/__guardar?f=capturas/readme/' + n + '-' + tema + '/' + String(k).padStart(4, '0') + '.jpg', { method: 'POST', body: d }); } };
    // Forwards, and its last frames fade into its first: no seam.
    for (let k = 0; k < N; k++) { const o = uno(k); if (k < F) { cabeza.push(o); continue; } if (k >= N - F) { const x = o.getContext('2d'), j = k - (N - F); x.globalAlpha = (j + 1) / (F + 1); x.drawImage(cabeza[j], 0, 0); } await pinta(o, k - F); }
    return N - F;
  };
})()`;
await c.evaluar(PINTOR);
for (const n of cuales) {
  for (const t of ['dark', 'light']) rmSync(`capturas/readme/${n}-${t}`, { recursive: true, force: true });
  const N = await c.evaluar(`tarjeta(${JSON.stringify(n)}, ${JSON.stringify(T[n])}, ${ORDEN.indexOf(n) % 2 === 0})`);
  for (const t of ['dark', 'light']) {
    const de = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `capturas/readme/${n}-${t}/%04d.jpg`], a = `media/${n}-${t}`;
    await Promise.all([
      correr('ffmpeg', [...de, '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-colorspace', 'bt709', '-color_range', 'tv', '-c:v', 'libsvtav1', '-preset', '6', '-crf', n === 'cover' ? '44' : '40', '-g', '600', '-loop', '0', `${a}.avif`]),
      correr('ffmpeg', [...de, '-vf', 'fps=15,scale=920:-2:flags=lanczos', '-c:v', 'libwebp_anim', '-quality', n === 'cover' ? '46' : '60', '-loop', '0', `${a}.webp`]),
    ]);
    console.log(`${a}: ${N} cuadros · avif ${(statSync(`${a}.avif`).size / 1e6).toFixed(2)} MB · webp ${(statSync(`${a}.webp`).size / 1e6).toFixed(2)} MB`);
  }
}
process.exit((await c.cerrar()) ? 1 : 0);
