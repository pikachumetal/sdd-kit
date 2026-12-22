---
id: 20261221-161716-feature-0407-thread-context-before-implement
title: Research — qué llena el contexto del hilo antes de implementar
spec: ./spec.md
status: done
created: 2026-12-21
timeboxed: 2h
---

# Research — qué llena el contexto del hilo antes de implementar

## 1. Pregunta a resolver

¿Qué piezas (ficheros leídos, skills cargadas, salidas de órdenes, texto propio) llenan el contexto del hilo entre su primer turno y la apertura de la implementación, y cuáles se podrían leer por índice?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — por feature, sus piezas con tokens, minutos y dólares, y cuadre a ±1 % | cumple | Siete features, una tabla de piezas por feature. Las siete cuadran sin diferencia y sin ajuste, y ninguna compacta dentro de la ventana. El cuadre es exacto por construcción (§3.4); la comprobación que puede fallar es la de respuestas sin reparto, que da 0 | `node context.mjs` → `features: 7 · cuadre: 0 diferencias > 1 % · compactadas en la ventana: 0 · respuestas sin reparto: 0 · <synthetic>: 0`; `out/context.md`, «Features» y «Piezas por feature» |
| O2 — agregado por pieza y por clase, con n, medianas y reparto por carril | cumple | Seis clases por carril; 62 piezas cubren el 90 % de los tokens y el resto va en «otras» | `out/context.md`, «Por clase y carril» y «Por pieza» |
| O3 — candidatas ordenadas por ahorro, con n, tokens, índice y $, cada una como fila `R` | cumple | 26 candidatas en cinco grupos de recorte; cuatro grupos con ahorro salen como R1–R4 | `out/context.md`, «Candidatas a leerse por índice» y «Candidatas por grupo de recorte»; §5 |

## 3. Medidas

Origen: `node .docs/sdd/changes/20261221-161716-feature-0407-thread-context-before-implement/context.mjs` → `out/context.md`. La muestra es la que decidió el dev-lead: lite 0411 y 0416, full 0405 y 0420, patch 0436 y 0442, spike 0441. La ventana va del primer turno del hilo en su rama al inicio de la implementación de `phaseStarts`. Los dólares cuentan cada relectura de la pieza a precio de lectura de caché hasta el cierre, más una escritura a 1 h. Los minutos de releer no se miden (decisión del dev-lead).

### 3.1 Cuánto entra

| Feature | Carril | Primer turno (k) | Apertura de la implementación (k) | Entra en la ventana (k) | $ de lo que entra, hasta el cierre |
| --- | --- | --- | --- | --- | --- |
| 0411 | lite | 68,3 | 197,4 | 129,1 | 4,27 |
| 0416 | lite | 68,3 | 170,3 | 102,0 | 3,25 |
| 0405 | full | 69,5 | 365,9 | 296,4 | 5,71 |
| 0420 | full | 68,3 | 345,7 | 277,4 | 4,40 |
| 0436 | patch | 69,4 | 111,9 | 42,5 | 1,03 |
| 0442 | patch | 69,2 | 88,3 | 19,1 | 0,44 |
| 0441 | spike | 69,7 | 185,1 | 115,4 | 2,82 |

- **El arranque es fijo y el resto depende del carril.** El primer turno da 68–70 k en las siete, como en la 0398 (69–73 k). Hasta la implementación entran 277–296 k en full, 102–129 k en lite, 115 k en el spike y 19–43 k en patch. La mediana de las siete es 115 k.
- **Lo que entra antes de implementar cuesta 3,25 $ de mediana por feature** solo en relecturas, de 0,44 $ en un patch a 5,71 $ en una full. La 0420 abre la implementación con casi el doble que la 0411 y cuesta casi lo mismo (4,40 $ frente a 4,27 $), porque compacta poco después y deja de releerlo.

### 3.2 Qué entra, por clase

Mediana por feature, en k (`out/context.md`, «Por clase y carril»):

| Clase | lite | full | patch | spike | mediana |
| --- | --- | --- | --- | --- | --- |
| salida de orden | 39,7 | 60,8 | 15,7 | 30,2 | 30,2 |
| escrito por el hilo | 31,6 | 89,4 | 3,6 | 25,4 | 25,4 |
| fichero leído | 14,6 | 86,8 | 4,4 | 36,1 | 23,7 |
| skill | 21 | 30,2 | 4,8 | 20,8 | 20,8 |
| arnés | 8 | 18,1 | 2,3 | 3 | 5,9 |
| resultado de subagente | 0,7 | 1,5 | 0 | 0 | 0,4 |

