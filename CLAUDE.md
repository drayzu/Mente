# Mente (Horizontes)

El remake de Mente, publicado el 23 de diciembre de 2026 en `main`. Antes de tocar nada, leer **GUION-remake.md** (la idea, las reglas, los momentos) y la primera parte de **ESTADO.md**. Lo de toda la serie está en `../PLAN.md` y `../AVANCE.md`.

- Los demás documentos (BIBLIA, GUION, GUION-v3, GUION-v4) son de la versión anterior (`c12ee64`). Sirven como historia, no como reglas.
- Servidor: `npx vite --port 5205 --strictPort` y http://localhost:5205/ (en Brave). Si ya corre, no arrancar otro.
- Antes de dar algo por terminado: `npx tsc --noEmit`, `tools/pruebas.mjs` (`sh tools/barre.sh barrido 12 1 2 … 12`, `sh tools/barre.sh saltos 6 1 … 6`, `sh tools/barre.sh cortes 12 1 … 12`, `scroll`, `mano` y, solo, `ritmo`) y mirar hojas (`sh tools/hojas.sh`; en celular, `CEL=1 sh tools/hojas.sh`).
- **Sin rostros dibujados:** a Diego le incomodan; en su lugar, la casa con la luz encendida. Los ojos y los cerebros no le molestan (lo aclaró el 23 de diciembre): lo que no le gustó fue cómo estaban hechos los cerebros, y hoy son una nube de tormenta.
- **Nada que parezca un gusano, una oruga o un ciempiés**: ni tubos, ni hilos gruesos que se retuercen, ni cadenas de puntos. Mirar en grande (1 200 px) neuronas, cerebro y orillas: en las hojas chicas no se nota.
- **No publicar sin el sí de Diego**: un push a `main` sale al aire al instante. Commits sin coautoría. La rama local `remake` es solo historia: no subirla.
- La frase que escribe la máquina («Alguien dejó una luz encendida…»), las últimas frases y los pensamientos en primera persona son de Diego. La voz hablada no se hace sin su sí.
- No correr prettier. Responder a Diego en español, en lenguaje simple.
