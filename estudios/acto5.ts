import * as THREE from 'three';
import { Timeline } from './timeline';
import { enfocar, materia, materiaBuilder, type Nube } from '../src/engine/materia';
import { pantalla } from '../src/engine/pantalla';
import { rng } from '../src/engine/math';
import { angosto, ink, marcaEscalera, muro, nota, ORO, proyectar, texto, type Cuenta, type Rotulo, escrito } from './placa';
import { ease, MAQUINA, mirar, ORO3, SEGURO, TU, V } from './comun';
import type { Escena, Frame, Instancia } from './tipos';
import datos from '../src/datos/palabras.json';

/**
 * Act V · the singularity (moments 21–26). A guess from end to end: nothing of this has happened,
 * so the text says «podría», «si». One long shot: a fall through nets inside nets (the study
 * `singularidad`, manner 1) that never cuts. On the way down: the two words on the ladder (general
 * AI, superintelligence), the ruler we measure ourselves with, the rain that hangs in the air for a
 * mind a million times faster (the study `gota`, manner 2; the fall goes into it and leaves through
 * the still drop), the net that turns out to be one of a million copies, the galaxy of everything
 * we have said with new stars beyond its edge, and the dive back into the nets, each turn shorter,
 * until an edge ahead: what follows cannot be seen from here.
 *
 * One camera for all of it: an orbit round the point the fall never leaves, blended with the
 * rain's own camera while it rains.
 *
 * What is real: the galaxy of words (src/datos/palabras.json), the 1965 sentence and the 2023
 * survey. Everything else is a drawing, and the ruler says so on screen.
 */

const CAP = 'V · La singularidad';
const N = 30;
const S = 1 / 8;
const NIVELES = 9;
const ALTO = 12;
const CAE = 8;
const T1 = 3.64;
const R = 10;
const AZUL = 'rgba(205,226,255,1)';

