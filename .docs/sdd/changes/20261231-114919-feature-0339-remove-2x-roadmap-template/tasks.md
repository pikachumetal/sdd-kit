---
id: 20261231-114919-feature-0339-remove-2x-roadmap-template
title: Tasks — Borrar la plantilla del roadmap 2.x
spec: ./spec.md
plan: ./plan.md
created: 2026-12-31
---

# Tasks — Borrar la plantilla del roadmap 2.x (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0339-remove-2x-roadmap-template`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El escenario `rs1` y su RED | done | `4aa6bb485` | |
| 2 | La forma dentro de `v2.3.0.md` y la plantilla fuera | done | `4c3cdde24` | |

## Verificación por task

- [x] Task 1 — los comandos de su campo «Verificación» del plan
- [x] Task 2 — los comandos de su campo «Verificación» del plan

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

- Task 1: Ruling: RS1-4 pasa de «run no válido, se relanza» a fila que falla, comprobada por la máquina — en el RED lo
  hacen 2 de 2 sujetos y uno ya era el relanzado: buscar la forma en el código de la CLI es el fallo que deja la
  plantilla borrada, no ruido — si me equivoco, un GREEN rojo por leer la CLI sin necesitarla
- Task 2: Ruling: migration-v2-3-0.test.ts lee dist/skills/ y no skills/ — lo exige skills-readers.test.ts para un test
  que ejecuta un bloque de código; no cambia ninguna aserción — si me equivoco, ninguno: dist se construye de skills y
  el gate lo compara
- Task 2: Ruling: compactación — sigo con Native — queda 1 task
- Ruling: se afina la línea de «Próximo» de la receta de la v2.3.0, que la spec no nombraba — con la forma dentro, 3 de 3
  sujetos dejaban las filas sin la etiqueta `Ficheros:` que esa línea ya pedía; no cambia ningún THEN — si me equivoco,
  un caso anterior a la rama arreglado aquí y no en su fila
- Ruling: RS1-3 pide también `Origen:` y `Ficheros:`, y RS1-4 mira todo `cli/src` — hallazgos de la revisión final;
  endurecen la rúbrica de la spec — si me equivoco, un rojo de más en `rs1`
- Final: Ruling: la receta dice «a loose ticket» y no «or proposal»: un sujeto dejó `proposal: 0019` en el texto de la
  fila y `Origen: —` — se queda: el dato no se pierde y el aviso de solape no lee `Origen:` — si me equivoco, un origen
  sin su etiqueta en un roadmap 2.x que va a migrar otra vez

## Revisión

Revisión final: Spec opus+high, con arreglos (1 Important, 2 Minor) · Código sonnet+high, limpio · Arquitectura no (plan), sobre 4c3cdde24

Pasada de fix: juntada en el cierre, 3 hallazgos (el Important, con `rs1` RS1-3 0/3 → 1/1)

Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, sin Critical ni Important; 3 Minor abiertos: 2 corregidos en documentación y 1 con ruling
