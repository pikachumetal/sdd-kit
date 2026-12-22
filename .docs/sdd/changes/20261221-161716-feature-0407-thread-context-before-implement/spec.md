---
id: 20261221-161716-feature-0407-thread-context-before-implement
feature: 0407
title: Spike — qué llena el contexto del hilo antes de implementar
mode: spike
profile: delegate
status: approved
created: 2026-12-21
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-21
---

# Spec — Spike: qué llena el contexto del hilo antes de implementar

🦆 Cuando una feature del kit llega a su primera task, el hilo ya arrastra entre 150 y 315 mil tokens, y cada respuesta posterior los vuelve a leer y los paga. Hoy no sabemos qué los llena. Este spike lo reparte pieza a pieza en siete features cerradas: cada fichero leído, cada skill cargada, cada salida de orden. Por ejemplo, si `operations.md` entra entero (unos 35 k) y el hilo lo relee en 200 respuestas más, son 1,40 $ por feature por un fichero del que se usan dos secciones. Sale una tabla por pieza y una lista, ordenada por ahorro, de lo que se podría leer por índice. Cada candidata va como fila nueva del roadmap. No se toca ninguna skill.

Validación: agente — la salida es un documento con recuentos que mide un script. Con `validation.mode: field`, se verifica con las tablas, con el cuadre que hace el script entre las piezas y el contexto medido de cada feature, y con el comando de origen de cada tabla.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril. Un spike sin delta no la lleva, como la 0441, la 0440 y la 0398.

Repaso de coherencia: `spec retired` y `spec measured` pasan sin candidatas, y `spec size` sin avisos después de pasar a Approach el detalle de las decisiones 2, 3, 4 y 7. Fuera de `changes/`, `git grep 0407` solo da la fila del roadmap y la entrada de la 0398 en `CHANGELOG.md`, que no se toca.

1. **Enfoque: A, atribuir el contexto que crece entre respuestas a los bloques del transcript que entran en cada paso; frente a B y C (ver Approach).**
2. **La ventana**: del primer turno del hilo en su rama hasta el inicio `implementacion` de su `timing.json`, el corte de la 0383 y la 0398; en un patch, su apertura. Detalle y compactaciones en Approach, «Ventana».
3. **Qué es una pieza**: cada bloque que entra en el contexto del hilo en la ventana, en seis clases: skill, fichero leído, salida de orden, escrito por el hilo, resultado de subagente y arnés. Detalle en Approach, «Piezas».
4. **Los tokens de una pieza**: el contexto que crece entre dos respuestas (`usage`) se reparte entre los bloques que entraron, por caracteres; las piezas suman lo medido, con cuadre a ±1 %. Detalle en Approach, «Tokens».
5. **Los minutos de una pieza**: los del paso que la trajo, del `tool_use` a la respuesta siguiente; una skill cargada por el harness cuenta 0 min. Releerla en cada turno queda «no medido».
6. **Los dólares de una pieza**: sus tokens × las respuestas que la releen hasta el cierre o la primera compactación × la lectura de caché de `pricing`, más una escritura en caché. Aparte, hasta el final de la revisión, para compararlo con la 0398.
7. **Candidata a leerse por índice** (Principio 3): una skill o un fichero leído entero de más de 2 k tokens y con encabezados. Ahorro: sus tokens menos los de su índice, por las respuestas que la releen y por el precio, como cota alta. Detalle en Approach, «Candidatas».
8. **Cada candidata con ahorro** (o cada grupo, si varias se arreglan igual) lleva su id provisional `R1`, `R2`…, su texto de fila, su carril y su coste esperado con las medianas de `estimation-log.md`, como en la 0441. El cierre del spike las escribe en `ROADMAP.md` como filas ⏳ al final de Next.
9. **El script** vive en la carpeta de este spike (`context.mjs`). Importa de `cli/src/session/` y de `phases.mjs` y `review.mjs` lo que necesite, sin copiarlo. Si les falta un export, lo añade con el mínimo cambio y lo dice el walkthrough. Escribe sus tablas en `out/`, y `research.md` las cita con su comando. Solo lee transcripts de esta máquina.
10. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: el script y `research.md` los hace esta sesión, en Native · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- La muestra, dos por carril y el spike: lite 0411 y 0416, full 0405 y 0420, patch 0436 y 0442, spike 0441. La 0444 de la propuesta no tiene transcript en esta máquina, y la 0441 es un spike, no una full — «2» (2026-12-21).
- La métrica: tokens y dólares por pieza, más los minutos del turno que la cargó; el ahorro en tiempo de releer queda «no medido» — «1» (2026-12-21).
- Alcance, fuera de alcance y decisiones tomadas: las del prompt de arranque (2026-12-21). La medida sale de transcripts de features cerradas, con `phases.mjs` y `review.mjs`; el criterio de recorte es el Principio 3; no se recorta ninguna skill ni documento.

## Forma spike

