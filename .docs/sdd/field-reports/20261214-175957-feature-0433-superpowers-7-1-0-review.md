---
kit_version: 3.1.0
lane: feature
id: 20261214-175957-feature-0433-superpowers-7-1-0-review
task: 0433
mode: full
date: 2026-12-14
---

# Ticket para el kit — feature 0433: superpowers 7.1.0, de spike que marcaba todo a vía rápida

## Contexto

- Carril y modo: abrió como spike y subió a feature full por una enmienda
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-rubber-duck, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate (con `sdd review session`), sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code con CLI en TypeScript), una persona
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-opus-5-5 (eje Spec, re-revisión), claude-sonnet-5-5 (eje Código)
- Coste en reloj: 1,79 h frente a 2 h de implementación estimadas (walkthrough §2)
- Coste en tokens: 66,6 M en total, 24,38 $ (`sdd session tokens`, walkthrough §2)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La revisión de una fuente nueva arrancó como «decidir qué se trae» en vez de fusionar las copias

- **Qué pasó**: el prompt de lanzamiento y la fila pedían un spike con «nada a `skills/`», y la regla 5 de `CLAUDE.md` decía «lo que convenga traer va al roadmap». La primera pregunta de diseño ofreció tres caminos y recomendé marcar `quita` en todo lo nuevo de v7.1.0, que el dev-lead eligió («1»). Al ejecutarlo, `sdd-spec-writing` bajó al 41 % de su original y paré. El dev-lead corrigió: «no no, aqui no publicamos nada si cambio superpowers... se supone que hicimos todo el cambio de v3 para que cuando cambie superpowers sea rapido». La vía rápida (`kit:copies-update`, el texto de la fuente entra y solo se toca a mano lo que choca) ya se había usado en la Task 4 de la 0312.
- **Fuente**: `spec.md` §Enmiendas de la 0433; commit `ab30d921e` (la 0312 sube trece copias con `kit:copies-update`); `CLAUDE.md` regla 5 y `steering/constitution.md` Art. V antes del cierre («apunta en la deuda lo que convenga traer»).
- **Dónde en el kit**: `CLAUDE.md` regla 5 y `steering/constitution.md` Art. V de este repo; `skills/sdd-roadmap/SKILL.md`, que genera el prompt de una fila de revisión de fuentes como spike
- **Por qué el kit no lo evitó**: ningún documento nombraba `kit:copies-update` como el camino por defecto de una versión nueva de una fuente; la regla 5 y el Art. V empujaban a «decidir qué se trae» fila a fila. La retro ya corrigió ambos.
- **Coste**: dos paradas del dev-lead, 6 y 11 min de espera (walkthrough §2, «Esperas y huecos»), y una fusión deshecha y rehecha; el reloj total quedó dentro de la estimación.
- **Propuesta**: que la fila de una versión nueva de una fuente con copias anotadas nazca como feature «subir <fuente> a <versión> con `kit:copies-update`», no como spike, y que el brief nombre el camino: fusionar, quedarse con el bloque del kit en cada conflicto, y fila solo para lo que choca con una regla medida o no es copia.
- **Verificada**: sí — contrastado con `CLAUDE.md` regla 5 y `steering/constitution.md` Art. V antes del cierre.
- **Criterio de aceptación**: GIVEN `kit:upstream` en rojo por una versión nueva de una fuente con copias anotadas WHEN `sdd-roadmap` abre la fila THEN el carril es feature, el brief nombra `kit:copies-update` y no dice «nada a `skills/`».

### 2. La explicación al dev-lead hablaba de skills y mecanismos, no de qué cambia y cómo entra

- **Qué pasó**: después de la primera corrección, la propuesta de vía rápida enumeraba conflictos por skill, topes por skill y comandos. El dev-lead: «me estas liando… yo espero que me digas que cambia y como lo integramos me trae sin cuidado que skills tenemos que tocar». La versión en llano (lo que cambia en superpowers, y por cada cambio, si entra, si se queda lo del kit o si no aplica) se aprobó al momento: «ok, ves que facil?».
- **Fuente**: los mensajes del dev-lead citados en `spec.md` §Enmiendas de la 0433.
- **Dónde en el kit**: `skills/sdd-rubber-duck/SKILL.md` (modo corto) y `skills/sdd-implement/SKILL.md` «Deviations and rulings», que para con 🦆 y ✋
- **Por qué el kit no lo evitó**: el 🦆 iba bien, pero el ✋ de un desvío no tiene forma fija para «qué cambia en la fuente y cómo entra», y lo llené con la mecánica. La regla existía (sin jerga en el 🦆) y solo la apliqué al párrafo.
- **Coste**: una corrección más del dev-lead, sin respaldo de tiempo propio.
- **Propuesta**: en un desvío por una fuente nueva, el ✋ lista los cambios de la fuente en tres grupos («entra», «se queda lo nuestro», «no aplica») en palabras del producto, y deja rutas y cifras para después de la decisión.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un desvío en la subida de una fuente WHEN el agente para THEN el ✋ no nombra rutas de `skills/` antes de la pregunta y agrupa los cambios en entra / se queda lo nuestro / no aplica.

