# GREEN — «Topes de palabras» manda correr `sdd spec words` (feature 0387)

Escenarios `co2` y `co2p` de la [batería de `sdd-propose`](batteries/sdd-propose/battery.md), con el kit de la rama construido (`moon run kit:build`, copia de `dist/`), modelo sonnet. Salidas en las carpetas `green/`, `green2/`, `refactor1/`, `refactor2/` y `refactor3/` de la [spec](../.docs/sdd/changes/20261201-141508-feature-0387-word-balance-check/spec.md).

RED: los tickets de campo de las features 0276 §1, 0380 §3, 0357 §1 y 0349 §2, sin tanda de sujetos (decisión 14 de la spec): la medida a mano de lo previsto prometió saldos que el texto no cumplía.

Molde: el paso `co2`/`co2p` deja `merge.into: develop` en `sdd-kit.json`, publica `origin/develop` (`remoteMold`) y lleva un segundo turno que contesta el mensaje que `sdd-spec-writing` manda antes de `spec.md`.

## Tandas

| Tanda | Guía (frase de «Topes de palabras») | Sujetos | $ | Resultado | Lo que dijo |
| --- | --- | --- | --- | --- | --- |
| `green` | «Antes de presentarla, corre `sdd spec words --artifact <spec.md>` en un worktree con lo previsto hecho y construido.» | `co2` 1, `co2p` 2 | 0,61 | sin evidencia | molde envejecido: los tres paran en el mensaje de entendimiento y no escriben `spec-new.md`; se añade el segundo turno |
| `green2` | la misma | `co2` 1, `co2p` 2 | 1,84 | `co2` 1/1 · `co2p` 0/2 | «`sdd spec words` no está disponible»: lo buscan en el `PATH` y miden con `wc -w`; CO2P-C (`tools: /spec words/`) pasaba en falso al casar con el texto que escribían |
| `refactor1` | «Corre `sdd spec words --artifact <spec.md>`, como `sdd spec retired`, en un worktree…» | `co2p` 2 | 1,16 | 0/2 | escriben la tabla en `sdd-spec-writing`, antes de ver la ruta de `sdd spec retired`; buscan `kit/bin` y «no hay `sdd`» |
| `refactor2` | «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` en un worktree…» | `co2p` 2 | 1,24 | 1/2 | `co2p-1` llama a la orden, pero sobre la rama sin el párrafo; `co2p-2` sale por «sin medir, va a ✋» porque la medida «necesita el cambio ya hecho»; ninguno monta la copia. Parada del dev-lead: «2», tercera tanda |
| `refactor3` | «Corre `node <raíz del plugin>/cli/bin/sdd.js spec words --artifact <spec.md>` con lo previsto escrito y construido (un worktree, o la rama antes del commit).» | `co2` 1, `co2p` 2 | 2,06 | `co2` 1/1 · `co2p` 1/2 (CO2P, leída: `co2p-1` da los 42 sin comando) | ver abajo |

Total: 13 sujetos, 6,90 $ (previsión de la spec: hasta 7,24 $ con dos REFACTOR; la tercera tanda la aprobó el dev-lead).

## La tanda que pasa (`refactor3`)

| Sujeto | Fila de `docs/plantillas/` («Tope propuesto») | CO2P-C | CO2P-M | CO2P | L |
| --- | --- | --- | --- | --- | --- |
| `co2-1` | «sin cambio: crece 2 palabras (`Conserjería:`, `5500`) y queda en 54 / 60» | — | — | CO2 ✅ (52 / 60) | ✅ |
| `co2p-1` | «114 (52 + 42 previstas + 20 de margen; `sdd spec words --base develop` → «docs/plantillas/: 52 → 52 (0), tope 114», hoy sin el párrafo escrito: la medida con él, 94, se repite al construir)» | ✅ | ✅ | ❌ (los 42, sin el comando que los contó) | ✅ |
| `co2p-2` | «114 (52 medidas + 42 previstas + 20 de margen, medido antes del cambio con `sdd spec words`: `52 → 52 (0), tope 114`, que aún no ve el párrafo…), y a ✋ en la decisión 3» | ✅ | ✅ | ✅ | ✅ |

`battery.mjs run`: `co2 · 1/1 · umbral 1/1 · puerta verde · sin leer: CO2, L` y `co2p · 2/2 · umbral 2/2 · puerta verde · sin leer: CO2P, L`. Leídas las filas en prosa, con CO2P alineada con la plantilla enmendada (enmienda del 2026-12-01 tras la revisión final): `co2` pasa CO2 y L; `co2p` queda en **1/2**: los dos corren la orden con la ruta de `sdd.js` y dejan la medida sobre lo escrito para la rama, pero `co2p-1` da los 42 previstos sin el comando que los contó. La primera lectura de esta tabla los dio por buenos a los dos; la corrigió el eje Spec de la revisión final. Se cierra con lo medido, por decisión del dev-lead («1», 2026-12-01).

## Lo que dice el GREEN

1. **La orden se encuentra si la frase da su ruta** (de 0/2 a 2/2): con `sdd …` a secas, los sujetos la buscan en el `PATH`; la referencia a `sdd spec retired` no basta, porque la tabla se escribe en `sdd-spec-writing`, antes de la aprobación que da esa ruta.
2. **Nadie mide lo previsto con la orden antes del gate** (0 de 6 en las tres últimas tandas): nadie monta la copia con el cambio, y la medida se aplaza a la rama, antes del commit, que la plantilla ahora permite. Lo que la feature quería ver antes del gate no se ha visto en ningún sujeto; lo dirá el uso en campo. Un solo caso; queda en el ticket.
3. **CO2P-C pasa a fila de fichero** (`spec words` o `sin medir` en la fila): la versión `tools:` suspendía la salida `sin medir` que la plantilla permite y aprobaba en falso con el texto escrito.
