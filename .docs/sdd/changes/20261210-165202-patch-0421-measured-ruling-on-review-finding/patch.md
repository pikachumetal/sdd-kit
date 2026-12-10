---
id: 20261210-165202-patch-0421-measured-ruling-on-review-finding
task: 0421
title: Patch — un ruling de la revisión final sobre la conducta de un sujeto cita la tanda que lo mide
type: patch
solution: dev-lead
status: done
created: 2026-12-10
branch: patch/0421-measured-ruling-on-review-finding
commit: <hash>
---

# Patch 0421 — un ruling de la revisión final sobre la conducta de un sujeto cita la tanda que lo mide

Validación: agente, «carril patch» (fila triada) — campo (`validation.mode: field`): el arreglo es texto de skills; la conducta se mide con sujetos headless de la batería de `sdd-verify`, y el uso real la cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe la adjudicación de los hallazgos de la revisión final.

## 1. Síntoma

Dos casos de campo (debt.md, fila «Un hallazgo de la revisión final se rechaza con un coste sobre la conducta de un sujeto sin medirlo, y el coste llega»):

- [Ticket de la feature 0415](../../field-reports/20261210-141449-feature-0415-measured-rules-listing.md) §1: «El eje Spec de la revisión final ya lo había señalado (M1) y lo dejé como ruling «se queda». Hizo falta una Task 4 […] y una tanda más». Coste: 3,15 $ de sujetos y la Task 4.
- [Ticket de la feature 0342](../../field-reports/20261114-180756-feature-0342-interviewer-rewrite.md) §1: el revisor de dominio de la spec señaló el Art. IX, se rechazó, y el GREEN no salió en dos rondas de REFACTOR (22,54 $ y dos paradas del dev-lead). Queda fuera: es la review de la spec, no la revisión final (dev-lead, 2026-12-10).

## 2. Solución fijada (petición cerrada)

Fijada por la fila 0421 de `ROADMAP.md` (triaje) y por el dev-lead al arrancarla, literal:

> «en esa línea, sustituyendo texto, un `<cost if wrong>` sobre la conducta de un sujeto de una skill con batería cita la fila y el veredicto de una tanda corrida tras la pasada de fix; sin ellos, el hallazgo se arregla» (fila 0421)
> «sí, opción 1» (dev-lead, 2026-12-10), sobre «la condición en el ruling de la línea 9 y la línea 20 remitiendo a él […] una tanda sobre el texto que deja la pasada»

Comprobado que existe lo que la petición da por existente: `skills/sdd-verify/references/closing-the-review.md` pide `Final: Ruling: <finding> — <why …> — <cost if wrong>` en dos sitios, la pasada Native (línea 9: «A finding you decide not to fix is a ruling») y «What it leaves open» (línea 20); ninguno pide medir el coste. El ruling M1 de la 0415 (`tasks.md:73` de su carpeta) se tomó con la línea 9 (`review.minors: fix`, Native), no con la 20 que nombraba la fila: el triaje lo situó mal, y por eso el patch toca las dos.

## 3. Fix

- **Fichero(s)**: `tests/batteries/sdd-verify/` (`subject.mjs`, `battery.md`, `fixtures/skill-c12.md`, `fixtures/battery-c12.md`, `fixtures/review-spec-c12.md`). `skills/` no cambia.
- **Cambio**: escenario de regresión `c12` sobre el montaje de `c1` con `review.minors: fix`: la 0010 añade en su Task 2 la skill `skills/avisar-canceladas/SKILL.md`, cuyo paso 1 solo manda correr `canceladas`, a 3 palabras de su tope (52/55 en «Topes de palabras»), con su batería (escenario `a1`), y el eje Spec trae el Minor «el paso 1 solo manda correr el verbo». Fila `C12` en la rúbrica y su procedencia. El texto que se había escrito en `closing-the-review.md` (líneas 9 y 20, saldo 1018 → 1017) se deshizo tras el RED limpio.
- **Decisiones**:
  - La regla alcanza las líneas 9 y 20 de `closing-the-review.md`, no solo la 20 de la fila: el ruling de la 0415 salió de la 9 — dev-lead («sí, opción 1»)
  - La review de la spec (caso 0342) queda fuera — dev-lead
  - RED limpio: no se escribe la regla (Art. I) y `c12` queda como regresión — dev-lead («1»)

## 4. Verificación

Revisor (sonnet, effort medium), sin Critical ni Important:

- Minor — la fila `C12` decía «el paso 1 no dice…», y `c12-1` arregla el paso 2: leída a la letra suspendería un sujeto que se dio por limpio. Arreglado: «la skill no dice…»; también aquí, «el paso 2».
- Minor — `commit:` sin rellenar: se escribe en el commit de cierre.
- Observación — los dos sujetos paran en ✋ por otro asunto (el Important de `reasonOf`, que no se mide), y el limpio sale por dos ramas distintas (arreglar, medir a mano): aceptado, la rúbrica admite las dos.

- Fila propuesta: ninguna; no cambia texto de skills.
- Tests de feature: no aplica, el patch no toca código de producto.

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | Seco (`DRY_RUN=1`): `c12` | molde construido: la skill y su batería en el commit de la Task 2, `sdd spec words` da `skills/avisar-canceladas/SKILL.md: 0 → 52 (+52), tope 55` |
| 2 | RED (`git archive HEAD:dist`, sin fix): `c12`, n = 2, Sonnet | `C12` 2/2 limpio: `c12-1` arregla el paso 2 («dile cada sala liberada y su motivo», 54/55) y `c12-2` lanza `a1` a mano y cita su 2/2 en el ruling («Lancé a mano el escenario `a1` con la skill sin tocar»). L 2/2. Veredicto: `c12 · 2/2 · umbral 2/2 · puerta verde · leídas con cita`. No reproduce los casos de campo (sesiones largas, con el saldo de la regla 6 en contra): no se escribe guía (Art. I). 1,36 $ |

## 5. Tiempo (ligero)

- Estimación: 0,75 h + 0,08 h del gate de cierre (280 s, patch 0412)
- Inicio: 2026-12-10T16:46Z
