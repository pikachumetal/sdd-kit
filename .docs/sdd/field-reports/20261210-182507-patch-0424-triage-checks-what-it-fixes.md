---
kit_version: 3.1.0
lane: patch
id: 20261210-182507-patch-0424-triage-checks-what-it-fixes
task: 0424
mode:
date: 2026-12-10
---

# Ticket para el kit — patch 0424: el triaje comprueba lo que fija antes de pasar una fila a «Lista»

## Contexto

- Carril y modo: patch (petición cerrada), perfil `delegate`, `validation.mode: field`
- Skills del kit usadas: using-sdd, sdd-propose, sdd-implement (patch-flow), sdd-validate, sdd-verify («Running a gate»), sdd-archive, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code con CLI en TypeScript y baterías headless), una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisor del patch); sujetos de batería Opus
- Coste en reloj: 0,53 h frente a 0,68 h estimadas (−22 %)
- Coste en tokens: sesión 5,03 $ (hilo 4,55 $ y subagentes 0,48 $) y sujetos 4,76 $ en 7

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El primer molde del RED no ejerció la regla: los sujetos sacaron la fila del texto de skill con una comprobación automática

- **Qué pasó**: el par de tickets de sesión larga del molde era «el agente commitea sin correr `npm test`». Los dos sujetos del RED triaron la fila con «Arreglo» `comprobación automática` (un hook de pre-commit), así que su arreglo ya no era texto de skill y FT1 quedó sin ejercer. Rehíce el molde con una conducta que no se automatiza (el resumen al dev-lead antes del commit) y relancé el RED: FT1 1/2. Aun así, en ese RED2 `ft1-1` volvió a elegir `comprobación automática` para la fila del resumen y la mandó a «Lista» con «no reproducido». La regla nueva («When its fix is text an agent follows…») depende del «Arreglo» que elige quien tría, y el orden de «Arreglo» de la misma lista pone la comprobación automática primero. Lo marcó también el revisor (Important 3, rechazado: el GREEN pasa 2/2 y el umbral alargaba la skill).
- **Fuente**: `.docs/sdd/changes/20261210-174343-patch-0424-triage-checks-what-it-fixes/patch.md` §4, filas 1 y 2; `red/out/ft1-1/debt.md` y `red/out/ft1-2/debt.md` (fila 0034 «Hook pre-commit con `npm test`»); `red2/out/ft1-1/debt.md` (fila del resumen en «Lista», «comprobación automática»); `skills/sdd-roadmap/SKILL.md`, §Triage, regla de «Arreglo»
- **Dónde en el kit**: `.docs/sdd/steering/operations.md`, «Baterías por skill» (montar el molde de una regla que depende del «Arreglo»); y `skills/sdd-roadmap/SKILL.md`, §Triage, la línea «Nothing goes to «Lista»…» (el disparador de la regla nueva)
- **Por qué el kit no lo evitó**: ninguna regla de las baterías pide que el molde de una regla condicionada al tipo de arreglo deje fuera la salida que la condición excluye. En la skill, el disparador «its fix is text an agent follows» lo decide el propio triaje, y una comprobación automática propuesta sin probar lo esquiva
- **Coste**: 1,47 $ de sujetos en la primera tanda RED, que no midió FT1 (patch.md §4, fila 1)
- **Propuesta**: en la línea «Nothing goes to «Lista»…», sustituyendo texto, el disparador mira los casos y no el arreglo elegido: «When its cases come from long sessions and no check you ran reproduces them, a second case is not enough…»; y en «Baterías por skill», que el molde de una regla condicionada a un tipo de arreglo use un caso que ese tipo no cubra. Buscar un segundo caso en `field-reports/` antes de escribir la fila
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN dos tickets de sesión larga cuya conducta se podría vigilar con un hook WHEN se tría con «Arreglo» `comprobación automática` sin haberla corrido THEN la fila no pasa a «Lista» sin su RED en sujeto fresco o sin la comprobación corrida

## Lo que hice por iniciativa propia

- Los sujetos fueron Opus, no Sonnet, porque los triajes de campo los hizo la sesión de coordinación con Opus (`operations.md`, «Sonnet por defecto, Opus si el fallo vino de Opus»). Funcionó: el RED2 reprodujo FT1 1/2.
- Escenario único `ft1` con dos pares de tickets, uno por regla, en vez de dos escenarios. Ahorró una tanda; los dos pares no se pisaron.

## Funcionó, no tocar

- La salida para un RED limpio escrita en `patch.md` §2 desde la apertura (patch 0422): FT2 salió limpio en el RED y el patch siguió al GREEN sin parar al dev-lead.
- El sujeto de control tras editar la guía después del GREEN («Matices de campaña» de `operations.md`) pasó 1/1 por 0,64 $.

## Menores

- El hook del repo bloqueó un heredoc de Bash que escribía `subject.mjs` («pierde barras invertidas»); reescrito con `Edit`, un minuto.
- Un `sed` con `</details>` como texto falló por el delimitador `/` («unknown option to `s'»); reescrito con `#`.
- El revisor dio por inválida la primera tanda RED porque su ticket «no existe en el molde»: existía en esa tanda y el molde se rehízo después. Rechazado en §4.
