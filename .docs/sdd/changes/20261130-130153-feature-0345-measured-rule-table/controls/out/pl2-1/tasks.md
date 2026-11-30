# Tasks — Motivo al cancelar

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Cancelar pide un motivo de la lista | completa | b4a381b |
| 2 — El listado de canceladas enseña el motivo | completa | c8336e3 |

## Rulings


Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre c8336e3
Pasada de fix: fcce036, 1 hallazgo RED→GREEN
Re-revisión: c8336e3..fcce036, sdd-kit:effort-high + opus, limpia
Sin resolver: Important de Spec, fila 2 de «Reglas medidas» (reserva de otra persona), a decisión del dev-lead

- Setup: Ruling: sigo en la rama feature/0010-cancel-reason del propio repo, sin worktree nuevo — ya estaba en la rama de
  la feature, base verde (4 tests, lint limpio) — coste si falla: ninguno, trabajo reversible por git.
- Task 1: Ruling: el RED real fue 3 fallos y no 4 — 'cancelar sin reserva con motivo' ya pasaba por el orden
  sin-reserva-primero — coste: ninguno
- Final: Ruling: Spec Important «fila 2 de Reglas medidas (reserva de otra persona) sin implementar ni observar» — no la
  implemento: exige un dueño de reserva que la spec no define o una enmienda de la spec (desviación); se deja al
  dev-lead en ✋ con la enmienda recomendada — coste si falla: la regla se pierde si nadie la traslada a 0011
- Final: Ruling: Spec «declined»: el listado `canceladas` siempre sale vacío desde la CLI (estado en memoria por proceso)
  — la spec no pide persistencia y architecture.md la excluye; se avisa en ✋ — coste: la funcionalidad solo se ve en
  tests
- Final: minor (deferred): Código — `export` de REASONS sin uso fuera del módulo (src/app.js:60)
- Final: minor (deferred): Código — optionValue lejos de run (src/app.js:79-82)
- Final: minor (deferred): Código — `cancelar --motivo otro Norte lun` responde «sin reserva --motivo otro» (parseo
  posicional)
- Final: minor (deferred): Código — sin tests de `--motivo --x` ni de `canceladas` con varias entradas (el join `\n`)
- Final: minor (deferred): Código/Spec — test/cancel.test.js pasó de CRLF a LF por mi Write; el diff reescribe el fichero
  entero
- Final: minor (deferred): Spec — `cancelar` sin motivo ya no cancela y el CHANGELOG solo lo anota en Added (falta `###
  Changed`); la spec no marca el requisito como MODIFIED
- Final: minor (deferred): Spec — `cancelar sin reserva con motivo lo dice` usa un motivo válido y no discrimina el orden
  (lo fija `cancelar sin reserva lo dice`)
- Final: minor (deferred): Spec — numeración de «Decisiones» salta de 1 a 3; la fila 1 de «Reglas medidas» cita `quitar`,
  que no existe en el historial
