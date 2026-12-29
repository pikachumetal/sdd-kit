---
kit_version: 3.3.1
lane:
id:
task:
mode:
date: 2026-12-29
---

# Ticket para el kit — el roadmap separa quién reporta una fila de quién la tiene asignada

No nace del cierre de una feature: lo pide quien dirige el proyecto tras revisar su roadmap, y por eso `lane`, `id` y `task` van vacíos.

## Contexto

- Carril y modo: no aplica
- Skills del kit usadas: sdd-roadmap
- Proyecto: aplicación web con backend, 288 filas en el roadmap, varias personas y muchas sesiones de agente en paralelo
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: no aplica
- Coste en reloj: no medido
- Coste en tokens: no medido

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados. El coste no se midió: van ordenados por lo que desbloquean.

## Hallazgos

### 1. Un solo nombre en «Estado» significa tres cosas distintas

- **Qué pasó**: el nombre que sigue al emoji de «Estado» quiere decir a la vez «la creé yo», «la quiero yo» y «la estoy haciendo». En el roadmap del proyecto, 38 de las 101 filas `⏳` de Next llevan el nombre de una misma persona sin que nadie las haya empezado, y las demás personas no pueden saber si están libres. Quién la pidió va suelto, en texto, dentro del one-liner («Origen: …»), sin forma fija.
- **Fuente**: `cli/src/roadmap/sort.ts`, `ownerOf`: «La persona solo vive tras un emoji simple (⏳/🔄/✅)»; `skills/sdd-templates/templates/now-next-later-template.md`: la cabecera literal `| Id | Externo | Tarea | Estado | Tras | Tamaño |` no tiene sitio para ninguna de las dos personas; recuento sobre el roadmap del proyecto el 2026-12-29.
- **Dónde en el kit**: `skills/sdd-templates/templates/now-next-later-template.md`; `skills/sdd-roadmap/SKILL.md`, «Reorder or change» («with no owner column»); `cli/src/roadmap/` (`tables.ts`, `sort.ts`, `start.ts`, `check.ts`).
- **Por qué el kit no lo evitó**: admite un nombre en «Estado», pero no dice qué significa ni cuándo se pone. El proyecto lo resolvió con una regla propia.
- **Coste**: sin medir.
- **Propuesta**: dos datos por fila. «Reporta»: quién la pide; se rellena al crearla, admite a alguien de fuera del repositorio o una fuente (un cliente, una vigilancia) y no reserva nada. «Asignado»: quién la hace; nace vacío y se rellena al empezar, o antes solo si la petición lo dice. Queda por decidir si son columnas o etiquetas del brief: la forma es cerrada, y Later no lleva brief.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una petición de la persona A, «apunta esto», sin decir quién la hace; WHEN `sdd-roadmap` escribe la fila; THEN «Reporta» es A y «Asignado» está vacío. AND con «apunta esto, lo hago yo», los dos son A.

### 2. `sdd id claim` marca la fila en curso, pero no dice de quién

- **Qué pasó**: al empezar, el verbo cambia `⏳` por `🔄` y conserva lo que hubiera detrás. Si la fila no tenía nombre, sigue sin él, y otra persona ve que está cogida pero no por quién.
- **Fuente**: `cli/src/roadmap/start.ts`, `moveToNow`: ``const started = `${STARTED}${pending.slice(PENDING.length)}` ``. Ejecutada `markStarted` con node sobre un roadmap mínimo: `⏳` da `🔄`; `⏳ Persona A` da `🔄 Persona A`.
- **Dónde en el kit**: `cli/src/roadmap/start.ts` y `cli/src/ids/claim.ts`; `skills/sdd-propose/SKILL.md`, paso 3.
- **Por qué el kit no lo evitó**: ninguna regla pide el nombre. En este proyecto lo pone la sesión, porque lo manda una regla de su `AGENTS.md`. Dos cierres anteriores del proyecto ya lo dejaron apuntado como fallo del kit.
- **Coste**: sin medir.
- **Propuesta**: `id claim` escribe «Asignado» con la persona de `git config user.name`, en la misma publicación que marca `🔄`. Si la fila está asignada a otra persona, para y lo dice, sin publicar. Sin `user.name`, para.
- **Verificada**: sí — el comportamiento de hoy, reproducido con node; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN una fila `⏳` sin asignar y `user.name` = «Persona A»; WHEN se ejecuta `sdd id claim`; THEN la fila publicada está en `🔄` y asignada a Persona A. AND si estaba asignada a Persona B, el verbo falla, nombra a B y no publica nada.

