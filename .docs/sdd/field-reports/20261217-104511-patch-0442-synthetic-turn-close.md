---
kit_version: 3.2.1
lane: patch
id: 20261217-104511-patch-0442-synthetic-turn-close
task: 0442
mode:
date: 2026-12-17
---

# Ticket para el kit — patch 0442: una entrada sintética del harness no reabre un turno ya cerrado

- Contexto: patch de fallo, Opus 5.5 en el hilo, un revisor Sonnet 5.5; kit 3.2.1 (`.docs/sdd/sdd-kit.json`)
- Coste: 0,23 h frente a 0,5 h estimadas (`patch.md` §5); 2,52 $ de sesión, 0,26 $ del revisor (`sdd session tokens`)
- Por iniciativa propia: antes del fix, inventario de las 19 entradas `<synthetic>` de los transcripts de la máquina, que mostró que ignorarlas siempre, como proponía el brief, rompía el THEN de «La sesión descuenta los huecos sin actividad»; y una mutación del guard (`patch.md` §4, caso 4) para probar que el test cubre la condición del turno cerrado. Las dos funcionaron.

## Menores

- El primer commit del fix se bloqueó en el pre-commit porque `dist/cli/src/session/clock.ts` no estaba reconstruido (`dist.test.ts`: «dist/ no es lo que sale del build: ejecuta moon run kit:build»); el paso 6 de `patch-flow.md` no recuerda `moon run kit:build` cuando el fix toca `cli/src/` — `skills/sdd-implement/references/patch-flow.md` paso 6
- Con `sdd watch command -- <gate> > fichero`, el fichero solo recibe las dos líneas de `TERMINADO` y la ruta del log; el recuento del gate está en `.temp/sdd/watch/<…>.log`, y lo busqué a ciegas — `skills/sdd-verify/SKILL.md`, «Running a gate»
- `moon run kit:critical-path -- --extras --run` salió de la caché sin imprimir nada; hizo falta `--force` para leer «sin tests de feature» — `skills/sdd-archive/references/closing-suite.md`, «With «Camino crítico»»
