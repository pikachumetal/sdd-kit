---
id: 20261203-192853-feature-0398-review-cost-spike
title: Research — en qué se van los dólares del hilo en la revisión
spec: ./spec.md
status: done
created: 2026-12-04
timeboxed: 2h
---

# Research — en qué se van los dólares del hilo en la revisión

## 1. Pregunta a resolver

¿En qué tramos de la revisión se van los 5,53 $ de mediana que paga el hilo, y qué recorte los bajaría y cuánto?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — turnos, contexto por turno y $ del hilo por tramo, con la suma de tramos igual a la revisión de `phases.mjs` | cumple | 46 turnos de mediana a 411 k de contexto cada uno. Por $: re-revisión 32 %, plegado 24 %, gate 15 %, fix 15 %, espera 12 % y registro 2 % | `out/review.md`; `node review.mjs` → `features: 10 · tramos = revisión: sí`. El script cuadra los tramos con su propia ventana de revisión y esta con la columna de revisión de `out/phases.md` de la 0383, feature a feature |
| O2 — $ por categoría y tramo, y pausas de más de 5 min con su reescritura de caché | cumple | lectura de caché 65 % del $ (39,87 de 61,53), escritura a 1 h 21 %, salida 14 %; 10 pausas, una sola reescribe la caché entera (0378, 75 min, 3,73 $) | `out/review.md`, tablas de categorías y de pausas |
| O3 — al menos un recorte con su ahorro en $ por feature y su cuenta, como fila `R` | cumple | R1, revisión en una sesión nueva: ahorra si arranca por debajo de 193 k (cota de 2,05 $ con 73 k; −1,08 $ con el contexto de la implementación); cifra por medir. R2, 0,52 $. R3, 0,42 $. R4 sin cifra cerrada (0,09 $ por cada 10 k de contexto que no entre) | §3.3, §4 y §5 |

## 3. Medidas

Origen: `node .docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs` → `out/review.md`. La muestra es la de la 0383: 0344, 0387, 0379, 0385, 0380, 0384, 0354, 0378, 0340 y 0381. La fase de revisión es la de `phases.mjs`: va de `sdd-validate` al cierre. Cada respuesta del hilo cae en un tramo (decisión 2 de la spec). Un turno es una respuesta del modelo. El precio sale de `pricing`. Todo el hilo de revisión corrió en `claude-opus-5-5`.

### 3.1 Tramos (O1)

| Tramo | Turnos, mediana | Contexto por turno, mediana | $, mediana | % del $ (suma de las 10) |
| --- | --- | --- | --- | --- |
| gate | 9,5 | 339 k | 0,90 | 15 % |
| espera | 5,5 | 368 k | 0,65 | 12 % |
| plegado | 11,5 | 396 k | 1,35 | 24 % |
| fix | 6 | 446 k | 0,79 | 15 % |
| re-revisión | 14 | 490 k | 1,69 | 32 % |
| registro | 1 | 411 k | 0,13 | 2 % |
| **Total** | 46 | 411 k | 5,53 | 100 % |

Lectura:

- **El coste es turnos por contexto.** Un turno de revisión cuesta 0,11 $ de mediana. Casi todo es releer la caché: un contexto de unos 400 k a 0,2 $/M son 0,08 $ por turno, haga lo que haga. Ningún tramo es caro por lo que hace. Lo son los que tienen más turnos.
- **9 de las 10 features tienen una segunda ronda de revisión**, y es el tramo más caro. Es la re-revisión del rango arreglado, y la 0378 suma una revisión de enmienda (tres rondas). La 0340 tiene re-revisión con 0 turnos de fix: su pasada de fix no editó ficheros fuera de su carpeta de `changes/` ni corrió tests, que es lo que el script cuenta como fix (decisión 2). La segunda ronda lleva su propia preparación de encargo, su espera, su plegado y su fix, con el contexto más alto de la fase (490 k).
- **Los tramos son los que pide la fila**, más la espera y el registro. La espera es lo que hace el hilo mientras trabajan los revisores, y el registro, escribir el walkthrough y `timing.json`. Plegado más fix suman el 39 %. Dos de cada tres turnos de plegado solo usan comandos de shell (`Bash` 60, `PowerShell` 25, de 127).

### 3.2 Qué hace cada turno

Las marcas salen de una expresión regular sobre las herramientas de cada turno, así que son aproximadas:

- **Preparar encargos**: el comando o el fichero nombra `encargo-revision`, `*-reviewer-prompt`, `re-review-prompt`, un brief, `git worktree add|remove` o `review-<id>`.
- **Vigilancia**: `sdd watch`, o parar un vigilante.
- **Sin herramienta**: un turno que solo escribe texto. En la espera y la re-revisión es el hilo que despierta con un aviso.