- **Pregunta**: ¿qué piezas (ficheros leídos, skills cargadas, salidas de órdenes, texto propio) llenan el contexto del hilo entre su primer turno y la apertura de la implementación, y cuáles se podrían leer por índice?
- **Objetivos**:
  - O1: por cada una de las siete features, una tabla con sus piezas (decisión 3), cada una con sus tokens, sus minutos (decisión 5) y sus dólares (decisión 6), y el cuadre de la decisión 4 sin diferencias de más del 1 %, o con cada diferencia nombrada.
  - O2: una tabla agregada por pieza y por clase entre las siete, con n, mediana de tokens y de dólares por feature, y el reparto por carril.
  - O3: la lista de candidatas de la decisión 7, ordenada por ahorro, con al menos su n, sus tokens, su índice y su ahorro en dólares por feature, o la constatación medida de que ninguna lo admite; cada una como fila `R` (decisión 8).
- **Decisión que desbloquea**: qué skills y documentos se recortan o pasan a leerse por índice, y en qué orden, para que el hilo llegue a la implementación con menos contexto.

## Approach

- A: atribuir el contexto que crece entre dos respuestas del hilo a los bloques que entraron entre ellas, por caracteres. Da tokens por pieza que suman exactamente lo medido, con un script nuevo de un par de centenares de líneas sobre `cli/src/session/`. El reparto dentro de un mismo paso es aproximado cuando entran varios bloques a la vez.
- B: contar los tokens de cada bloque con un tokenizador o con caracteres ÷ 4, sin mirar `usage`. Es más simple, pero no cuadra con el contexto medido, y la 0398 da sus cifras con `usage`.
- C: leer a mano los transcripts de dos o tres features. Es barato, pero no da mediana ni cuadre, y no llega a siete features.
- Elegido: A, porque es el único que da cada pieza con tokens que cuadran contra el contexto que miden la 0383 y la 0398.

Las partes del cómo que fija A:

- **Ventana**: del primer turno del hilo en su rama hasta el inicio `implementacion` de su `timing.json`, el mismo corte que usan los scripts de la 0383 y la 0398. En un patch, la ventana es su apertura, que va hasta ese mismo inicio. Si hay una compactación (`compact_boundary`) dentro de la ventana, la feature se mide hasta la compactación, se dice en la tabla y no entra en las medianas de contexto. Si cae después, no afecta a la ventana, pero corta las respuestas que releen. Las sesiones de sujetos de las baterías (carpetas `--temp-r-…`) y los subagentes no son el hilo: no se miden.
- **Piezas**, por clase:
  - **skill**: el texto que entra al cargar una skill (mensaje `Base directory for this skill`), por el nombre de la skill;
  - **fichero leído**: el `tool_result` de cada `Read`, por ruta relativa al repo, marcando si fue entero o con `offset`/`limit`;
  - **salida de orden**: el `tool_result` de `Bash`, `PowerShell`, `Grep` y `Glob`, agrupado con la clave de la decisión 4 de la 0441 (herramienta y subcomando, sin argumentos libres);
  - **escrito por el hilo**: la entrada de `Write` y `Edit` (el texto de la spec y del plan entra así) y el texto de sus respuestas;
  - **resultado de subagente**: el `tool_result` de `Agent`, por rol;
  - **arnés**: los `system-reminder`, el contexto de los hooks y el mensaje del usuario.
- **Tokens**: el contexto de una respuesta es su entrada más la escritura y la lectura de caché de `usage`. Lo que crece de una respuesta a la siguiente se reparte entre los bloques que entraron entre ellas, en proporción a sus caracteres. Así la suma de las piezas de una feature es el contexto de la apertura de la implementación menos el del primer turno, y el script lo comprueba por feature; si no cuadra a ±1 %, lo dice con la feature y la diferencia.
- **Dólares**: el precio de lectura de caché es el del modelo de cada respuesta en `pricing` de `sdd-kit.json` (0,2 $/M en Opus 5.5).
- **Candidatas**: el índice de una pieza es lo que entraría en su lugar: `sdd capability index` para `capabilities/`, sus encabezados (`grep '^#'`) para un documento, la lista de referencias para una skill. El ahorro no cuenta la sección que el agente leería después del índice. La lista se ordena por ahorro mediano por feature entre las features donde aparece, y da su n.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios; un export que añada a un script de otra carpeta de cambios no cambia la forma de nada (decisión 9) | — | — |

- Filas que implementa: 0407 → `ROADMAP.md` (su estado lo marca el cierre) | comprobado con `git grep -n 0407 -- . ':!.docs/sdd/changes'`.
- Una pieza entra, otra sale (Art. I): no entra ni sale nada de las skills en esta rama. Lo que entre o salga lo decide el dev-lead con las filas `R`.

## Términos y ADR

- Términos resueltos: **pieza**, la decisión 3; **ventana**, la decisión 2; **candidata**, la decisión 7.
- ADR candidatas: ninguna.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-21 | aprobada (opción «Apruebo») |
