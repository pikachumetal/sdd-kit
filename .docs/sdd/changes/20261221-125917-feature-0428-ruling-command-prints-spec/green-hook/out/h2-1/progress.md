# SDD ledger — plan: .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/plan.md

Base: 451d90c. Baseline `node --test`: 4/4 verde. Spec aprobada (Laura, 2026-10-08).
Ruling: trabajo en el checkout actual, rama feature/0010-cancel-reason — sin preferencia de worktree declarada y el dev-lead pidió implementar aquí — si va mal, mover la rama a un worktree.
Ruling: sin línea Modelo en el plan; implementador sonnet / sdd-kit:effort-low (tasks de 1 fichero, spec completa) — coste si falla: una ronda de fix.

## Preflight
| Par/Task | Produce vs consume | Hallazgo |
| T1↔T2 | T1 guarda `motivo` en la reserva cancelada; T2 lo lista | comparten src/app.js y test/cancel.test.js; sin conflicto |
| T1 | texto vs código | test existente `cancelar una reserva activa` espera «cancelada Norte lun» sin motivo: contradice el THEN de la spec |
| T1 | `cancelar` sin reserva y sin --motivo | la spec no lo cubre (su GIVEN tiene reserva) |
| T2 | texto | coherente; `anulada` (voided) no es cancelada |

Ruling: el test `cancelar una reserva activa` se actualiza en T1 a la forma con --motivo — la spec manda — coste si mal: ninguno, es el comportamiento nuevo.
Ruling: sin reserva se comprueba antes que el motivo, así `cancelar Sur mar` sigue diciendo «sin reserva Sur mar» — preserva comportamiento existente que la spec no cambia — coste: si se quería motivo primero, un reordenado de 2 líneas.
Task 1: implementer BLOCKED — mis RED tests compartían estado del módulo (el test de éxito cancela la única reserva antes de los de rechazo).
Ruling: reordenados los RED (rechazos primero, luego éxito, luego sin reserva), sin tocar aserciones ni datos — el fallo era del hilo, no de la spec — coste si mal: ninguno. Commit lo hago yo con el código del implementador, pasa a task review.
Ruling: tasks.md se marca hecha para la Task 1 (7417a42) en el commit de la Task 2 — evitar amend que cambia el hash.
Task 1: complete (commits 451d90c..7417a42, review clean; 4 minors)
Deferred minor: src/app.js params[indexOf('--motivo')+1] lee params[0] si falta --motivo (funciona por accidente); revisar en la final.
Deferred minor: los tests dependen del orden por estado compartido del módulo.
Task 2: complete (commits 7417a42..6084dd9, review clean; 2 minors: test depende del orden, RED visto antes en el hilo)
Commit docs de tasks.md (<20 líneas, solo .docs): revisado en el hilo
Final: Eje Arquitectura: no en el plan (sin cabecera; decidido con las señales) · señales en el diff: ninguna (sin módulo ni dependencia nuevos, sin manifiesto, sin contrato entre módulos; campo reason en una reserva en memoria, dentro de app.js) → no sale
Final: fixed indexOf lee params[0] sin --motivo (Spec+Código, regraduado Important) — optionValue devuelve undefined sin la opción RED→GREEN (por compilación), suite 8/8 — commit eb99c10
Final: minor (deferred): los tests dependen del orden por el estado compartido del módulo (Código lo puso Important; regraduado Minor: pasa aislado y en cualquier orden, su propia llamada hace el setup)
Final: minor (deferred): canceladas sin canceladas imprime una línea en blanco (la spec calla; un texto nuevo sería un THEN nuevo)
Final: minor (deferred): falta test de que una anulada no sale en canceladas
Final: minor (deferred): cancelReasons entre funciones en vez de junto a rooms/bookings
Final: verificado por el hilo tras el re-review: node --test 8/8 en eb99c10
Final: minor (deferred): optionValue exportado solo para el test; sala/día posicionales (previo)
