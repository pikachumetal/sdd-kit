# Review — feature 0438

## Ronda 1 — dos revisores (dominio opus, técnica sonnet)

### Dominio

- **Aceptado** — D1 Crítico · `cli.md:13` sigue listando `review package|comments|session`; borrar el verbo cambia el requisito «La CLI se ejecuta con Node y sin dependencias» sin declararlo → añado un `MODIFIED` que quita `session` de la lista y cito `cli.md:13` en «Lo que se retira».
- **Parcial** — D2 Crítico · aceptado que `closing-the-review.md:33` (`in the review session, create it…`) es otra ocurrencia no listada → va a «Lo que se retira» y se reescribe a «in the thread». **Rechazado** que c5/c6 sean reglas medidas que se mueven: su texto medido es «What it leaves open» (`closing-the-review.md:17-20`), que no contiene «review session» ni «sesión de revisión» (verificado leyendo el fichero); no cambia, no mueve.
- **Aceptado** — D3 Crítico · `vf1` mide el orden secuencial gate→guion→revisión; el flujo paralelo cambia ese orden → `vf1` deja de ser «control», se reescribe al orden nuevo y entra en «Reglas medidas que se mueven» con su RED/GREEN y su coste; el escenario que sustituye a `vf11` lleva aserciones positivas del despacho en paralelo.
- **Aceptado** — D4 Importante · ✋ decía «verification (3 sustituidos)»: son 4 (`sale en ejes`, `se cierra una vez`, `Critical no se adjudica`, `arreglo de la pasada de fix es desvío`) → corrijo a 4 y reaplico `capability merge` cubriendo los cuatro; recuento de operaciones.
- **Aceptado** — D5 Importante · las «Reglas de la capacidad» de `cli.md` (líneas 396, 398, 399, 400) cargan datos/límites/avisos/regla de conflicto de `review session` → van a «Lo que se retira» y se editan a mano (no las toca `capability merge`); `docs-claims` las exige.
- **Aceptado** — D6 Importante · `c1` se declaraba movida pero no estaba en ninguna tanda de coste → la añado a RED/GREEN.
- **Aceptado** — D7 Menor · el `ADDED` «se despacha desde el hilo, en paralelo» duplicaba la composición de ejes del `MODIFIED` «sale en ejes» → recorto el `ADDED` a timing/locus (hilo, paralelo con la gate, borradores, no espera a verde, sin `claude -p`) y dejo la composición solo en «sale en ejes».

### Técnica

- **Aceptado** — T1 Importante · `/review session/ ausente` es solo negativo → el escenario nuevo lleva aserciones positivas por orden de herramientas (gate con `watch command --` antes del primer `Agent`, dos `Agent` con `run_in_background` sobre el commit, ninguna gate en primer plano).
- **Aceptado** — T2 Importante · el RED no corría el escenario nuevo → entra `<nuevo>` en la tanda RED (debe fallar con la sesión) y se recalcula el coste.
- **Aceptado** — T3 Importante · = D3 (`vf1`).
- **Aceptado** — T4 Importante · los `AND` nuevos del `ADDED` sin escenario → los medibles (gate en 2º plano + ejes despachados mientras corre + sin gate en primer plano) al escenario nuevo; los no medibles a bajo coste (borradores escritos mientras revisan) se marcan como observados, no medidos aparte.
- **Aceptado** — T5 Importante · = D5.
- **Aceptado** — T6 Importante · saldo `≤ 0` de `sdd-verify` dudoso (mp1 + «paralelo con la gate» añaden texto) → tabla de topes con saldo por fichero y el combinado de `sdd-validate` + `sdd-verify` + `closing-the-review.md` (CLAUDE.md regla 6), medido con `spec words` al escribir el plan.
- **Aceptado** — T7 Importante · previsión de coste descuadrada → se recomputa con `battery.mjs plan`; se quitan las cifras inventadas (~8,0 $, ~18 sujetos) y se dejan solo las medidas.
- **Aceptado** — T8 Importante · Intent con dos criterios → uno solo: «la fase `revision` del `timing.json` de un cierre real ≤ gate + 10 min»; con `field` es observación en campo.
- **Aceptado** — T9 Menor · el ejemplo de `docs-claims` cambia a `spec words --artifact` / `--artifactx` → se nombra en Scope con el literal, y el fixture `double-dash.md` y `docs-claims.test.ts:120` cambian igual.
- **Aceptado** — T10 Menor · ✋ sin varias decisiones → añado: borradores de cierre escritos en el hilo, borrado del limpiado de `temp-setup.ts` y de `fake-claude.mjs`, y la entrada de `CHANGELOG.md` por retirar un verbo publicado en la 3.2.0.

