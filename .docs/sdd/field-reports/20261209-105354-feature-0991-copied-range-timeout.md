---
kit_version: 3.0.6
lane: feature
id: 20261209-105354-feature-0991-copied-range-timeout
task: 0991
mode: full
date: 2026-12-09
---

# Ticket para el kit — feature 0991: la fusión del delta, el reloj de la sesión y una enmienda sin revisor previo

## Contexto

- Carril y modo: feature full (arrancó lite y subió a full en la segunda ronda de review de la spec)
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-verify,
  sdd-validate, sdd-archive, sdd-retro, sdd-agent-writing
- Proyecto: aplicación web interna de documentos con datos vinculados a hojas de cálculo; API .NET y SPA React con
  plugins de un editor de documentos; equipo de varias personas
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisores de la spec y eje Código), Opus 5.5 (ejes Spec y Arquitectura y
  re-revisión)
- Coste en reloj: 1,8 h aproximadas frente a 5 h estimadas (el reloj de la herramienta da 116,63 h; hallazgo 2)
- Coste en tokens: 173.143.119 del hilo y 9.183.558 de subagentes; 63,18 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Una enmienda de la revisión final fue al dev-lead sin el revisor sonnet previo y resultó romper una regla de producto

- **Qué pasó**: la revisión final dejó cuatro desviaciones de la spec. `sdd-implement` pide escribir la corrección en
  `spec.md` y despachar un revisor sonnet con los siete puntos antes de parar. Lo salté con un ruling (coste y la
  re-revisión con Opus «lo cubriría»). El dev-lead aprobó las cuatro; la re-revisión encontró que una de ellas liberaba
  una copia con el dato de antes, justo lo que la spec prohíbe, y hubo que volver a preguntar y retirarla.
- **Fuente**: `tasks.md` de la feature, sección «Rulings», línea `Final: Ruling: las cuatro enmiendas van al dev-lead
  sin el revisor sonnet previo…`; commit `98626f3c7` del proyecto («retirar el corte de la racha»).
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings», viñeta «How you stop».
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué; el kit no dice que saltarla con un ruling no vale.
- **Coste**: una parada más del dev-lead y un commit de retirada; respaldo: commits `d11f8edfb` y `98626f3c7`.
- **Propuesta**: en «Deviations and rulings», una línea a la tabla de racionalizaciones: «La re-revisión cubrirá la
  enmienda» → «La re-revisión llega después de que el dev-lead apruebe; el revisor de la desviación va antes».
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una revisión final con una desviación que cambia el delta WHEN el hilo prepara la
  parada THEN despacha el revisor sonnet antes de preguntar, también en `delegate` y con la re-revisión pendiente.

### 2. `sdd capability merge` deja en la capacidad las líneas de continuación de un `- REMOVED` de varias líneas

- **Qué pasó**: un `MODIFIED` con un `- REMOVED AND …` de tres líneas físicas (la primera con `- REMOVED`, las otras
  sangradas con dos espacios, copiadas literal del requisito vivo) se fusionó con salida «sustituido» y sin error, pero
  la capacidad conservó las dos líneas de continuación pegadas al bullet anterior. Con el `REMOVED` en una sola línea
  física, la fusión quedó limpia.
- **Fuente**: `node <kit>/cli/bin/sdd.js capability merge --path .docs/sdd --artifact <spec.md>` en PowerShell 7 →
  `<capacidad>.md: sustituido «<requisito>»`, y el fichero de capacidad conservaba las dos líneas de continuación del
  bullet quitado bajo el bullet anterior.
- **Dónde en el kit**: `cli` de `capability merge`; la plantilla `spec-template.md` («Una línea que quitas va como
  `- REMOVED <línea>`») no dice que deba ser una sola línea física.
- **Por qué el kit no lo evitó**: la herramienta trata el `REMOVED` por línea física y no comprueba que las líneas
  sangradas que siguen sean suyas; `capability check` tampoco lo ve.
- **Coste**: ~15 min, y una capacidad corrupta que habría llegado a `dev` si no se hubiera buscado el texto viejo a mano;
  respaldo: walkthrough de la feature, §5 «Retro».
- **Propuesta**: que `capability merge` trate las líneas sangradas que siguen a un `- REMOVED` como parte de él, o que
  falle si quedan sin casar.
