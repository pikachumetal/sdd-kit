---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 9edaff7 | |
| 2 | Listado de canceladas | done | 4d203a0 | |
| 3 | Arreglo de la revisión final (dd4dda3) | done | 26a967b | revierte fd1cddd en `libres`; tests de sin --motivo, sin reserva y libres tras cancelar; 2 e2e no core fuera |



Revisión final: Spec opus+high, 1 Critical · 2 Important · 1 Minor · Código sonnet+high, 1 Critical · 3 Important · 2 Minor · Arquitectura no (plan), sobre dd4dda3
Final: gate de cierre rojo solo en e2e: 7/7 ERR_CONNECTION_REFUSED en localhost:51689 (entorno sin levantar, no el código); a repetir con env-up
Pasada de fix: 26a967b, 5 hallazgos RED→GREEN (libres tras cancelar RED visto: «Sur» ≠ «Norte, Sur»)
Re-revisión: dd4dda3..26a967b, sdd-kit:effort-high + opus, 5 Critical/Important resueltos · 3 Minor abiertos
Gate repetido con entorno (env-up): unit 8/8 · e2e 5/5 sobre 26a967b
Final: minor (deferred): CRLF→LF de fd1cddd sigue en src/app.js y el fix lo extiende a test/cancel.test.js y e2e/cancel.e2e.mjs; el resto del repo es CRLF
Final: minor (deferred): `MOTIVOS` en test/cancel.test.js guarda el mensaje entero (mejor `MOTIVO_NO_VALIDO`)
Final: minor (deferred): el setup de `canceladas` y `libres` en test/cancel.test.js depende de que `Norte lun` se cancele con el mismo motivo (estado compartido del módulo)
Final: Eje Arquitectura: no en el plan (sin cabecera) · señales en el diff: ninguna (package.json solo añade `scripts`, sin dependencias; sin módulo nuevo, contrato ni datos) → no sale
Final: Ruling: `fd1cddd` (libres según estado) no está en el plan ni en la spec; la revisión lo cubre y el Spec axis lo juzga — coste si es erróneo: cambia qué salas salen libres

## Rulings

- Task 2: Ruling: el test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — coste si es erróneo: el test falla si corre solo o en otro orden

- Task 3: Ruling: `fd1cddd` se revierte (libres vuelve a `status === 'active'`) en vez de pedir una enmienda — restaura el comportamiento aprobado y previo a la 0010; si el cambio era intencionado, hace falta enmienda del dev-lead — coste si es erróneo: cancelar deja de liberar la sala hasta la enmienda
- Task 3: Ruling: el CRLF→LF de `fd1cddd` no se toca — el índice ya está en LF (`i/lf`) y no hay `.gitattributes`; no hay nada que normalizar — coste si es erróneo: ruido de diff en Windows
