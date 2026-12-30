# Review — 0035

## Ronda 1

1. **Aceptado** — Crítico: el asistente no está nombrado ni probado → pregunta en ✋ y fila «sin medir»
2. **Aceptado** — Crítico: «conserjería» contradice `PRODUCT.md` → pregunta en ✋; `PRODUCT.md` no se toca sin respuesta
3. **Aceptado** — Crítico: la regla aceptaba rutas de red → regla corregida, escenario y fila negativos
4. **Rechazado** — los argumentos sin tildes ni comillas bloquean usos legítimos → las salas son Norte y Sur y ninguna orden pide nombre; ampliar la clase no sirve a ninguna orden de hoy. El límite queda en ✋ 7
5. **Aceptado** — `cancelar` y `anular` sin escenario ni aviso → escenario, aviso en el README y ✋ 4; se mantienen dentro de la regla
6. **Aceptado** — faltan escenarios negativos → requisito «La regla solo acepta las órdenes de las salas»
7. **Aceptado** — la fila del README pasa sin el comportamiento → `test/readme.test.js` en el Scope
8. **Aceptado** — faltan las reglas de la capacidad → añadidas
9. **Aceptado** — el apartado no dice qué sigue preguntando → Scope y escenario; dónde se pega depende del asistente (pregunta en ✋)
10. **Aceptado** — casos de fallo no reproducibles → se cita la primera redacción y cada fila prueba la regla

## Ronda 2

1. **Aceptado** — Crítico: el asistente sigue sin nombrarse → sigue abierto, va al gate; la prueba en él es condición de cierre
2. **Aceptado** — Crítico: acepta cualquier `src/app.js` local → Intent y Límites rebajados, escenario y aviso en el README
3. **Aceptado** — acepta subcomandos futuros → subcomandos enumerados
4. **Aceptado** — qué puede hacer conserjería con `cancelar` y `anular` → sin decidir por el agente: preguntas del gate y ✋ 4
5. **Aceptado** — el límite de rutas estaba incompleto → ✋ 7
6. **Rechazado** — reservar con nombre → el programa solo tiene `reservar <sala> --cada-semana`, sin nombre
7. **Aceptado** — el test solo probaba la regla → comprueba los avisos del apartado
8. **Aceptado** — no se decía cómo lee el test la regla → «Dónde se prueba»
9. **Aceptado** — faltaban casos en el escenario → añadidos
10. **Aceptado** — «Avisos: no aplica» contradecía el escenario → aviso escrito