### 3. La misma persona con dos nombres cuenta como dos

- **Qué pasó**: en el historial del proyecto, dos personas firman cada una con dos `user.name` («Nombre Apellido» y «Nombre Apellido Apellido»; «Nombre Apellido» y «Apellido Apellido, Nombre»), según la máquina o si el commit se hizo en la web.
- **Fuente**: `git log --format='%an' | sort | uniq -c`; `cli/src/roadmap/sort.ts`, `groupByPerson`, que compara el texto exacto.
- **Dónde en el kit**: `cli/src/roadmap/sort.ts`; no hay ningún sitio donde declarar equivalencias.
- **Por qué el kit no lo evitó**: `skills/sdd-propose/references/control-profiles.md` dice que el nombre no se guarda en ningún fichero del kit y sale de `git config user.name`.
- **Coste**: sin medir. Con el hallazgo 2 pesa más: `id claim` tomaría por otra persona a la misma en otra máquina.
- **Propuesta**: resolver el nombre con `.mailmap` (`git check-mailmap`), que ya es de git, antes de inventar una lista propia.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un `.mailmap` que une dos identidades y una fila asignada a la primera; WHEN `sdd id claim` corre con la segunda; THEN la trata como la misma persona y escribe el nombre canónico.

### 4. Nada avisa de una fila en curso que lleva días parada

- **Qué pasó**: de 14 filas `🔄`, todas de la misma persona, 4 no tienen ningún commit que las nombre desde hace entre 7 y 12 días.
- **Fuente**: `git log --all --grep=<id>` por cada fila `🔄`, el 2026-12-29. Es una aproximación: no ve el trabajo sin subir.
- **Dónde en el kit**: `cli/src/roadmap/warnings.ts`.
- **Por qué el kit no lo evitó**: `roadmap check` no mira la actividad de las filas.
- **Coste**: sin medir.
- **Propuesta**: un aviso de `roadmap check`, nunca un fallo, para una fila `🔄` sin commits de su rama ni que la nombren en N días. No quita la asignación: solo lo dice.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una fila `🔄` cuyo último commit es de hace más de N días; WHEN se ejecuta `sdd roadmap check`; THEN avisa con el id, la persona y los días, y el código de salida no cambia por ello.

### 5. La migración choca con la regla que el proyecto ya tenga

- **Qué pasó**: el proyecto tiene en `AGENTS.md` una regla propia sobre el nombre de las filas, con un valor por defecto para una persona concreta y ejemplos con su nombre. Un agente que la lea la seguirá aplicando aunque el kit cambie.
- **Fuente**: `AGENTS.md` del proyecto, regla sobre quién hace cada fila.
- **Dónde en el kit**: `skills/sdd-upgrade/references/migrations/`, la migración de la versión que traiga el cambio.
- **Por qué el kit no lo evitó**: es un caso nuevo.
- **Coste**: no aplica todavía.
- **Propuesta**: la migración busca reglas del proyecto sobre el nombre de las filas, enseña el texto y propone sustituirlo; lo decide una persona (**gate**). Los nombres que ya hay: en `🔄` pasan a «Asignado» sin preguntar; en `⏳` no se puede saber si la persona la creó o la quiere, así que se listan por persona y se pregunta. Los ejemplos de las plantillas llevan `<nombre>`, nunca el de alguien.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un proyecto con una regla que da nombre por defecto y filas `⏳` con nombre; WHEN se migra; THEN no se toca la regla ni se vacía ninguna asignación hasta tener la respuesta, y el informe final lista las dos cosas.

## Lo que hice por iniciativa propia

- Contar las filas por estado y persona con un guion suelto: enseñó en segundos el reparto. Es candidato a verbo del kit.

## Funcionó, no tocar

- `sdd id claim` publica la fila en `🔄` antes de trabajar: evita que dos personas hagan lo mismo.
- El orden de Now agrupa las filas por persona.