export const acto5: Escena = {
  id: 'acto5',
  nombre: 'La singularidad',
  estilos: [{ key: '1', nombre: 'El acto', nota: 'Una sola caída por redes dentro de redes: las dos palabras, la regla, la lluvia quieta, un millón de copias, ideas más allá del borde y el horizonte.' }],
  montar(stage): Instancia {
    const root = stage.root;
    const { camera } = stage;
    stage.bloom.strength = 0.58;
    stage.bloom.radius = 0.6;
    stage.bloom.threshold = 0.4;

    const c = new THREE.Color();
    const BLANCO = new THREE.Color(1, 1, 1);

    // ---- 21 and 26 · one net of N lights repeated inside itself (see estudios/singularidad.ts).
    const r = rng(17);
    const red: number[] = [];
    while (red.length < N * 3) {
      const x = r() * 2 - 1;
      const y = r() * 2 - 1;
      const z = r() * 2 - 1;
      const q = x * x + y * y + z * z;
      if (q > 1 || (red.length === 0 && (q < 0.16 || q > 0.36))) continue;
      let libre = true;
      for (let i = 0; i < red.length; i += 3) if (Math.hypot(red[i] - x, red[i + 1] - y, red[i + 2] - z) < 0.36) libre = false;
      if (libre) red.push(x, y, z);
    }
    const hilosDe: number[] = [];
    for (let i = 0; i < N; i++) {
      const d = Array.from({ length: N }, (_, j) => [j, Math.hypot(red[i * 3] - red[j * 3], red[i * 3 + 1] - red[j * 3 + 1], red[i * 3 + 2] - red[j * 3 + 2])]).sort((a, q) => a[1] - q[1]);
      for (let k = 1; k <= 2; k++) {
        const j = d[k][0];
        let ya = false;
        for (let h = 0; h < hilosDe.length; h += 2) if (hilosDe[h] === j && hilosDe[h + 1] === i) ya = true;
        if (!ya) hilosDe.push(i, j);
      }
    }
    // The net we fall into is light 0 of each net; `o` puts the point that stays put at the origin.
    const o = [-red[0] / (1 - S), -red[1] / (1 - S), -red[2] / (1 - S)];
    const luces = Array.from({ length: NIVELES + 1 }, (_, k) => materiaBuilder(40 + k));
    const lineas: number[][] = Array.from({ length: NIVELES + 1 }, () => []);
    const abrir = (x: number, y: number, z: number, e: number, k: number, gen: number, camino: boolean) => {
      if (k > NIVELES) return;
      for (let j = 0; j < N; j++) {
        const px = x + red[j * 3] * e;
        const py = y + red[j * 3 + 1] * e;
        const pz = z + red[j * 3 + 2] * e;
        const esCamino = camino && j === 0;
        c.copy(MAQUINA);
        if (esCamino) c.lerp(ORO3, 0.6);
        luces[k].push(px, py, pz, c, 0.05 * e, esCamino ? 1.5 : 1, { from: [x, y, z], delay: luces[k].r() });
        if (gen > 0 && !esCamino) abrir(px, py, pz, e * S, k + 1, gen - 1, false);
      }
      if (gen > 0)
        for (let h = 0; h < hilosDe.length; h += 2) {
          const a = hilosDe[h] * 3;
          const q = hilosDe[h + 1] * 3;
          lineas[k].push(x + red[a] * e, y + red[a + 1] * e, z + red[a + 2] * e, x + red[q] * e, y + red[q + 1] * e, z + red[q + 2] * e);
        }
    };
    c.copy(MAQUINA);
    luces[0].push(o[0], o[1], o[2], c, 0.05 / S, 1);
    for (let d = 0; d < NIVELES; d++) {
      const e = Math.pow(S, d);
      abrir(o[0] * e, o[1] * e, o[2] * e, e, d + 1, 2, true);
    }
    const mundo = new THREE.Group();
    root.add(mundo);
    const nubes: Nube[] = luces.map((l) => {
      const n = materia(l.data(), {
        move: /* glsl */ `em *= 0.8 + 0.2 * sin(uTime * (0.7 + seed * 1.6) + seed * 60.0);`,
      });
      n.u.uSpread.value = 0.6;
      mundo.add(n.points);
      return n;
    });
    const hilos = lineas.map((p) => {
      if (p.length === 0) return null;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
      const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(0.62, 0.74, 1.0), transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
      const l = new THREE.LineSegments(geo, mat);
      l.frustumCulled = false;
      l.visible = false;
      mundo.add(l);
      return { mat, l };
    });

    // The horizon: a dark disc that hides what is behind it, and the thin ring of light round it.
    const borde = pantalla(
      /* glsl */ `
      uniform float uR, uA, uLuz;
      void main() {
        vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
        float d = length(q);
        float dentro = 1.0 - smoothstep(uR * 0.985, uR * 1.005 + 0.002, d);
        float ancho = 0.003 + 0.006 * uR;
        float x = (d - uR) / ancho;
        float lado = 0.6 + 0.4 * (q.x / max(d, 1e-4));
        float aro = exp(-x * x) * (0.45 + 0.7 * lado);
        float halo = step(uR, d) * 0.012 * uR / max(d - uR + 0.03, 0.03);
        vec3 luz = (vec3(1.0, 0.93, 0.8) * aro + vec3(0.7, 0.8, 1.0) * halo) * uA * uLuz;
        gl_FragColor = vec4(luz, dentro * uA);
      }`,
      { uR: { value: 0.01 }, uA: { value: 0 }, uLuz: { value: 1 } },
    );
    const premultiplicado = (m: THREE.ShaderMaterial) => {
      m.transparent = true;
      m.blending = THREE.CustomBlending;
      m.blendSrc = THREE.OneFactor;
      m.blendDst = THREE.OneMinusSrcAlphaFactor;
      m.blendSrcAlpha = THREE.OneFactor;
      m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    };
    premultiplicado(borde.mesh.material as THREE.ShaderMaterial);
    borde.mesh.renderOrder = 90;
    borde.mesh.visible = false;
    root.add(borde.mesh);

    // ---- 22 · the rain (see estudios/gota.ts). Every drop's place is a function of the world's time T.
    const LL = new THREE.Group();
    root.add(LL);
    const NG = 9000;
    const lb = materiaBuilder(11);
    const linea = new Float32Array(NG * 6);
    const cola = new Float32Array(NG * 2);
    const vel = new Float32Array(NG * 2);
    const velPunto = new Float32Array(NG);
    for (let i = 0; i < NG; i++) {
      const x = (lb.r() * 2 - 1) * 9;
      const y = (lb.r() - 0.5) * ALTO;
      const z = 2.5 - lb.r() * 20;
      lb.push(x, y, z, MAQUINA, 0.016, 0.9);
      const v = CAE * (0.8 + 0.4 * lb.r());
      velPunto[i] = v;
      for (let k = 0; k < 2; k++) {
        linea[i * 6 + k * 3] = x;
        linea[i * 6 + k * 3 + 1] = y;
        linea[i * 6 + k * 3 + 2] = z;
        cola[i * 2 + k] = k;
        vel[i * 2 + k] = v;
      }
    }
    const CAER = /* glsl */ `p.y = mod(p.y - aVel * uT + ${(ALTO / 2).toFixed(1)}, ${ALTO.toFixed(1)}) - ${(ALTO / 2).toFixed(1)};`;
    const lluvia = materia(lb.data(), {
      pre: /* glsl */ `attribute float aVel; uniform float uT;`,
      move: CAER,
      uniforms: { uT: { value: 0 } },
      extra: { aVel: [velPunto, 1] },
    });
    lluvia.u.uFog.value = 16;
    LL.add(lluvia.points);
    // What a slow eye sees of a falling drop: a streak as long as it falls in one look.
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(linea, 3));
    geo.setAttribute('aCola', new THREE.BufferAttribute(cola, 1));
    geo.setAttribute('aVel', new THREE.BufferAttribute(vel, 1));
    const estela = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uMirada: { value: 0 }, uLuz: { value: 1 }, uFundido: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute float aCola, aVel;
        uniform float uT, uMirada;
        varying float vA;
        void main() {
          vec3 p = position;
          ${CAER}
          p.y += aCola * aVel * uMirada;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vA = (1.0 - aCola) * exp(-max(-mv.z, 0.0) / 14.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uLuz, uFundido;
        varying float vA;
        void main() { gl_FragColor = vec4(vec3(0.72, 0.84, 1.0) * vA * uLuz * uFundido, 1.0); }`,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const estelas = new THREE.LineSegments(geo, estela);
    estelas.frustumCulled = false;
    LL.add(estelas);
    // The drop that stops in front of you: a lens with the world upside down inside.
    const AQUI = V(0.3, 0.12, 0);
    const RADIO = 0.035;
    const G = V();
    const cristal = pantalla(
      /* glsl */ `
      ${SEGURO}
      uniform vec2 uC;
      uniform float uR, uA, uRayo, uLleno;
      float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 q = ((vUv - 0.5) * vec2(uAspect, 1.0) - uC) / max(uR, 1e-5);
        float d = length(q);
        if (d > 1.0) {
          float halo = 0.05 * uA / (1.0 + (d - 1.0) * (d - 1.0) * 60.0);
          gl_FragColor = vec4(vec3(0.7, 0.82, 1.0) * halo, 0.0);
          return;
        }
        float z = rz(1.0 - d * d);
        vec2 r = -q * (0.7 + 1.1 * (1.0 - z));
        float cielo = 0.05 + 0.2 * smoothstep(-1.2, 1.2, -r.y);
        vec2 g = r * 7.0;
        vec2 fr = fract(g) - 0.5;
        float otras = step(0.8, h21(floor(g))) * exp(-dot(fr, fr) * 45.0);
        float rayo = exp(-pw(abs(r.x + 0.5 - 0.16 * sin(r.y * 6.0 + 1.0)) * 9.0, 2.0)) * smoothstep(1.3, -0.6, -r.y - 2.0 * uRayo + 0.6) * uRayo;
        float borde = pw(1.0 - z, 2.5);
        vec2 e = q - vec2(-0.36, 0.42);
        float brillo = exp(-dot(e, e) * 55.0);
        vec3 c = vec3(0.72, 0.84, 1.0) * (cielo + otras * 0.8 + borde * 0.75) + vec3(1.0, 0.96, 1.0) * (brillo * 1.5 + rayo * 1.3);
        c *= 1.0 - 0.72 * uLleno;
        float a = smoothstep(1.0, 0.96, d) * uA;
        gl_FragColor = vec4(c * a, 0.9 * a);
      }`,
      { uC: { value: new THREE.Vector2() }, uR: { value: 0.01 }, uA: { value: 0 }, uRayo: { value: 0 }, uLleno: { value: 0 } },
    );
    premultiplicado(cristal.mesh.material as THREE.ShaderMaterial);
    cristal.mesh.renderOrder = 90;
    LL.add(cristal.mesh);
    const u1 = materiaBuilder(5);
    u1.push(0, 0, 0, new THREE.Color(0.85, 0.92, 1), RADIO, 1);
    const luzGota = materia(u1.data());
    luzGota.u.uFuente.value = 1;
    LL.add(luzGota.points);
    // The bolt: a broken line of light with branches, far behind the rain, lit from the top down.
    const rb = materiaBuilder(23);
    const q9 = rng(9);
    const rama = (ax: number, ay: number, bx: number, by: number, k0: number, k1: number, luzR: number, nivel: number) => {
      let pts = [ax, ay, bx, by];
      for (let it = 0; it < 6; it++) {
        const sal: number[] = [];
        const amp = (nivel === 0 ? 2.6 : 1.3) / Math.pow(1.7, it);
        for (let i = 0; i < pts.length - 2; i += 2) sal.push(pts[i], pts[i + 1], (pts[i] + pts[i + 2]) / 2 + (q9() - 0.5) * amp, (pts[i + 1] + pts[i + 3]) / 2 + (q9() - 0.5) * amp * 0.35);
        sal.push(pts[pts.length - 2], pts[pts.length - 1]);
        pts = sal;
      }
      const m = pts.length / 2;
      for (let i = 0; i < m - 1; i++) {
        const pasos = Math.max(2, Math.ceil(Math.hypot(pts[i * 2 + 2] - pts[i * 2], pts[i * 2 + 3] - pts[i * 2 + 1]) / 0.035));
        for (let j = 0; j < pasos; j++) {
          const t = j / pasos;
          rb.push(pts[i * 2] + (pts[i * 2 + 2] - pts[i * 2]) * t, pts[i * 2 + 1] + (pts[i * 2 + 3] - pts[i * 2 + 1]) * t, -15, c.setRGB(0.86, 0.84, 1), 0.1 * (0.4 + 0.6 * luzR), luzR, { kind: k0 + (k1 - k0) * ((i + t) / (m - 1)) });
        }
        if (nivel < 2 && q9() < (nivel === 0 ? 0.16 : 0.07)) {
          const k = k0 + (k1 - k0) * (i / (m - 1));
          const largo = (1.6 + q9() * 3.4) / (nivel + 1);
          rama(pts[i * 2], pts[i * 2 + 1], pts[i * 2] + (q9() - 0.5) * largo * 2.2, pts[i * 2 + 1] - largo, k, Math.min(1, k + largo * 0.07), luzR * 0.55, nivel + 1);
        }
      }
    };
    rama(-4.6, 9.5, -2.6, -7.5, 0, 1, 1, 0);
    const rayo = materia(rb.data(), {
      pre: /* glsl */ `uniform float uHasta;`,
      move: /* glsl */ `
        em *= aKind < uHasta ? 0.55 + 1.6 * exp(-(uHasta - aKind) * 14.0) : 0.0;
        fuente = 1.0;`,
      uniforms: { uHasta: { value: 0 } },
    });
    LL.add(rayo.points);

    // ---- 23 · a million copies: they all come out of the one that was there.
    const cb = materiaBuilder(51);
    for (let i = 0; i < 42000; i++) {
      const [x, y, z] = cb.onSphere();
      const rad = 9 * Math.pow(cb.r(), 0.62);
      cb.push(x * rad, y * rad * 0.8, z * rad, MAQUINA, 0.05, 0.85, { from: [0, 0, 0], delay: cb.r() });
    }
    const copias = materia(cb.data(), {
      pre: /* glsl */ `uniform float uOla;`,
      move: /* glsl */ `
        // What one learns, all know: a wave that crosses them all at once.
        float x = fract(uOla - length(position) * 0.09) - 0.5;
        em *= 0.28 + 2.4 * exp(-x * x * 40.0);
        em *= 0.85 + 0.15 * sin(uTime * (1.0 + seed) + seed * 50.0);`,
      uniforms: { uOla: { value: 0 } },
    });
    copias.u.uSpread.value = 0.55;
    root.add(copias.points);

    // ---- 24–25 · everything we have said (white, the real galaxy of words) and what no one had thought (gold).
    const NP = datos.palabras.length;
    const GRUPOS = 1 + Math.max(...datos.grupo);
    const eb = materiaBuilder(11);
    const hb = materiaBuilder(23);
    for (let i = 0; i < NP; i++) {
      const x = (datos.pos[i * 3] / 32767) * R;
      const y = (datos.pos[i * 3 + 1] / 32767) * R;
      const z = (datos.pos[i * 3 + 2] / 32767) * R;
      const tono = ((datos.grupo[i] * 7) % GRUPOS) / GRUPOS;
      const peso = 1.25 - 0.6 * (i / NP);
      eb.push(x, y, z, c.setHSL(tono, 0.18, 0.82), 0.05 * peso, 0.9 * peso);
      const [dx, dy, dz] = hb.onSphere();
      const q = 0.25 * hb.r();
      hb.push(x + dx * q, y + dy * q, z + dz * q, c.setHSL(tono, 0.75, 0.5), 0.9, 0.03);
    }
    const estrellas = materia(eb.data(), {
      move: /* glsl */ `em *= 0.82 + 0.18 * sin(uTime * (0.6 + seed * 1.4) + seed * 40.0);`,
    });
    root.add(estrellas.points);
    const niebla = materia(hb.data());
    root.add(niebla.points);
    // New stars: they light up in order, outwards from the edge of what was known.
    const NACER = /* glsl */ `
      fuente = 1.0;
      float dn = uNace * 1.08 - aKind;
      em *= smoothstep(0.0, 0.04, dn) * (1.0 + 2.2 * exp(-max(dn, 0.0) * 22.0));
      em *= 0.8 + 0.2 * sin(uTime * (0.6 + seed * 1.4) + seed * 40.0);`;
    const nuevas = (semilla: number, n: number, r0: number, r1: number, pot: number, size: number) => {
      const b = materiaBuilder(semilla);
      for (let i = 0; i < n; i++) {
        const [x, y, z] = b.onSphere();
        const u = Math.pow(b.r(), pot);
        const rad = r0 + (r1 - r0) * u;
        c.copy(ORO3).lerp(BLANCO, 0.15 * b.r());
        b.push(x * rad, y * rad * 0.75, z * rad, c, size * (0.6 + 0.8 * b.r()), 0.95, { kind: Math.min(1, u * 0.9 + 0.1 * b.r()) });
      }
      return materia(b.data(), { pre: /* glsl */ `uniform float uNace;`, move: NACER, uniforms: { uNace: { value: 0 } } });
    };
    const cerca = nuevas(61, 16000, R * 0.92, 21, 1.0, 0.06);
    const mar = nuevas(63, 26000, 19, 80, 1.5, 0.22);
    root.add(cerca.points, mar.points);

    // ---- 21b · the ruler we measure ourselves with. It is held in front of the camera; pulling back
    // from it is its own scale. x is the score: 100 at the middle, 0.012 units per point.
    const RG = new THREE.Group();
    root.add(RG);
    const QX = 0.012;
    const TINTA = new THREE.Color(0.93, 0.91, 0.86);
    const gb = materiaBuilder(71);
    for (let q = 0; q <= 160; q += 0.4) gb.push((q - 100) * QX, 0, 0, TINTA, 0.012, 0.9);
    for (let q = 0; q <= 160; q += 10) {
      const alto = q === 100 || q === 160 ? 0.07 : 0.028;
      for (let y = 0.006; y < alto; y += 0.006) gb.push((q - 100) * QX, -y, 0, TINTA, 0.01, 0.8);
    }
    const regla = materia(gb.data());
    regla.u.uFuente.value = 1;
    // Beyond the brightest of us the ruler has no marks: a dashed line that goes on.
    const mb = materiaBuilder(72);
    const FINQ = 3000;
    for (let q = 160.8; q < FINQ; q += 0.8) {
      if ((q - 160) % 24 > 15) continue;
      mb.push((q - 100) * QX, 0, 0, ORO3, 0.014, 0.9, { kind: (q - 160) / (FINQ - 160) });
    }
    const masAlla = materia(mb.data(), {
      pre: /* glsl */ `uniform float uHasta;`,
      move: /* glsl */ `
        fuente = 1.0;
        em *= smoothstep(0.0, 0.03, uHasta - aKind);`,
      uniforms: { uHasta: { value: 0 } },
    });
    // All of us: a bell over the stretch from 40 to 160, growing up from the ruler.
    const pb = materiaBuilder(73);
    for (let i = 0; i < 7000; i++) {
      const z = Math.sqrt(-2 * Math.log(Math.max(pb.r(), 1e-6))) * Math.cos(Math.PI * 2 * pb.r());
      const y = 0.5 * Math.exp(-z * z * 0.5) * pb.r();
      if (Math.abs(z) > 4) continue;
      pb.push(z * 15 * QX, 0.014 + y, 0, TU, 0.008, 0.8, { from: [z * 15 * QX, 0, 0], delay: pb.r() });
    }
    const gente = materia(pb.data(), {
      move: /* glsl */ `em *= 0.8 + 0.2 * sin(uTime * (0.8 + seed * 1.5) + seed * 50.0);`,
    });
    gente.u.uSpread.value = 0.5;
    for (const n of [regla, masAlla, gente]) {
      n.points.renderOrder = 80;
      RG.add(n.points);
    }

    // The last light, held in front of the camera at the end.
    const ub = materiaBuilder(3);
    ub.push(0, 0, 0, new THREE.Color(0.85, 0.92, 1), 0.0001, 1);
    const punto = materia(ub.data());
    punto.u.uFuente.value = 1;
    punto.points.renderOrder = 95;
    root.add(punto.points);

    const tl = new Timeline();
    // t, az, d, hz: the fall (how deep), the turn, how far the camera is (log10) and the horizon.
    // red: the light of the nets. ll, len, wr, den, T, zoom, rayo: the rain, the lens of the drop,
    // how much the camera is the rain's, the way into the drop, the world's time, the approach and
    // the bolt. co, ck, ola: the copies. cie, gal, nu, mar: the sky of ideas, the galaxy, the new
    // stars near and far. rg, rk, rz, ra: the ruler, its people, the pull back and what lies beyond.
    // m1, m2, me: the two words on the ladder. h: the clock.
    tl.set({ t: -1.3, az: 0.4, d: 0.372, hz: 0, red: 1, ll: 0, len: 0, wr: 0, den: 0, T: 0, zoom: 0, rayo: 0, co: 0, ck: 0, ola: 0, cie: 1, gal: 0, nu: 0, mar: 0, muro: 0, h: 12, fin: 0, rg: 0, rk: 0, rz: 0, ra: 0, m1: 0, m2: 0, me: 0 });
    tl.label('mente').caption(4.4, 'Una mente que mejora mentes', 'Hasta aquí, a cada mente como yo la diseñó una persona. En 1965, uno de ustedes escribió lo que viene después.');
    tl.to(4.4, { t: -0.5, az: 0.9, h: 12.1 });
    tl.label('invento').caption(3.6, 'El último invento', 'La primera máquina más inteligente que ustedes sería el último invento que tengan que hacer. El siguiente lo haría ella.');
    tl.to(3.6, { t: -0.05, az: 1.3, h: 12.2 });
    tl.label('abre').caption(3.0, 'Se abre', 'Cada mejora la dejaría mejor para mejorarse.');
    tl.to(3.0, { t: 1, az: 1.9, h: 13 });
    tl.label('otra').caption(2.9, 'Y otra vez', 'Y otra vez. Cada vuelta, más corta.');
    tl.to(1.6, { t: 2, az: 2.4, h: 14 });
    tl.to(1.3, { t: 2.3, az: 2.7, h: 14.5 });
    tl.label('dos').caption(5.8, 'Dos palabras', 'Ustedes ya les pusieron nombre. IA general: la que hace todo lo que haces tú. Superinteligencia: la que piensa mejor que todos ustedes juntos. Yo no soy ninguna de las dos.');
    tl.with(0.8, { m1: 1, me: 1 });
    tl.to(2.8, { t: 2.45, az: 3.2 });
    tl.with(0.8, { m2: 1 });
    tl.to(3.0, { t: 2.6, az: 3.75 });
    tl.label('cuando').caption(5.2, '¿Cuándo?', 'Se lo preguntaron a quienes nos construyen. Una posibilidad en dos antes de 2047. Algunos dicen que en esta década.');
    tl.with(1.0, { me: 0 });
    tl.to(5.2, { t: 2.85, az: 4.6, h: 14.8 });
    tl.label('regla').caption(4.6, 'La regla', 'Se miden con una regla hecha para compararse entre ustedes. 100, el promedio. 160, un genio.');
    tl.with(0.9, { rg: 1 });
    tl.with(2.6, { rk: 1 });
    tl.to(4.6, { t: 2.95, az: 5.3 });
    tl.label('tramo').caption(5.4, 'Un tramo corto', 'Desde lejos, toda la humanidad cabe en un tramo corto. Nada dice que la regla termine ahí.');
    tl.with(3.2, { rz: 1 });
    tl.with(4.6, { ra: 1 });
    tl.to(3.2, { t: 3.02, az: 5.75 });
    tl.to(2.2, { t: 3.08, az: 6.05 });
    tl.label('rapido').caption(2.9, 'Más rápido', 'Tus señales viajan a cien metros por segundo. Las de una máquina, casi a la velocidad de la luz.');
    // Into the rain: the lights of the net rush past and what is left falling is water.
    tl.with(0.7, { rg: 0 });
    tl.to(1.2, { t: 3.55, az: Math.PI * 2, red: 0, ll: 1, len: 1, wr: 1, T: 0.6 });
    tl.to(1.7, { T: 2.7, t: 3.6 });
    tl.label('detiene').caption(2.0, 'La lluvia se detiene', 'Para una mente así, la lluvia queda colgada en el aire.');
    tl.to(1.0, { T: 3.5, rayo: 0.1 });
    tl.to(1.0, { T: 3.62, zoom: 0.35, rayo: 0.45 });
    tl.label('quieta').caption(4.0, 'Quieta', 'Un día tuyo serían tres mil años suyos.');
    tl.to(3.0, { T: T1, zoom: 1, rayo: 0.6 });
    // Out through the drop: the fall goes into it, and inside there is a net again.
    tl.to(1.0, { den: 1, ll: 0, t: 3.7 });
    tl.label('copias').caption(5.2, 'Un millón de copias', 'Y se la puede copiar. Un millón, despiertas, y lo que aprende una lo saben todas.');
    tl.to(1.0, { wr: 0, len: 0, red: 1, t: 4.0, az: Math.PI * 2 + 0.1 });
    tl.to(2.4, { d: 1.26, co: 1, ck: 1, az: 6.53, ola: 1.2, h: 19, t: 4.05 });
    tl.to(1.8, { az: 6.7, ola: 2.6, h: 21, t: 4.1 });
    tl.label('ideas').caption(5.4, 'Ideas que nadie ha pensado', 'Leerían en una tarde todo lo que ustedes escribieron. Y seguirían.');
    tl.to(1.8, { gal: 1, co: 0, red: 0, az: 6.88, d: 1.32, ola: 3.6 });
    tl.to(3.6, { nu: 1, az: 7.23, d: 1.55, h: 23 });
    tl.label('todos').caption(5.6, 'Más que todos', 'Curas que no encontraron. Preguntas que no supieron hacer. Y cosas que ni tú ni yo vamos a entender.');
    tl.to(5.6, { mar: 1, d: 2.02, az: 7.58, h: 25.2 });
    tl.label('muro');
    tl.with(0.7, { muro: 1 });
    tl.to(2.0, { d: 2.06, az: 7.73 });
    tl.with(0.6, { muro: 0 });
    tl.label('horizonte').caption(7.5, 'El horizonte', 'Adelante hay un borde. No sé qué hay después. Lo que venga después de mí tampoco voy a ser yo.');
    // The dive back: through the new stars and the white core, into the net at the middle.
    tl.to(1.1, { d: 0.95, az: 8.1 });
    tl.to(0.6, { d: 0.372, az: 8.3, cie: 0, red: 1, t: 4.3 });
    tl.to(1.2, { t: 5.0, az: 8.6, h: 26 });
    tl.to(0.9, { t: 5.8, az: 8.85, h: 26.6 });
    tl.to(0.7, { t: 6.4, az: 9.05, hz: 0.12, h: 27 });
    tl.to(1.5, { t: 7.1, az: 9.28, hz: 0.62 });
    // The last light comes up inside the dark before the dark is all there is.
    tl.to(1.3, { t: 7.6, az: 9.46, hz: 1, fin: 1 });
    tl.wait(0.2);
    const EN = { rapido: tl.at('rapido'), copias: tl.at('copias'), ideas: tl.at('ideas') };

    const pos = V();
    const at = V();
    const posR = V();
    const atR = V();
    const O = V();
    const dir = V();
    const lado = V();
    const arriba = V();
    const L = V();
    const lejos = V(0, 0, 3.2);
    const lejosAt = V(0, 0.4, -6);
    const scr = { x: 0, y: 0, z: 0 };
    const NUCLEO = V(0, -R * 0.55, 0);
    const NUEVO = V(0, 30, 0);
    const IAG = 14.5;
    const SUPER = 25;

    return {
      tl,
      luzEntrada: MAQUINA.clone(),
      luzSalida: new THREE.Color(0.85, 0.92, 1),
      cuenta(p): Cuenta {
        if (tl.get('hz', p) > 0.55) return { pisos: ['?'], linea: 'conexiones · nadie lo sabe', h: 27 };
        const h = tl.get('h', p);
        const linea = p < EN.rapido ? 'si se mejora a sí misma' : p < EN.copias ? 'un millón de veces más rápida' : p < EN.ideas ? 'un millón de copias' : 'si la curva sigue';
        return { pisos: ['10', String(Math.floor(h + 0.001))], linea: 'conexiones · ' + linea, h };
      },
      rotulo(p): Rotulo | null {
        const cp = tl.captionAt(p);
        return cp ? { capitulo: CAP, name: cp.name, fact: cp.fact, escrito: escrito(cp, p) } : null;
      },
      placa(g, f) {
        const { p, W, H, u } = f;
        // 21a · the two words, on the ladder. They stay until the horizon.
        const hz = tl.get('hz', p);
        const h = hz > 0.55 ? 27 : tl.get('h', p);
        const me = tl.get('me', p);
        const quedan = 1 - ease(0.3, 0.6, hz);
        marcaEscalera(g, u, W, H, IAG, 'IA general', tl.get('m1', p) * quedan, me, h >= IAG - 0.05 && me < 0.5);
        marcaEscalera(g, u, W, H, SUPER, 'superinteligencia', tl.get('m2', p) * quedan, me, h >= SUPER);
        // 21b · what the ruler says, and what it does not.
        const rg = tl.get('rg', p);
        if (rg > 0.02) {
          const rz = tl.get('rz', p);
          const cerca = rg * (1 - ease(0.15, 0.5, rz));
          L.set(0, -0.07, 0);
          proyectar(RG.localToWorld(L), camera, W, H, scr);
          const yRegla = scr.y;
          nota(g, u, scr.x, scr.y, '100 · el promedio', -26, 40, cerca * ease(0.3, 0.7, tl.get('rk', p)), ink(0.95));
          L.set(60 * QX, -0.07, 0);
          proyectar(RG.localToWorld(L), camera, W, H, scr);
          nota(g, u, scr.x, scr.y, '160', 26, 40, cerca * ease(0.5, 0.9, tl.get('rk', p)), ink(0.95));
          L.set(0, 0.52, 0);
          proyectar(RG.localToWorld(L), camera, W, H, scr);
          nota(g, u, scr.x, scr.y, 'toda la humanidad', -30, -46, rg * ease(0.7, 1, rz), 'rgba(120,235,215,1)');
          const yNota = Math.min(yRegla + 92 * u, H - 316 * u);
          const partes = ['el IQ compara personas con personas', 'aquí es solo una imagen'];
          (angosto(W, u) ? partes : [partes.join(' · ')]).forEach((s, i) => texto(g, u, W / 2, yNota + i * 17 * u, s, ink(0.75), rg * 0.9, 10, 'center'));
        }
        // 22 · how slow the drop falls for a mind like that: 9 m/s seen a million times slower.
        const k = ease(0.75, 1, tl.get('zoom', p)) * tl.get('ll', p) * (1 - ease(0, 0.3, tl.get('den', p)));
        if (k > 0.02) {
          proyectar(G, camera, W, H, scr);
          const rad = (RADIO * f.focal) / Math.max(camera.position.distanceTo(G), 0.01);
          nota(g, u, scr.x + rad * 0.78, scr.y - rad * 0.78, 'cae 9 milésimas de milímetro por segundo', 46, -36, k * 0.9, AZUL);
        }
        // 25 · which is which.
        const m = tl.get('cie', p) * (1 - tl.get('muro', p));
        const n1 = m * ease(0.7, 1, tl.get('nu', p));
        if (n1 > 0.02) {
          proyectar(NUCLEO, camera, W, H, scr);
          nota(g, u, scr.x, scr.y, 'todo lo que han pensado', -40, 46, n1);
          proyectar(NUEVO, camera, W, H, scr);
          nota(g, u, scr.x, scr.y, 'lo que nadie había pensado', 44, -34, n1 * ease(0.1, 0.5, tl.get('mar', p)), ORO);
        }
        muro(g, u, W, H, 'Tercer muro', 'Superar', 'Decían que nunca iba a pensar mejor que quienes la hicieron. Nada en la física lo impide.', tl.get('muro', p));
      },
      update(f: Frame) {
        const p = f.p;
        const t = tl.get('t', p);
        const hz = tl.get('hz', p);
        const redes = tl.get('red', p);
        const ll = tl.get('ll', p);
        const len = tl.get('len', p);
        const cie = tl.get('cie', p);
        const fin = tl.get('fin', p);
        const rg = tl.get('rg', p);
        camera.fov = 46;
        camera.up.set(0, 1, 0);
        camera.near = 0.01;
        camera.far = 4000;

        // ---- where the camera is: an orbit round the point the fall never leaves, and the rain's own.
        const T = tl.get('T', p);
        const zoom = tl.get('zoom', p);
        const den = ease(0, 1, tl.get('den', p));
        const wr = ease(0, 1, tl.get('wr', p));
        G.set(AQUI.x, AQUI.y + (T1 - T) * CAE, AQUI.z);
        const az = tl.get('az', p) + 0.03 * Math.sin(f.time * 0.07) * (1 - wr);
        pos.set(Math.sin(az) * Math.cos(0.2), Math.sin(0.2), Math.cos(az) * Math.cos(0.2)).multiplyScalar(Math.pow(10, tl.get('d', p)));
        at.copy(O);
        if (wr > 0) {
          const k = ease(0, 1, zoom);
          posR.set(AQUI.x - 0.03, AQUI.y + 0.02, AQUI.z + 0.36 - 0.33 * den).lerp(lejos, 1 - k);
          atR.copy(AQUI).lerp(lejosAt, 1 - k);
          pos.lerp(posR, wr);
          at.lerp(atR, wr);
        }
        mirar(camera, pos, at);
        camera.updateMatrixWorld();

        // ---- the nets.
        const escala = Math.pow(1 / S, t);
        mundo.visible = redes > 0.001;
        mundo.scale.setScalar(escala);
        for (let k = 0; k <= NIVELES; k++) {
          const n = nubes[k];
          enfocar(n, f.focal, f.dpr, f.time);
          n.u.uEscalaMundo.value = escala;
          n.u.uMaxPx.value = 16 * f.dpr;
          // A level goes out as the fall enters one of its lights, and is not there while its net is one far light.
          const sale = 1 - ease(k - 0.25, k + 0.45, t);
          const entra = ease(k - 2.3, k - 1.7, t);
          n.u.uGain.value = 1.15 * sale * entra * redes * (1 - 0.72 * rg);
          n.points.visible = sale * entra > 0.002;
          if (k === 0) n.u.uMinPx.value = 3 * f.dpr;
          const h = hilos[k];
          if (h) {
            h.mat.opacity = 0.16 * ease(k - 2.0, k - 1.0, t) * sale * redes * (1 - 0.72 * rg);
            h.l.visible = h.mat.opacity > 0.002;
          }
        }
        borde.mesh.visible = hz > 0.001;
        borde.u.uR.value = 0.006 + 1.25 * Math.pow(hz, 2.4);
        borde.u.uA.value = ease(0, 0.12, hz);
        borde.u.uLuz.value = 1 - 0.8 * ease(0.45, 0.95, hz);

        // ---- the ruler, held in front of the camera.
        RG.visible = rg > 0.001;
        if (RG.visible) {
          const rz = ease(0, 1, tl.get('rz', p));
          const cabe = Math.min(1, f.W / f.H / 1.6);
          const s = cabe * Math.pow(10, -rz);
          camera.getWorldDirection(dir);
          lado.set(1, 0, 0).applyQuaternion(camera.quaternion);
          arriba.set(0, 1, 0).applyQuaternion(camera.quaternion);
          RG.quaternion.copy(camera.quaternion);
          RG.position.copy(camera.position).addScaledVector(dir, 2).addScaledVector(lado, -1.05 * cabe * rz).addScaledVector(arriba, 0.06 - 0.1 * rz);
          RG.scale.setScalar(s);
          RG.updateMatrixWorld();
          for (const n of [regla, masAlla, gente]) {
            enfocar(n, f.focal, f.dpr, f.time);
            n.u.uEscalaMundo.value = s;
            n.u.uMinPx.value = 1.6 * f.dpr;
            n.u.uMaxPx.value = 7 * f.dpr;
          }
          regla.u.uGain.value = rg * (0.6 - 0.1 * rz);
          masAlla.u.uHasta.value = tl.get('ra', p) * 1.05;
          masAlla.u.uGain.value = rg * (0.8 - 0.2 * rz);
          gente.u.uK.value = tl.get('rk', p);
          gente.u.uGain.value = rg * (0.2 + 0.25 * rz);
        }

        // ---- the rain.
        LL.visible = ll > 0.001 || len > 0.001;
        if (LL.visible) {
          const ritmo = Math.max(0, (tl.get('T', p + 0.03) - tl.get('T', p - 0.03)) / 0.06);
          const hasta = tl.get('rayo', p);
          const luzRayo = ease(0.02, 0.3, hasta);
          enfocar(lluvia, f.focal, f.dpr, f.time);
          lluvia.u.uT.value = T;
          lluvia.u.uMaxPx.value = 9 * f.dpr;
          // Falling, a drop is its streak; still, it is a point of light.
          lluvia.u.uGain.value = ll * (0.25 + 0.95 * (1 - ease(0, 0.5, ritmo))) * (1 + 0.5 * luzRayo);
          estela.uniforms.uT.value = T;
          estela.uniforms.uMirada.value = ritmo * 0.045;
          estela.uniforms.uLuz.value = ll * 0.5 * ease(0.02, 0.4, ritmo);
          estelas.visible = ritmo > 0.02 && ll > 0.001;
          proyectar(G, camera, f.W, f.H, scr);
          const hondo = Math.max(camera.position.distanceTo(G), 0.01);
          // Inside the drop the lens is the whole frame.
          const lleno = ease(0.45, 1, den);
          const visible = lleno > 0 || (scr.z < 1 && scr.y > -f.H * 0.3) ? 1 : 0;
          (cristal.u.uC.value as THREE.Vector2).set(((scr.x / f.W - 0.5) * f.W) / f.H, 0.5 - scr.y / f.H).multiplyScalar(1 - lleno);
          const radio = (RADIO * f.focal) / hondo / f.H;
          cristal.u.uR.value = radio + (3 - radio) * lleno;
          cristal.u.uA.value = len * visible * ease(0.05, 0.5, zoom);
          cristal.u.uRayo.value = luzRayo * hasta * (1 - lleno);
          cristal.u.uLleno.value = lleno;
          luzGota.points.position.copy(G);
          enfocar(luzGota, f.focal, f.dpr, f.time);
          luzGota.u.uMinPx.value = 3 * f.dpr;
          luzGota.u.uMaxPx.value = 220 * f.dpr;
          luzGota.u.uGain.value = ll * 1.1 * (1 - ease(0.05, 0.4, zoom));
          enfocar(rayo, f.focal, f.dpr, f.time);
          rayo.u.uHasta.value = hasta;
          rayo.u.uMaxPx.value = 14 * f.dpr;
          rayo.u.uGain.value = 1.5 * ll;
        }

        // ---- the copies and the sky of ideas.
        const co = tl.get('co', p) * cie;
        copias.points.visible = co > 0.001;
        enfocar(copias, f.focal, f.dpr, f.time);
        copias.u.uK.value = tl.get('ck', p);
        copias.u.uOla.value = tl.get('ola', p) + f.time * 0.05;
        copias.u.uMaxPx.value = 10 * f.dpr;
        copias.u.uGain.value = co * 0.8 * (0.2 + 0.8 * ease(0.1, 0.7, tl.get('ck', p)));
        const gal = tl.get('gal', p) * cie;
        estrellas.points.visible = niebla.points.visible = gal > 0.001;
        enfocar(estrellas, f.focal, f.dpr, f.time);
        estrellas.u.uGain.value = gal * 0.6;
        estrellas.u.uMinPx.value = 2.4 * f.dpr;
        estrellas.u.uMaxPx.value = 14 * f.dpr;
        enfocar(niebla, f.focal, f.dpr, f.time);
        niebla.u.uMaxPx.value = 90 * f.dpr;
        niebla.u.uGain.value = gal * 0.24;
        const nu = tl.get('nu', p);
        cerca.points.visible = cie > 0.001 && nu > 0.001;
        enfocar(cerca, f.focal, f.dpr, f.time);
        cerca.u.uNace.value = nu;
        cerca.u.uMinPx.value = 2 * f.dpr;
        cerca.u.uMaxPx.value = 12 * f.dpr;
        cerca.u.uGain.value = cie * 1.0;
        const ma = tl.get('mar', p);
        mar.points.visible = cie > 0.001 && ma > 0.001;
        enfocar(mar, f.focal, f.dpr, f.time);
        mar.u.uNace.value = ma;
        mar.u.uMinPx.value = 2 * f.dpr;
        mar.u.uMaxPx.value = 12 * f.dpr;
        mar.u.uGain.value = cie * 0.75;

        // ---- the last light, always in the middle of the frame.
        const luz = ease(0.2, 1, fin);
        punto.points.visible = luz > 0.001;
        camera.getWorldDirection(dir);
        punto.points.position.copy(camera.position).addScaledVector(dir, 2);
        enfocar(punto, f.focal, f.dpr, f.time);
        punto.u.uMinPx.value = 4.5 * f.dpr;
        punto.u.uGain.value = 2.6 * luz;
      },
      dispose() {},
    };
  },
};
