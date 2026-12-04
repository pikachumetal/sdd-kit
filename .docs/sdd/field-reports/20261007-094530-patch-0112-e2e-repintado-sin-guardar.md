---
kit_version: 2.3.2
superpowers_version: 6.4.2
lane: patch
id: 20261007-094530-patch-0112-e2e-repintado-sin-guardar
task: 0112
mode:
date: 2026-10-07
---

# Ticket para el kit — patch 0112: la reserva de id no ve los ids que ya están en el remoto

## Contexto

- Carril y modo: patch de fallo (un E2E que fallaba siempre; la causa era una carrera del test)
- Skills del kit usadas: `using-sdd`, `sdd-start-patch`, `sdd-end-patch`, `sdd-feedback`; scripts
  `Get-NextSddId.ps1`, `Test-Capabilities.ps1`, `Test-Roadmap.ps1`, `Build-EstimationLog.ps1`,
  `Invoke-SddMerge.ps1`
- Proyecto: monorepo con API .NET, SPA React y un editor de documentos de terceros; varias personas en
  varias máquinas sobre la misma rama de integración, `ids.mode: sequence`
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: no aplica
- Coste en reloj: 1 h de patch, sin estimación; más unos 15 min de cambiar el id tras el merge
- Coste en tokens: no medido

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `Get-NextSddId.ps1 -Reserve` reserva un id que ya existe en la rama de integración remota

- **Qué pasó**: la sesión reservó con `pwsh -NoProfile -File Get-NextSddId.ps1 -Reserve` (macOS, zsh →
  pwsh) y obtuvo `0111`. Tres minutos antes, otra persona, desde otra máquina, había publicado en la
  rama de integración una fila del roadmap con ese mismo id para otra feature. El worktree se había
  creado antes, así que el escaneo de roadmap y specs no la veía, y el contador `sdd-ids` del
  directorio común de git solo conoce las reservas de esta máquina. La colisión salió después del merge,
  al leer `git log origin/dev`: `Invoke-SddMerge.ps1` integró la base remota y fusionó sin avisar de que
  el roadmap tenía dos filas con el id `0111`, y `Test-Roadmap.ps1` dio «Roadmap válido» antes del
  merge, sobre la base local.
- **Dónde en el kit**: `skills/sdd-templates/scripts/Get-NextSddId.ps1` (`Get-IdScan`,
  `Get-ReservedIds`); `skills/sdd-start-patch/SKILL.md` paso 2 y
  `skills/sdd-start-feature/references/nombrado.md`, que dan la reserva por segura entre worktrees;
  `skills/sdd-templates/scripts/Invoke-SddMerge.ps1`, que no comprueba ids duplicados tras integrar la
  base.
- **Por qué el kit no lo evitó**: la reserva protege entre worktrees de una misma máquina, no entre
  máquinas. Ningún paso pide `git fetch` de `merge.into` antes de reservar, ni el merge revalida los
  ids.
- **Coste**: unos 15 min y dos commits más (un commit que cambia el id y su merge, `81d272eb` y
  `3f2d9d62`); la rama y los dos commits del patch quedaron publicados con el id viejo, que ya no se
  puede cambiar.
- **Propuesta**: (a) con `-Reserve`, hacer `git fetch` de `merge.into` y escanear también el roadmap y
  `specs/` de `origin/<merge.into>`, tomando el máximo de los tres; (b) en `Invoke-SddMerge.ps1`, tras
  integrar la base y antes de empujar, pasar `Test-Roadmap.ps1` sobre el resultado y parar si un id de
  la tabla de patches o de las filas de trabajo aparece dos veces con otra carpeta o descripción.
- **Verificada**: sin verificar; el fallo sí está reproducido en la sesión (reserva a las 10:59, fila
  ajena con el mismo id publicada a las 10:56).
- **Criterio de aceptación**: GIVEN un worktree cuya base no tiene la fila `| 0111 | …` y una
  `origin/<merge.into>` que sí la tiene, WHEN se ejecuta `Get-NextSddId.ps1 -Reserve`, THEN devuelve
  `0112`. Y GIVEN una rama cuyo merge con `origin/<merge.into>` deja dos filas con el id `0111`, WHEN
  se ejecuta `Invoke-SddMerge.ps1`, THEN falla antes del push nombrando el id duplicado.

## Lo que hice por iniciativa propia

- Al pedir la validación del paso 0 de `sdd-end-patch`, hice la pregunta en el mensaje final en texto
  con las tres etiquetas, y no con `AskUserQuestion`: las instrucciones del usuario dicen que solo ve el
  último mensaje del turno. Funcionó: respondió en el turno siguiente.
- El usuario contestó corriendo el comando del guion, sin escribir nada. Lo apunté como `Validado` con
  la salida del comando como frase literal y una nota de que no lo dijo con palabras. Ninguna regla del
  paso 0 dice qué hacer con una validación que es solo una ejecución; candidata a una línea en ese paso.
- Al cambiar el id, añadí en `patch.md` una línea con el id anterior y el motivo, siguiendo el precedente
  de una fila del roadmap del mismo proyecto que ya había cambiado de número. Ninguna regla del kit dice
  cómo se cambia el id de un artefacto ya fusionado.
- Antes de proponer el arreglo, la sesión midió en la aplicación real si el fallo del test también lo
  sufría el usuario. Lo sufría, y eso pasó a ser una feature aparte, con las opciones dadas a elegir.

## Funcionó, no tocar

- `sdd-start-patch` paso 1 con `systematic-debugging`: obligó a descartar con medida las tres
  hipótesis del reporte antes de tocar nada, y ninguna era la causa.
- `Test-Capabilities.ps1` separa los fallos de capacidades que el delta no toca y el cierre no se para
  por ellos; el mensaje final los dijo como pendientes.
- `Invoke-SddMerge.ps1` con el cerrojo y el worktree temporal: los dos merges salieron a la primera,
  con la base remota integrada.

## Menores

- `sdd-end-patch` paso 0 pide `AskUserQuestion` «sola en su turno», pero el turno tiene que llevar
  antes el smoke y el guion, y en un cliente que solo enseña el último mensaje esa parte no se ve —
  `skills/sdd-end-patch/SKILL.md` paso 0
