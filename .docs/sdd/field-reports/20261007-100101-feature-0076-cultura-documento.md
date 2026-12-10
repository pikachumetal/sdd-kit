---
kit_version: 2.3.2
superpowers_version: 6.4.2
lane: feature
id: 20261007-100101-feature-0076-cultura-documento
task: 0076
mode: full
date: 2026-10-07
---

# Ticket para el kit — feature 0076: el validador de capacidades no acepta tablas y el cierre lo contó mal

## Contexto

- Carril y modo: feature full, perfil delegate, spec aprobada por delegación
- Skills del kit usadas: sdd-start-feature, sdd-end-feature, sdd-feedback
- Proyecto: API .NET y SPA con un editor de documentos embebido; una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 (revisión final), Sonnet 5.5 (revisión de spec)
- Coste en reloj: ~0,7 h frente a 5 h estimadas (aproximado con las marcas de los commits)
- Coste en tokens: hilo 75.022.774; subagentes 4.492.340 en 2 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `Test-Capabilities.ps1` marca como «línea suelta» cada fila de una tabla dentro de un requisito

- **Qué pasó**: sobre las capacidades del proyecto, `pwsh -NoProfile -File Test-Capabilities.ps1 -Path .docs/sdd`
  (zsh, macOS) da 112 líneas «línea suelta» en 12 requisitos de dos capacidades, todas filas de una tabla de casos
  puesta tras el THEN (estilos de borde, colores, rechazos por petición). Las tablas son la convención del proyecto
  desde hace semanas, y una de ellas la amplió el delta de esta feature.
- **Dónde en el kit**: `skills/sdd-templates/scripts/Test-Capabilities.ps1`; `skills/sdd-end-feature/SKILL.md` paso 4
- **Por qué el kit no lo evitó**: ni la plantilla de capacidad ni el validador dicen si una tabla de casos cabe en un
  escenario; el validador la rechaza y el proyecto la usa.
- **Coste**: una rama aparte tras el cierre para reescribir dos tablas que luego se descartó; ~20 min de hilo y dos
  preguntas al dev-lead (sin respaldo en commit: la rama no llegó a commitear la reescritura).
- **Propuesta**: aceptar un bloque de tabla Markdown justo después de una línea THEN o AND, como parte de ella; o, si
  el kit no quiere tablas, decirlo en la plantilla de capacidad con la forma alternativa.
- **Verificada**: sí — reproducido con el comando de arriba sobre la rama de integración.
- **Criterio de aceptación**: GIVEN un requisito con `- THEN la respuesta es la de la fila` seguido de una tabla
  de tres filas WHEN se ejecuta `Test-Capabilities.ps1` THEN no informa ninguna «línea suelta» en ese requisito.

### 2. El cierre contó los fallos del validador leyendo solo las últimas líneas

- **Qué pasó**: pasé `Test-Capabilities.ps1 -Artifact <spec>` por `tail -4` y dije al dev-lead que fallaban dos
  requisitos que el delta no tocaba. Eran 16, y uno lo había modificado el delta: según el paso 4, ese tenía que
  arreglarse antes del commit de cierre.
- **Dónde en el kit**: `skills/sdd-end-feature/SKILL.md` paso 4; `skills/sdd-templates/scripts/Test-Capabilities.ps1`
- **Por qué el kit no lo evitó**: el script no imprime un resumen, y el paso no pide citar cuántos fallos hay ni
  separar los del delta; la regla existía y la apliqué sobre una salida truncada.
- **Coste**: un dato falso en el mensaje de cierre y una ronda de corrección con el dev-lead.
- **Propuesta**: que el script acabe con `N líneas en M requisitos; K en requisitos del delta` y salga con un código
  distinto cuando K > 0; que el paso 4 pida pegar esa línea en el informe.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una capacidad con un fallo en un requisito del delta y otro fuera WHEN se ejecuta
  el script con `-Artifact` THEN su última línea dice «2 líneas en 2 requisitos; 1 en requisitos del delta».

### 3. Restos de notas «(antes: …)» de varias líneas en la capacidad viva

- **Qué pasó**: cuatro requisitos llevaban, entre el título y el GIVEN, líneas sueltas que eran el final de notas
  `(antes: …)` partidas en varias líneas; la primera línea de cada nota se quitó al fusionar y el resto quedó. Las
  introdujo un cierre anterior (`git log -S` las sitúa en el commit de cierre de otra feature, del 2026-09-30).
  En esta sesión `Merge-CapabilityDelta.ps1` además quitó líneas en blanco entre requisitos, que repuse a mano.
- **Dónde en el kit**: `skills/sdd-templates/scripts/Merge-CapabilityDelta.ps1`
- **Por qué el kit no lo evitó**: el script reconoce la nota por su primera línea y no por su paréntesis de cierre.
- **Coste**: 7 líneas basura en la capacidad desde hace una semana; ~10 min hoy en localizarlas y quitarlas.
- **Propuesta**: quitar la nota hasta su paréntesis de cierre aunque cruce líneas; conservar las líneas en blanco
  entre requisitos.
- **Verificada**: sin verificar (el origen, sí — con `git log -S` sobre la capacidad)
- **Criterio de aceptación**: GIVEN un MODIFIED con `(antes: «…»` partido en tres líneas WHEN se fusiona THEN la
  capacidad no contiene ninguna de las tres y conserva la línea en blanco antes del requisito siguiente.

### 4. Conflicto en una capacidad al fusionar: la receta solo cubre los registros

- **Qué pasó**: `Invoke-SddMerge.ps1` falló con `merge: conflicto en .docs/sdd/capabilities/<capacidad>.md,
  .docs/sdd/estimation-log.md`: otra feature había añadido un requisito en el mismo sitio y reescrito una frase de
  las reglas. La receta manda parar si el conflicto no es solo de changelog, roadmap o estimation-log; lo resolví yo
  (los dos requisitos y la frase nueva, sobre el texto que el delta había vuelto a partir en líneas) porque el dev-lead había pedido
  cerrar.
- **Dónde en el kit**: `skills/sdd-end-feature/references/merge-recipe.md`, «Conflicto solo en los registros»
- **Por qué el kit no lo evitó**: la receta no contempla capacidades, que dos features tocan a menudo en el mismo
  sitio (el final de la lista de requisitos).
- **Coste**: un ruling fuera de la receta; sin él, el cierre se habría parado.
- **Propuesta**: tratar una capacidad como registro cuando los dos lados añaden requisitos distintos (títulos
  distintos) o cambian líneas distintas, y parar solo si tocan el mismo requisito.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN la rama de integración con un requisito nuevo al final de una capacidad y la
  feature con otro requisito nuevo en el mismo sitio WHEN se cierra THEN el merge conserva los dos sin parar.

## Lo que hice por iniciativa propia

- Validé la feature con un paquete de importación real, también reimportando el mismo documento: confirmó en vivo
  el arreglo de la revisión final. Funcionó.
- Comprobé la exportación a PDF convirtiendo el documento guardado con el servidor de documentos y extrayendo el
  texto. Funcionó.

## Funcionó, no tocar

- La revisión final en segundo plano encontró el fallo de la reimportación que ningún THEN cubría.
- `Build-EstimationLog.ps1` regeneró el log en conflicto sin intervención.
- `Measure-SessionTokens.ps1` dio las tres líneas del walkthrough sin retoque.

## Menores

- El aviso de arranque dice que el proyecto tiene aplicado el kit 2.2.0, pero `sdd-kit.json` dice 2.3.2 con el
  plugin 2.3.0 cargado — no localizado
