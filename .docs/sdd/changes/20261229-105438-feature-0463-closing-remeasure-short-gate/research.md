---
id: 20261229-105438-feature-0463-closing-remeasure-short-gate
title: Research — el cierre de document-manager con la gate corta, con n = 8
spec: ./spec.md
status: approved
created: 2026-12-29
timeboxed: 2h
---

# Research — el cierre de document-manager con la gate corta, con n = 8

**Veredicto: faltan datos.** Con la gate corta, la espera por pasada tiene una mediana de 9,9 min (8 pasadas de 8 features). Baja 6,3 min frente a los 16,2 de la 0443, pero solo 2,3 frente a esa misma muestra recalculada, que da 12,2. La spec pedía bajar al menos 5 min frente a las dos.

Hay dos datos más, que no cambian el veredicto:

- **Por feature, la espera cae más**: de 29,3 a 9,9 min. En la 0443, 12 de 19 features lanzaban varias gates; ahora las 8 lanzan una sola. Esta cuenta no estaba en el criterio aprobado.
- **Lo que queda de espera ya no es por el orden**: la gate sale antes que la revisión final en las 8. El hilo espera porque no toca el código mientras corre la gate (§3.4).

## 1. Pregunta a resolver

Con la gate corta, ¿espera el agente menos por pasada en el cierre que en la 0443?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — mediana con la gate corta, p90 y recuento, al lado de las dos referencias; cuadre a ±1 min | cumple | 9,9 min, p90 12,6, 8 pasadas de 8 features; 0 diferencias de más de 1 min | §3.1 · `out/verdict.md` y `out/orders.md` |
| O2 — veredicto por la regla de la spec | cumple | «faltan datos»: baja 5 min o más frente a una sola referencia | §3.1 · `out/verdict.md` |
| O3 — features con la gate antes que la revisión final, y features sin gate | cumple | 8 de 8 y ninguna; con la 1087 y la 1132, 10 de 10 y ninguna | §3.3 · `out/passes.md` |
| O4 — qué queda fuera y por qué | cumple | 1087, 1132, 1348, 1353 y el patch 0875 | §3.5 · `out/verdict.md` |

## 3. Medidas

Comandos, desde la raíz del repo, con `D=.docs/sdd/changes/20261229-105438-feature-0463-closing-remeasure-short-gate`: `node $D/orders.mjs` (unos 50 s) y después, en cualquier orden, `node $D/verdict.mjs`, `node $D/passes.mjs` y `node $D/gate-steps.mjs`. Cada uno escribe en `out/`.

### 3.1 La espera por pasada

| Muestra | Pasadas | Features | Mediana (min) | p90 | En 6,9 min o menos | Hilo parado, mediana | Duración, mediana |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0443, como se publicó | 17 | 15 | 16,2 | 30,4 | 23,5 % | 23,7 | 28,5 |
| 0443, recalculada | 22 | 17 | 12,2 | 27,9 | 40,9 % | 12,5 | 27,9 |
| gate corta | 8 | 8 | 9,9 | 12,6 | 25 % | 13,7 | 15,9 |

- **«Espera» reparte los minutos** con los revisores que corren a la vez, como en la 0443. «Hilo parado» son los mismos minutos sin repartir: con la gate corta, el hilo no hace nada durante 13,7 min de los 15,9 que dura.
- **La recalculada suma 5 pasadas** cuyo aviso llegó con el hilo ocupado. En 4 la espera es 0, porque el hilo trabajó todo el rato; la quinta espera 3,7 min. Por eso la mediana baja de 16,2 a 12,2.
- **El veredicto depende de esas 4 pasadas.** Contado a mano sobre la tabla, sin ellas la referencia sería 15,2 min y saldría «ha mejorado». Se quedan dentro porque la spec pedía leer esos avisos antes de ver las cifras.
- La mediana no entra en los 6,9 min de la 0441.
- La muestra es justo la mínima, 8 pasadas, y las 8 gates son del mismo día, el 28 de diciembre.

### 3.2 La espera por feature

Suma de todas las pasadas de cada feature. Las que no tienen aviso suman 0. **Es una cuenta que añadí después de ver las cifras**: explica el resultado, no lo confirma.

| Muestra | Features | Con más de una pasada | Con pasada tras integrar la base | Espera, mediana (min) |
| --- | --- | --- | --- | --- |
| 0443, las dos lecturas | 19 | 12 | 9 | 29,3 |
| gate corta | 8 | 0 | 0 | 9,9 |

