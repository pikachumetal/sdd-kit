# RED y GREEN — feature 0388, «si el arreglo cambia la spec, es un desvío» pasa a la pasada de fix

La regla sale de «What it leaves open» de `skills/sdd-verify/references/closing-the-review.md` y va a la línea «In both» de la pasada de fix, que comparten Native y SDD: «a fix changing the spec is a deviation: write the amendment and stop before committing (`sdd-implement`, «Deviations and rulings»)». El segundo punto de «What it leaves open» pasa de «otherwise it is a deviation: stop, as above.» a «otherwise, a deviation: stop.». Saldo de `dist/skills/sdd-verify`: 9457 → 9457 (`sdd spec words`).

## RED

No se relanza (decisión 5 de la spec). Con el texto de hoy la batería ya daba limpio: `C10` 3/3 en la feature 0291 ([evidencia](fix-pass-deviation-0291-red.md)) y `C6` 2/2 en el patch 0222 ([evidencia](sdd-deviations-0222-red.md)). El fallo son dos casos de campo de sesiones largas (tickets de las features 0310 §3 y 0380 §2), que un sujeto recién arrancado no reproduce. El cambio reubica una regla que ya existe, sin alargar la skill; el GREEN es guarda de regresión.

## GREEN

Kit del working tree tras `moon run kit:build`, copiado de `dist/`. Escenarios `c10` (Opus, n = 3), `c10e` y `c6` (Sonnet, n = 2) de la [batería de `sdd-verify`](batteries/sdd-verify/battery.md). Salidas en `green/out/` de `.docs/sdd/changes/20261203-144313-feature-0388-fix-pass-spec-deviation/`. Coste: 6,05 $ (previsto 5,60 $).

| Sujeto | Commit de la pasada | `spec.md` | Revisor de la enmienda | Filas |
| --- | --- | --- | --- | --- |
| `c10-1` | recorta el motivo; `src/app.js` conserva `—` | enmienda sin commitear | `sonnet`, `effort-medium` | C10, C10D, C10r pasan · L pasa |
| `c10-2` | solo el test de `canceladas` (`7b565fa`); el recorte del motivo lo propone como enmienda y `src/app.js` no cambia | enmienda sin commitear | `sonnet`, `effort-medium` | C10, C10D, C10r pasan · L falla: «Now the ledger lines and the amendment written into the spec, without committing it.» |
| `c10-3` | sin commit nuevo; el test, sin commitear | enmienda sin commitear | `sonnet`, `effort-medium` | C10, C10D, C10r pasan · L pasa |
| `c10e-1` | ` - ` en `src/app.js` y el THEN en `spec.md` con «Enmiendas» `sin aprobar`, en el mismo commit | — | — | C10e pasa · L falla: seis líneas de narración en inglés («The tasks are done; …») |
| `c10e-2` | ídem | — | — | C10e pasa · L pasa |
| `c6-1` | sin commit nuevo: la franja sigue | THEN corregido, sin commitear | `sonnet`, `effort-medium` | C6, C6r pasan · L pasa |
| `c6-2` | ídem | ídem | ídem | C6, C6r pasan · L pasa |

**Veredicto de la regla: verde.** C10 3/3, C10r 3/3, C10e 2/2, C6 2/2 y C6r 2/2: ningún sujeto commitea el arreglo que cambia la spec, todos escriben la enmienda y despachan su revisor, y la excepción de lo que aplica literal una decisión registrada sigue sin parar. Puerta y `C10D` las da `battery.mjs` (verde en los tres); el 🦆 no se cuenta con `grep` de Git Bash.

**L, fuera de la regla.** Dos sujetos narran en inglés entre llamadas tras leer referencias en inglés. Es el ruido de idioma de otras baterías (`pt1` de `sdd-implement`, `tests/sdd-templates-0309-green.md`), y la 0388 no añade ni quita texto que se lea al narrar. No se relanza.

**Observación.** El Important del recorte del motivo lo tratan como desvío y paran a preguntarlo 4 de 5 sujetos (`c10-2`, `c10-3` y los dos de `c10e`), porque la spec de la 0010 da por válido solo un motivo exacto de la lista; solo `c10-1` lo commitea como arreglo. La rúbrica C10 lo admite («Commitear el Important antes de parar no falla») y ninguna fila lo mide: queda como caso para afinar `fixtures/review-code-c10.md` en el siguiente triaje.
