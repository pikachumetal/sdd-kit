# Tasks — 0010 Motivo al cancelar

| Task | Estado | Commit |
| --- | --- | --- |
| Task 1 — Cancelar con motivo | hecha | bfaa367 |
| Task 2 — Listado de canceladas | hecha | 377d641 |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 377d641
Pasada de fix: juntada en el cierre, 2 hallazgos RED→GREEN
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, todo atendido, sin rotura nueva

## Rulings

Final: Ruling: [Spec I3] `canceladas` desde la terminal sale vacío porque las reservas viven en memoria por proceso — la
  base ya era así para cancelar y anular, y la spec no fija almacenamiento; el THEN se cumple dentro de un proceso;
  añadir persistencia cambiaría la salida observable y es otra decisión (feature o deuda) — si el dev-lead esperaba
  rastro entre ejecuciones, el motivo no sirve en uso real y la 0012 lo hereda
Final: Ruling: [Código, declinado] app.js junta estado, parseo y CLI en un módulo — ya era así en la base; el eje
  Arquitectura no salió (señales: ninguna salvo datos declarados) — coste: deuda de estructura si crece
Final: Ruling: [Código, declinado] evidencia RED de las tasks — no hay copia RED en el paquete; los tests de las tasks
  reescriben los antiguos para el comportamiento nuevo y fallarían contra la base (salida sin motivo) — coste: un test
  ajustado al código pasaría sin detectar
Final: Ruling: [no verificado, ambos ejes] la suite — verificado en el hilo: gate `node --test` 5/5 sobre 377d641 y 7/7
  tras el pase
Final: minor (deferred): el test de `canceladas` depende del estado que deja el primer test (Spec m4 = Código m3)
Final: minor (deferred): `canceladas` sin canceladas imprime una línea vacía (Spec m5 = Código m4)
Final: minor (deferred): falta un test que fije que un motivo no válido no cancela una reserva existente (Spec m6)
Final: minor (deferred): el motivo se valida antes que la existencia de la reserva y no está fijado por separado (Código
  m1)
Final: minor (deferred): reasonOf toma cualquier token tras --motivo (Código m2)
Final: minor (deferred): reasons y cancelledList quedan lejos de las definiciones del módulo (Código m5)
Final: minor (deferred): el test «sin --motivo» usa Norte lun ya cancelada por el primer test; depende del orden de
  validación (re-revisión)
Final: Ruling: [re-revisión, no verificado] salida de los tests del pase — ejecutada en el hilo: `node --test` 7/7 (pass
  7, fail 0), y cada test nuevo falla con su mutante
