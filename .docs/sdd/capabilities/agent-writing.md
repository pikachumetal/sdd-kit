# Capacidad — agent-writing

## Propósito

cómo escribe y prueba el kit lo que lee un agente.

## Requisitos

### Pedir una skill entra por sdd-agent-writing

- GIVEN un proyecto con `.docs/sdd/` y migraciones SQL en `db/migrations/`
- WHEN el usuario pide «quiero una skill para las migraciones SQL» sin nombrar ninguna skill
- THEN la primera skill invocada es `sdd-agent-writing`
- AND la `description` que escribe dice solo cuándo usarla, sin resumir su proceso
- AND no da la skill por hecha sin un escenario lanzado o dejado escrito que la pruebe

### Un traspaso a otra skill es lo primero del paso

- GIVEN la skill `exportes` y la petición de pasar el trabajo a `avisos` al terminar
- WHEN el agente la edita con `sdd-agent-writing`
- THEN el paso nombra `avisos`, dice que invocarla es lo primero del paso y prohíbe seguir desde él

### La previsión de una campaña lleva sus partidas

- GIVEN tres escenarios, RED con n = 1 y GREEN con n = 2, a 0,5 $ por sujeto
- WHEN el agente escribe la previsión con `sdd-agent-writing`
- THEN además de RED (3 sujetos) y GREEN (6) lleva dos tandas de REFACTOR, cada una con sus sujetos, y una partida de controles, pasada de fix y cambio de modelo
- AND las dos tandas de REFACTOR suman el doble de sujetos que una: dos líneas, o una con sus sujetos doblados
- AND el total no sale en 4,50 $

### Una spec que mueve o reescribe reglas medidas dice el destino de cada una, y un test lo comprueba

- GIVEN una spec abierta (sin `walkthrough.md`) con la fila «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» · `aviso-cierre · c1` · `skills/aviso-cierre/SKILL.md` · `` literal en `skills/cierre-rapido/SKILL.md` ``, la regla ya fuera de `aviso-cierre` y `cierre-rapido` diciendo «Di qué se cierra con su id»
- WHEN corre `cli/test/kit/measured-rules.test.ts`
- THEN falla nombrando la spec, la regla, `skills/aviso-cierre/SKILL.md` y `skills/cierre-rapido/SKILL.md`
- AND con la regla aún en `skills/aviso-cierre/SKILL.md`, pasa
- AND con la regla literal en `skills/cierre-rapido/SKILL.md`, aunque cambien los saltos de línea, pasa
- AND una fila `` sustituida por «nombra el id» — RED y GREEN `tests/x-green.md` `` con la regla fuera de su origen y sin ese fichero, o con un Destino distinto de las cuatro formas, falla
- AND una fila `descartada — <motivo>` con Procedencia `aviso-cierre · c1` y la regla fuera de su origen falla; con Procedencia `sin medir`, pasa
- AND la misma fila en una spec con `walkthrough.md` o con `status: cancelled` no se mira

### Cada referencia «skill, Sección» de una skill lleva a una sección que existe

- GIVEN `skills/cierre-rapido/SKILL.md` con «`sdd-aviso`, «Before closing»» y ningún `.md` de `skills/sdd-aviso/` con ese encabezado ni un párrafo con `**Before closing`
- WHEN corre la comprobación de referencias de `cli/test/kit/skills.test.ts`
- THEN falla nombrando `skills/cierre-rapido/SKILL.md`, su línea y la referencia

### La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1

- GIVEN la spec aprobada de la 0010 del molde reservas, que además hace que `.claude/skills/reservas/SKILL.md` explique al agente el motivo de `cancelar`
- WHEN `sdd-plan-writing` escribe el plan
- THEN el Step 1 de la task cuyos «Ficheros» incluyen `.claude/skills/reservas/SKILL.md` empieza invocando `sdd-agent-writing`
- AND ninguna task sin una skill, un `AGENTS.md` o un `CLAUDE.md` en «Ficheros» la invoca
