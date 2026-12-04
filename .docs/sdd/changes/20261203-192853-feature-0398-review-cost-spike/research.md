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
| O1 — turnos, contexto por turno y $ del hilo por tramo, con la suma de tramos igual a la revisión de `phases.mjs` | cumple | 46 turnos de mediana a 411 k de contexto cada uno. Por $: re-revisión 32 %, plegado 24 %, gate 15 %, fix 15 %, espera 11 % y registro 2 % | `out/review.md`; `node review.mjs` → `features: 10 · tramos = revisión: sí`; la columna «Revisión del hilo» repite al céntimo la de `out/phases.md` de la 0383 |
| O2 — $ por categoría y tramo, y pausas de más de 5 min con su reescritura de caché | cumple | lectura de caché 65 % del $ (39,87 de 61,53), escritura a 1 h 21 %, salida 14 %; 10 pausas, solo una reescribe la caché (0378, 75 min, 3,73 $) | `out/review.md`, tablas de categorías y de pausas |
| O3 — al menos un recorte con su ahorro en $ por feature y su cuenta, como fila `R` | cumple | R1, 0,52 $ por feature; R2, 0,42 $; R3, sin cifra cerrada (0,09 $ por cada 10 k de contexto que no entre) | §4 y §5 |

## 3. Medidas

Origen: `node .docs/sdd/changes/20261203-192853-feature-0398-review-cost-spike/review.mjs` → `out/review.md`. La muestra es la de la 0383: 0344, 0387, 0379, 0385, 0380, 0384, 0354, 0378, 0340 y 0381. La fase de revisión es la de `phases.mjs`: va de `sdd-validate` al cierre. Cada respuesta del hilo cae en un tramo (decisión 2 de la spec). Los turnos se cuentan por respuesta del modelo, no por mensaje del dev-lead. El precio sale de `pricing`. Todo el hilo de revisión corrió en `claude-opus-5-5`.

### 3.1 Tramos (O1)

| Tramo | Turnos, mediana | Contexto por turno, mediana | $, mediana | % del $ (suma de las 10) |
| --- | --- | --- | --- | --- |
| gate | 9,5 | 339 k | 0,90 | 15 % |
| espera | 5 | 360 k | 0,64 | 11 % |
| plegado | 11,5 | 391 k | 1,35 | 24 % |
| fix | 6 | 446 k | 0,79 | 15 % |
| re-revisión | 14 | 490 k | 1,69 | 32 % |
| registro | 1 | 411 k | 0,13 | 2 % |
| **Total** | 46 | 411 k | 5,53 | 100 % |

Lectura:

- **El coste es turnos por contexto.** Un turno de revisión cuesta 0,11 $ de mediana. Casi todo es releer la caché: un contexto de unos 400 k a 0,2 $/M son 0,08 $ por turno, haga lo que haga. Ningún tramo es caro por lo que hace: lo son los que tienen más turnos.
- **9 de las 10 features tienen re-revisión** (dos rondas; la 0378, tres), y es el tramo más caro. Lleva su propia preparación de encargo, su espera, su plegado y su fix, con el contexto más alto de la fase (490 k).
- **Los tramos son los que pide la fila**, más la espera y el registro. La espera es lo que hace el hilo mientras trabajan los revisores, y el registro, escribir el walkthrough y `timing.json`. Plegado más fix suman el 39 %. Sus turnos son sobre todo `Bash` de lectura (`grep`, `sed -n`): el hilo comprueba cada hallazgo en el código antes de aceptarlo, un comando por turno.

### 3.2 Qué hace cada turno

Marcas por expresión regular sobre las herramientas de cada turno, así que son aproximadas:

- **Preparar encargos**: el comando o el fichero nombra `encargo-revision`, `*-reviewer-prompt`, `re-review-prompt`, un brief, `git worktree add|remove` o `review-<id>`.
- **Vigilancia**: `sdd watch`, o parar un vigilante.
- **Sin herramienta**: un turno que solo escribe texto. Es el hilo que despierta con un aviso.

| Tramo | Preparar encargos: turnos · $ | Vigilancia | Sin herramienta |
| --- | --- | --- | --- |
| gate | 37 · 4,47 | 0 · 0,00 | 1 · 0,06 |
| espera | 0 · 0,00 | 5 · 0,79 | 24 · 2,40 |
| plegado | 20 · 2,17 | 1 · 0,14 | 5 · 0,56 |
| fix | 3 · 0,34 | 0 · 0,00 | 0 · 0,00 |
| re-revisión | 11 · 1,31 | 4 · 0,58 | 16 · 2,70 |
| **Por feature, mediana** | **6 turnos · 0,78 $** | 0 · 0,00 | **4 turnos · 0,42 $** |

- **Preparar encargos es mecánico y lo hace el hilo a mano.** Son 71 turnos y 8,29 $ en las diez features, el 13 % del hilo de revisión. `encargo-revision.md` manda montar el paquete con una receta de shell («not with `sdd review package`»), y cada eje tiene una plantilla con huecos `<…>`. En la muestra, el hilo lee las plantillas y busca los huecos con `grep -o "<[^>]*>"`. Después los rellena con scripts escritos en el momento (`briefs.mjs` en la 0387, `rereview.mjs` en la 0344) y crea y quita los worktrees `review-<id>` a mano. Todo eso se repite en la re-revisión con `re-review-prompt.md`. Es lo que el Principio 4 manda a la CLI.
- **Los despertares**: `sdd-verify` despacha los ejes en segundo plano, y `sdd-validate` («Closing drafts») pide escribir los borradores mientras revisan. Cada aviso de vuelta despierta al hilo para un turno de texto, a ~400 k. Los borradores se escribirían igual después. Lo que sobra son los despertares.