- **Ninguna clase domina.** Las cuatro primeras rondan los 20–30 k cada una. Leer por índice solo actúa sobre dos (fichero leído y skill), que son menos de la mitad de lo que entra.
- **Las salidas de órdenes son la clase más grande**, y buena parte son lecturas por shell: `Bash: sed` (6,7 k de mediana, n = 6), `Bash: grep` (3,1 k, n = 7) y `Bash: cat`. Leen partes de ficheros sin pasar por `Read`, así que no cuentan como candidatas.
- **Escribir la spec y el plan es casi todo lo que escribe el hilo**: `Write` de la spec propia (6,8 k, n = 5), `Edit` de la spec (2,3 k) y `Write` del plan (7,7 k, n = 3), más las llamadas a herramientas (8,2 k) y el texto de las respuestas (4,7 k). Ese texto es el trabajo de la fase, no algo que se pueda leer por índice.
- **Las skills entran en todas las features**: `sdd-propose` en las siete (4,8 k), `sdd-spec-writing` en cinco (6,6 k), y `sdd-spec-approval`, `sdd-grilling` y `sdd-spec-review` con 2–3 k cada una.

### 3.3 Candidatas a leerse por índice

Una candidata es una skill o un fichero leído entero de más de 2 k tokens y con encabezados. Su ahorro es lo que no entraría (sus tokens menos los de su índice) por sus relecturas hasta el cierre. Es una **cota alta**: no cuenta la sección que el agente leería después del índice.

Por grupo de recorte, en k de tokens que no entrarían · $ por feature (`out/context.md`, «Candidatas por grupo de recorte»):

| Grupo | lite (0411 · 0416) | full (0405 · 0420) | patch (0436 · 0442) | spike (0441) | mediana de las siete |
| --- | --- | --- | --- | --- | --- |
| skills cargadas | 17,2 · 0,60 / 18,1 · 0,60 | 21,6 · 0,43 / 29 · 0,49 | 3,4 · 0,09 / 3,4 · 0,08 | 18 · 0,44 | 18 · 0,44 |
| documentos de anclaje | 0 / 0 | 25,5 · 0,69 / 42,8 · 0,82 | 0 / 0 | 6,8 · 0,19 | 0 · 0,00 |
| plantillas | 0 / 0 | 13,3 · 0,21 / 14,8 · 0,21 | 0 / 0 | 6,9 · 0,14 | 0 · 0,00 |
| artefactos de otras features | 0 / 10,6 · 0,34 | 8,9 · 0,23 / 3,2 · 0,06 | 0 / 0 | 16,6 · 0,40 | 3,2 · 0,06 |
| ficheros de skills leídos | 0 / 0 | 10,9 · 0,29 / 7 · 0,14 | 2,2 · 0,06 / 0 | 0 | 0 · 0,00 |

Las mayores, una a una (`out/context.md`, «Candidatas a leerse por índice»):

| Pieza | n | Tokens (k) | Índice (k) | Ahorro $/feature |
| --- | --- | --- | --- | --- |
| `ROADMAP.md` entero (objeto de la 0420) | 1 | 23,8 | 0 | 0,47 |
| `steering/architecture.md` entero | 1 | 14,4 | 0,1 | 0,38 |
| `capabilities/roadmap.md` entero (objeto de la 0420) | 1 | 14,2 | 0,1 | 0,25 |
| `spec.md` de otra feature, entero | 2 | 8 | 0,3 | 0,23 |
| `steering/constitution.md` entero | 2 | 6,6 | 0,2 | 0,18 |
| skill `sdd-spec-writing` | 5 | 6,6 | 0,3 | 0,16 |
| `research.md` de otra feature, entero | 2 | 5,8 | 0,1 | 0,15 |
| `spec-template.md` entero | 2 | 7,4–8,8 | 0,8–1 | 0,14 |
| `PRODUCT.md` entero | 2 | 5,1 | 0,1 | 0,12 |
| skill `sdd-grilling` | 4 | 2,7 | 0,1 | 0,09 |
| skill `sdd-propose` | 7 | 4,8 | 1,5 | 0,09 |

