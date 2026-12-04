---
kit_version: 2.3.4
superpowers_version: 7.0.0
lane: feature
id: 20261026-145007-feature-0276-formato-graficos
task: 0276
mode: full
date: 2026-10-26
---

# Ticket para el kit — feature 0276: cierre con la base desfasada y el entorno caído dos veces

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución Native con `executing-plans`
- Skills del kit usadas: `sdd-start-feature`, `sdd-end-feature`, `add-to-changelog`, `sdd-feedback`, `sdd-templates`
  (scripts `Merge-CapabilityDelta`, `Test-Capabilities`, `Test-Roadmap`, `Build-EstimationLog`,
  `Measure-SessionTokens`, `Invoke-SddMerge`)
- Proyecto: aplicación web de gestión documental, backend .NET y frontend React con un editor de documentos embebido;
  equipo pequeño; entorno nativo en Windows, sin contenedores
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 (revisión final y re-revisiones), Sonnet 5.5 (revisión de la spec)
- Coste en reloj: 12,5 h frente a 11–16 h estimadas
- Coste en tokens: 334 M del hilo y 11 M de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La verificación «lo que cambia la rama» se hizo contra la rama de integración local, muy por detrás del remoto

- **Qué pasó**: el gate E2E del cierre del proyecto compara la rama con la rama de integración **local**
  (`playwright test --only-changed=dev`). La rama de la feature había integrado el remoto dos veces y la local iba
  309 commits por detrás: el gate lanzó 100 tests de otras features en vez de los de la feature, 54 cayeron por tiempo
  con la máquina cargada y hubo que pararlo a los 64 y pasar a mano solo el recorrido de la feature.
- **Dónde en el kit**: `skills/sdd-end-feature/SKILL.md` paso 0 (pre-check) y paso 10; la receta del paquete de
  revisión (`skills/sdd-start-feature/references/encargo-revision.md`, «Si las dos han divergido…») ya avisa de la
  divergencia local/remoto, pero solo para el diff del revisor.
- **Por qué el kit no lo evitó**: el aviso de sincronizar la base vive solo en el encargo del revisor; el cierre no
  pide poner al día la rama de integración local antes de las verificaciones que se miden contra ella.
- **Coste**: ~50 min de una pasada inútil (log de la pasada, 64 de 100 tests); la causa la recoge el walkthrough de
  la feature, §4.1.
- **Propuesta**: en el paso 0 de `sdd-end-feature`, antes de cualquier verificación: `git fetch` y, si la rama de
  integración local va por detrás de la remota, avisar de que todo gate «respecto a la base» medirá de más, y
  proponer actualizarla (o medir contra `origin/<integración>`).
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una rama de feature que integró `origin/<integración>` y una `<integración>` local
  300 commits por detrás, WHEN el cierre llega a sus verificaciones, THEN dice que la base local está desfasada y
  cuántos commits, antes de lanzar ningún gate que compare con ella.

### 2. El conflicto de código con la base apareció en el merge, después de escribir y juntar todo el cierre

- **Qué pasó**: la base avanzó 59 commits durante los tres días de la feature. El cierre escribió walkthrough,
  changelog y roadmap, juntó el commit de cierre y solo entonces `Invoke-SddMerge.ps1` falló con
  `merge: conflicto en .docs/sdd/changelog.md, .docs/sdd/estimation-log.md, .docs/sdd/roadmap.md,
  apps/frontend/src/features/files/FileEditor.tsx.` Hubo que parar, pedir permiso a la dev-lead, integrar la base en la
  rama, resolver, volver a pasar tests, validadores y estimation-log, y relanzar.
- **Dónde en el kit**: `skills/sdd-end-feature/SKILL.md` paso 10 y `references/merge-recipe.md`.
- **Por qué el kit no lo evitó**: el script detecta el conflicto, pero al final; ningún paso anterior del cierre
  prueba la fusión. La receta solo deja resolver a mano los registros.
- **Coste**: ~40 min y una vuelta de pregunta a la dev-lead (sin respaldo en un artefacto: solo en la sesión).
- **Propuesta**: en el paso 0, un ensayo de fusión sin escribir (`git merge-tree --write-tree <rama> origin/<integración>`)
  que liste los ficheros en conflicto; si hay código, decidir con el dev-lead la integración **antes** de verificar y
  escribir el cierre, para que la verificación final se haga ya sobre el resultado integrado.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una rama cuyo merge con la base remota choca en un fichero de código, WHEN arranca
  el cierre, THEN el agente nombra ese fichero en el paso 0, antes de escribir el walkthrough o juntar commits.

### 3. Los aprendizajes del borrador del walkthrough decían su destino, pero no estaban volcados

