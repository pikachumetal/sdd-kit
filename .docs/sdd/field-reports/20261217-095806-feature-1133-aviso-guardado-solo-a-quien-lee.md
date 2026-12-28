---
kit_version: 3.2.0
lane: feature
id: 20261217-095806-feature-1133-aviso-guardado-solo-a-quien-lee
task: 1133
mode: full
date: 2026-12-17
---

# Ticket para el kit — feature 1133: cierre con la gate sin su runner y un squash que choca con el merge de la base

## Contexto

- Carril y modo: feature full, perfil delegate y después unattended
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing,
  sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro,
  sdd-feedback
- Proyecto: aplicación web con API .NET y frontend React, monorepo con moon, varias personas
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 (revisión de spec, ejes Spec y Arquitectura, re-revisión), Sonnet 5.5 (segunda
  ronda de spec, eje Código)
- Coste en reloj: 10,23 h frente a 11,5 h estimadas
- Coste en tokens: 275,7 M del hilo y 15,6 M de subagentes, 114,97 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La gate y el contraste de un rojo solo existen a través del runner del proyecto

- **Qué pasó**: el runner del proyecto dejó de arrancar en la máquina por un fichero de configuración global del
  usuario que su gestor de versiones no valida (`moon run backend:start` en PowerShell → `× Failed to validate
  ~\.proto\.prototools.` / `invalid version value`). La gate del proyecto es un script que lanza cada tarea con ese
  runner, y el `env:setup` de un worktree de la base también. Corrí a mano las tareas de la gate con las órdenes de
  cada fichero de tareas, y el contraste de un rojo de E2E en la base (`sdd-archive` paso 6, «A red suite») no se
  pudo hacer: pide un segundo entorno que solo levanta el runner.
- **Fuente**: salida del comando citado en la sesión; `skills/sdd-archive/references/merge-recipe.md` «A red suite»
  paso 1; `skills/sdd-verify/SKILL.md` «Running a gate».
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md` «Running a gate»; `skills/sdd-archive/references/merge-recipe.md`
  «A red suite».
- **Por qué el kit no lo evitó**: el kit da por hecho que el comando de la gate de `operations.md` arranca; no dice
  qué hacer si el runner falla por causa ajena a la rama, ni cómo se registra una gate corrida tarea a tarea.
- **Coste**: unos 40 min entre diagnosticar, escribir la secuencia a mano y relanzar; sin respaldo en un commit.
- **Propuesta**: en «Running a gate», un caso «el runner no arranca por causa ajena»: correr las tareas de la gate con
  sus órdenes declaradas, en serie, y que la línea `Gate:` lo diga (`(sin runner: <error>)`); en «A red suite», si el
  contraste en la base no se puede montar, escribirlo como `base: sin contraste: <motivo>` y no tratarlo como verde.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN el comando de la gate falla al arrancar con un error de configuración del usuario,
  WHEN el cierre llega a la gate, THEN la skill indica correr las tareas declaradas una a una y la línea `Gate:` nombra
  cada tarea con su `N/M` y la marca `(sin runner: …)`.

### 2. El squash del cierre choca con el merge de la base que la gate de cierre exige antes

- **Qué pasó**: el proyecto pide mergear la base en la rama antes de la gate de cierre, y así lo hizo `sdd-validate`.
  En `sdd-archive`, el paso 5 pide aplastar el cierre desde el commit de la última task con los arreglos de la
  revisión final, y el paso 6 dice que un merge dentro del rango aplastado rompe la historia. El merge de la base
  quedaba entre la última task y los arreglos, y el borrado de los tests de feature va en commit propio por una regla
  del proyecto. No aplasté y lo dejé como decisión sin el dev-lead.
- **Fuente**: `skills/sdd-archive/SKILL.md:42` (paso 5) y `:43` (paso 6); `git log` de la rama: el merge de la base
  antes del commit de borrado de tests y de los arreglos de la revisión final.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 5; `skills/sdd-implement/references/commit-milestones.md`.
- **Por qué el kit no lo evitó**: ninguna regla cubre un rango de squash que contiene un merge de la base hecho por la
  propia validación.
- **Coste**: unos 10 min de decidir y anotar la decisión; sin respaldo en un commit.
- **Propuesta**: el paso 5 aplasta solo los commits posteriores al último merge de la base y, si eso deja más de uno,
  lo dice; o declara que con un merge en el rango no se aplasta.
- **Verificada**: sí — contrastado con `skills/sdd-archive/SKILL.md:42-43`
- **Criterio de aceptación**: GIVEN una rama con `merge: base en rama` entre la última task y los arreglos de la
  revisión final, WHEN el cierre llega al paso 5, THEN la skill dice qué rango aplastar sin cruzar el merge.

## Lo que hice por iniciativa propia

- Repetí el banco de rendimiento dos veces por lado al ver que una pasada con carga en paralelo daba tiempos peores:
  el ruido entre dos pasadas iguales era del mismo tamaño que la diferencia. Funcionó: evitó dar por buena o por mala
  una regla de «no empeorar» con una sola pasada.
- Separé en la medida qué pieza hacía cada petición con la pila del navegador; así el THEN de la reconexión pudo
  describir lo medido.

## Funcionó, no tocar

- El ledger y `sdd ledger rulings` tras una compactación: el cierre recuperó todas las decisiones de la ejecución.
- `sdd merge --sync` y `sdd merge`: sin conflictos y con el push hecho.

## Menores

- `records.md` dice que la fila propia solo cambia su celda «Estado», pero `sdd roadmap check` exige Now ordenado por
  estado: al pasar a 🧪 hubo que mover la fila — `skills/sdd-archive/references/records.md#roadmap`
- Un commit de cierre de documentación y herramientas de medida de más de 20 líneas, posterior a la re-revisión, sale
  `sin revisar` aunque no toque código del producto — `skills/sdd-archive/references/final-review-check.md` paso 3
