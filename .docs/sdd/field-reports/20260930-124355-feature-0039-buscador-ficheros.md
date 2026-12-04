---
kit_version: 2.2.0
superpowers_version: 6.4.2
lane: feature
id: 20260930-124355-feature-0039-buscador-ficheros
task: 0039
mode: lite
date: 2026-09-30
---

# Ticket para el kit — feature 0039: buscador por nombre en lite, con validación en menos de 1 h

## Contexto

- Carril y modo: feature lite, perfil `delegate`, spec aprobada por delegación en la primera pregunta
- Skills del kit usadas: `using-sdd`, `sdd-start-feature`, `sdd-templates`, `sdd-end-feature`,
  `add-to-changelog`, `sdd-feedback`; de superpowers, `brainstorming`
- Proyecto: SPA React con API .NET y editor de documentos embebido, monorepo con moon, una persona
  (dev-lead) más el agente
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisión final y re-revisión, `sdd-kit:effort-medium`)
- Coste en reloj: ~45 min desde el arranque hasta la validación; el cierre, unos 10 min más
- Coste en tokens: hilo 13.979.998; subagentes 458.849 en 2 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Rearrancar la aplicación tras la validación choca con la instancia del dev-lead

- **Qué pasó**: el guion de la validación empieza por «arranca el entorno» en los puertos de
  `.sdd-env.json`. El dev-lead lo arrancó. Luego pidió un ajuste visual y el agente volvió a arrancar la
  aplicación para medirlo, sin comprobar los puertos. El API falló con `address already in use`, y Vite
  saltó en silencio al puerto siguiente. La medida se hizo contra el servidor del dev-lead, que por suerte
  servía el mismo worktree. El agente tuvo que identificar al dueño de cada puerto por su PID y su hora de
  arranque para no pararlo.
- **Dónde en el kit**: `skills/sdd-start-feature/SKILL.md` paso 6 (arrancar y parar por PID o puerto) y
  paso 7 (el guion empieza por cómo arrancarla).
- **Por qué el kit no lo evitó**: la regla «comprueba que el puerto está libre antes de arrancar» está
  escrita para la verificación visual de la task. No dice qué hacer cuando el puerto ocupado es,
  probablemente del dev-lead, porque se lo acaba de pedir el propio guion. Tampoco avisa de que Vite
  no falla con el puerto ocupado: cambia de puerto sin avisar.
- **Coste**: ~3 min y dos turnos de diagnóstico. Hubo riesgo real de parar el servidor del dev-lead.
- **Propuesta**: en el paso 7, después de presentar el guion, dar por hecho que los puertos del entorno
  pueden ser del dev-lead. Una verificación posterior comprueba primero quién escucha. Si es un proceso
  arrancado después de que el agente parase el suyo, lo usa en modo lectura y no arranca otro. Si arranca
  uno propio, lee el puerto real del log, no el de `.sdd-env.json`.
- **Criterio de aceptación**: GIVEN la validación presentada con «arranca el entorno» y el dev-lead con
  el API y la web levantados en esos puertos · WHEN pide un ajuste visual y el agente lo va a medir · THEN
  el agente mide contra la instancia que ya escucha, sin lanzar otra ni parar ningún proceso que no
  arrancó él.

### 2. El repaso de coherencia no comprueba que el ejemplo de un filtro dé exactamente su THEN

- **Qué pasó**: la regla era «sin distinguir acentos». El THEN decía que `balanç` despliega solo
  `Balanç NT`. Pero con `ç` igual a `c`, también casaban los dos ficheros «balance» del mismo GIVEN. La
  spec pasó el repaso y quedó aprobada por delegación. El fallo apareció al escribir el test RED, y hubo
  que cambiar el ejemplo en la spec y en el test.
- **Dónde en el kit**: `skills/sdd-start-feature/SKILL.md` paso 4, «Repaso de coherencia»; plantilla
  `spec-template.md` (escenarios con datos concretos).
- **Por qué el kit no lo evitó**: el repaso contrasta los literales que aparecen en varios sitios. No
  pide aplicar la regla a cada dato del GIVEN para ver que sale exactamente el conjunto del THEN.
- **Coste**: ~3 min y un commit de docs extra (`fdbf4b5`) que se quedó sin commitear hasta el cierre.
- **Propuesta**: añadir al repaso, para los escenarios de filtros, búsquedas o reglas de selección: aplicar
  la regla del escenario a cada elemento del GIVEN y comprobar que salen exactamente los del THEN, ni más
  ni menos.
- **Criterio de aceptación**: GIVEN una spec cuyo GIVEN tiene `Balance 2025` y `Balanç NT` y un THEN
  «`balanç` despliega solo `Balanç NT`» bajo «sin acentos» · WHEN el agente hace el repaso de coherencia
  · THEN señala que `balanç` también casa `Balance 2025` y corrige el ejemplo antes del gate.

### 3. En lite, juntar el cierre en un commit deja inalcanzables los shas que cita el walkthrough

