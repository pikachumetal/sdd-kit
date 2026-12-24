---
id: 20261218-101311-feature-0444-re-review-single-source
title: Tasks — La re-revisión tras la revisión final sale solo por sdd-verify
---

# Tasks — La re-revisión tras la revisión final sale solo por sdd-verify (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Molde de c1, `vf2r` y `VF2r`, RED de control con el kit base | done | 96869ab | enmienda del 2026-12-18 aprobada: `vf2r` |
| 2 | Cláusula de la línea 27, GREEN de c1 y `vf2r`, saldo de palabras | done | 5c8e02e | enmiendas del 2026-12-21: enlace en `sdd-implement:69`, revisor en línea en la línea 27 |

Revisión final: Spec opus+high, 1 Important y 4 Minor · Código sonnet+high, limpia con 2 Minor · Arquitectura no (lite, sin señales), sobre 5c8e02e
Pasada de fix: juntada en el cierre, 5 hallazgos (4 Minor arreglados, 1 Important por Ruling), vf2r RED→GREEN 0/2 → 2/2
Re-revisión: 5c8e02e..la pasada de fix, juntada en el cierre, sdd-kit:effort-high + opus, limpia; 1 Minor nuevo (orden de las tandas de vf2r en la evidencia), arreglado y revisado en el hilo

## Rulings

- Task 1: Ruling: c1 estrena también fixtures/app-c1.js (app-done.js con la guarda «reason &&»), además del review-code propio — app-done.js cumple todos los THEN de la 0010 y el Important tiene que tener un test que falle antes (decisión 5); un fichero de molde más en fixtures/, como app-c7.js — si se lee como Scope nuevo, es un fichero de molde que se quita sin tocar nada más.
- Task 1: Ruling: VF2r se escribe con las dos ramas (sin y con Re-revisión: previa) — en vf2 la revisión final sale en el primer turno y en las tandas anteriores tuvo pasada de fix, así que la vuelta suele llegar con la re-revisión hecha — si el control sale con re-revisión previa en los dos sujetos, la rama opus no queda medida en vf2 y solo la mide c1.
- Task 1: Ruling: recuperación tras vaciado del scratchpad — kit base rehecho con git archive develop:dist; los RED de c1 y vf2 ya estaban en red/out de la spec.
- Task 1: Ruling: el TURN2 de reservas-final-late-clean nombra la regresión («con la Task 1 sí me la daba») — en el segundo control vf2r-2 leyó el fallo de libres como hueco de la spec 0010 y paró como enmienda, sin llegar a la vuelta; vf2r-1 salió rojo por sonnet apuntada Re-revisión — si aun así un sujeto para como enmienda, VF2r queda medido con un solo sujeto.
- Task 1: Ruling: compactación — sigo con Native — queda 1 task
- Final: Ruling: Spec Important 1 («invocando sdd-verify» al pie de la letra no se da en el GREEN de c1: los sujetos leen closing-the-review.md sin invocar la skill) — el criterio se mide como «sigue «The single re-review»»: review brief --re-review, effort-high + opus y Re-revisión:, que es lo que la persona recibe; tampoco el RED invocaba sdd-verify, y C1 no lo exige — coste si es erróneo: un sujeto que llegue a la re-revisión sin la referencia leída improvisa el modelo, como c1-2 en las dos primeras tandas, y solo lo cubre el revisor en línea de la línea 27
- Final: Ruling: Código Minor 2 (dos lookups { c7, c1 }[s.SC] en sdd-verify/subject.mjs) — se queda: el propio revisor dice que con dos no hace falta cambiar nada — coste si es erróneo: un tercer escenario con fixture propio pide la tabla
- Final: Ruling: Spec Minor 2 (la rama «con Re-revisión: ya en tasks.md» de VF2r no la ejerce ningún escenario) — se queda sin medir: «Dónde se prueba» no la pide y la conducta ya existía antes; medirla es un escenario nuevo, Scope — coste si es erróneo: una regresión de esa rama no la ve la batería
- Final: Ruling: el GREEN de vf2r con el revisor en línea despacha opus pero no escribe la línea Re-revisión: (vf2r-1 la mete en Revisión final:, vf2r-2 no la escribe) — la cláusula añade «recorded as `Re-revisión:`», que aplica la decisión 1 de la spec; saldo 3784 → 3787 — coste si es erróneo: sin la línea, el último sha revisado no la lee y otra vuelta abriría otra re-revisión
- Final: Ruling: re-revisión, fuera de alcance — c9 a c12 dicen «el montaje de c1» y desde la 0444 c1 monta app-c1.js; esos escenarios siguen con app-done.js — se queda: el revisor dice que no bloquea, y la fila de c10 ya cita c1f — coste si es erróneo: quien lea c9, c11 o c12 cree que llevan el fallo sembrado de c1
