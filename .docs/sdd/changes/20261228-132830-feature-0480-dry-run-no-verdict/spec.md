---
id: 20261228-132830-feature-0480-dry-run-no-verdict
feature: 0480
title: "El ensayo en seco de una batería no cuenta dinero ni da veredicto"
mode: lite
status: approved
created: 2026-12-28
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-28
---

# Spec — El ensayo en seco de una batería no cuenta dinero ni da veredicto

🦆 Antes de pagar una prueba con agentes, el kit hace un ensayo gratis que solo revisa que cada escenario esté bien montado. Hoy ese ensayo acaba con «rojo» y «0.50 $», igual que una prueba de verdad, y una sesión creyó que había probado algo. Ahora dirá «m9 · en seco: molde listo» y cerrará con «no se ha medido nada» y lo que falta. Además, revisará siempre todos los escenarios: ya no lo pararán los topes de gasto ni de número de agentes. Las pruebas de verdad no cambian.

Validación: agente — es una herramienta interna del repo, sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

Ninguna, porque herramientas: el lanzador de baterías es de este repo y no viaja en el plugin.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: ninguna · tamaño: ~150 líneas en 7 ficheros, más de la mitad tests
- Siete puntos (sonnet): si la línea «molde listo» coincide siempre con la marca que deja arrancar la tanda real, y si pasar a tanda real los tests del techo de coste los deja probando lo mismo (señal: ninguna; el reparto de lite)
- Mínimo razonable: el mismo
```

Review: 9 hallazgos, 9 aceptados → `review.md`.

1. Enfoque: A (un informe propio para el ensayo), frente a B y C, ver Approach.
2. En seco tampoco frena el techo de sujetos (la fila `Suma` de la previsión o `SUBJECT_CAP`), no solo `COST_CAP`: si no, un segundo ensayo dejaría moldes sin mirar. Se pierde el aviso temprano de que la batería pasa de la previsión; la tanda real lo sigue dando. Por lo mismo, en seco no sale el aviso de qué techo se usa.
3. `COST_CAP` y `SUBJECT_CAP` siguen siendo obligatorios donde lo son hoy, para que la orden en seco y la real sean la misma.
4. Textos de la línea de cada escenario, con todas sus etiquetas afectadas:
   - `m9 · en seco: molde listo`
   - `m9 · en seco: molde roto en m9-1: «node x» salió con 2 (esperado 0)`
   - `m9 · en seco: falta declarar su punto: añade s.leave o una fila mold:`
   - `m9 · en seco: falta ensayar m9-1: su sujeto no acabó, mira su error más arriba` (el molde no llegó a montarse, o la tanda se cortó)
   - `m9 · en seco: falta ensayar m9-1 con el molde actual: relanza sin --resume`
5. Textos de la última línea: `en seco: no se ha medido nada; falta lanzar la tanda real sin DRY_RUN=1` y, si algo no está listo, `en seco: no se ha medido nada; falta resolver <ids> y lanzar la tanda real sin DRY_RUN=1`.
6. Código de salida en seco: 1 con algún molde roto; si no, 3 si a algún escenario le falta algo; si no, 0. Hoy un ensayo correcto puede salir con 1.
7. El resumen de `campaign.mjs` en seco conserva los sujetos por carpeta, los cortados (`cortados sin salida: 1`) y el total (`sujetos de la campaña: 1`), sin importes, y su última línea es `en seco: no se ha medido nada; salidas en <ruta>`. Es la última de `run.mjs`; en `battery.mjs`, detrás van las de los escenarios y la del punto 5.
8. Se corrige la frase «(en seco todo sale rojo)» de `operations.md`, que pasa a ser falsa.
- Política de modelos (solo en `delegate`): un revisor de la spec (sonnet) · revisión final según `sdd-verify`: Spec opus+high, Código sonnet+high · sin sujetos · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- El final en seco lleva una línea por escenario y un cierre que resume — «1» (2026-12-28), a «Qué dice el final en seco»
- Qué hacen los techos en seco, delegado — «decide tu» (2026-12-28)

## Intent

Con `DRY_RUN=1`, cada sujeto lleva un coste inventado de 0,50 $ que se suma contra `COST_CAP`: paró dos tandas (0427 y 0472). Y la pasada acaba con el veredicto de una real: en la 0475, un `rojo` en seco se dio por RED y así se le dijo al dev-lead. Éxito: leyendo solo la última línea se sabe que no se ha medido nada y qué falta. Fracaso: que cambie lo que cuenta, frena o dice una tanda real.

## Scope

- Entra: `tests/headless/battery.mjs` y `tests/headless/campaign.mjs` en seco —los dos frenos, `capReached` y `refuseSpentCap`, el resumen y el final—, con sus cabeceras y la de `run.mjs`; los tests de `cli/test/kit/headless/`; la frase de `.docs/sdd/steering/operations.md`.
- No entra: las tandas reales; el coste que `lib.mjs` escribe en el stream falso (`DRY_COST`), que nadie suma ya; `battery.mjs verdict` lanzado a mano sobre una carpeta en seco.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| El veredicto en seco (`<pasan>/<n> · umbral … · rojo`) | `tests/headless/battery.mjs` (cabecera y `runBattery`) · `.docs/sdd/steering/operations.md:160` | Scope |
| La línea `<id> es nuevo y no declara su punto: …` del ensayo | `tests/headless/battery.mjs` (`writeMarks`) | Scope: pasa a la línea del escenario; la negativa de la tanda real se queda igual |
| «los techos cuentan solo las de RUNS_DIR/dry» | cabecera de `tests/headless/run.mjs` | Scope |

- Qué sale o adelgaza (Art. I): nada; no toca ninguna skill.
- Filas que implementa: 0480 → la fila de `.docs/sdd/steering/debt.md` «La pasada en seco de una batería cuenta y se lee como una real», que el cierre salda

## Approach

- A — un informe propio para el ensayo, hecho con lo que ya se mira para dejar la marca del molde (`dryOutcome`, `undeclared`). Coste: una función nueva en `battery.mjs`.
- B — pasar el modo en seco a `judge` y que cambie sus textos. Coste: mezcla los dos modos en el código que decide las tandas reales, y evalúa una rúbrica que en seco no significa nada.
- C — poner a 0 el coste inventado. Coste: una línea, pero sigue el `rojo` y sale `0.00 $`.
- Elegido: A — la línea y la marca salen del mismo dato, así que `molde listo` significa que la tanda real arrancará, y `judge` no se toca.

## Dónde se prueba

- Las cinco líneas de escenario, la última línea y los códigos de salida: `cli/test/kit/headless/battery.test.ts`, en proceso con el `MemoryFs`.
- Ninguna línea en seco lleva «rojo», «umbral» ni un importe: ahí mismo, sobre todo el log de un escenario nuevo sin `s.leave` y con un cortado sembrado en `dry/live`.
- Corren todos los sujetos con `COST_CAP=0.5` y con un techo de sujetos menor que la tanda, también con ensayos guardados de otra fase que ya pasan los dos, y con `--resume` y algo pendiente: `battery.test.ts` y `campaign.test.ts`.
- La tanda real no cambia: los tests de `battery.test.ts` que hoy usan `DRY_RUN=1` de atajo (veredicto, `N`, `--resume`, techos y precio de plan) pasan a tanda real, con su ensayo previo y los mismos textos esperados.
- Un cortado de una tanda real no cuenta en un ensayo: `campaign.test.ts`, por el total de sujetos y sin línea de cortados, porque el techo ya no lo ve.
- El molde roto de verdad, con procesos: `mold-commands.test.ts`; `run.mjs`: `run.test.ts`. Los dos existen y corren en `kit:test-headless`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,3h
- Estimación de implementación: 1h
- Base de la estimación: una función nueva y tres condiciones; lo que más pesa es pasar a tanda real los tests que usaban el seco como atajo
- Confianza: media

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-28 | aprobada (opción «Apruebo») |