- **Qué pasó**: el paso 10 pide juntar el cierre en un commit, y reescribir sin sha las líneas
  `Revisión final:`, `Pasada de fix:` y `Re-revisión:`. Pero lo dice solo para `tasks.md`. En lite no hay
  `tasks.md`: esas líneas y los hashes de «Cambios realizados» viven en el walkthrough. Juntar los
  commits los habría roto. El agente no juntó nada y lo contó en el mensaje final.
- **Dónde en el kit**: `skills/sdd-end-feature/SKILL.md` paso 10;
  `skills/sdd-start-feature/references/commit-milestones.md`.
- **Por qué el kit no lo evitó**: la regla de reescritura nombra `tasks.md` y no el walkthrough, que es
  donde lite apunta la revisión («sin `tasks.md`, en la presentación de la validación» y «en «Me salí del
  plan en…» del walkthrough»).
- **Coste**: una decisión sin respaldo del kit en el cierre, y una línea más en el mensaje final.
- **Propuesta**: decir explícitamente qué pasa en lite. O no se junta, porque los commits ya pasaron su
  revisión, o se reescriben sin sha también las líneas del walkthrough.
- **Criterio de aceptación**: GIVEN una feature lite con 5 commits y un walkthrough que cita 4 hashes ·
  WHEN el agente ejecuta el paso 10 · THEN el walkthrough fusionado no cita ningún hash inalcanzable
  desde `develop`.

### 4. Una regla de coste del usuario convierte cada despacho de revisión en una parada más

- **Qué pasó**: las instrucciones globales del usuario piden justificar el modelo y confirmar antes de
  lanzar cualquier subagente. El kit despacha dos: el revisor final y la re-revisión tras el ajuste
  posterior a la validación. Cada uno costó una pregunta y un turno. Además, el dev-lead eligió Sonnet
  con effort medium, y el kit fija Opus con effort high para el revisor final.
- **Dónde en el kit**: `skills/sdd-start-feature/SKILL.md` paso 2 (primera pregunta) y
  `references/encargo-revision.md` §Revisor final.
- **Por qué el kit no lo evitó**: la primera pregunta reúne carril, modo, perfil y aprobación delegada,
  pero no los despachos previstos ni su modelo. Así, una regla de confirmación del usuario obliga a parar
  dos veces más, con el dev-lead pendiente de una demo.
- **Coste**: 2 paradas extra del dev-lead.
- **Propuesta**: si las instrucciones del usuario piden confirmar antes de subagentes, la primera pregunta
  ofrece aprobar a la vez los despachos de revisión del kit, con su tipo, su modelo y su coste estimado.
  Esa aprobación cubre la revisión final y cualquier re-revisión de la feature.
- **Criterio de aceptación**: GIVEN unas instrucciones de usuario que exigen confirmar los subagentes y
  una feature lite con revisión final · WHEN el dev-lead aprueba los despachos en la primera pregunta ·
  THEN la revisión final y la re-revisión salen sin otra pregunta, y el walkthrough cita esa aprobación.

## Lo que hice por iniciativa propia

- Para demostrar que los dos `low-contrast` del detector eran previos, recorrí con Playwright los
  estilos computados de la página y listé los elementos con el color señalado. Funcionó: se justificaron
  con evidencia en vez de «ya estaba antes».
- Escribí los borradores de cierre después de presentar la validación, no mientras revisaba el revisor.
  El dev-lead tenía una demo y así presenté antes. Lo registré como desvío.
- Guardé las copias de los tests RED en `%TEMP%` y comparé con `git diff --no-index` antes del commit.
  Es lo que pide el paso 6 en Native, aplicado en lite.

## Funcionó, no tocar

- La primera pregunta con carril, modo, predicado lite comprobado uno por uno, perfil y aprobación
  delegada dejó una sola parada antes de implementar.
- La regla de que un commit posterior a la validación abre una re-revisión antes del cierre hizo que el
  ajuste de ancho pasara por revisión, sin discusión.
- `Test-Capabilities.ps1`, `Build-EstimationLog.ps1`, `Measure-SessionTokens.ps1` e
  `Invoke-SddMerge.ps1` funcionaron a la primera. El script de merge detectó y dijo «sin remoto» él solo.
- La pregunta de validación que pide el detalle: el dev-lead contestó qué pasos probó.

## Errores míos, no huecos del kit

- El `cd` al worktree de revisión usó una ruta mal calculada. El paquete salió del worktree de la
  feature, con el mismo sha, así que no tuvo efecto.
- Importé `playwright` en vez de `@playwright/test`, que era el paquete instalado.
- Corregí la spec con `sed` después de su commit y no la volví a commitear hasta el cierre.
- Coloqué la entrada del changelog después de la línea en blanco, y `lint-md` falló por MD022.
- No comprobé los puertos antes del segundo arranque (ver hallazgo 1: la regla existía para la task).