### 3.3 El contexto (O2)

| Momento | Contexto por turno (rango de las 10) |
| --- | --- |
| Primer turno de la rama | 69–73 k |
| Apertura de la implementación | 152–315 k |
| Apertura de la revisión | 235–457 k |
| Mediana de la revisión | 280–534 k |

- **Lectura de caché, 65 %; escritura a 1 h, 21 %; salida, 14 %; entrada, 0 %.** La escritura a 1 h pesa más en la re-revisión (32 % de su $). Ahí cae la reescritura de la 0378 tras 75 minutos de pausa: 467 k reescritos, 3,73 $, un solo caso. Las otras nueve pausas de la muestra reescribieron 6 k o menos.
- **El contexto ya es grande antes de implementar.** La sesión arranca con 73 k. Antes de la primera task ya va por 150–315 k, y cada turno posterior relee lo que entró durante la spec. Por cada 10 k de contexto que no entre, la revisión ahorra 46 turnos × 10 k × 0,2 $/M = 0,09 $ por feature. La implementación y el cierre ahorran más, con sus propios turnos. Este spike no mide qué llena esos 80–240 k.
- **Arrancar la revisión de cero no ahorra.** La alternativa medida es una sesión nueva que solo carga lo de la apertura de la implementación, con la reescritura de ese contexto a 1 h. Pierde una mediana de 1,08 $ por feature, y pierde en las diez (de −0,31 a −2,24 $). Lo que sobra al abrir la revisión (0–149 k) no paga reescribir 152–315 k.
- **Con el hilo en Sonnet 5.5**, los mismos tokens costarían 0,82 $ menos por feature: la lectura de caché cuesta igual (0,2 $/M) y la escritura y la salida, la mitad. El modelo de la sesión lo elige el dev-lead (Art. IV). El kit ya recomienda gama media en Native, y en la muestra ninguna revisión la usó.

## 4. Recomendación

- **Elegida**: abrir R1 y R2, que quitan turnos mecánicos sin tocar el juicio del hilo: plegar hallazgos, decidir qué se arregla y la re-revisión se quedan como están. Juntas ahorran ~0,94 $ por feature, el 17 % de los 5,53 $ del hilo. Abrir también R3, el spike del contexto que entra durante la spec, porque abarata cada turno de todas las fases y no solo los de la revisión. **Por qué**: §3.1, el coste es turnos × contexto; §3.2, preparar encargos (0,78 $) y los despertares (0,42 $) son turnos sin juicio; §3.3, el contexto entra antes de la revisión.
- **Descartadas**:
  - Arrancar la revisión en una sesión nueva: medido, pierde 1,08 $ por feature (§3.3).
  - Quitar o recortar la re-revisión: es el 32 % del $, pero 9 de 10 features la tienen porque la pasada de fix cambió código, y en la 0383 cazó un Important. Es la vuelta que el Principio 5 manda medir, no quitar.
  - Una regla para las pausas largas: es un solo caso (0378), y se queda en este documento como evidencia.
  - Bajar el modelo del hilo por regla: lo elige el dev-lead (Art. IV), y la recomendación ya existe.

## 5. Lo que sale

El coste esperado sale de las medianas por carril de la muestra de la 0383 (`estimation-log.md`): full, 1,5 h y 30 $; spike, 1 h y 12 $. El ahorro es por feature cerrada, sin contar lo que cuesta hacer la fila.

- **R1 — `sdd review brief` monta el paquete, el worktree de revisión y el encargo de cada eje y de la re-revisión en una llamada.** Sustituye la receta de `encargo-revision.md` y el relleno a mano de las plantillas de `sdd-verify` (Principio 4). Ahorro: hoy son 6 turnos y 0,78 $ de mediana. Quedaría una llamada por ronda: 2 rondas × 0,13 $ por turno de preparación = 0,26 $. Ahorro: 0,52 $ por feature. Carril feature (CLI y edición de `sdd-verify`, con su tramo de batería, Art. I), ~1,5 h, ~30 $. Se paga en ~58 features. Evidencia: §3.2 → fila del roadmap por abrir.
- **R2 — los ejes de la revisión final y la re-revisión se despachan en primer plano, en un mensaje**, y los borradores se escriben al volver. Quita los turnos de despertar y los del vigilante de silencio de la revisión (`sdd-verify`, «dispatches it in the background»; `sdd-validate`, «Closing drafts»). Ahorro: 4 turnos y 0,42 $ de mediana por feature; la vigilancia, que hoy cuesta 0 $ de mediana, suma poco. Lo que cuesta: el hilo no hace nada mientras revisan los ejes, así que el reloj de la revisión crece lo que tardaban los borradores. Y un revisor colgado bloquea el hilo, cuando hoy lo avisaría el vigilante. El cambio es de dos skills con batería: carril feature, ~1,5 h, ~30 $. Se paga en ~71 features. Evidencia: §3.2 → fila del roadmap por abrir.
- **R3 — spike: qué llena el contexto del hilo entre el primer turno (73 k) y la apertura de la implementación (152–315 k)**, por fichero leído y por skill cargada, y qué se podría leer por índice (Principio 3). Ahorro: sin cifra cerrada. Cada 10 k que no entre ahorran 0,09 $ por feature solo en la revisión, y la implementación y el cierre ahorran más. Carril spike, ~1 h, ~12 $. Puede correr con `phases.mjs` y `review.mjs`, sin esperar a la 0397. Evidencia: §3.3 → fila del roadmap por abrir.
