---
id: 20261223-133843-feature-0461-family-price-fallback
feature: 0461
title: Un modelo sin fila en pricing toma el precio de su familia, y el coste lo avisa
mode: lite
status: approved
created: 2026-12-23
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-23
---

# Spec — Un modelo sin fila en `pricing` toma el precio de su familia

🦆 Cuando sale un modelo nuevo, el cierre ya no se queda sin cifra. Si usas Opus 5.7 y la tabla solo llega a Opus 5.6, el coste sale en dólares con el precio de la 5.6, y la misma línea lo dice: «claude-opus-5-7 con precio de claude-opus-5-6». Es una aproximación, porque entre versiones el precio puede cambiar; la cifra exacta llega al añadir la fila del modelo. Un modelo de una familia que no está en la tabla sigue dando «sin precio», y también el modo rápido si no hay otra fila de modo rápido de su familia.

Validación: agente — es una herramienta del kit sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `estimation` — el coste de un modelo sin fila sale de otra versión de su familia, con aviso

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: contrato público (`--json` gana `borrowedPrices`), MODIFIED (un requisito de `estimation`) · tamaño: ~90 líneas en 7 ficheros
- Siete puntos (sonnet): si «la versión anterior más cercana» elige bien entre `claude-opus-5` y `claude-opus-5-6`, y si algún requisito de `estimation` contradice el precio prestado en `timing.json` (señal: MODIFIED)
- Mínimo razonable: el mismo
```

Review: 10 hallazgos, 9 aceptados → `review.md`. Crítico rechazado: «el aviso choca con el tope de 120 columnas»; no hay choque, porque el requisito vigente ya manda partir la línea por palabras y dejar la cifra en la primera. Su ejemplo con dos modelos sí entra en el delta.

1. Enfoque: A (la regla dentro de `cost.ts`), frente a B (completar la tabla al leerla), ver Approach.
2. Un modelo con fila a la que le falta un precio que necesita sigue «sin precio», y no toma el de otra versión: es una fila incompleta. Lo mismo si la incompleta es la fila elegida para prestar.
3. La familia y la versión salen de ids con la forma `claude-<familia>-<versión>`, con fecha final o sin ella. Un id con otra forma (`claude-3-5-sonnet-20241022`) sigue «sin precio». Las versiones se comparan como números: la 5.10 va después de la 5.9, y `claude-opus-5` es la 5.0.
4. Una fila de la misma versión con otra fecha cuenta como la más cercana: `claude-haiku-4-5` toma el precio de `claude-haiku-4-5-20251001`, también con aviso. Si dos filas tienen la misma versión, presta la primera de la tabla.
5. Si en la sesión hay un modelo con precio prestado y otro sin ninguno, la línea es la de «sin precio» de hoy y solo nombra al segundo.
6. La fila de la tabla por modelo muestra los dólares prestados sin marca; el aviso va solo en la línea de coste.
7. La salida `--json` añade `borrowedPrices`, con `model` y `from` por cada modelo prestado, y vacía si no hay ninguno o si la sesión queda «sin precio». Toca `cli/src/session/measure.ts`, que no estaba en el alcance del prompt; sin ello, el JSON daría una cifra aproximada sin decirlo.
8. Consecuencia de la regla que elegiste: Fable 5.1 toma el precio de Fable 5.2 (8 $ de entrada en vez de 10 $), con aviso, porque la tabla no tiene una versión anterior.
9. Consecuencia de no marcar `timing.json`: la columna `Sesión ($)` del log, sus sumas por release y el coste por fase mezclan cifras exactas y prestadas sin distinguirlas. El aviso queda en el walkthrough de cada feature.
- Delta probado en una copia: `sustituido «El coste sale de la tabla de precios del proyecto»`, `añadido «Un modelo sin fila toma el precio de su familia, con aviso»`.
- Política de modelos (solo en `delegate`): revisores de la spec, los que diga la propuesta de review · revisión final según `sdd-verify` · sin otros despachos en paralelo

### Decisiones tomadas con el dev-lead

- Se usa otra versión de la familia que haya en la tabla, y se avisa — «ok» (2026-12-23)
- La tabla conserva los ids con versión — «ok» (2026-12-23)
- La versión que presta es la anterior más cercana y, si no hay, la más antigua de la tabla; para un modelo nuevo es la más reciente — «1»
- El aviso va al final de la línea de coste, entre paréntesis, con los modelos separados por comas — «1»
- Un `:fast` sin fila solo toma el precio de otro `:fast` de su familia; si no hay, «sin precio» — «1»
- `timing.json` no marca las fases con precio prestado — «1»

## Intent

Al salir Opus 5.6 y Sonnet 5.6, los cierres dieron «sin precio» hasta que alguien añadió sus filas a `pricing` (tickets de la 0426, la 0453 y la 0454), y esa cifra ya no se recupera sin volver a medir. Éxito: el primer cierre con un modelo nuevo de una familia conocida da dólares y dice de qué modelo es el precio. Fracaso: una cifra prestada que no se distinga de una exacta en la línea de coste, o un modo rápido contado a precio normal.

## Scope

- Entra: la regla de la familia para el total, la tabla por modelo y el coste por fase; el aviso en la línea de coste y en `--json`; los tests y el requisito de `estimation`.
- No entra: los precios de la tabla, los modelos de Codex y de agy (0457), recalcular cierres ya hechos, marcar `timing.json` o la tabla de coste por fase del log.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «un modelo que tiene tokens y no está en la tabla» | `.docs/sdd/capabilities/estimation.md:112` | delta, `MODIFIED` |
| «que necesita su propia fila» | `.docs/sdd/capabilities/estimation.md:113` | delta, `MODIFIED` |
| la línea «Coste de la sesión», que gana un segundo paréntesis si hay precio prestado | `cli/src/session/format.ts:49` · `cli/test/session/tokens.test.ts:30` · `.docs/sdd/capabilities/estimation.md:18` · `.docs/sdd/steering/estimation.md:27` · `cli/test/session/clock.test.ts:88` · `cli/test/estimation/fixtures.test.ts:123` · `cli/test/estimation/helpers.ts:57` · `skills/sdd-templates/templates/walkthrough-template.md:34` | Scope: cambian los dos primeros; los demás, sin cambio, porque sin precio prestado la línea es la de hoy, se pega tal como sale y `sdd estimation log` solo lee la cifra del principio |

- Qué sale o adelgaza (Art. I): nada. Es código de la CLI, sin texto de skill; la regla «sin precio» se acota, no se quita.
- Filas que implementa: 0461 → nada más la nombra: comprobado con `grep -rl 0461 --include=*.md`

## Approach

- A — `costOfModel` busca la fila del modelo y, si no hay, la de su familia; una función pura nueva en `cost.ts` elige la fila. El total, la tabla por modelo y el coste por fase ya pasan por `costOfModel`, así que la heredan.
- B — añadir a la tabla, al leerla, las filas que faltan. Hay que conocer los modelos de la sesión antes de leer los precios, y el aviso necesita guardar aparte qué filas son prestadas.
- Elegido: A — un solo punto de cambio, y el aviso sale de la misma función.

## Dónde se prueba

- Elección de la fila (anterior más cercana, la más antigua, `:fast`, fecha, familia ausente, id con otra forma, fila incompleta): unitario nuevo `cli/test/session/cost.test.ts`.
- Línea de coste con aviso, tabla por modelo y `--json`: `cli/test/session/tokens.test.ts`, junto a «session tokens sin precio».
- Coste por fase con precio prestado: `cli/test/session/phase-cost.test.ts`.
- La cifra se sigue leyendo con el aviso detrás: unitario de `toMoney` en los tests de `estimation`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `estimation`

#### MODIFIED — El coste sale de la tabla de precios del proyecto

- GIVEN la sesión y el subagente anteriores, y un `sdd-kit.json` con `pricing.usdPerMillionTokens` para `claude-sonnet-5` (2 / 2,5 / 4 / 0,2 / 10) y para `claude-opus-5-5` (4 / 5 / 8 / 0,2 / 20)
- WHEN se ejecuta el script
- THEN la línea es `Coste de la sesión: 1,25 $ (hilo 0,95 $ + subagentes 0,30 $)`: el hilo cuesta 0,00001 + 0,4 + 0,5 + 0,05 = 0,95001 $ y el subagente 0,00004 + 0,1 + 0,2 = 0,30004 $, redondeados a céntimos
- REMOVED AND sin la clave `pricing`, o con un modelo que tiene tokens y no está en la tabla, la línea es `Coste de la sesión: sin precio (<motivo>)` y nombra los modelos que faltan
- AND sin la clave `pricing`, o con un modelo que tiene tokens y no está en la tabla ni puede tomar el precio de su familia, la línea es `Coste de la sesión: sin precio (<motivo>)` y nombra los modelos que faltan
- REMOVED AND una respuesta con `usage.speed: "fast"` cuenta con el modelo `claude-sonnet-5:fast`, que necesita su propia fila
- AND una respuesta con `usage.speed: "fast"` cuenta con el modelo `claude-sonnet-5:fast`, que necesita su fila o la de otro `:fast` de su familia

#### ADDED — Un modelo sin fila toma el precio de su familia, con aviso

- GIVEN la sesión anterior, con el subagente en `claude-opus-5-7`, y un `pricing` con `claude-sonnet-5` (2 / 2,5 / 4 / 0,2 / 10), `claude-opus-5` (5 / 6,25 / 10 / 0,5 / 25) y `claude-opus-5-6` (4 / 5 / 8 / 0,2 / 20)
- WHEN se ejecuta `sdd session tokens`
- THEN la línea es `Coste de la sesión: 1,25 $ (hilo 0,95 $ + subagentes 0,30 $) (claude-opus-5-7 con precio de claude-opus-5-6)`; con varios modelos prestados, separados por `, `
- AND la fila de la tabla es `| Subagentes | claude-opus-5-7 | 10 | 0 | 0 | 500.000 | 10.000 | 510.010 | 0,30 |`, sin marca
- AND con el hilo en `claude-sonnet-5-7` y sin fila para él, el paréntesis del aviso es `(claude-sonnet-5-7 con precio de claude-sonnet-5, claude-opus-5-7 con precio de claude-opus-5-6)`, y la línea se parte a 120 columnas con la cifra en la primera
- AND el precio es el de la versión anterior más cercana de la familia: con filas para `claude-opus-4-5`, `claude-opus-5` y `claude-opus-5-6`, `claude-opus-5-3` toma el de `claude-opus-5`; con filas para la `5-9` y la `5-10`, `claude-opus-5-12` toma el de la `5-10`
- AND si no hay ninguna anterior, es el de la más antigua de la tabla: con el subagente en `claude-opus-4-8`, la línea es `Coste de la sesión: 1,45 $ (hilo 0,95 $ + subagentes 0,50 $) (claude-opus-4-8 con precio de claude-opus-5)`
- AND la fecha final del id no cuenta como versión: con el subagente en `claude-haiku-4-5` y la fila `claude-haiku-4-5-20251001` (1 / 1,25 / 2 / 0,1 / 5), la línea es `Coste de la sesión: 1,05 $ (hilo 0,95 $ + subagentes 0,10 $) (claude-haiku-4-5 con precio de claude-haiku-4-5-20251001)`; y `claude-sonnet-4-20250514` es la versión 4
- AND un modelo cuya familia no está en la tabla da `sin precio (modelos sin precio: <modelo>)`, aunque otro de la sesión tenga precio prestado; igual un id con otra forma, como `claude-3-5-sonnet-20241022`
- AND un `:fast` sin fila solo toma el precio de otro `:fast` de su familia: con el subagente en `claude-opus-5-7:fast` y la fila `claude-opus-5-6:fast` (8 / 10 / 16 / 0,4 / 40), la línea es `Coste de la sesión: 1,55 $ (hilo 0,95 $ + subagentes 0,60 $) (claude-opus-5-7:fast con precio de claude-opus-5-6:fast)`; con filas normales solamente, da «sin precio»
- AND un modelo normal no toma el precio de una fila `:fast`
- AND un modelo con fila a la que le falta un precio que necesita da «sin precio», sin tomar el de otra versión; igual si la incompleta es la fila que presta, sin pasar a la siguiente
- AND el coste por fase de `timing.json` usa el mismo precio, sin marcarlo: una respuesta de `claude-sonnet-5-7` en `cierre` con lectura de 6.000.000, y solo la fila `claude-sonnet-5`, da `usd` 1,2
- AND con `--json`, `cost.borrowedPrices` es `[{ "model": "claude-opus-5-7", "from": "claude-opus-5-6" }]`, y `[]` sin precios prestados o si la sesión queda «sin precio»
- AND `sdd estimation log` lee 1.25 en `Sesión ($)` de esa línea

#### Reglas de la capacidad — estimation

- **Avisos**: por stderr y sin cambiar el código de salida: un bloque de tiempo sin esfuerzo real legible (la fila se excluye), un log mantenido a mano que se sobrescribe, un documento presente en sus dos rutas, un `timing.json` fuera del margen (al escribirlo y, con la tarea fuera de la tabla, al generar el log o el informe), un informe sin historial de git, con `--release`, los cierres que no caen en ninguna release, y `timing: no remedido (<motivo>)` de `sdd merge`. La línea `- Medición: por ventana …` no es un aviso: es parte de la salida, por stdout, como `timing: remedido hasta el merge (<carpeta>)` de `sdd merge`. Los errores de `--release` (versión sin fecha en el changelog, o sin changelog) no son avisos: salen con 1. El precio prestado de `Coste de la sesión` tampoco es un aviso por stderr: va dentro de esa línea, por stdout.
- **Regla ante conflicto**: con un documento en su ruta 3.0.0 y en la 2.x a la vez (`steering/estimation.md` y `estimation.md`, `CHANGELOG.md` y `<docs>/changelog.md`), manda la 3.0.0 y el verbo avisa por stderr del otro, también `estimation report` con `--release`. Las carpetas de artefactos (`changes/` y `specs/`) se leen las dos. Con el mismo `<carpeta>/<fichero>` en las dos, el autor es el del commit más antiguo de cualquiera de ellas. El `cost` que escribe `sdd merge` sustituye al del cierre; gana la medida más reciente, y relanzar `sdd merge` tras deshacer un merge vuelve a medir. «Idioma de los nombres» no cambia: ya dice claves de `timing.json` en inglés y fases sin tilde. Con dos filas de `pricing` de la misma familia y versión, presta la primera de la tabla.

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,3h
- Estimación de implementación: 0,4h
- Base de la estimación: una función pura en un fichero y tres salidas que ya pasan por ella; la duda es solo el orden de versiones
- Confianza: alta

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-23 | aprobada (opción «Apruebo») |
