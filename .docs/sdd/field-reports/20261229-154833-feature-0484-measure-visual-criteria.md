---
kit_version: 3.3.1
lane: feature
id: 20261229-154833-feature-0484-measure-visual-criteria
task: 0484
mode: full
date: 2026-12-29
---

# Ticket para el kit — feature 0484: la fila daba por buena una herramienta que nadie había ejecutado

## Contexto

- Carril y modo: feature full, cerrada sin spec y sin cambiar ninguna skill (RED sano)
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing` (hasta el RED), `sdd-archive` y `sdd-feedback`, leídas en `dist/skills/`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: no aplica; dos sujetos en Sonnet
- Coste en reloj: 0,15 h hasta los registros del cierre, sin estimación
- Coste en tokens: 3,2 M y 2,88 $ del hilo en ese punto, más 0,65 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un spike recomendó una orden sin ejecutarla en el caso que debía resolver

- **Qué pasó**: la fila pedía medir un centrado con `measure align`. No puede: `impeccable measure align --cdp <puerto> --selector .b` → `Unknown argument: --cdp`, y con un icono desplazado de 0 a 12 px dentro de su botón da 0 fallos. Su código descarta a propósito un elemento dentro de otro.
- **Fuente**: `red/probe.txt` de la carpeta de la feature; `research.md` de la 0482, §4.2: «`detect --element` da el contraste con su color y el tamaño del elemento, y `measure align` los descuadres».
- **Dónde en el kit**: `skills/sdd-validate/SKILL.md`, «A failure goes back to `sdd-implement`»: en un spike ya es un fallo «a recommendation resting on an unmeasured row».
- **Por qué el kit no lo evitó**: la regla existía y no se aplicó: la research cita el código y la referencia de la fuente, no una ejecución.
- **Coste**: una parada del dev-lead y el triaje, el prompt y la sesión de una fila que se cierra sin cambio (3,53 $ medidos aquí).
- **Propuesta**: ninguna regla nueva con un solo caso. Si sale el segundo, que la fila «se trae» de una herramienta lleve la orden ejecutada y su salida.
- **Verificada**: el fallo, sí — reproducido con `red/probe.mjs`; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN un spike que recomienda una orden de otra herramienta WHEN se cierra THEN su fila enlaza una salida de esa orden sobre el caso que la fila siguiente promete resolver.

### 2. El cierre no dice qué hacer con una feature que acaba en el RED, antes de tener spec

- **Qué pasó**: el dev-lead pidió empezar por el RED y cerrar la fila si salía sano. Salió sano 2 de 2, sin `spec.md`. `sdd-archive` pide la spec aprobada y la revisión final; decidí cerrar con el walkthrough solo y sin revisión, y lo dejé escrito.
- **Fuente**: `walkthrough.md` de la feature, §3; `skills/sdd-archive/SKILL.md`, paso 0, puntos 4 y 6.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md`, paso 0. La salida para un RED limpio solo está escrita para el patch.
- **Por qué el kit no lo evitó**: supone que toda feature que se cierra tiene spec.
- **Coste**: sin medir; una decisión que ningún paso cubría.
- **Propuesta**: que el arranque trate «empieza por el RED» como un spike, que ya cierra con evidencia y sin código de producto, en vez de añadir una excepción al cierre.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un prompt de feature que pide el RED antes de la spec y cerrar si sale sano WHEN sale sano THEN el agente cierra con un artefacto y una revisión que el kit nombra, sin decidirlo él.

## Lo que hice por iniciativa propia

- Comprobar el molde antes de pagar sujetos: `check-mold.mjs` ejecuta el detector y las medidas sobre el molde en seco. Dio 5,33:1, 46 px y 3,99 px, y con ese dato se vio luego que el fallo era de la rúbrica.

## Funcionó, no tocar

- El prompt que deja en «Abierto» lo no comprobado y pide probarlo antes de la spec: paró la feature antes de escribirla.
- El criterio de los sujetos como filas de máquina (ticket de la 0483 §1).

## Menores

- La rúbrica solo admitía «4 px» y puntuó mal un «3,99 px»: un valor medido se compara con tolerancia — `red/verdict.mjs`
- Dos commits rechazados por el orden de Now: ejecuté `sdd roadmap check` tarde y sin leer la orden de `sort` en `references/records.md` — la regla existía y no la apliqué
