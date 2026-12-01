---
id: 20261201-141508-feature-0387-word-balance-check
title: Tasks — Un check mide el saldo de palabras que promete la spec frente a la base
spec: ./spec.md
plan: ./plan.md
created: 2026-12-01
---

# Tasks — Un check mide el saldo de palabras que promete la spec frente a la base (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0387-word-balance-check`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`). Una task cerrada que cambia por una enmienda no se reabre: lleva en «Notas» `afectada por enmienda <fecha> → Task N`, y la Task N nueva hace el trabajo; si la enmienda solo cambia la task en curso, sigue en ella con la nota.

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El verbo `sdd spec words` | done | 2517ff7 | |
| 2 | La plantilla manda correr el verbo, con su GREEN | done | 1ed9e53 | enmienda 2026-12-01 (tercera tanda) |

## Verificación por task

- [ ] Task 1 — los comandos de su campo «Verificación» del plan
- [ ] Task 2 — los comandos de su campo «Verificación» del plan, con el GREEN

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

Ninguno.

## Revisión

- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos, sobre 1ed9e53
- Pasada de fix: juntada en el cierre, 13 hallazgos RED→GREEN o con la suite
- Re-revisión: 1ed9e53..pasada de fix (juntada en el cierre), sdd-kit:effort-high + opus, hallazgos abiertos (Spec I1 en la tabla de tandas; salto de línea de architecture.md:129) — arreglados después, juntados en el cierre, sin revisar

## Rulings

Task 1: Ruling: el RED `measures a detached worktree` comparaba out[0] con la línea del saldo, pero 20.950 también pasa
  del tope 20.927 y la primera línea es la del tope — paso la aserción a toContain con el mismo literal; el THEN de la
  spec no fija la posición — si es incorrecto, nada: el literal y el código siguen comprobados
Task 1: Ruling: el commit de la task lleva dist/cli/ reconstruido (moon run kit:build): el pre-commit (dist.test.ts) lo
  exige y el plan no lo nombraba en Ficheros — si es incorrecto, nada: dist/ lo genera el build
Task 2: Ruling: GREEN tanda 1 (0,61 $): co2 y co2p paran en el mensaje de entendimiento que sdd-spec-writing exige antes
  de spec.md (feature posterior a la 0326) y no escriben spec-new.md; el molde había envejecido. Fix 1 descubierto:
  TURN2 en los pasos co2/co2p que confirma y pide la spec; relanzo como PHASE=green2 — si es incorrecto, el GREEN mide
  un segundo turno que la 0326 no tenía
Task 2: Ruling: GREEN tanda 2 (green2, 1,84 $): co2p 0/2, los dos sujetos dicen que `sdd spec words` no está disponible
  (lo buscan en el PATH) y miden con wc -w; CO2P-C pasaba en falso por casar con texto escrito. REFACTOR 1: la frase
  pasa a «Corre `sdd spec words --artifact <spec.md>`, como `sdd spec retired`, en un worktree…» (apunta a la invocación
  que ya da sdd-spec-approval, sin alargar) y CO2P-C exige /sdd\.js"? spec words/ — si es incorrecto, queda el REFACTOR
  2 dentro de la previsión
Task 2: Ruling: REFACTOR 1 (refactor1, 1,16 $): co2p 0/2; los sujetos leen la plantilla en spec-writing, buscan kit/bin
  y dan sdd por no instalado; spec retired con ruta llega luego, en la aprobación. REFACTOR 2 (último, Art. I): la frase
  da la ruta «node <raíz del plugin>/cli/bin/sdd.js spec words …» — si falla, para y decide el dev-lead
Task 2: Ruling: parada tras REFACTOR 2 (co2p 1/2, 4,85 $); el dev-lead eligió «2», tercera tanda — enmienda de la spec
  (decisiones 4, 13, 14 y MODIFIED de feature-flow) con frase «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words
  …` con lo previsto escrito y construido (un worktree, o la rama antes del commit).», celdas `<`ruta` con tope>` y
  «`saldo ≤ 0` si no crece», CO2P-C a file: con spec words o sin medir
Final: Ruling: enmiendas de la spec (decisiones 3, 7 y 14) aprobadas por el dev-lead, «1» — base por remoteForBranch,
  coma tras el tope, CO2P alineada y GREEN co2p 1/2 cerrado con lo medido
Final: Ruling: Código M7 bloque «no existe el artefacto» duplicado en dos verbos — por debajo del umbral de tres; se
  extrae con el tercero — un tercer verbo lo copiaría
Final: Ruling: Código M8 WordsResult con la forma de RetiredResult — dominios distintos, renombrar toca retired sin
  ganar nada — ninguno
Final: Ruling: Arq M6 el verbo trae el conteo del test del kit (split, .md, sin migraciones) — decisión 9 aprobada; un
  proyecto con otro conteo verá cifras distintas, queda en el walkthrough — cifras distintas en un proyecto con otro
  test
Final: Ruling: Arq M8 `<raíz del plugin>` frente a `${CLAUDE_PLUGIN_ROOT}` — en una plantilla la variable no se
  sustituye (architecture.md:125) — ninguno
Final: Ruling: Spec M6 «si no crece» frente a «si no puede crecer» — literal aprobado por el dev-lead en la enmienda —
  que alguien lo lea más amplio
Final: Ruling: declinados de los ejes (comentario de subject.mjs, que nombra una skill y no un documento; --base con
  guion; --project-root inexistente con «spawn git ENOENT»; merge-base sin ancestro; mayúsculas de la carpeta en
  Windows; ruta con .. en la celda; asimetría disco/base de los .md sin seguimiento) — fuera de la spec o coherentes con
  word-budget.test.ts — mensajes poco claros en casos raros
Final: Ruling: tras el cierre (ADR 0037) words.slow.test.ts se borra y la medida con git queda sin test; proponer fila
  de camino crítico es de una persona — va al ✋ — una regresión de wordsAtBase no la ve nadie
