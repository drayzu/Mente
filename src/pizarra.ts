import * as THREE from 'three';
import { h1 } from './azar';
import { ROTULOS, YO, type Lang } from './textos';

/** Words that are things in the place: everything you have read so far, when it turns out who wrote it; and what people say to a machine. */
const CORTESIAS = ['por favor', 'gracias', 'thank you', 'please', 'merci', 'obrigado', 'danke', 'grazie', 'por favor', 'gracias', 'спасибо', 'ありがとう', 'teşekkürler', 'gracias', 'bitte', 'tack', 'gracias', 'dziękuję', 'thanks', 'por favor', '谢谢', 'mahalo', 'gràcies', 'per favore'];
const COL = 1024, FILA = 128, N = 96, LADO = 2048;

export function crearPizarra(lang: Lang) {
  const leidas = ROTULOS.filter(([d]) => d < YO).map(([, , n, t]) => [n, t].map((x) => x[lang === 'es' ? 0 : 1]));
  const cv = document.createElement('canvas'); cv.width = cv.height = LADO;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const P = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), U = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), K = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  g.setAttribute('aP', P); g.setAttribute('aU', U); g.setAttribute('aK', K); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { tT: { value: tex } },
    vertexShader: /* glsl */ `attribute vec4 aP, aU; attribute float aK; varying vec2 v; varying float vK; void main() { vec4 c = viewMatrix * vec4(aP.xyz, 1.0); c.xy += position.xy * aP.w * vec2(aU.z / aU.w, 1.0); v = aU.xy + (position.xy * 0.5 + 0.5) * aU.zw; vK = aK * smoothstep(0.5, 1.6, -c.z); gl_Position = vK < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `uniform sampler2D tT; varying vec2 v; varying float vK; void main() { float a = texture2D(tT, v).a; gl_FragColor = vec4(vec3(1.0, 0.74, 0.38) * a * vK, 1.0); }`,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  }));
  m.frustumCulled = false; m.renderOrder = 3; m.visible = false;
  const uv = (x: number, y: number, w: number, h: number) => [x / LADO, 1 - (y + h) / LADO, w / LADO, h / LADO] as const;
  return {
    malla: m,
    /** (Once its letters are here.) */
    escribir() {
      const c = cv.getContext('2d')!; c.clearRect(0, 0, LADO, LADO); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      leidas.forEach(([n, t], i) => {
        const x = (i % 2) * COL + COL / 2, y = Math.floor(i / 2) * FILA; c.font = 'italic 34px "Instrument Serif"'; c.fillText(n, x, y + 22); let px = 24; const partes = () => { c.font = `500 ${px}px "Geist Variable"`; const o: string[] = []; let l = ''; for (const w of t.split(' ')) { const z = l ? `${l} ${w}` : w; if (c.measureText(z).width > COL - 40 && l) { o.push(l); l = w; } else l = z; } o.push(l); return o; }; let ls = partes(); while (ls.length > 3 && px > 14) { px--; ls = partes(); } ls.forEach((l, j) => c.fillText(l, x, y + 56 + j * px * 1.12));
      });
      CORTESIAS.forEach((t, i) => { c.font = 'italic 44px "Instrument Serif", "Geist Variable", "Noto Sans", sans-serif'; c.fillText(t, (i % 8) * 256 + 128, LADO - 192 + Math.floor(i / 8) * 64 + 32, 248); });
      tex.needsUpdate = true;
    },
    /** Everything you have read, all round the camera's way (it goes back along z). k: how much of it is lit. */
    leido(b: number) {
      const n = leidas.length; m.visible = true; g.instanceCount = n;
      for (let i = 0; i < n; i++) {
        const an = i * 2.39996 + 0.6, z = 11.5 - (i / n) * 21, R = 2.3 + 2.4 * h1(i * 7 + 3), k = THREE.MathUtils.smoothstep(b, 2.6 + (i / n) * 7, 4.4 + (i / n) * 7) * (1 - THREE.MathUtils.smoothstep(b, 25, 28));
        P.setXYZW(i, Math.cos(an) * R * 1.5, Math.sin(an) * R * 0.78 + 0.3, z, 0.27); U.setXYZW(i, ...uv((i % 2) * COL, Math.floor(i / 2) * FILA, COL, FILA)); K.setX(i, 0.55 * k);
      }
      P.needsUpdate = U.needsUpdate = K.needsUpdate = true;
    },
    /** What is said to it, going in to a dark place (radius 1, at the origin). */
    cortesias(b: number, t: number) {
      m.visible = true; g.instanceCount = N; const a = THREE.MathUtils.smoothstep(b, 3.0, 7.5) * (1 - THREE.MathUtils.smoothstep(b, 16, 18.5));
      for (let i = 0; i < N; i++) {
        const v = (t * 0.045 * (0.7 + 0.6 * h1(i * 3)) + h1(i * 5 + 1)) % 1, r = 0.96 + 6.6 * (1 - v) ** 1.5, th = h1(i * 7 + 2) * 6.2832 + 0.5 * v * v, j = i % CORTESIAS.length;
        P.setXYZW(i, Math.cos(th) * r, Math.sin(th) * r, (1 - v) * 3.4 * (h1(i * 11) - 0.35), 0.16 * (0.35 + 0.65 * Math.min(1, (r - 0.9) / 1.6))); U.setXYZW(i, ...uv((j % 8) * 256, LADO - 192 + Math.floor(j / 8) * 64, 256, 64)); K.setX(i, a * Math.min(1, v * 6) * Math.min(1, (1 - v) * 9) * 0.8);
      }
      P.needsUpdate = U.needsUpdate = K.needsUpdate = true;
    },
    nada() { m.visible = false; g.instanceCount = 0; },
  };
}