### 3. `kit:copies` no ve el texto de la fuente que describe una salida de la CLI distinta

- **Qué pasó**: la fusión metió, fuera de un bloque del kit, la línea de `executing-plans` que describe la línea del ledger como «`→ exit 0 — <last line> (log: …)`», que `sdd task done` no escribe. `kit:copies` dio `Copias al día`; lo cazaron los dos ejes de la revisión final.
- **Fuente**: salida de `sdd review session` de la 0433 («La línea del ledger de `sdd-implement-native` que trajo la fusión no era la que escribe `sdd task done`; lo vieron los dos ejes»).
- **Dónde en el kit**: `tests/` de las copias, la comprobación `kit:copies`, y la capacidad `kit-copies`
- **Por qué el kit no lo evitó**: `kit:copies` compara el texto con su original, no con lo que hace la CLI del kit.
- **Coste**: un Important en dos ejes y su arreglo en la pasada de fix, dentro de los 9,18 $ de la sesión de revisión.
- **Propuesta**: tras `kit:copies-update`, una pasada que busque en el texto nuevo de la fuente fuera de los bloques del kit los nombres de los scripts de la fuente (`task-done`, `task-brief`, `review-package`, `sdd-workspace`) y avise, porque el kit los sustituye por su CLI.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una fusión que mete fuera de un bloque del kit una línea que nombra `task-done` WHEN corre la comprobación THEN avisa con el fichero y la línea.

### 4. `sdd-implement-subagent` queda a 406 bytes del corte de 20.000

- **Qué pasó**: con el texto de v7.1.0, `dist/skills/sdd-implement-subagent/SKILL.md` queda a 406 bytes del límite que hace que Claude Code corte la skill tras compactar, el único tope que le importa al dev-lead («el unico limite que me preocupa es el de los caracteres maximos que hace que claude corte al limpiar contexto»).
- **Fuente**: salida de `sdd review session` de la 0433 (eje Código, m5); `kit:skill-size` → `OK: todos los SKILL.md ocupan menos de 20000 bytes`.
- **Dónde en el kit**: `skills/sdd-implement-subagent/SKILL.md`
- **Por qué el kit no lo evitó**: `kit:skill-size` solo avisa al pasar el límite, no al acercarse.
- **Coste**: ninguno hoy; la próxima fusión de superpowers puede romperlo.
- **Propuesta**: mover a `references/` una sección de `sdd-implement-subagent` antes de la próxima subida de superpowers, o que `kit:skill-size` avise por debajo de un margen (p. ej., 1.000 bytes).
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un `SKILL.md` a menos de 1.000 bytes de 20.000 WHEN corre `kit:skill-size` THEN avisa con su margen, sin dar rojo.

## Lo que hice por iniciativa propia

- Deshice la primera fusión con su parche inverso (`git diff -- skills | git apply -R`) en vez de resolver los conflictos uno a uno, y la reapliqué después con el mismo parche guardado. Funcionó y ahorró rehacer `kit:copies-update`, que ya había subido las versiones.
- Resolví todos los conflictos con un script que se queda con el lado del kit, y después ajusté cada marca con lo que pedía `kit:copies`, en bucle.

## Funcionó, no tocar

- `kit:copies` con sus mensajes («la marca sustituye X, y el bloque quita Y») guía cada marca sin leer la gramática.
- `sdd review session` corrió gate, guion, ejes, pasada de fix y re-revisión sola, y devolvió un informe en llano.
- `sdd task done` paró la Task 2 al leer la tabla de «Topes de palabras» de la spec sin actualizar.
- `sdd capability merge` sobre una copia de `capabilities/` validó el delta en segundos.

## Menores

- `watch command -- pwsh -NoProfile -Command "do { … } until (…)"` para esperar a la CI salió con 127 al momento; `gh run watch <id> --exit-status` lo resolvió — «CI de la base» de `steering/operations.md`
- `sdd roadmap sort` no acepta `--path` ni `--project-root` y pide el fichero como argumento (`sdd roadmap sort ROADMAP.md`); el uso no lo dice — no localizado
- Copiar `.docs/sdd` entero para probar el delta superó los 2 min; basta copiar `capabilities/` — `skills/sdd-spec-approval/SKILL.md` §1