- **Qué pasó**: el borrador que dejó el paso 7 de `sdd-start-feature` listaba cada aprendizaje con una flecha a su doc
  vivo («→ referencia de la skill», «→ inventario de internos de `tech-stack.md`», «→ §2.5 de `architecture.md`»). Al
  cerrar, ninguno estaba en su destino: la flecha se leía como hecho. Se descubrió solo porque el cierre los buscó con
  `grep`.
- **Dónde en el kit**: `skills/sdd-start-feature/SKILL.md` paso 7 (borradores) y `skills/sdd-end-feature/SKILL.md`
  paso 4.
- **Por qué el kit no lo evitó**: el paso 4 dice «cada aprendizaje se vuelca donde vive», pero el borrador no distingue
  «destino previsto» de «ya volcado», y el cierre «parte de los borradores sin reescribirlos».
- **Coste**: ~15 min (sin respaldo en un artefacto).
- **Propuesta**: que la plantilla del walkthrough marque cada aprendizaje como `pendiente → <destino>` o
  `volcado en <ruta>`, y que el paso 4 no dé por hecho ninguno sin comprobar el destino (un `grep` de la frase clave).
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un borrador con un aprendizaje «→ `architecture.md`» que no está en
  `architecture.md`, WHEN se ejecuta el paso 4, THEN el cierre lo detecta y lo vuelca, o lo señala como pendiente.

### 4. Los Minor aplazados de la revisión final solo vivían en la transcripción del subagente

- **Qué pasó**: en Native, `tasks.md` registró «11 Minor» en la línea `Revisión final:` sin su texto. Para escribir
  las decisiones del walkthrough (paso 1) y la fila de deuda del roadmap hubo que sacarlos del `.jsonl` del subagente:
  un `grep -o '### Minor (Nice to Have).\{0,9000\}'` en Git Bash agotó los 120 s y hubo que repetirlo en PowerShell.
- **Dónde en el kit**: `skills/sdd-end-feature/SKILL.md` paso 1 («Deferred minors» de Native) y el formato de la línea
  `Revisión final:` de `tasks.md`.
- **Por qué el kit no lo evitó**: el kit pide volcar los «Deferred minors», pero no pide guardarlos en un artefacto
  cuando vuelve la revisión: tras un compactado de contexto solo quedaba el recuento.
- **Coste**: ~10 min, en tres intentos.
- **Propuesta**: al volver la revisión final, copiar sus Minor (una línea cada uno) a `tasks.md` debajo de
  `Revisión final:`.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una revisión final con Minor y un compactado de contexto antes del cierre, WHEN el
  cierre escribe «Decisiones tomadas sin el dev-lead», THEN los lee de `tasks.md` sin abrir transcripciones.

## Lo que hice por iniciativa propia

- Con la app de escritorio cerrándose dos veces a mitad (los servidores y los comandos en segundo plano mueren con
  ella), lancé el gate E2E con su salida escrita a un fichero de la carpeta temporal (`Tee-Object`): el resultado
  sobrevive al cierre de la app. Funcionó. Candidato a regla para todo comando largo del cierre.
- Antes de juntar el cierre (`git reset --soft`), dejé una rama de seguridad con la historia anterior y comparé con
  `git diff <backup> HEAD --stat` que solo cambiaban los documentos del cierre. Funcionó; no lo pide ningún paso.
- Una petición de la dev-lead al validar (dos cambios de interfaz) entró como enmienda fechada en «Enmiendas» de la
  spec, con su delta, y con su propia re-revisión antes del cierre. El kit no dice cómo encajar cambios pedidos en la
  validación.

## Funcionó, no tocar

- El paso 9 (re-revisar el tramo no revisado antes de escribir el walkthrough) cazó un Minor real de la enmienda, que
  se arregló con RED→GREEN antes de cerrar.
- La regla de reescribir `Pasada de fix:`/`Re-revisión:` como «juntada en el cierre» evitó shas inalcanzables.
- `Invoke-SddMerge.ps1` dejó la rama destino intacta al fallar y su mensaje dijo exactamente qué ficheros chocaban.
- `Test-Roadmap.ps1` avisó de que el «Destino» de las filas nuevas no empezaba por `Actuar`.

## Menores

- Edité la capacidad viva a mano con la enmienda, sin pasar por el delta de la spec; `Test-Capabilities.ps1` lo cazó
  («… del delta no coincide con capabilities/…») — `skills/sdd-end-feature/SKILL.md` paso 4.
- El estimation-log se regeneró solo al leer la receta del merge, después de juntar el cierre —
  `skills/sdd-end-feature/SKILL.md` paso 3.
- Las re-revisiones salieron sin vigía de silencio —
  `skills/sdd-start-feature/references/control-profiles.md#vigía-de-silencio`.
- `Measure-SessionTokens.ps1` midió con una re-revisión en curso («0 min, en curso») y la última quedó fuera de la
  medida — `skills/sdd-templates/scripts/Measure-SessionTokens.ps1`.
