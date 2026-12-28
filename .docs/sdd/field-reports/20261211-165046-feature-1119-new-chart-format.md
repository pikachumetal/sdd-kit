---
kit_version: 3.1.0
lane: feature
id: 20261211-165046-feature-1119-new-chart-format
task: 1119
mode: full
date: 2026-12-11
---

# Ticket para el kit — feature 1119: una opción del dev-lead se implementó y se revirtió por no medir su alcance antes de preguntar

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing,
  sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate (sesión de revisión), sdd-archive,
  sdd-retro, sdd-feedback
- Proyecto: aplicación web interna, backend .NET y frontend React con plugins de un editor de documentos; un equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 y Opus 5.5
- Coste en reloj: 4,58 h frente a 9 h estimadas
- Coste en tokens: 165.955.407 del hilo y 14.428.260 de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La decisión que la revisión final deja al dev-lead se pregunta sin medir el alcance de cada opción

- **Qué pasó**: la revisión final dejó una pregunta al dev-lead (que el gráfico vinculado sin título naciera con el
  título automático del editor). La pregunta describió la opción recomendada como «un cambio pequeño en dos funciones
  del API». El dev-lead la eligió; se implementó como task nueva, con RED y GREEN, y su revisión del turno de fix midió
  que la API del editor devuelve el texto por defecto en `GetTitle()` con ese título, de modo que seis lectores de los
  plugins lo enseñarían. Arreglarlo exigía tocar los plugins, que el enfoque aprobado de la spec evitaba: la task se
  revirtió sin aprobar y quedó en la deuda.
- **Fuente**: walkthrough de la feature, §3 «Desviaciones del plan» y «Decisiones tomadas sin el dev-lead»; `tasks.md`,
  fila de la Task 6 y línea «Revisión del turno de la Task 6»; la deuda del proyecto, primera fila de «Por triar».
- **Dónde en el kit**: `skills/sdd-validate/references/validation-modes.md`, «A decision the final review left to the
  user is asked alone, in its own turn, before the validation».
- **Por qué el kit no lo evitó**: la regla dice cuándo y cómo se pregunta, no que cada opción lleve medido su alcance
  (quién consume lo que cambia). La estimación «cambio pequeño» fue mía y nada la contrastó antes de preguntar.
- **Coste**: una task implementada, revisada por un subagente (2.364.058 tokens, 3 min) y revertida; unos 40 min de
  reloj, sin respaldo para la cifra de minutos.
- **Propuesta**: antes de preguntar, cada opción nombra los consumidores de lo que cambia (búsqueda de los lectores del
  dato o la API tocada) y si alguno cae fuera del enfoque aprobado; si cae, la opción lo dice en la pregunta.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una revisión final que deja al dev-lead elegir entre cambiar un valor que leen
  otros módulos o escribir la excepción en la spec, WHEN el agente presenta la pregunta, THEN cada opción lista los
  lectores encontrados y avisa si alguno está fuera del Scope de la spec.

### 2. El contraste de un rojo tras `--sync` en la base no se hizo porque la base necesita su propio entorno

- **Qué pasó**: tras `sdd merge --sync`, la gate dio un rojo en un E2E que la rama no toca (`pageerror: … plugin.init is
  not a function`). Pasó verde dos veces solo en la rama, y no se contrastó en un worktree de la base: el E2E necesita el
  entorno levantado (el `env-up` de esta sesión tardó 5 min 55 s) y dependencias instaladas en ese worktree. Se registró
  como «no se repite» en la deuda y se fusionó.
- **Fuente**: `moon run frontend:e2e` → `1 failed`, `31 passed (2.8m)`; después `--last-failed` y el fichero solo →
  `6 passed`; `moon run env-up` → `Time: 5m 55s`.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 6, «A red suite», y `references/merge-recipe.md`, «A red
  suite».
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué entera: no dice qué hacer cuando el contraste en la
  base pide un entorno completo para un E2E.
- **Coste**: ninguno en la sesión; el riesgo es fusionar sobre un rojo de la rama sin saberlo.
- **Propuesta**: para un E2E cuyo spec y cuyos ficheros de producto no están en el diff de la rama, aceptar dos verdes
  seguidos en la rama como contraste, y decirlo en la fila de deuda; o dar la receta para reutilizar el entorno de la
  rama con el árbol de la base.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un rojo de E2E tras `--sync` en un fichero que el diff de la rama no toca, WHEN el
  agente lo contrasta, THEN el kit dice qué contraste basta y la fila de deuda lo nombra.

## Lo que hice por iniciativa propia

- Medí con docbuilder lo que escribe la acción del editor que se quería igualar, llamando a la misma función interna
  que usa el menú, en vez de suponerlo: dio el XML exacto y destapó el `GetTitle()`. Funcionó.

## Funcionó, no tocar

- La sesión de revisión en segundo plano (`review session`) hizo la gate, el guion y la revisión final sin cargar el
  hilo.
- `sdd task done` paró tras la compactación hasta tener su línea de ruling.

## Menores

- `watch command -- pwsh -NoProfile -File <script> <log>` desde la herramienta PowerShell salió con 127 (`pwsh` no
  encontrado en el entorno del proceso hijo); se lanzó sin vigilancia — `cli` `watch command`, no localizado el paso.
- El revisor de spec que pide una desviación aprobada se saltó con un ruling porque la enmienda era la opción literal
  del dev-lead — `skills/sdd-implement/SKILL.md`, «Deviations and rulings».