- **Lo que se podría leer por índice ahorra 0,94 $ de mediana por feature como mucho**: 0,08–0,14 $ en patch, 0,60–0,94 $ en lite, 1,17 $ en el spike y 1,72–1,85 $ en full. Es el 29 % de lo que cuesta releer lo que entra (3,25 $). La cifra de la 0420 incluye 0,72 $ de leer su propio objeto (`ROADMAP.md` y `capabilities/roadmap.md`), que no es recortable.
- **Las skills cargadas son el único grupo que aparece en todos los carriles**, con 18 k y 0,44 $ de mediana. Una skill no se lee por índice: el harness la carga entera al invocarla. Aquí, «leer por índice» es dejar en `SKILL.md` lo que se usa siempre y pasar a `references/` lo que solo se usa en un carril o un perfil.
- **Los documentos de anclaje solo entran enteros en full y en el spike.** Los pide enteros el paso 1 de `sdd-propose` («read `PRODUCT.md`, `ROADMAP.md` and `.docs/sdd/steering/`»). En las lite y los patches no aparece ninguno entero en la tabla por feature; no se ha mirado si los leyeron por shell. En la 0420, `ROADMAP.md` (23,8 k) y `capabilities/roadmap.md` (14,2 k) son el objeto de la feature, que cambia las filas del roadmap, no contexto de arranque. Sin ellos, el grupo ahorra 0,69 $ en la 0405 (`architecture.md`, `constitution.md` y `PRODUCT.md`), 0,10 $ en la 0420 (`PRODUCT.md`) y 0,19 $ en la 0441 (`constitution.md`): 0,19 $ de mediana en esas tres.
- **Los artefactos de otras features** entran cuando el prompt de arranque los cita («lee … §3.3 y §5»): el hilo lee el fichero entero en vez de esas secciones. Ahorran 0,06–0,40 $ en las cuatro features donde aparecen, 0,29 $ de mediana.
- **Las plantillas** (`spec-template.md` y `plan-template.md`, 7–9 k cada una) entran enteras en full y en el spike: 0,21 $ en cada full y 0,14 $ en el spike, 0,21 $ de mediana.
- **Los ficheros de skills leídos** son el objeto de trabajo en el repo del kit (la 0405 edita `sdd-verify`), no contexto de arranque: no salen como recorte.

### 3.4 Límites de la medida

- **El reparto dentro de un paso es por caracteres.** Cuando entran varios bloques a la vez, cada uno se lleva su parte proporcional. El razonamiento del modelo llega vacío en los transcripts, así que su parte del crecimiento se reparte entre los demás bloques del paso. La clase «escrito por el hilo» queda algo corta, y las demás, algo altas.
- **El cuadre es exacto por construcción.** Piezas más ajuste suman, por telescopio, el contexto último menos el primero, sea cual sea el dato. Lo que sí puede fallar es una respuesta cuyo crecimiento no se reparte (crece sin bloques, o entran bloques sin crecer): son 0 en las siete. Tampoco hay respuestas `<synthetic>`.
- **El hilo es la sesión del primer turno de la rama.** 0411, 0416 y 0420 tienen una segunda sesión en el mismo worktree, paralela y que arranca en limpio (51 k frente a 68 k), así que no relee lo que entró en el hilo: no cuenta.
- **El inicio de la implementación no depende de los commits.** `context.mjs` busca el merge de la rama en todo `develop`, no solo por `--first-parent`, porque esa cadena se salta los merges de 0411, 0416 y 0420 (pasan por `merge: release/3.2.0 en main`). Con 0 commits la ventana sería la misma: en las siete, `sdd-implement` o la primera task van antes del commit de apertura.
- **n = 1 en muchas piezas.** `ROADMAP.md` y `capabilities/roadmap.md` solo los lee enteros la 0420, y `architecture.md`, la 0405. El agregado por grupo de recorte es más estable que la tabla por pieza.
- **El ahorro es una cota alta** (decisión 7 de la spec), y el tiempo que se ahorraría al releer no se ha medido (decisión 5).
- **Las relecturas se cortan en la primera compactación posterior.** La 0405, la 0420 y la 0441 compactan después de la ventana, así que su ahorro hasta el cierre es menor que el de una feature igual sin compactación.

## 4. Recomendación

- **Elegida**: abrir R1, recortar las skills que entran en todas las features. Es el único recorte que baja el contexto en los cuatro carriles (18 k y 0,44 $ de mediana, §3.3). R2, R3 y R4 siguen por ahorro donde aplican (0,29, 0,21 y 0,19 $), solo en full, spike o cuando un prompt cita otro artefacto.
  - **Por qué**: §3.3, el ahorro total es como mucho 0,94 $ por feature, el 29 % de lo que cuesta releer lo que entra. Ninguna candidata pasa por sí sola de 0,5 $, y todas son cotas altas.
  - **Los ahorros se suman solo en parte.** Cada recorte baja lo que se relee, pero una compactación más tarde corta las relecturas de todos.
