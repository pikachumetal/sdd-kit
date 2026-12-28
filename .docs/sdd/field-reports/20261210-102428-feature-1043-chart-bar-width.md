---
kit_version: 3.0.6
lane: feature
id: 20261210-102428-feature-1043-chart-bar-width
task: 1043
mode: full
date: 2026-12-10
---

# Ticket para el kit — feature 1043: el cierre no puede juntarse y la receta de después del merge choca con la regla del proyecto

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-debugging,
  sdd-validate, sdd-verify, sdd-agent-writing, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna con backend .NET, frontend React y plugins de un editor de documentos embebido;
  equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de la spec, eje Código) y Opus 5.5 (ejes Spec y Arquitectura,
  re-revisión)
- Coste en reloj: 8,70 h frente a 4 h estimadas (+118 %)
- Coste en tokens: 178.226.783 del hilo y 9.810.713 de subagentes; 58,59 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El cierre de una feature nunca se puede juntar cuando el proyecto integra la base antes de su gate

- **Qué pasó**: el proyecto exige mergear la rama de integración en la feature antes de la gate de cierre. Ese merge
  cae después del commit de la última task, así que el rango del cierre siempre lleva un merge y la guarda de
  `commit-milestones.md` impide juntarlo. El cierre se quedó en cinco commits y un merge, y el walkthrough tuvo que
  explicar por qué.
- **Fuente**: `git rev-list --merges eae423e94..HEAD` → no vacío (el primero, el merge de la base); `.docs/sdd/sdd-kit.json:2`
  → `"version": "3.0.6"`; las instrucciones del proyecto (regla de la gate única sobre la base integrada).
- **Dónde en el kit**: `skills/sdd-implement/references/commit-milestones.md`, «Guards» y la fila «Closing» de la tabla;
  `skills/sdd-archive/SKILL.md` paso 5.
- **Por qué el kit no lo evitó**: la tabla da por hecho que la base se integra solo en el merge de sincronización del
  cierre, después del commit de cierre; no prevé un proyecto que la integra antes de la gate.
- **Coste**: unos minutos de lectura y una línea más en el walkthrough; el historial queda con más commits que los
  2 + N que promete la tabla.
- **Propuesta**: que la base del hito de cierre sea el último merge de la base posterior a la última task, si lo hay
  (juntar lo que va después de él), o que la guarda diga que ese caso es el esperado y no una anomalía.
- **Verificada**: sí — contrastado con `skills/sdd-implement/references/commit-milestones.md`, «Guards».
- **Criterio de aceptación**: GIVEN una feature cuya última task es T y, después, un merge de la base M y tres commits
  de cierre, WHEN `sdd-archive` llega al paso 5, THEN junta los tres commits en uno sobre M (o declara el caso como
  esperado), sin tocar M.

### 2. «After the sync merge» pide pasar suites que la regla del proyecto prohíbe repetir

- **Qué pasó**: tras `sdd merge --sync`, la base trajo código (341 ficheros) y `closing-suite.md` pide pasar las suites
  unitarias enteras y la gate donde se cruza. Las instrucciones del proyecto dicen que la gate no se repite tras
  mergear la base. Seguí la regla del proyecto, pasé solo los Vitest de los ficheros de la rama (207/207) y comprobé
  que no había ficheros tocados por los dos lados.
- **Fuente**: `git diff --stat 67e67ebb3^2 42e07c513^2` → `341 files changed`; `skills/sdd-archive/references/closing-suite.md`,
  «After the sync merge», líneas 29-31.
- **Dónde en el kit**: `skills/sdd-archive/references/closing-suite.md`, «After the sync merge»; `skills/sdd-archive/SKILL.md`
  paso 6.
- **Por qué el kit no lo evitó**: la referencia no dice qué hacer cuando la política del proyecto fija una sola pasada.
- **Coste**: unos 5 min de decisión, sin respaldo de una causa más allá de este cierre.
- **Propuesta**: que «After the sync merge» lea una política de `operations.md` §Testing (por ejemplo, «Tras la base:
  ninguna | cruce | entera») y, sin ella, aplique la receta actual.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN `operations.md` declara que la gate no se repite tras integrar la base, WHEN la
  base trae código sin ficheros comunes con la rama, THEN `sdd-archive` no pasa suites y la línea `Gate:` lo dice con
  la regla del proyecto.

### 3. Un menor de la revisión final no se puede alcanzar desde la interfaz y el fix pass tuvo que probarlo antes de dejarlo

- **Qué pasó**: el eje Código propuso escribir en todos los grupos aunque el primero ya tuviera el valor. El RED
  mostró que el control del editor no avisa si se teclea el valor que ya enseña, así que la rama de código nunca se
  alcanza; el cambio se revirtió y quedó como ruling.
- **Fuente**: el walkthrough de la feature, §3 «Decisiones tomadas sin el dev-lead»; `skills/sdd-verify/references/closing-the-review.md`.
- **Dónde en el kit**: `skills/sdd-verify/references/code-reviewer-prompt.md` (no pide comprobar que el caso se
  alcanza desde la entrada del usuario).
- **Por qué el kit no lo evitó**: el brief del eje Código no pide que cada hallazgo nombre la entrada que lo dispara.
- **Coste**: unos 10 min (un RED, su reversión y el ruling).
- **Propuesta**: que el brief del eje Código pida, en cada hallazgo de comportamiento, la entrada del usuario que lo
  provoca, y que el executor lo descarte con ruling si no existe.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un hallazgo sobre una rama que ninguna entrada alcanza, WHEN el revisor lo
  redacta, THEN nombra la entrada o lo marca «no alcanzable desde la interfaz».

## Lo que hice por iniciativa propia

- Amplié la sonda del guion con los pasos del smoke que pedían el editor real (Ctrl+Z tras dos acciones, una ida y
  vuelta de tipo) y la pasé tras la pasada de arreglos, porque el código de la sección había cambiado. Funcionó: el
  primer intento midió una propiedad que no cambiaba, y las capturas lo destaparon.
- Paré antes de la revisión final para preguntar el eje Arquitectura, aunque el plan lo marcaba «sí», porque costaba
  ~2 $. Sobró: el kit dice que con «sí» sale sin preguntar.

## Funcionó, no tocar

- La revisión final en ejes: Arquitectura encontró dónde iba lo duplicado, que el eje Código solo señalaba.
- La re-revisión única con su paquete de rango: verificó cada hallazgo y cazó una frase de la spec al revés.
- `sdd merge --sync` y `sdd merge --push`: sin conflictos ni pasos a mano.

## Menores

- Un `git commit -- <rutas>` con ficheros nuevos sin `git add` falló por `pathspec`; el paso del cierre no lo
  recuerda — `skills/sdd-archive/SKILL.md` paso 5, no localizado como regla.
- `sdd capability merge` avisa de requisitos largos, también del nuevo (7.487 caracteres), sin decir si la spec
  aprobada debía partirlo — `skills/sdd-archive/SKILL.md` paso 3.
