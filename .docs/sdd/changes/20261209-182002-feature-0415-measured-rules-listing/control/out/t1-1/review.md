# Review — spec 0011

## Ronda 1

Dominio (opus)
1. **Aceptado** — Crítico: `--como Pedro` anulando lo suyo contradice «Anulación» y la «Cancelación» de 24 h de PRODUCT.md → quitada la decisión 7 vieja; ahora decisión 5 y escenario `--como Pedro` rechazado.
2. **Aceptado** — `ADDED` oculta el comportamiento que cambia → decisión 3 y tabla «Lo que se retira»; escenario sin `--como`.
3. **Aceptado** — `person` y reservas sin él → decisión 4 (solo el responsable anula una reserva sin `person`).
4. **Aceptado** — la 0011 invade la 0009 → decisión 1, y `ROADMAP.md` entra en el Scope.
5. **Aceptado** — faltaban las cinco reglas → sección «Reglas de la capacidad — responsables-de-sala».
6. **Aceptado** — nombres de capacidad en inglés → `responsables-de-sala` y `reservas` (decisión 9).
7. **Aceptado** — orden de comprobaciones → decisión 7 y escenarios.
8. **Aceptado** — `--como` no autentica, mayúsculas → decisión 2 y escenario `--como ana`.
9. **Rechazado** — Ana, Luis y Pedro como datos reales en `data/` → son los valores que dio el dev-lead para el fichero; se entregan como punto de partida y la decisión 1 pide cambiarlos por los reales. En los tests van en un fichero temporal.

Técnica (sonnet)
1. **Aceptado** — Crítico: fichero ausente o inválido → decisión 8 y escenario.
2. **Aceptado** — Crítico: fixture y «sigue activa» no comprobables → `libres 10:00-12:00` y la reserva sembrada en `src/app.js` (decisión 4, «Dónde se prueba»).
3. **Aceptado** — Crítico: reserva sin `person` → decisión 4.
4. **Aceptado** — escenarios de combinaciones → mayúsculas y reserva inexistente en el delta; `--como` sin valor cuenta como falta (decisión 2).
5. **Aceptado** — orden de validaciones → decisión 7.
6. **Aceptado** — literales sin decisión → decisión 6.
7. **Aceptado** — parseo de `--como` → decisión 2.
8. **Aceptado** — formato y ruta de `managers.json` → decisiones 1 y 8; `data/` se crea (Scope).
9. **Aceptado** — aislar el fichero en los tests → decisión 8 (ruta opcional) y «Dónde se prueba».
10. **Aceptado** — requisito sin superficie → `managerOf` nombrado en el delta.

## Ronda 2

Segunda ronda (sonnet, siete puntos)
1. **Aceptado** — el Intent dejaba entender que quien reservó anula → Intent reescrito.
2. **Aceptado** — tests de hoy con `anular` → ninguno (`git grep -n anular -- test/`), dicho en decisión 3 y Scope.
3. **Aceptado** — `reservas` sin «Reglas de la capacidad» → añadida.
4. **Aceptado** — avisos y datos mezclados entre capacidades → repartidos; los seis textos en `reservas`.
5. **Aceptado** — `--como` sin valor, con `=` y en otra posición sin escenario → decisión 2 y escenarios.
6. **Aceptado** — reserva sin `person` sin escenario → Sur mié sembrada sin persona, con su escenario.
7. **Aceptado** — JSON válido pero mal formado → decisión 8 define «no se puede leer»; escenarios en las dos capacidades.
8. **Aceptado** — «Pedro tiene `cancelar`» no observable → quitado del THEN.
9. **Aceptado** — normalización de día y sala → decisión 6: como hoy, tal cual.
10. **Aceptado** — firmas públicas nuevas → `run(cmd, params, ruta?)` y `managerOf(sala, ruta?)` en el Scope.
