---
kit_version: 3.1.0
lane: feature
id: 20261211-161249-feature-0402-battery-missing-vars-at-once
task: 0402
mode: lite
date: 2026-12-11
---

# Ticket para el kit — feature 0402: una fila triada como patch resultó lite, y el aviso de fase subestimó la sesión de revisión

## Contexto

- Carril y modo: feature lite (la fila y el prompt la daban como patch)
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate (sesión de revisión), sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el repo del kit; herramienta de pruebas headless en Node
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: sonnet (dos rondas de review de spec, eje Código), opus (eje Spec, re-revisión)
- Coste en reloj: 1,46 h frente a 1,2 h de spec e implementación (+22 %)
- Coste en tokens: 16,9 M del hilo y 1,8 M de subagentes; 9,37 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El triaje dio «Carril: patch» a una fila con dos comportamientos nuevos

- **Qué pasó**: la fila 0402 pedía dos THEN (un solo mensaje con todas las variables ausentes, y `COST_CAP` en céntimos) y su brief decía `**Carril:** patch`. Al clasificar, `patch-lane.md` dice que dos o más tests de comportamientos nuevos no son patch aunque todos los literales estén fijados; la sesión tuvo que parar para preguntar el carril, y el dev-lead eligió lite.
- **Fuente**: `ROADMAP.md`, fila 0402 en `247a2795c` (brief «Carril: patch» y dos THEN); `skills/sdd-propose/references/patch-lane.md:24`; `skills/sdd-propose/SKILL.md:53`; spec de la 0402, «Decisiones tomadas con el dev-lead».
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md`, el paso que escribe el brief con su carril
- **Por qué el kit no lo evitó**: el predicado de «un patch es lo que reproduce un test» vive en `sdd-propose`; el triaje que fija el carril en el brief no lo aplica.
- **Coste**: una parada del dev-lead y un turno de clasificación (spec de la 0402, «Decisiones tomadas con el dev-lead»: «1» a la pregunta de carril).
- **Propuesta**: que el triaje cuente los THEN de la fila y, con dos o más, escriba `lite` o `feature` en el brief en vez de `patch`, citando `patch-lane.md`.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un ticket cuyo arreglo pide dos comportamientos nuevos, cada uno con su THEN WHEN `sdd-roadmap` lo tría THEN el brief no dice `Carril: patch`.

### 2. El aviso de fase de la validación previó ~0,5 $ y la sesión de revisión costó 4,56 $

- **Qué pasó**: el aviso de fase antes de `sdd-validate` dio `~0,5 $ por la revisión final`; la sesión de revisión que abre `sdd review session` (gate, guion, dos ejes, pasada de fix y re-revisión) informó `coste de la sesión: 4.56 $`.
- **Fuente**: salida de `node dist/cli/bin/sdd.js review session --plan <spec.md> --model claude-opus-5-5` → `coste de la sesión: 4.56 $`; `skills/sdd-validate/SKILL.md:15`.
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «Before step 1» (abrir la sesión de revisión) y el aviso de fase
- **Por qué el kit no lo evitó**: nada da al hilo una cifra de referencia de lo que cuesta una sesión de revisión; el aviso pide `~<dólares>` y el hilo lo estimó por los ejes, sin contar el arranque de la sesión ni su gate.
- **Coste**: un aviso al dev-lead nueve veces por debajo de lo real; sin parada.
- **Propuesta**: que `sdd review session` imprima al arrancar una previsión de coste, por ejemplo la mediana de las sesiones del `estimation-log`, y que el aviso la cite.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un cierre que abre `sdd review session` WHEN el hilo escribe el aviso de fase THEN el `~<dólares>` sale de una cifra que imprime la CLI, no de una estimación del hilo.

### 3. `sdd review comments` no lista una cita a la feature en un comentario de dos líneas

- **Qué pasó**: los dos ejes de la revisión final encontraron a mano `(feature 0402)` en un comentario de dos líneas de `tests/headless/battery.mjs:383`, y la lista de `sdd review comments` no lo recogía.
- **Fuente**: walkthrough de la 0402, §5 («Retro: error que cazaría un chequeo → ticket del kit»).
- **Dónde en el kit**: `cli/src/` del verbo `review comments` (no localizado el fichero exacto)
- **Por qué el kit no lo evitó**: el verbo, según el informe de la sesión, no ve la cita cuando el comentario ocupa dos líneas.
- **Coste**: sin coste extra en esta sesión: la pasada de fix ya existía por otras citas.
- **Propuesta**: que `review comments` lea los comentarios de varias líneas seguidas como un bloque.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un `.mjs` con `// …\n// … (feature 0402).` en el diff WHEN `sdd review comments` THEN lo lista.

## Lo que hice por iniciativa propia

- Corregí la cabecera de `tests/headless/run.mjs` («redondeado a céntimos») aunque el Scope dejaba `run.mjs` fuera, porque el comentario quedaba falso; lo registré como Ruling y lo junté en el cierre. Funcionó sin parada.

## Funcionó, no tocar

- La regla del tope del gate: las dos pasadas locales pasaron de 5 min con varias sesiones en la máquina, y el CI de la rama sobre `57cff9f38` corrió la suite en 2,5 min, lo que lo da por carga.
- La segunda ronda de review de spec tras un Crítico aceptado encontró el escenario que no separaba «redondear el total» de «redondear cada precio».

## Menores

- Un escenario de «Dónde se prueba» (precedencia con `COST_CAP` ausente) ya pasaba con el código de la base; el repaso de coherencia pide correr cada caso real contra su THEN y no lo hice: se vio al RED y se añadió el caso con `SUBJECT_CAP` — `skills/sdd-spec-approval/SKILL.md` paso 1
