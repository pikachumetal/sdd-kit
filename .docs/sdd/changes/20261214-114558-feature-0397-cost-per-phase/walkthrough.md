---
id: 20261214-114558-feature-0397-cost-per-phase
feature: 0397
title: Walkthrough — Tokens y dólares por fase en timing.json y en estimation-log.md
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-14
---

# Walkthrough — Tokens y dólares por fase en timing.json y en estimation-log.md

## 1. Cambios realizados

- **Coste por fase en `timing.json`** (e7d094a): `cli/src/session/phase-cost.ts` reparte las respuestas del hilo y de los subagentes entre `spec`, `plan`, `implementacion`, `revision` y `cierre`, con las fronteras de `phases.mjs` de la 0383. `sdd session tokens --artifact` lo escribe en la clave `cost`; `version: 1` y el reloj no cambian (`timing-file.ts`, `measure.ts`, `timing.ts`, `session.ts`).
- **`## Coste por fase` en el log** (334b4fc): `cli/src/estimation/cost-section.ts`, una fila por cierre con coste y la mediana; lee `cost` con su propio lector, que pasa a ser `parseTiming` de `timing-file.ts` en el cierre.
- **`sdd merge` remide `cost`** (b576961 y el cierre): `cli/src/merge/cost.ts` mide al arrancar, fuera del cerrojo, y enmienda el último commit que crea `sdd merge` en el destino si ese merge crea un commit de merge con padres el destino y la punta de la rama; si no, avisa con `timing: no remedido (<motivo>)`.
- **Cruce con `phases.mjs`** (b2fffb1): `cross-check.mjs` y `phases-0383.mjs` en esta carpeta; salida en `cross-check.out.txt`.
- **Cierre**: la pasada de fix de la revisión final (relanzar sobre una rama ya fusionada, `timing.json` ausente o sin medir en el destino, limpieza de registros, `parseTiming` único), el arreglo de los menores de la re-revisión, la enmienda de la spec, la ADR, `architecture.md` y las capacidades.
- ADR: el último commit que crea `sdd merge` lleva contenido propio, el `cost` remedido → decisions/0046-merge-commit-carries-remeasured-cost.md

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,5 h
- Esfuerzo real: 2,89 h — reloj de 2 sesiones 3,65 h desde 2026-12-14T11:32Z, sin 46 min de espera al dev-lead (6 esperas)
- Desviación: +1,39 h (+93 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): el real cuenta la sesión entera (spec, plan, implementación, revisión y cierre) y la estimación solo la implementación; la revisión fue la fase más cara (29,6 M de tokens del hilo y 6,5 M de subagentes, 15,28 $ en `timing.json`): dos rondas de review de la spec, la sesión de revisión final en `claude -p` con su pasada de fix y la parada del desvío. Esperas: 11:57Z 27 min y 12:32Z 12 min (entrevista y gate), el resto de 0 a 2 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado (toda la feature); revisión final en una sesión `claude -p` con Opus 5.5
- Tokens del hilo: 61.658.882 — claude-opus-5-5 61.658.882
- Tokens de subagentes: 7.519.907 en 8 despachos — Revisión enmienda spec 0397 claude-sonnet-5-5 257.863 / 0 min; Revisión spec 0397 ronda 2 claude-sonnet-5-5 398.014 / 2 min; Revisión spec 0397 técnica claude-sonnet-5-5 353.341 / 1 min; Revisión spec 0397 dominio claude-sonnet-5-5 266.823 / 2 min; Final review — Spec axis claude-opus-5-5 2.586.751 / 4 min; Final review — Code axis claude-sonnet-5-5 467.218 / 2 min; Final review — Architecture axis claude-opus-5-5 2.510.299 / 4 min; Re-review 0397 fix pass claude-opus-5-5 679.598 / 2 min
- Coste de la sesión: 28,34 $ (hilo 22,39 $ + subagentes 5,96 $)
- Coste de sujetos: no aplica
- Review de spec: 2 revisores, y una segunda ronda con uno · hallazgos 30, aceptados 30 → review.md

## 3. Desviaciones del plan

- La revisión final juntó en el cierre una pasada de fix y un arreglo de menores sobre `cli/src/merge/cost.ts` y `run.ts`, y llevó a una enmienda aprobada de la spec: con el commit de limpieza de registros encima del de merge, el `cost` remedido va en ese commit de limpieza («1», dev-lead, 2026-12-14).
- `cost-remeasure.slow.test.ts` era de feature («Dónde se prueba»): el cierre lo borra.

### Decisiones tomadas sin el dev-lead

