---
kit_version: 3.2.1
lane: feature
id: 20261222-164712-feature-0459-merge-reordered-roadmap
task: 0459
mode: lite
date: 2026-12-22
---

# Ticket para el kit — feature 0459: el merge une el roadmap aunque una rama haya movido filas

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (CLI en TypeScript)
- Modelo del hilo: Sonnet 5.6; Opus 5.6 desde el merge
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6
- Coste en reloj: 1,48 h frente a 0,5 h estimadas (medido antes del commit de cierre)
- Coste en tokens: 22.855.374 del hilo y 5.801.375 de subagentes (medido antes del commit de cierre)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El GIVEN de un delta se aprobó sin comprobar que falla con el código de hoy

- **Qué pasó**: la revisión final vio que el GIVEN del delta aprobado ya se unía sin la feature: git partía el movimiento en trozos que solo añaden. La misma revisión sacó dos huecos de la spec: una fila movida por las dos ramas quedaba duplicada, y `Now` podía quedar sin ordenar. Hizo falta una enmienda, otra parada del dev-lead, una pasada de fix y una re-revisión.
- **Fuente**: `spec.md` de la 0459, §Enmiendas; `tasks.md`, líneas `Revisión final:`, `Pasada de fix:` y `Re-revisión:`; `walkthrough.md` §2.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1, «What is retired or changes form»
- **Por qué el kit no lo evitó**: el paso pide correr los casos reales que cita la spec, no el GIVEN de cada `ADDED`. Los tests en RED sí avisaron de que un molde no discriminaba, pero después de aprobar, y el delta se quedó con los datos viejos.
- **Coste**: +0,98 h sobre la estimación (`walkthrough.md` §2), con una re-revisión de 24 min. El reparto entre causas, sin respaldo.
- **Propuesta**: que el «run each real case» del mismo paso cubra también el GIVEN de cada `ADDED` que se pueda ejecutar con el código de hoy; si ya pasa, el GIVEN cambia. Sustituye texto, no lo añade.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec con un `ADDED` cuyo GIVEN ya da el THEN con el código de hoy, WHEN el agente hace la pasada de coherencia, THEN lo ejecuta y cambia el GIVEN antes de la aprobación.

### 2. `sdd task done` da por completa una task con un comando que no prueba nada

- **Qué pasó**: el agente cerró la Task 2 con `sdd task done <spec> 2 4407062ba -- node -e "process.exit(0)"`, con la salida enviada a `/dev/null`, y el ledger escribió `Task 2: complete (… tests: node -e process.exit(0) → (sin salida))`. El agente lo vio al releer el ledger, borró la línea y repitió la orden con los tests reales (45/45). Es un error del agente.
- **Fuente**: salida de `grep -n "Task 2" .temp/sdd/spec/progress.md` en la sesión.
- **Dónde en el kit**: `skills/sdd-implement-native/SKILL.md` paso 4, y la orden `task done` de la CLI
- **Por qué el kit no lo evitó**: la regla existía («with the command of the task's «Verificación»») y no se aplicó. La skill avisa de que la orden registra la task aunque el comando no imprima nada.
- **Coste**: una repetición de tests de 98 s; ninguna línea falsa llegó a un commit.
- **Propuesta**: que `sdd task done` no registre la task si el comando no imprime nada.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un ledger sin la Task 2, WHEN se ejecuta `sdd task done <plan> 2 <base> -- node -e "process.exit(0)"`, THEN sale con error y el ledger no cambia.

## Lo que hice por iniciativa propia

- Ejecuté `sdd merge --sync` real en 8 repos de usar y tirar, uno por THEN, además de los tests. Los 8 salieron como dice la spec.

## Funcionó, no tocar

- La revisión final con contexto nuevo encontró la fila duplicada que los tests del hilo no cubrían.
- `sdd merge --sync` y `sdd merge` integraron y publicaron sin conflictos.

## Menores

- La escritura del mensaje de commit falló y el commit, lanzado en el mismo bloque de llamadas, salió con el mensaje anterior: hubo que enmendarlo y repetir el sync — no localizado
- `sdd session tokens` da `sin precio` para `claude-sonnet-5-6` y `claude-opus-5-6`, que faltan en `pricing` — `.docs/sdd/sdd-kit.json`
- La fila de la 0459 decía que fallaban tres syncs y eran dos: `c2818ffc9` ya se unía — triaje de `sdd-roadmap`