La medida por pasada no ve este cambio, porque aparta las pasadas que corren en los documentos, con 25,8 min de mediana en la 0443.

### 3.3 Qué ha cambiado, además del banco

| Paso de la gate, mediana en min | Antes de la 1345 (n 20) | Después (n 10) |
| --- | --- | --- |
| banco de la sesión | 22,1 | 7 |
| suma de los pasos | 32,6 | 15,6 |

La tabla cuenta las pasadas con banco y E2E de cualquier rama con transcript en esta máquina.

La mejora no se puede atribuir solo a la 1345. El 24 de diciembre, document-manager fijó en sus documentos una sola gate, al entrar en la validación y antes de la revisión final. Además, el kit pasó de la 3.2.1 a la 3.3.x.

- **Orden**: la gate sale antes que la revisión final en las 8 features con gate corta, y también en la 1087 y la 1132. En la 0443 salía tarde en 4 de 19.
- **Sin gate**: ninguna valida sin ella. En la 0443 eran 2.
- **Modelo**: los 10 hilos son Opus 5.6. El fallo que la 0462 no reprodujo con Sonnet tampoco aparece aquí con Opus, con la regla del proyecto ya escrita.

### 3.4 Por qué sigue esperando

En las 8 features, la última revisión lanzada durante la gate vuelve entre los minutos 3,1 y 10,5, y la gate acaba entre el 14,5 y el 19,6 (`out/passes.md`). El hilo tiene entonces hallazgos que arreglar y no los arregla. En los transcripts de las 8 dice que no toca el código hasta que acabe la gate, para no probar una mezcla de versiones. En dos añade que su sonda usa los mismos puertos o que el API está en marcha.

Las dos que menos esperan, la 1303 (1,5 min) y la 1351 (2,1), son las que siguieron lanzando órdenes hasta más tarde, los minutos 9,5 y 12,5.

### 3.5 Lo que queda fuera

| Feature | Motivo | Lo que se sabe |
| --- | --- | --- |
| 1087 | su gate corrió el 24 de diciembre, antes de la 1345 | espera 20,1 min de 25,5 |
| 1132 | igual; lanzó dos y paró la primera | espera 24,4 min de 29,4 en la segunda |
| 1348 | sin `timing.json` y sin transcripts de su rama en esta máquina | sin medir |
| 1353 | sin transcripts de su rama; se fusionó con su task de cierre pendiente. Su carpeta ya existe | sin medir |
| patch 0875 | la 0443 solo midió features | espera 14,3 min de 17,2; no lleva revisión final |

La 0842, fusionada después de escribirse el encargo, sí entra.

### 3.6 Lo que hubo que corregir en los scripts

- **El reloj de la CLI cambió el 28 de diciembre** (feature 0474, `64eef996f`): la espera a un proceso ya no cuenta como ejecución. Con los scripts de la 0443 tal cual, su propia muestra daba esperas de casi 0. `orders.mjs` devuelve esos tramos a su sitio, y las 41 pasadas de la 0443 salen iguales a las publicadas.
- **Dos formas de lanzar la gate no se reconocían**: tras un salto de línea (0842) y llamando a su script (1132). En la 0443 no aparece ninguna de las dos.
- La spec solo preveía cambiar fechas, versiones del kit y avisos. Los scripts de la 0440, la 0441 y la 0443 siguen sin tocar, así que hoy ya no reproducen sus cifras.

## 4. Recomendación

- **Elegida**: dar por resuelto el orden de la gate y no repetir esta medida. · **Por qué**: 10 de 10 features la lanzan antes (§3.3). Lo que impide el veredicto no es solo el tamaño de la muestra: la regla por pasada no ve que ahora hay una gate por feature en vez de varias (§3.2).
- **Descartadas**:
  - Dar el cierre por mejorado con la cuenta por feature: no es el criterio aprobado, y se eligió después de ver las cifras.
  - Quitar de la referencia las 4 pasadas de espera 0: cambiaría el veredicto con una regla puesta a posteriori.

## 5. Lo que sale

- **R1 — spike del kit: probar si el hilo puede arreglar los hallazgos mientras corre la gate.** Por ejemplo, con la gate en un worktree aparte sobre el commit que se valida. Ahorraría como mucho los 13,7 min que el hilo pasa parado por pasada. Hay que medir qué parte se pierde al volver a pasar la gate por lo arreglado, y en document-manager chocan los puertos. Carril spike, ~1,4 h, la mediana que ya usó la 0443. Lo decide el dev-lead.