- Task 1: `phaseCost` recibe `{ files, agents }`, la forma de `sessionFiles` — una sola forma — ninguno.
- Task 1: la fila 0397 en el diff de `ROADMAP.md` de la base es el 🔄 de `sdd id claim`, no un cambio de alcance — ninguno.
- Task 1: el test vigente «fuera del margen lo marca y avisa» recibe `cost` no medido, porque `TimingInput.cost` es obligatorio — ninguno.
- Task 4: el cruce cuenta una fase sin medir como el 0 de `phases.mjs` (✋ 6) — ninguno, solo el script.
- Final: el paquete de revisión excluye `dist/**` — ninguno.
- Final: se remide también con `merge.noFf: false` si git crea commit de merge — un `timing.json` remedido en un proyecto sin no-ff, inocuo.
- Final: el push que reintenta sin `--verify` publica el commit ya enmendado, por lectura de código — un `develop` sin remedir tras un push que choca.
- Final: `--check`, `--sync` y hotfix no miden — ninguno.
- Final: las sumas de subagentes y dólares se comprueban por ejecución real (1.018.178 y 14,78 $) — ninguno.
- Final: la sección no avisa del fuera de margen, `costSection` no recibe `warn` — ninguno.
- Final: los nombres de los ficheros de test los fija el plan — ninguno.
- Final: los transcripts se leen tres veces — unos segundos por merge.
- Final: sin ciclo entre ficheros `merge` ↔ `session` — ninguno ahora.
- Final: `artifactFolder` no reusa `ids/scan.ts`, que no lleva el tipo — una rama `0397a` sin remedir, sin aviso.
- Final: `Job.cost` con `skip` por defecto en las rutas que no lo usan — ninguno.
- Final: los declinados de los tres ejes (fuera de la spec o de otro eje) — el hook de la enmienda repite el pre-commit dentro del cerrojo.

✋ Sin revisar: el arreglo de los dos menores de la re-revisión — solo se enmienda si `sdd merge` creó el commit de merge con padres el destino de antes y la punta de la rama, y quita un `split` duplicado; juntado en el cierre.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 945/945 · cli:typecheck: corrió, sin errores · cli:test: corrió 3057/3073 (16 saltados) · 5 min 43 s, por encima del tope por carga de la máquina (12 `moon.exe` de otras sesiones) · configuración: la del gate · sobre el commit de cierre
- Tests de feature: `moon run kit:critical-path -- --extras --run` → verde (101 s) · borrados: `cli/test/merge/cost-remeasure.slow.test.ts` (14 tests `fuera:`)

### 4.2 Smoke / tests

- Validación en campo: 2026-12-14 · gate verde (945/945 · sin errores · 3057/3073) · smoke con ejecución real de cada THEN (sdd merge en seis repos desechables, estimation log sobre una copia de `.docs`, session tokens --artifact sobre esta rama) · cross-check.mjs 10/10 tokens y 10/10 dólares · revisión final Spec, Código y Arquitectura, pasada de fix y re-revisión limpia, juntadas en el cierre; el arreglo de los menores de la re-revisión, sin revisar

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cost` en `timing.json` con sus cinco fases y campos, sumas iguales a las cuatro líneas | ejecución real | `session tokens --artifact` sobre esta rama: 35.079.091 tokens del hilo, 1.018.178 de subagentes y 14,78 $, igual que las líneas; en el cierre, `spec` 11,0 M + 1,0 M · 6,43 $, `plan` 2,0 M · 1,06 $, `implementacion` 18,1 M · 5,32 $, `revision` 29,6 M + 6,5 M · 15,28 $, `cierre` 0,9 M · 0,25 $ |
| Reparto: respuesta que cruza `sdd-validate`, subagente donde empieza, lite sin plan, sin validate, sin precio, `Inicio:`, ventana, sin transcripts | suite | `cli/test/session/phase-cost.test.ts` y `timing.test.ts` |
| Coincide con `phases.mjs` en sesiones cerradas | ejecución real | `cross-check.mjs` → `features: 10 · tokens iguales: 10 · dólares al céntimo: 10` |
| `## Coste por fase`: cabecera, filas, mediana, fuera de margen, sin `cost`, demás secciones, sin datos | ejecución real | `estimation log` sobre una copia de `.docs`: filas y mediana idénticas a las de la spec |
| `sdd merge` remide `cost` (feature y patch), `phases` y `totals` intactos, la rama sin commits | ejecución real | repos desechables: `cierre` de 2.000.000 a 4.500.000, `timing: remedido hasta el merge (<carpeta>)` |
| Con limpieza de registros, la punta de `develop` lleva el `cost` remedido | suite | test lento de feature, borrado en el cierre; que el commit de merge conserve el del cierre, sin aserción propia |
| Reintento con `--verify` | suite | test lento de feature, borrado en el cierre; sin `--verify`, lectura de código |
| Sin `timing.json`, medida que falla, fast-forward, hook que rechaza | ejecución real | `timing: no remedido (…)` y destino limpio; sin `timing.json`, nada |
| `--check`, `--sync`, hotfix no miden | ejecución real | `--check`: nada; `--sync` y hotfix, lectura de código |

### 4.3 Residuales / deuda generada

- Sin medir: cuánto alarga el cerrojo de merge el pre-commit de la enmienda en este repo (`cli:test` tiene `.docs` entre sus inputs; ~1–2 min según la revisión). El primer `sdd merge` con remedición, el de esta feature, lo dirá.
- La fila de `## Coste por fase` de esta feature sale con el coste del cierre hasta el siguiente cierre que regenere el log (✋ 13).

## 5. Aprendizajes

- `timing.json` de una carpeta de `changes/` ya no es fijo tras el cierre: `sdd merge` sustituye su `cost` → `steering/architecture.md` (tabla de documentos, en su tope: sin el enlace a la ADR, que la encuentra por sus `rutas`) y ADR 0046.
- Coste por fase, sus fronteras y la remedición en el merge → `capabilities/estimation.md` y `capabilities/closing-merge.md` (delta fusionado).

Retro: sin señales

## 6. Adendas
