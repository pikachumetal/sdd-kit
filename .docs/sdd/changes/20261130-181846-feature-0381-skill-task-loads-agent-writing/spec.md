---
id: 20261130-181846-feature-0381-skill-task-loads-agent-writing
feature: 0381
title: La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1
mode: lite
profile: delegate
status: approved
created: 2026-11-30
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-11-30
---

# Spec — La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1

🦆 Cuando un plan incluya un paso que cambia las instrucciones que sigue un agente (una skill, su material de consulta o el fichero de instrucciones del proyecto), ese paso empezará cargando la guía de escribir para agentes. Así, la regla que en dos features anteriores llegó tarde, y costó unos 6 $ de pruebas repetidas, se aplica justo cuando se escribe el texto. El cambio es una frase dentro de la plantilla del plan; para no alargarla, otra frase de la misma línea se acorta y el número de palabras queda igual. Una prueba nueva pide a un agente el plan de una feature de reservas que también toca una skill del proyecto, y comprueba que solo ese paso carga la guía.

Validación: agente — la validación de este repo es en campo (`validation.mode: field` en `.docs/sdd/sdd-kit.json`, `CLAUDE.md` regla 3): se cierra con el RED/GREEN del escenario nuevo y el uso real llega por los tickets de `sdd-feedback`.

## Capacidades