| Tramo | Preparar encargos: turnos · $ | Vigilancia | Sin herramienta |
| --- | --- | --- | --- |
| gate | 37 · 4,47 | 0 · 0,00 | 1 · 0,06 |
| espera | 0 · 0,00 | 5 · 0,79 | 27 · 2,66 |
| plegado | 20 · 2,17 | 1 · 0,14 | 2 · 0,30 |
| fix | 3 · 0,34 | 0 · 0,00 | 0 · 0,00 |
| re-revisión | 11 · 1,31 | 4 · 0,58 | 16 · 2,70 |
| **Por feature, mediana** | **6 turnos · 0,78 $** | 0 · 0,00 | **4 turnos · 0,42 $** |

- **Preparar encargos es mecánico y lo hace el hilo a mano.** Son 71 turnos y 8,29 $ en las diez features, el 13 % del hilo de revisión:
  - `encargo-revision.md` manda montar el paquete con una receta de shell («not with `sdd review package`»), y cada eje tiene una plantilla con huecos `<…>`.
  - En la muestra, el hilo lee las plantillas y busca sus huecos con `grep`. Después los rellena con scripts escritos en el momento (`briefs.mjs` en la 0387, `rereview.mjs` en la 0344) y crea y quita a mano los worktrees `review-<id>`.
  - Todo se repite en la re-revisión con `re-review-prompt.md`.
  - Es lo que el Principio 4 manda a la CLI.
- **Los despertares.** `sdd-verify` despacha los ejes en segundo plano, y `sdd-validate` («Closing drafts») pide escribir los borradores mientras revisan. Cada aviso de vuelta despierta al hilo para un turno de texto, a ~400 k. De los 46 turnos sin herramienta de las diez features, 43 caen en la espera y la re-revisión. Los borradores se escribirían igual después. Los despertares sobran.

### 3.3 El contexto (O2)

| Momento | Contexto por turno (rango de las 10) |
| --- | --- |
| Primer turno de la rama | 69–73 k |
| Apertura de la implementación | 152–315 k |
| Apertura de la revisión | 235–457 k |
| Mediana de la revisión | 280–534 k |

- **Por categorías**: lectura de caché, 65 %; escritura a 1 h, 21 %; salida, 14 %; entrada, 0 %. La escritura a 1 h pesa más en la re-revisión (32 % de su $). Ahí cae la reescritura de la 0378 tras 75 minutos de pausa: 467 k reescritos, 3,73 $, un solo caso. Las otras nueve pausas de la muestra reescribieron 6 k o menos.
- **El contexto ya es grande antes de implementar.** La sesión arranca con 73 k y antes de la primera task ya va por 150–315 k. Cada turno posterior relee lo que entró durante la spec. Por cada 10 k de contexto que no entre, la revisión ahorra 46 turnos × 10 k × 0,2 $/M = 0,09 $ por feature, y la implementación y el cierre, más con sus propios turnos. Este spike no mide qué llena esos 80–240 k.
- **Revisión en una sesión nueva.** Una sesión nueva deja de releer en cada turno el contexto que sobra, y escribe su arranque una vez a 1 h (8 $/M en Opus 5.5). El ahorro depende de con cuánto arranque:
  - Con el contexto de la apertura de la implementación (152–315 k), pierde una mediana de 1,08 $ por feature: lo que sobra al abrir la revisión no paga reescribir tanto.
  - Con el del primer turno de la rama (69–73 k), ahorra 2,05 $ de mediana, entre 0,29 y 4,56 $. Es la cota optimista: no cuenta la spec, el plan, las skills de la revisión ni el paquete que la sesión nueva tendría que leer.
  - Empata con un arranque de 193 k de mediana (entre 96 y 286 k), es decir, unos 120 k por encima del primer turno. La spec y el plan suman unas 7.400 palabras de mediana (0383, §3.1: 3.863,5 + 3.552). Aun a 3 tokens por palabra serían ~22 k.
  - No se ha medido ninguna revisión hecha así: sin el arranque real (spec, plan, ledger, skills de la revisión y paquete), el ahorro queda entre las dos cotas y sin cifra.
- **Con el hilo en Sonnet 5.5**, los mismos tokens costarían 0,82 $ menos por feature: la lectura de caché cuesta igual (0,2 $/M), y la escritura y la salida, la mitad. El modelo de la sesión lo elige el dev-lead (Art. IV). El kit ya recomienda gama media en Native, y en la muestra ninguna revisión la usó.

## 4. Recomendación

- **Elegida**: abrir R1, la revisión en una sesión nueva: la única que puede bajar todos los tramos a la vez, con 2,05 $ por feature como cota y sin cifra cerrada. Supera a R2 si arranca por debajo de ~162 k (misma recta: 73 k + 1,53 $ / 0,0171 $ por k). Abrir también R2 y R3, que quitan turnos mecánicos sin tocar el juicio del hilo: plegar hallazgos, decidir qué se arregla y la re-revisión se quedan como están. Y abrir R4, el spike del contexto que entra durante la spec, porque abarata cada turno de todas las fases.
  - **Los ahorros no se suman**: R1 baja el precio de cada turno, y con él lo que ahorran R2 y R3. R4 baja lo que sobra al abrir la revisión, y con él lo que ahorra R1.
  - **Por qué**: §3.1, el coste es turnos × contexto. §3.3, una revisión que arranca en vez de heredar el contexto empata hasta 193 k. §3.2, preparar encargos (0,78 $) y los despertares (0,42 $) son turnos sin juicio.
