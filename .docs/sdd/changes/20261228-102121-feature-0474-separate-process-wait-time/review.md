# Review — feature 0474

## Ronda 1

- **Aceptado** — Crítico: un subagente que muere sin avisar quedaría en marcha para siempre → la decisión 3 fija que sin aviso propio en el transcript no está en marcha, con su escenario
- **Aceptado** — Crítico: no se distingue el de primer plano ni se prueba que la espera vuelva a apartarse cuando el subagente acaba → misma regla, y escenario del que avisa a las 10:05
- **Aceptado** — Importante: tipos de aviso sin enumerar → medidos todos los transcripts del PC: comandos, subagentes, `Monitor`, tareas MCP y cortes de sesión; ninguno de workflow, y la decisión 2 lo dice
- **Aceptado** — Importante: el ejemplo de «Esperas y huecos» perdía la espera de las 15:40Z → GIVEN propio con las tres. La parte de no citar las `(proceso)` como causa no entra: las esperas al dev-lead tampoco cuentan en el real y ya se citan ahí
- **Aceptado** — Importante: nada exige que el log lea la línea nueva → THEN añadido
- **Aceptado** — Importante: el límite de 60 min con el turno abierto no tenía caso por debajo → escenario de 39 min
- **Aceptado** — Importante: faltan las reglas de la capacidad → «Límites» y «Regla ante conflicto» cambian; el resto, sin cambio
- **Aceptado** — Menor: un solo par de corchetes para dos tramos independientes → corchetes propios
- **Aceptado** — Menor: «con el mismo cierre a las 10:00» no remite a nada → GIVEN completo y línea con sus horas

## Ronda 2

- **Aceptado** — Importante: el requisito de la espera al dev-lead no decía que un aviso la corta → cláusula cambiada en su `MODIFIED`
- **Aceptado** — Importante: nada prueba `processSeconds` con cifras → escenario de 600 s en `implementacion`
- **Aceptado** — Importante: un subagente reanudado dejaría de estar en marcha → la decisión 3 cuenta también la llamada a `SendMessage`, con su escenario
- **Aceptado** — Importante: las plantillas cambian sin prueba ni motivo → decisión 12
- **Aceptado** — Menor: la compactación decía «una tarea» → «un comando»
- **Aceptado** — Menor: faltaban cifras cuando escribe el usuario y con varias esperas → dos escenarios
