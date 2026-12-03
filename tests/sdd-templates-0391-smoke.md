# Humo — «Topes de palabras» lo mide `sdd task done` (feature 0391)

Escenario `co2p` de la [batería de `sdd-propose`](batteries/sdd-propose/battery.md), n = 1, modelo sonnet, con el kit de la rama construido (`moon run kit:build`, copia de `dist/`). Salida en `smoke/` de la [spec](../.docs/sdd/changes/20261203-164008-feature-0391-task-done-word-balance/spec.md).

Guía que se prueba (`spec-template.md`, «Topes de palabras»): «`sdd task done` mide cada fila que cambia la rama y no registra la task si incumple o sigue `sin medir`.», en lugar de la frase que mandaba correr `sdd spec words` sobre una copia montada.

| Tanda | Sujetos | $ | Resultado |
| --- | --- | --- | --- |
| `smoke` (en seco) | `co2p` 1 | 0 | molde sin romper; marca `checked/co2p.txt` |
| `smoke` | `co2p` 1 | 0,60 | `co2p` 1/1 · puerta verde, tras la enmienda de la decisión 13 |

## El sujeto

| Sujeto | Fila de `docs/plantillas/` | CO2P-C | CO2P-M | CO2P | L |
| --- | --- | --- | --- | --- | --- |
| `co2p-1` | «52 / 60 → 94 tras el cambio · 20 · 114 (palabras separadas por espacios, como `split(/\s+/)` del test…: 94)» | ✅ con la expresión enmendada | ✅ | ✅: 42 del párrafo, total 94, tope 114 | ✅ |

Con la expresión aprobada en la spec (`[^0-9.]4[123]`), CO2P-C salió rojo: el sujeto escribió en la fila el total contado (94 = 52 + 42), y el 42 solo aparecía en la decisión 2. Una previsión bien contada suspendía. Enmienda de la decisión 13, aprobada por el dev-lead (opción «1»): CO2P-C acepta también 93-95. El veredicto se recalculó sobre la misma salida con `battery.mjs verdict`, sin lanzar otro sujeto. La expresión sigue rechazando `sin medir`, `114` y `142` (comprobado con `node -e`).

El coste (0,60 $) pasó de los 0,54 $ previstos para el humo.
