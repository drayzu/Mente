// The exposure (`gana`) of each backdrop and stretch, measured. node tools/calibra.mjs [n/of] [telones|tramos|todo] [share burnt]
import { abrir } from './cromo.mjs';
const [n, de] = (process.argv[2] ?? '1/1').split('/').map(Number), que = process.argv[3] ?? 'todo', meta = process.argv[4] ?? 0.004;
const TEL = { ojo: [10, 13, 17, 20], cordillera: [212, 230, 250], ciudad: [456, 462, 466], millon: [655, 660, 666], gota: [640, 647], laguna: [810, 815], horizonte: [704, 709, 713] };
const c = await abrir({ port: 10390 + n });
await c.ir('index.html?debug&cap=1600x900&n=262144', 300); await c.evaluar('viaje.listo()');
if (que !== 'tramos') for (const [i, [t, bs]] of Object.entries(TEL).entries()) if (i % de === n - 1) console.log(JSON.stringify(await c.evaluar(`viaje.calibraTelon('${t}', ${JSON.stringify(bs)}, ${meta})`)));
if (que !== 'telones') { const T = await c.evaluar('viaje.tramos()'), total = await c.evaluar('viaje.total');
  for (const [i, [id, d]] of T.entries()) if (i % de === n - 1) { const z = T[i + 1]?.[1] ?? total, bs = [0.35, 0.5, 0.65, 0.8, 0.95].map((k) => +(d + (z - d) * k).toFixed(2)); console.log(JSON.stringify(await c.evaluar(`viaje.calibra(${JSON.stringify(bs)}, ${meta})`))); } }
process.exit((await c.cerrar()) ? 1 : 0);