- **Verificada**: sí — reproducido con el comando de arriba en PowerShell 7, con el `REMOVED` en tres líneas y en una.
- **Criterio de aceptación**: GIVEN un requisito vivo con un bullet de tres líneas y un delta que lo quita con
  `- REMOVED` en tres líneas WHEN se fusiona THEN ninguna de las tres líneas queda en la capacidad.

### 3. Un guion que fuerza un fallo con una opción de entorno no se reprodujo en el entorno de la persona

- **Qué pasó**: el guion forzaba el fallo arrancando el API con una opción que acorta un plazo. En el entorno del agente
  falló como se esperaba en tres recorridos; en el del dev-lead, la operación terminaba por otro camino (el servidor ya
  tenía el dato guardado y respondía en el acto) y el fallo nunca salía. El dev-lead acabó validando sobre las pruebas
  del agente.
- **Fuente**: walkthrough de la feature, §4.2 (línea `Validado:`) y §5 (segundo aprendizaje).
- **Dónde en el kit**: `skills/sdd-validate/references/dev-validation.md` §1.
- **Por qué el kit no lo evitó**: §1 pide recorrer cada paso «como la persona», pero no pide que un paso que depende de
  un estado (un plazo forzado, un callback que no llega) diga cómo comprueba la persona que ese estado se dio.
- **Coste**: unos 30 min del dev-lead y cuatro intercambios; respaldo: walkthrough §4.2.
- **Propuesta**: en §1, un paso que fuerza un estado nombra la señal observable que lo confirma (la respuesta de la
  petición, una línea del registro) antes del resultado esperado.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un paso de guion que fuerza un fallo con configuración WHEN el agente lo presenta
  THEN el paso dice qué ver para saber que el fallo se forzó, y qué hacer si no.

### 4. `sdd session tokens` cuenta como sesión un hueco de varios días sin actividad

- **Qué pasó**: la sesión se pausó cuatro días y se retomó; `Esfuerzo real` salió de 116,63 h y «Esperas y huecos» no
  listó el hueco. El tiempo hubo que aproximarlo a mano con las marcas de los commits.
- **Fuente**: `node <kit>/cli/bin/sdd.js session tokens --path <worktree> --branch <rama> --artifact <carpeta>` →
  `Esfuerzo real: 116,63 h — reloj de la sesión 118,24 h desde 2026-12-04T12:07Z, sin 96 min de espera al dev-lead`.
- **Dónde en el kit**: `cli` de `session tokens`; `skills/sdd-archive/references/records.md` «Real time».
- **Por qué el kit no lo evitó**: la herramienta solo descuenta las esperas al dev-lead que detecta, no los huecos sin
  ningún mensaje.
- **Coste**: ~10 min y un dato aproximado en el log de estimación; respaldo: walkthrough §2.
- **Propuesta**: listar como hueco cualquier intervalo sin mensajes por encima de un umbral (p. ej. 30 min) y
  descontarlo, como ya hace con «sin … h sin actividad».
- **Verificada**: sí — salida del comando de arriba en PowerShell 7.
- **Criterio de aceptación**: GIVEN un transcript con cuatro días sin mensajes WHEN se pide `session tokens` THEN el
  hueco sale en «Esperas y huecos» y no cuenta en `Esfuerzo real`.

## Lo que hice por iniciativa propia

- Recorrer el guion con scripts de Playwright que escuchan las peticiones y los mensajes entre ventanas y miden los
  tiempos (estado y milisegundo de cada aviso): dio la evidencia que acabó validando la feature.
- Probar el delta con `capability merge` sobre una copia de `.docs/sdd` tras cada cambio de la spec, también en la
  aprobación de las enmiendas: así se vio que el texto vivo cambiado por la integración seguía casando.

## Funcionó, no tocar

- Los dos ejes de la segunda ronda de review de la spec y los tres de la revisión final encontraron fallos reales del
  diseño (la cola de guardados, el reintento retenido, el plazo del cliente).
- `sdd spec retired` obligó a nombrar todo lo que la spec cambiaba de sitio.
- La regla de la re-revisión única: destapó la enmienda que rompía la regla de producto.

## Menores

- `sdd-worktrees` pide la gate en un worktree de base y la regla del proyecto la pasa una sola vez al cerrar; se
  resolvió con un ruling — `skills/sdd-worktrees/SKILL.md` paso 3.
- `sdd task done` con un comando de Vitest necesita correr desde la carpeta del frontend y la ruta del plan relativa a
  ella — no localizado.