## Ronda 2 — un revisor (sonnet, siete puntos), relee la spec corregida

- **Aceptado** — R2-1 Crítico · la ADR `0045-final-review-in-a-fresh-session.md` (`accepted`) eligió `sdd review session`; mi spec decía «ADR candidatas: ninguna». Las ADR son inmutables → añado una ADR candidata que **sustituye** a la 0045 (revert por coste + decisión del dev-lead), y la 0045 va a «Lo que se retira» como `superseded`. **Crítico resuelto; no hay tercera ronda** (regla de `sdd-spec-approval` §4).
- **Aceptado** — R2-2 Importante · las líneas «antes/después de la revisión final» de los dos `MODIFIED` de `validation` daban por secuencial un flujo ahora paralelo → reescritas: un fallo del gate o del guion durante el cierre no lleva revisión de vuelta propia (la cubre la re-revisión única), y el sha del gate y el de los ejes pueden diferir (`a1b2c3d..HEAD`).
- **Aceptado** — R2-3 Importante · las aserciones positivas también las cumplía el flujo secuencial → añado «el primer `Agent` sale antes de leer la salida o el resultado de la gate», que es lo que distingue el paralelo.
- **Parcial** — R2-4 Importante · `cli.md:362-372` y `validation.md:61,67` están **dentro** de requisitos `REMOVED` que `capability merge` borra (verificado); las líneas de prosa `cli.md:396-400` van por la fila sin literal (Scope, edición a mano). `spec retired` pasa (exit 0). No cambio la tabla salvo esta nota.
- **Aceptado** — R2-5 Importante · la fila de `closing-the-review.md` en «Topes» con `—`/`—` haría fallar `spec words` → la quito de la tabla y lo explico en prosa.
- **Aceptado** — R2-6 Importante · la línea de coste con `vf1 <nuevo> mp1 f1` era del flujo viejo → la marco como orientativa, no previsión de GREEN.
- **Aceptado (ajustado)** — R2-7 Menor · `vf12`/`vf13` quedan en «Lo que se retira», **no** en «Reglas medidas que se mueven»: el test `measured-rules.test.ts` prohíbe la forma «descartada —» para una regla con procedencia (solo vale con `sin medir`), y una regla medida retirada sin sustituta ni A/B no tiene forma válida. Su retirada se evidencia con la batería GREEN sin esos escenarios. (Descubierto al correr el gate base.)
- **Aceptado** — R2-8 Menor · unifico «12 operaciones» → 13 en ✋.
- **Aceptado** — R2-9 Menor · añado al ✋ la contrapartida del paralelismo (revisión tirada en caso de rojo, ~1-2 $, aceptada).
- **Aceptado** — R2-10 Menor · marco como observada en el walkthrough la comprobación de que el hilo registra el sha de la gate en 2º plano para `--verified-at`.

### Hallazgo propio al verificar
- `vf12` (`validation-fallback`, `battery.md:65`) y `vf13` (`review-session`, `battery.md:66`), ambos de la 0404, miden la sesión y el respaldo → se retiran con `vf11`; van a «Lo que se retira».