- **Descartadas**:
  - Arrancar la revisión con todo el contexto de la apertura de la implementación: medido, pierde 1,08 $ por feature (§3.3).
  - Quitar o recortar la re-revisión: es el 32 % del $, pero es la ronda que revisa la pasada de fix, y en la 0383 cazó un Important. Es la vuelta que el Principio 5 manda medir, no quitar.
  - Una regla para las pausas largas: es un solo caso (0378), y se queda en este documento como evidencia.
  - Bajar el modelo del hilo por regla: lo elige el dev-lead (Art. IV), y la recomendación ya existe.

## 5. Lo que sale

El coste esperado sale de las medianas por carril de la muestra de la 0383 (`estimation-log.md`): feature (modo full), 1,5 h y 30 $; spike, 1 h y 12 $. El ahorro es por feature cerrada, sin contar lo que cuesta hacer la fila.

- **R1 — la revisión arranca en una sesión nueva**, con la spec, el plan, el ledger y el paquete, en vez de heredar el contexto de la implementación.
  - **Ahorro**: sin cifra cerrada. Cota de 2,05 $ por feature con un arranque de 73 k; empata a 193 k de mediana (§3.3). Su spike o su RED mide el arranque real. Baja todos los tramos.
  - **Por decidir en su spec**: cómo se abre la sesión nueva. La sesión no puede vaciar su propio contexto, así que hoy haría falta que el dev-lead abriera una sesión antes de `sdd-validate`. En `delegate` con validación en campo, eso es una parada que hoy no existe. También queda por medir si un hilo que no implementó pliega peor los hallazgos. El ledger y el walkthrough existen para sobrevivir a una compactación.
  - **Coste**: carril feature, ~1,5 h, ~30 $. Con la cota se pagaría en ~15 features (30 / 2,05); con la cifra real, más.
  - **Evidencia**: §3.3 → fila del roadmap por abrir.
- **R2 — `sdd review brief` monta en una llamada el paquete, el worktree de revisión y el encargo de cada eje y de la re-revisión.** Sustituye la receta de `encargo-revision.md` y el relleno a mano de las plantillas de `sdd-verify` (Principio 4).
  - **Baja**: el gate, el plegado y la re-revisión, que es donde caen esos turnos (§3.2).
  - **Ahorro**: hoy son 6 turnos y 0,78 $ de mediana, a 0,13 $ por turno de preparación (0,78 / 6). Quedaría una llamada por ronda: 2 rondas de mediana × 0,13 $ = 0,26 $. Ahorro: 0,78 − 0,26 = 0,52 $ por feature.
  - **Coste**: carril feature (CLI y edición de `sdd-verify`, con su tramo de batería, Art. I), ~1,5 h, ~30 $. Se paga en ~58 features.
  - **Evidencia**: §3.2 → fila del roadmap por abrir.
- **R3 — los ejes de la revisión final y la re-revisión se despachan en primer plano, en un mensaje**, y los borradores se escriben al volver. Quita los despertares y los turnos del vigilante de silencio (`sdd-verify`, «dispatches it in the background»; `sdd-validate`, «Closing drafts»).
  - **Baja**: la espera y la re-revisión.
  - **Ahorro**: en segundo plano, cada eje que vuelve despierta al hilo para un turno de texto. En primer plano, los resultados vuelven todos en el turno que ya pliega. Desaparecen los turnos sin herramienta de la espera y la re-revisión: 43 turnos y 5,36 $ en las diez (2,66 + 2,70), 0,54 $ por feature de media. Los 16 de la re-revisión se cuentan como despertares, pero la re-revisión incluye su plegado y su fix, así que es una cota alta. Los 3 de gate y plegado (0,36 $) no son despertares y se quedan. La mediana de los 46, 0,42 $ por feature, es la cifra conservadora.
  - **Lo que cuesta**: el hilo no hace nada mientras revisan los ejes, así que el reloj de la revisión crece lo que tardaban los borradores. Y un revisor colgado bloquea el hilo, cuando hoy lo avisaría el vigilante.
  - **Coste**: edita dos skills con batería, carril feature, ~1,5 h, ~30 $. Se paga en ~71 features.
  - **Evidencia**: §3.2 → fila del roadmap por abrir.
- **R4 — spike: qué llena el contexto del hilo entre el primer turno (73 k) y la apertura de la implementación (152–315 k)**, por fichero leído y por skill cargada, y qué se podría leer por índice (Principio 3).
  - **Ahorro**: sin cifra cerrada. Cada 10 k que no entre ahorran 0,09 $ por feature solo en la revisión, y la implementación y el cierre ahorran más.
  - **Coste**: carril spike, ~1 h, ~12 $. Puede correr con `phases.mjs` y `review.mjs`, sin esperar a la 0397.
  - **Evidencia**: §3.3 → fila del roadmap por abrir.