- **Descartadas**:
  - Leer por índice las salidas de órdenes y el texto que escribe el hilo: son la mitad de lo que entra (§3.2), pero no son documentos con índice. Las lecturas por shell (`sed`, `cat`, `grep`) ya leen partes de ficheros.
  - Recortar los ficheros de skills que lee el hilo, y `ROADMAP.md` y `capabilities/roadmap.md` en la 0420: son el objeto de la feature (§3.3).
  - Una fila por pieza suelta con n = 1 (`architecture.md`): entra en R4 por su grupo.

## 5. Lo que sale

El coste esperado sale de las medianas de `estimation-log.md` desde noviembre de 2026, por carril (`out/context.md`, «Coste por carril»): full 1,6 h (n = 79) y 24 $ (n = 71), lite 1,1 h (n = 19) y 11 $ (n = 18), spike 1 h (n = 8) y 15 $ (n = 7) y patch 0,3 h (n = 46; 2,4 $ con n = 5). El ahorro es por feature cerrada, cota alta (§3.3).

- **R1 — las skills de la apertura dejan en `SKILL.md` lo que se usa en todos los carriles**, y pasan a `references/` lo que solo aplica a un carril o un perfil. Por ahorro, `sdd-spec-writing` (6,6 k, n = 5), `sdd-propose` (4,8 k, n = 7), `sdd-spec-review`, `sdd-spec-approval` y `sdd-grilling`.
  - **Ahorro**: hasta 0,44 $ por feature de mediana, en los cuatro carriles (18 k de mediana).
  - **Coste**: carril feature (edición de skills con su batería, Art. I), ~1,6 h, ~24 $. Con la cota se paga en ~55 features.
  - **Evidencia**: §3.3 → 0445.
- **R2 — los artefactos de otras features que cita un prompt de arranque se leen por la sección citada**, no enteros.
  - **Ahorro**: 0,29 $ de mediana en las cuatro features donde aparecen (0,06–0,40 $); 0,06 $ de mediana entre las siete.
  - **Coste**: carril patch, ~0,3 h, ~2,4 $ (n = 5). Se paga en ~8 features que citen un artefacto (2,4 / 0,29).
  - **Evidencia**: §3.3 → 0446.
- **R3 — las plantillas de spec y plan se leen por sección**: el hilo lee entera `spec-template.md` o `plan-template.md` (7–9 k cada una) para calcar una forma de la que usa una parte (la forma spike, la lite).
  - **Ahorro**: 0,21 $ por feature en full y 0,14 $ en el spike (13–15 k en full).
  - **Coste**: carril lite, ~1,1 h, ~11 $. Se paga en ~50 features full.
  - **Evidencia**: §3.3 → 0447.
- **R4 — el paso 1 de `sdd-propose` lee los documentos de anclaje por índice** (encabezados y `sdd capability index`) y entra solo en las secciones que toca el cambio, en vez de leer enteros `PRODUCT.md`, `ROADMAP.md` y `steering/`.
  - **Ahorro**: 0,19 $ de mediana donde aplica (0,10–0,69 $ en full, 0,19 $ en el spike), sin contar las lecturas del objeto de la feature.
  - **Coste**: carril feature (paso de una skill de entrada, batería completa), ~1,6 h, ~24 $. Con la mediana se paga en ~125 features full o spike; con la 0405, en ~35.
  - **Evidencia**: §3.3 → 0448.

## Adenda (2026-12-22) — la R1 se retira

La 0445, que salía de la R1, se retira antes de su spec (dev-lead, 2026-12-22). El ahorro de §3.3 cuenta cada skill entera menos su índice, pero casi todo su texto se usa en todos los carriles y perfiles. Contado por bloques sobre `dist/skills/` (022a30be9):

| Skill | Palabras | De un solo carril o perfil | Qué es |
| --- | --- | --- | --- |
| `sdd-spec-writing` | 3.146 | ~450 | presentar el diseño por secciones (301) y parte del mensaje de enfoques (de 209), en `pair` |
| `sdd-propose` | 2.287 | ~280 | el anuncio de feature y spike |

- **Ahorro estimado**: ~730 palabras, ~1,5 k tokens y ~0,03 $ por feature entre las dos, por regla de tres con §3.3, no los 0,25 $ de la cota. Con los 24 $ previstos se paga en ~700 features, no en ~55.
- **Coste**: la batería de `sdd-propose` tiene 76 escenarios; a n = 1 y ~0,75 $ por sujeto (campaña de la 0359), ~57 $ por kit probado.
- **Límites**: qué bloque es de un solo carril es juicio de lectura, sin sujetos. No se ha medido si una skill más corta se cumple mejor.

**La 0447 y la 0448 salen de la misma cota alta**: antes de arrancarlas se cuenta qué parte de lo que leen sobra de verdad.
