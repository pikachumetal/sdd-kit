# Review de la spec — 0402

## Ronda 1

Un revisor, siete puntos, sonnet.

- **Aceptado** — Crítico · Approach: no fijaba el operador tras redondear, y con `>=` el 0,54177 $ se rechazaría igual → decisión 7: `<=` en céntimos, el de hoy; «Dónde se prueba» lleva el caso que lanza (0,54177 $) y el que para (0,54577 $).
- **Aceptado** — Importante · Decisión 1: no quedaba claro si la pista sale con una sola variable → decisión 1 lista las pistas de hoy y dice que con una sola sale el literal de hoy.
- **Aceptado** — Importante · Decisión 3: sin `SPEC_DIR` se pedía `SUBJECT_CAP` quizá de más → se nombra con la pista `(si la spec de SPEC_DIR no trae previsión)`.
- **Aceptado** — Importante · «Dónde se prueba»: sin escenarios que separen los casos, y con tests que pasarían con un fragmento → seis escenarios GIVEN/WHEN/THEN con el literal entero.
- **Aceptado** — Importante · Approach A: «función pura» lee la spec, y la precedencia ausente/valor cambia sin declararse → Approach dice `fs` inyectado; decisión 4 declara la precedencia, con su test.
- **Rechazado** — Importante · Decisión 5: dos criterios para el mismo techo → `refuseSpentCap` es la parada previa a la tanda y solo puede ser más estricta que `capReached`, nunca más permisiva; la decisión 5 lo dice con el borde de 0,5404 $.
- **Aceptado** — Menor · Scope: `ROADMAP.md:22` y `operations.md:258` sin decir si se editan → Scope: «No se editan».
- **Aceptado** — Menor · `BATTERY` sola sale de otro sitio → decisión 6 dice quién la emite; test de `BATTERY` sola.
- **Aceptado** — Menor · Estimación corta con confianza alta → 1 h, confianza media.

## Ronda 2

Un revisor, siete puntos, sonnet. Sin Crítico: no hay tercera ronda.

- **Aceptado** — Importante · Decisiones 1 y 3: la pista de `SUBJECT_CAP` sin `SPEC_DIR` no es la de hoy → decisión 1 lo dice.
- **Aceptado** — Importante · `SUBJECT_SH` y `SCENARIOS` de `REQUIRED` desde `batteryPlan` → decisión 2: `batteryPlan` las pone antes de pedir la lista.
- **Aceptado** — Importante · Precedencia frente a `sin batería` sin escenario → escenario con `COST_CAP` ausente y batería inexistente.
- **Aceptado** — Importante · Decisión 6 contra Scope sobre el «Toca» de la fila → decisión 6: el cambio toca además esos ficheros; la fila no se edita.
- **Aceptado** — Importante · El escenario de céntimos no separa redondear el total de redondear cada precio → escenario con `COST_CAP=0.49`, uno en curso y 0,24577 $.
- **Rechazado** — Menor · Faltan los casos de previsión legible y de `SPEC_DIR` ausente en `readConfig` → los cubren la rama «con previsión legible» del tercer escenario y el primero, de `batteryPlan`, que pasa por la misma lista que `readConfig`.
- **Aceptado** — Menor · Recuento de tests → nueve en la estimación.
- **Aceptado** — Menor · El borde de `refuseSpentCap` sin test → escenario con 0,5404 $ gastados.