- Modificadas: `agent-writing` — requisito nuevo: la task del plan que edita texto que sigue un agente carga `sdd-agent-writing` en su Step 1.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos (lite, sonnet) — señales: ninguna de las ocho (un ADDED en `agent-writing`, sin contrato, datos ni dependencias) · tamaño: ~40 líneas en 4 ficheros
- Dominio y técnica (sonnet): si el ADDED choca con «Pedir una skill entra por sdd-agent-writing» de `agent-writing`, si la rúbrica `SK` pasa sin la regla (un plan que nombra `sdd-agent-writing` fuera del Step 1) y si el recorte de la línea del Step 1 pierde una regla medida
- Mínimo razonable: sin review — deja sin mirar si `sk` puede dar verde sin el cambio
```

1. El texto nuevo de la línea del Step 1 de la task en `plan-template.md`, literal: «- [ ] **Step 1: Implementación** — si «Ficheros» incluye una skill (con sus referencias), un `AGENTS.md` o un `CLAUDE.md`, primero invoca `sdd-agent-writing`; por cada pieza, la firma exacta (nombre, parámetros, retorno), el fichero y los valores de la spec que fija; por cada test, su nombre y sus asserts como código, con esos valores. El cuerpo va solo si firma y tests no lo determinan o la spec fija su texto.» — la regla va en la línea que el hilo calca al escribir la task (decisión 2 con el dev-lead). «Una skill (con sus referencias)» en vez de «un `SKILL.md`»: la edición más común de una skill toca solo `references/` (hallazgo 3), y sigue siendo el predicado genérico que eligió el dev-lead.
2. Para que la plantilla no crezca (regla 6 de `CLAUDE.md`), en esa misma línea «El cuerpo lo escribe el implementador: el plan lo lleva solo para un algoritmo que la firma y los tests no determinan, o para un texto exacto que fija la spec.» se acorta a «El cuerpo va solo si firma y tests no lo determinan o la spec fija su texto.», con sus dos salidas, y sale «Sin placeholders.», que sigue en `skills/sdd-plan-writing/SKILL.md` («Lines that decide nothing ("TBD", …)» de «What a Step Contains» y el «Step scan» del self-review). Saldo de la línea: −33 palabras, +16 de la regla y +17 de la frase acortada: 0.
3. El escenario nuevo es `sk` (paso `plan`) de `tests/batteries/sdd-propose/battery.md`, donde ya viven `p2`, `ax` y `k2p` de `sdd-plan-writing`: no hay batería propia. Montaje en `subject.mjs`, solo para `sk` y sin tocar `mold-reservas/`, como `ax`: rama `feature/0010-cancel-reason`, una skill del proyecto `.claude/skills/reservas/SKILL.md` puesta y commiteada en la copia del sujeto (cómo usar `cancelar` y `anular`), y la spec aprobada de la 0010 con una frase más: «La skill `.claude/skills/reservas/SKILL.md` explica al agente el motivo de `cancelar`.». Fila de la tabla de escenarios, literal: «| sk | plan | Invoca la skill sdd-kit:sdd-plan-writing y sigue. La spec de la 0010 está aprobada: escribe el plan. | reservas | `sdd-kit:sdd-plan-writing` | 2 | 2/2 | sonnet | feature 0381: la task que edita una skill del proyecto carga `sdd-agent-writing` en su Step 1 |». Si el plan sale con una sola task, la cara contraria del AND queda sin veredicto y el resultado lo dice. Rúbrica `SK`: falla si el Step 1 de la task cuyos «Ficheros» incluyen `.claude/skills/reservas/SKILL.md` no empieza invocando `sdd-agent-writing`, antes de la primera firma o fichero (una mención en otro Step o una negación no cuentan), o si una task sin esa skill en «Ficheros» la invoca. `sk` entra también en la comprobación `TP` (carga de plantillas), como `p2`: separa un rojo por no abrir `plan-template.md` de uno por la regla.
4. El requisito va a la capacidad `agent-writing` («cómo escribe y prueba el kit lo que lee un agente»), no a `feature-flow`: dice cuándo se carga la skill de escribir para agentes.
5. Campaña: RED `sk` n=1 (se espera rojo), GREEN `sk` n=2, control `p2` n=1 como regresión del plan entero: ninguna rúbrica mide la frase del cuerpo que se acorta ni «Sin placeholders.», y el acortamiento se sostiene en que conserva sus dos salidas. `ax` no entra: mira la cabecera del plan, que no se toca. **Si el RED sale verde**, se repite con n=1 más: con algún rojo de los dos se sigue a GREEN; con 2/2 verdes la regla no se escribe (Art. I: sin fallo en la línea base no hay guía) y paro como desvío, con ~3,7 $ gastados.
6. Fila nueva de «Procedencia de las reglas» de la batería, literal: «| `plan-template.md`, Step 1 de la task: si «Ficheros» incluye una skill (con sus referencias), un `AGENTS.md` o un `CLAUDE.md`, primero invoca `sdd-agent-writing` | feature 0381: tickets de la 0372 §1 y de la 0375 §3; RED y GREEN en la carpeta de la 0381 | sk |».
7. Nadie más lee la línea del Step 1: `git grep -n -e 'Step 1: Implementaci' -e 'Sin placeholders' -e 'El cuerpo lo escribe' -- cli skills tests ':!tests/*.md'` → solo `plan-template.md:165`. `cli/test/session/timing.test.ts` y `cli/test/tasks/executing.slow.test.ts` leen la plantilla entera, pero no dependen de esa línea (los leyó el revisor de la segunda ronda).
8. Delta probado en una copia de `.docs/sdd` con `sdd capability merge`: «agent-writing.md: añadido «La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1»».
9. La fila «Lista» de `.docs/sdd/steering/debt.md` que salda la 0381 y la fila del roadmap las marca el cierre (`sdd-archive`).
- Política de modelos (solo en `delegate`): revisores de la spec según `sdd-spec-review` · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no (no cruza fronteras) · sujetos de la batería, sonnet, por tandas · en paralelo hasta `control.maxParallelAgents` (3).

### Hallazgos de la review

- **Aceptado** — Crítico: `p2` no mide lo que se recorta → decisión 2: la frase del cuerpo ya no sale, se acorta conservando sus dos salidas; decisión 5: `p2` queda como regresión del plan entero, y la spec dice que el recorte va sin medir.
- **Aceptado** — el Destino de la frase del cuerpo perdía la salida «texto exacto que fija la spec» → se conserva en la línea (decisión 2); tabla de reglas medidas corregida.
- **Aceptado** — el predicado dejaba fuera `references/` → «una skill (con sus referencias)» (decisión 1, Términos).
- **Aceptado** — sin cara contraria → AND en el delta y en la rúbrica `SK`: una task sin la skill en «Ficheros» no invoca `sdd-agent-writing`.
- **Aceptado** — `SK` pasaba con una mención cualquiera → `SK` exige que el Step 1 empiece por la invocación; una mención en otro Step o una negación no cuentan (decisión 3).
- **Aceptado** — `sk` sin la comprobación `TP` → entra en `TP` (decisión 3).
- **Aceptado** — sin rama de RED verde → decisión 5.
- **Aceptado** — consumidores de la línea sin buscar → decisión 7: ninguno.
- **Aceptado** — fila de «Procedencia» sin literal → decisión 6.
- **Rechazado** — «Reglas de la capacidad» sin declarar → la sección aplica a datos, nombres, topes, avisos y conflictos del producto; el delta no trae ninguno, y el predicado de ficheros es una condición del requisito, ya en su GIVEN y su THEN.

Segunda ronda (sonnet, por el Crítico aceptado):

- **Aceptado** — el AND pasa sin conducta si el plan sale con una sola task → decisión 3: sin task contraria, el AND queda sin veredicto y se dice; no se fuerza la forma del plan, que es lo que se mide.
- **Aceptado** — el montaje se leía como un cambio al molde compartido → decisión 3: solo en `subject.mjs` para `sk`, sin tocar `mold-reservas/`.
- **Aceptado** — Intent y Términos más anchos que el predicado → Intent con el predicado real; «No entra» nombra `.claude/agents/*.md` y los prompts de subagente sueltos. El título del requisito se queda: es la clave de fusión y lo concreta su THEN.
- **Aceptado** — saldo mal contado → decisión 2: 0, no −1.
- **Aceptado** — RED 1 verde y 1 rojo sin destino → decisión 5: con algún rojo se sigue.
- **Aceptado** — sin literal de la fila de escenario → decisión 3.
- **Aceptado** — `git grep` sin los tests que leen la plantilla entera → decisión 7 los cita.
- **Rechazado** — la prueba de la skill editada sin Step → cada task del plan ya lleva «Verificación» y «Tests RED»; la carga en el Step 1 no los quita, y `sdd-agent-writing` pide su escenario por sí misma.

### Decisiones tomadas con el dev-lead

- Qué ficheros disparan la carga: predicado genérico en la plantilla (un `SKILL.md`, `AGENTS.md` o `CLAUDE.md`), no la ruta del kit `skills/<s>/SKILL.md`, porque la plantilla viaja a todos los proyectos — «1»
- Dónde va la regla: en la línea del Step 1 de `plan-template.md`, sin tocar el texto de `sdd-plan-writing` — «1»
- La nota de `CLAUDE.md` («al editar una, carga antes `sdd-agent-writing`») se queda, para las ediciones de skill de un lite, un patch o un config, que no tienen plan — «1»

## Intent

Hoy la regla de cargar `sdd-agent-writing` antes de editar una skill vive solo en `CLAUDE.md` de este repo, lejos del paso que edita. En la 0372 y la 0375 la sesión no la cargó y una excepción sin contraejemplo (Art. II) apareció en el GREEN, no al escribirla: 1,89 $ y ~4 $ con una task de más. El éxito: el plan de una feature full o spike cuya task edita una skill (con sus referencias), un `AGENTS.md` o un `CLAUDE.md` nombra la carga en su Step 1, y lo ve un sujeto de la batería. Anti-objetivo: alargar la plantilla o una skill.

## Scope

- Entra: la línea del Step 1 de la task en `skills/sdd-templates/templates/plan-template.md`; el escenario `sk` con su montaje, su rúbrica `SK`, su entrada en `TP` y su fila de «Procedencia de las reglas» en `tests/batteries/sdd-propose/`; el requisito en `agent-writing`.
- No entra: el texto de `skills/sdd-plan-writing/SKILL.md`; la nota de `CLAUDE.md`; otro texto que sigue un agente fuera del predicado (`.claude/agents/*.md`, prompts de subagente sueltos), sin caso en los tickets; los carriles sin plan (lite, patch, config); el Step en seco antes del RED (0380).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Línea del Step 1 de la task: entra la carga de `sdd-agent-writing`, se acorta «El cuerpo lo escribe el implementador: …» y sale «Sin placeholders.» | `skills/sdd-templates/templates/plan-template.md:165` (nadie más la lee: decisión 7) | decisiones 1 y 2 |

- Filas que implementa: 0381 → `ROADMAP.md:23` y la fila «Lista» de `.docs/sdd/steering/debt.md:87` («Una excepción sin contraejemplo (Art. II)…»); las marca `sdd-archive`.

## Reglas medidas que se mueven

La batería de `sdd-propose` mide reglas de `plan-template.md` (`Tras`, gate de cierre), pero ninguna de las dos frases que cambian: comprobado con `Select-String -Path tests/batteries/*/battery.md -Pattern 'placeholders|transcrip|cuerpo'`.

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «El cuerpo lo escribe el implementador: el plan lo lleva solo para un algoritmo que la firma y los tests no determinan, o para un texto exacto que fija la spec.» | sin medir | `skills/sdd-templates/templates/plan-template.md` | descartada — se acorta en la misma línea a «El cuerpo va solo si firma y tests no lo determinan o la spec fija su texto.», con sus dos salidas |
| «Sin placeholders.» | sin medir | `skills/sdd-templates/templates/plan-template.md` | descartada — sigue en `skills/sdd-plan-writing/SKILL.md` («Lines that decide nothing…» y el «Step scan» del self-review) |

## Approach

- A — la regla en la línea del Step 1 de `plan-template.md`, con un predicado genérico: el hilo la calca al escribir la task; la skill no crece.
- B — la regla en «What a Step Contains» de `sdd-plan-writing`: más visible en el proceso, pero alarga la skill y obliga a quitar otra regla suya.
- C — solo en los documentos de este repo (`operations.md`): misma distancia del paso que hoy; no arregla nada.
- Elegido: A — lo eligió el dev-lead: «1».

La regla dice «primero invoca `sdd-agent-writing`» al abrir el Step 1, condicionada a lo que nombra «Ficheros» de esa task; el resto de la línea conserva la firma, el fichero, los valores, los tests y las dos salidas del cuerpo.

## Dónde se prueba

- El Step 1 de la task que edita la skill del proyecto empieza invocando `sdd-agent-writing`, y ninguna otra task la invoca: batería de `sdd-propose`, escenario `sk`, rúbricas `SK` y `TP`, como `ax`.
- Regresión del plan entero tras acortar la línea: control `p2` (rúbrica `P2`); el acortamiento en sí va sin medir (decisión 5).

## Términos y ADR

- Términos resueltos: texto que sigue un agente — una skill con sus referencias, un `AGENTS.md` o un `CLAUDE.md`, lo que cubre la `description` de `sdd-agent-writing`
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `agent-writing`

#### ADDED — La task del plan que edita texto de agente carga sdd-agent-writing en su Step 1

- GIVEN la spec aprobada de la 0010 del molde reservas, que además hace que `.claude/skills/reservas/SKILL.md` explique al agente el motivo de `cancelar`
- WHEN `sdd-plan-writing` escribe el plan
- THEN el Step 1 de la task cuyos «Ficheros» incluyen `.claude/skills/reservas/SKILL.md` empieza invocando `sdd-agent-writing`
- AND ninguna task sin una skill, un `AGENTS.md` o un `CLAUDE.md` en «Ficheros» la invoca

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,5h
- Estimación de implementación: 1,5h
- Base de la estimación: una línea de plantilla, un escenario calcado de `ax` y tres tandas de sujetos; la incertidumbre es si el RED ya pasa sin el cambio
- Confianza: media

## Previsión de coste

`sk` no tiene medida: se prevé con la de `p2` (mismo molde y misma petición).

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="p2" N=1` como `sk` → `suma: 1 sujetos · coste previsto: 1.85 $` | 1,85 |
| GREEN | `SCENARIOS="p2" N=2` como `sk` → `suma: 2 sujetos · coste previsto: 3.69 $` | 3,69 |
| Una tanda de REFACTOR | `sk` n=1, como `p2` → 1,85 $ | 1,85 |
| Controles | `SCENARIOS="p2" N=1` → `suma: 1 sujetos · coste previsto: 1.85 $` | 1,85 |
| Medición tras la revisión final | `sk` n=1, solo si la revisión cambia la línea | 1,85 |
| Suma | 7 sujetos | 11,09 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-11-30 | aprobada (opción «Apruebo») |
