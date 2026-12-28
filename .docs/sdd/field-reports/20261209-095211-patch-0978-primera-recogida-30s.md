---
kit_version: 3.0.6
lane: patch
id: 20261209-095211-patch-0978-primera-recogida-30s
task: 0978
mode:
date: 2026-12-09
---

<!-- cspell:ignore oneline -->

# Ticket para el kit — patch 0978: plazo de la primera recogida, aparcado días a la espera de otra fila

## Contexto

- Carril y modo: patch
- Skills del kit usadas: sdd-propose, sdd-implement, sdd-validate, sdd-archive, sdd-feedback
- Proyecto: API .NET + SPA, monorepo con moon, varias personas, varias sesiones de agente a la vez
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-haiku-5-5 (exploración); revisores de otro proveedor fuera del recuento
- Coste en reloj: 65,87 h medidas frente a 4–5 h estimadas
- Coste en tokens: 115.680.748 del hilo + 1.717.870 de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El esfuerzo real cuenta los días en que el patch estuvo aparcado esperando otra fila

- **Qué pasó**: el patch quedó en espera, sin fusionar, hasta que otra fila llegara a la rama de integración, con la
  sesión abierta. `session tokens` dio 65,87 h de esfuerzo real; descuenta las esperas al dev-lead y 4 huecos sin
  actividad, pero no la espera a otra fila, en la que la sesión siguió trabajando en otras cosas (medidas, despliegues de
  otras filas). La fila del estimation-log queda con una desviación que no mide el patch.
- **Fuente**: `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta>` → «Esfuerzo real: 65,87 h —
  reloj de 2 sesiones 236,66 h … sin 2426 min de espera al dev-lead (28 esperas), sin 130,37 h sin actividad (4
  huecos)»; el patch.md del cambio, §5 (estimación 3–4 h + 0,6 h + 0,5 h) y la decisión de espera en su sección de parada.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 2 («Real time») y `references/records.md#real-time`; el
  cálculo de `cli` `session tokens`.
- **Por qué el kit no lo evitó**: no hay forma de marcar un tramo «aparcado a la espera de `<id>`» que el cálculo
  descuente como descuenta las esperas al dev-lead.
- **Coste**: una fila del estimation-log falseada (desviación > +1000 %); sin coste de tiempo directo.
- **Propuesta**: que el artefacto admita una línea `Aparcado: <desde>–<hasta> a la espera de <id>` y `session tokens`
  la reste del reloj, diciéndolo en su salida.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un patch.md con `Aparcado: 2026-12-04T16:00Z–2026-12-09T08:00Z a la espera de 1000`
  WHEN `sdd session tokens` THEN el esfuerzo real no incluye ese tramo y la salida dice «sin `N` h aparcado».

### 2. La gate de cierre se corrió en dos mitades a la vez y hubo que repetirla entera

- **Qué pasó**: la herramienta de ejecución remota rechazó la gate en una sola orden (E2E y el resto juntos). El agente
  la partió en dos órdenes en paralelo; la E2E salió roja por carga de disco y, aunque se repitió sola en verde, la
  revisión de evidencia dio la gate por no válida porque la regla del proyecto pide la gate en serie. Se repitió entera.
- **Fuente**: el patch.md del cambio, §4 (bloque de la gate anterior y la nueva); la regla 8 del CLAUDE.md del proyecto
  («una vez, en serie»).
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md` (paso de la gate de cierre) y
  `skills/sdd-archive/references/closing-suite.md`.
- **Por qué el kit no lo evitó**: la regla existía en el proyecto y no la apliqué; el kit no recuerda, al lanzar la gate,
  que partirla en órdenes paralelas la invalida.
- **Coste**: ~35 min de la máquina de pruebas y una revisión que la dio por mala.
- **Propuesta**: una línea en el paso de la gate: «si el ejecutor obliga a partirla, las partes van una tras otra; nunca
  a la vez».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un ejecutor que rechaza la gate en una orden WHEN el agente la parte THEN lanza la
  segunda parte solo cuando la primera ha acabado.

### 3. El patch no puede quedar en dos commits desde el merge-base en una rama ya publicada

- **Qué pasó**: el paso 5 pide fix y cierre en dos commits, aplastando si hace falta. La rama llevaba 3 merges de la base
  y una decena de commits ya publicados, y el proyecto prohíbe reescribir commits publicados. El cierre dejó la historia
  como estaba y el `commit:` del patch apunta al commit del fix.
- **Fuente**: `git log --oneline` de la rama (fix `429c25b9e`, tests `017adcf87`, merges `34aceca94`, `65e747882`,
  `f9922a0b6`); `skills/sdd-archive/SKILL.md` paso 5.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 5 y `references/records.md#history`.
- **Por qué el kit no lo evitó**: el paso no contempla una rama publicada con merges de la base ni una regla de no
  reescribir.
- **Coste**: ~5 min de decidir; sin respaldo de más.
- **Propuesta**: si la rama ya está publicada o lleva merges de la base, no aplastar y decirlo en el patch.md.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un patch con commits publicados y un merge de la base WHEN `sdd-archive` paso 5 THEN
  no reescribe la historia y escribe «historia sin aplastar: rama publicada».

## Lo que hice por iniciativa propia

- Leí el hilo donde el dev-lead decidió antes de actuar sobre una decisión que me llegó reenviada por otra sesión: la
  confirmó; funcionó.
- Ante un rojo de E2E con carga ajena, bajé la traza y los logs del API para ver que el fallo no pasaba por el código del
  patch antes de repetir.

## Funcionó, no tocar

- `capability merge` sustituyó el requisito modificado en una pasada, sin tocar nada más.
- `merge --sync` integró la base sin conflictos y `merge --push` fusionó y publicó en una llamada.

## Menores

- `roadmap check` sale con 3 errores de filas ajenas al cambio; no hay forma de comprobar solo la fila propia — no
  localizado.
- `roadmap check --root` falla («la raíz del proyecto va en --project-root») mientras `estimation log` usa `--root` —
  `cli`.
