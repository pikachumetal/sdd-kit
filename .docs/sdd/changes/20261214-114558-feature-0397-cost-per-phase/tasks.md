# Tasks — 0397 coste por fase

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Coste por fase en `timing.json` | hecha | e7d094a |
| 2 — `## Coste por fase` en el log | hecha | 334b4fc |
| 3 — `sdd merge` remide `cost` | hecha | b576961 |
| 4 — Cruce con `phases.mjs` | hecha | b2fffb1 |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos, sobre la última task (b2fffb1) y lo juntado en el cierre
Pasada de fix: juntada en el cierre, 7 hallazgos RED→GREEN
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, todos los hallazgos resueltos; 3 menores nuevos de la pasada de fix

## Rulings

- Task 1: Ruling: `phaseCost` recibe `{ files, agents }`, la forma que ya devuelve `sessionFiles`, en vez de `{ threads, agents }` — una sola forma para los dos — coste si es un error: ninguno, renombre interno.
- Task 1: Ruling: la fila 0397 sale en el diff de ROADMAP.md de la base — es el paso a 🔄 que publicó `sdd id claim`, no un cambio de alcance — coste si es un error: ninguno
- Task 1: Ruling: el test vigente «fuera del margen lo marca y avisa» de timing.test.ts llama a buildTiming sin cost; se le añade cost no medido porque TimingInput.cost es obligatorio — coste si es un error: ninguno, no cambia lo que comprueba
- Task 4: Ruling: el cruce cuenta una fase sin medir (null) como el 0 de phases.mjs, tokens y dólares, como dice el ✋ 6 de la spec; la primera pasada la marcaba «sin precio» — coste si es un error: ninguno, solo afecta al script del cruce
- Final: Ruling: el paquete excluye además dist/** — copia construida de cli/ que el diff da como binario y duplica cli/src — coste si es un error: ninguno, dist sale de moon run kit:build
- Final: Ruling: Spec m6 (remide también con merge.noFf false si las ramas divergen y git crea commit de merge) — el criterio de ✋ 9 y 11 es «con commit de merge»; con divergencia lo hay y el commit lo crea este merge — coste si es un error: un timing.json remedido en un proyecto sin no-ff, inocuo
- Final: Ruling: Spec m7 push que reintenta sin --verify — publish no vuelve a llamar a mergeFeature, así que publica el commit ya enmendado (lectura de código; plan §4) — coste si es un error: un develop sin remedir tras un push que choca
- Final: Ruling: Spec m7 --check, --sync y hotfix no miden — --check sale antes de remeasureCost (smoke real: nada), el hotfix lleva cost skip y --sync no pasa por mergeIntoIntegration — coste si es un error: ninguno
- Final: Ruling: Spec m7 sumas de subagentTokens y usd contra las líneas del informe — mismos ficheros y mismo readResponses; en ejecución real sobre esta rama, 1.018.178 y 14,78 $ iguales — coste si es un error: ninguno
- Final: Ruling: Spec m7 sin aviso en la sección por fuera de margen — costSection no recibe warn: no puede avisar — coste si es un error: ninguno
- Final: Ruling: Spec m9 nombres de fichero de test distintos de «Dónde se prueba» — los fija el plan §1.1 — coste si es un error: ninguno
- Final: Ruling: Arquitectura m3 (transcripts leídos tres veces) — la medida va fuera del cerrojo y tarda segundos; el arreglo de Código m1 quita el git repetido — coste si es un error: unos segundos por merge
- Final: Ruling: Arquitectura m4 (ciclo de carpetas merge ↔ session) — sin ciclo entre ficheros; session/window.ts → merge/policy.ts ya existía; bajar configuredMergeInto es otro cambio — coste si es un error: ninguno ahora
- Final: Ruling: Arquitectura m6 (artifactFolder no reusa ids/scan.ts) — las regex de scan.ts no llevan el tipo (feature/patch), que es lo que elige la carpeta; los ids con sufijo son heredados — coste si es un error: una rama 0397a sin remedir, sin aviso
- Final: Ruling: Arquitectura m7 (Job.cost en rutas que no lo usan) — pasarlo por parámetro alarga integrate y publishVerified; skip por defecto es explícito — coste si es un error: ninguno
- Final: Ruling: declinados de Spec (timing.json measured false; ids sin ceros; campos de cost hechos a mano; calidad de funciones; ADR candidata) — el primero ya es arreglo (no se remide); los demás, fuera de la spec o de otro eje; la ADR la escribe el cierre — coste si es un error: ninguno
- Final: Ruling: declinados de Código (hotfix; hooks del destino; reparto del subagente; frontera merge/session; mediana con no medidas; any en tests) — decisiones de la spec o de otro eje — coste si es un error: ninguno
- Final: Ruling: declinados de Arquitectura (hook dentro del cerrojo; coste tras arrancar sdd merge; log sin regenerar; mergedAt con dos merges; forma de funciones; borrado del test lento) — ✋ 9, 13 y Scope de la spec, o de otro eje — coste si es un error: el hook de la enmienda repite el pre-commit dentro del cerrojo (va al informe)
