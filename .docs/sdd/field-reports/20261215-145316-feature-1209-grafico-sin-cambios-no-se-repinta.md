---
kit_version: 3.1.0
lane: feature
id: 20261215-145316-feature-1209-grafico-sin-cambios-no-se-repinta
task: 1209
mode: full
date: 2026-12-15
---

<!-- cspell:ignore commiteo -->

# Ticket para el kit — feature 1209: una prueba de coedición dio por buena la otra pestaña leyendo el modelo

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución Native
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`,
  `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`,
  `sdd-agent-writing`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-upgrade`, `sdd-feedback`
- Proyecto: aplicación web con editor de documentos embebido (plugins en JavaScript, API .NET), monorepo con moon, varias
  personas
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 (revisión de dominio, eje Spec, re-revisión) y Sonnet 5.5 (revisión técnica,
  segunda ronda, eje Código)
- Coste en reloj: 3,23 h frente a 8 h estimadas
- Coste en tokens: 157.174.162 del hilo y 8.939.922 de subagentes; 49,80 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La evidencia de una task de medida dio por bueno un comportamiento de coedición mirando el modelo, no lo que se ve

- **Qué pasó**: la Task 1 (con «Evidencia», antes de construir) tenía que probar «que otra pestaña ve el valor sin
  reabrir». La sonda leyó el valor en el modelo del editor de la segunda pestaña y apuntó «sí». El guion recorrido en
  `sdd-validate` (sesión de revisión) vio que esa pestaña enseñaba el dibujo viejo con el eje viejo: el modelo recibía el
  dato y el gráfico no se recalculaba. Hizo falta una task nueva (Task 6) y otra pasada de la revisión.
- **Fuente**: el walkthrough de la feature, §3 («Task 6 añadida…») y §2 (coste); la salida de `sdd review session`
  («coste de la sesión: 4.18 $», «tasks.md no ganó una línea «Revisión final:»»).
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Before each task», punto 2 (en un spike o una task de medida,
  «Evidencia» sustituye a los RED); `skills/sdd-tdd/references/writing-good-tests.md` («Assert on real behavior»).
- **Por qué el kit no lo evitó**: la regla de afirmar sobre el comportamiento real está escrita para tests, y la
  «Evidencia» de una task no la hereda: nada pide que una evidencia de lo que ve una persona se tome de lo que se ve.
- **Coste**: ~45 min de la Task 6 y una sesión de revisión de 4,18 $ que paró sin revisión final; la causa la respalda
  el walkthrough (§3).
- **Propuesta**: en «Evidencia», una línea: «lo que la spec dice que ve una persona se mide en lo que se ve (una
  captura, el valor que pinta la interfaz), no en el estado interno».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una task con «Evidencia» cuyo objetivo es «la otra sesión ve X» WHEN el agente
  escribe la sonda THEN la fila de evidencia cita una captura o el valor pintado, y una sonda que solo lee el modelo no
  cierra la task.

### 2. Tras el merge de sincronía, la pasada de E2E cayó porque el servidor de desarrollo tenía la caché de dependencias vieja

- **Qué pasó**: la base trajo dependencias nuevas. Tras `sdd merge --sync` y `pnpm install`, el servidor de desarrollo
  (Vite) seguía con la caché de dependencias anterior y servía `504 (Outdated Optimize Dep)`: el editor no abría y
  `frontend:e2e` dio 7 rojos y 13 sin correr. Pasados solos, seguían rojos. Vaciar `node_modules/.vite` y reiniciar
  dio 34/34.
- **Fuente**: la salida de la pasada (`7 failed`, `14 passed`), una sonda en la consola del navegador (`Failed to load
  resource: the server responded with a status of 504 (Outdated Optimize Dep)`) y la pasada siguiente (`34 passed`).
- **Dónde en el kit**: `skills/sdd-archive/references/closing-suite.md`, «After the sync merge».
- **Por qué el kit no lo evitó**: el paso decide qué suites repetir, pero no dice que lo que la base cambia en las
  dependencias pide reinstalar y reiniciar lo que sirve la aplicación antes de una suite que la usa.
- **Coste**: ~15 min (una pasada de E2E de 5 min, el contraste y la segunda pasada).
- **Propuesta**: en «After the sync merge», una línea: «si la base toca un fichero de «Sin filtro» (manifiesto,
  lockfile), reinstala dependencias y reinicia lo que arrancaste para las suites antes de pasarlas».
- **Verificada**: sí — reproducido: rojo con la caché vieja, verde tras vaciarla y reiniciar, con la misma rama.
- **Criterio de aceptación**: GIVEN una sincronía que trae un lockfile nuevo y un servidor de desarrollo levantado
  WHEN el cierre pasa los E2E THEN antes reinstala y reinicia, y no hay rojo por la caché.

### 3. La pregunta del pre-check 0.1 del cierre no la entendió el dev-lead

- **Qué pasó**: el `pnpm install` de la gate reescribió dos ficheros del proyecto (el manifiesto y el lockfile, por la
  versión del gestor de paquetes). El pre-check 0.1 de `sdd-archive` paró con su pregunta (commitear, descartar con
  `discard` o parar). El dev-lead contestó que no entendía y pidió hacer lo necesario.
- **Fuente**: `skills/sdd-archive/SKILL.md`, paso 0.1 («Hay cambios sin commitear: `<ficheros>`. ¿Los commiteo en la
  rama, los descarto o paro?»).
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md`, paso 0.1.
- **Por qué el kit no lo evitó**: la pregunta nombra los ficheros pero no de dónde vienen ni qué pasa con cada opción;
  quien no ha visto la gate no sabe que son un efecto lateral de una herramienta.
- **Coste**: un turno del dev-lead y ~5 min.
- **Propuesta**: la pregunta dice de dónde viene cada fichero («lo reescribió `<orden>`») y qué deja cada opción, y la
  recomendada va primero; si los cambios los dejó una orden del propio cierre, se ofrece devolverlos con copia.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN ficheros modificados por una orden de la gate WHEN el cierre pregunta THEN la
  pregunta nombra la orden que los cambió y la opción recomendada, y una persona que no vio la gate contesta sin
  pedir aclaración.

## Lo que hice por iniciativa propia

- Leí el SDK del editor en su contenedor (`sdk-all.js`) antes de escribir la spec, para comprobar los internos de la
  vía elegida (cómo se escribe el libro incrustado y cómo llega un cambio a otra sesión). Funcionó: el diseño se apoyó
  en el código real, y la causa del fallo de la Task 6 salió de ahí en minutos.
- Escribí la sonda de medida como spec de Playwright sobre los recorridos E2E del proyecto, en vez del banco que pedía
  la spec, porque el banco no cubría dos de los tres casos. Funcionó, con un ruling.

## Funcionó, no tocar

- El repaso de coherencia y las dos rondas de revisión de la spec: cazaron cuatro críticos (un requisito que ya pasaba
  sin la feature, una prueba que no se había medido, una lista sin cerrar y una contradicción con un requisito vivo).
- El guion recorrido en el editor real dentro de `sdd-validate`: cazó lo que los tests por piezas y la sonda no vieron.
- La re-revisión única tras la pasada de fix.

## Menores

- Las sondas de Playwright sobrescriben el registro de la última pasada del runner, y `--last-failed` (regla de «Running
  a gate», punto 3) no encontró los rojos de la gate — `skills/sdd-verify/SKILL.md`, «Running a gate».
- `sdd review session` salió con código 1 sin decirlo en la línea del vigilante; el motivo estaba en el log —
  `skills/sdd-validate/SKILL.md`, «Before step 1».
