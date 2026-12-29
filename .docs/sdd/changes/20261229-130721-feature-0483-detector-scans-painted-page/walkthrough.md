---
id: 20261229-130721-feature-0483-detector-scans-painted-page
feature: 0483
title: Walkthrough — El detector escanea la página ya abierta y pintada
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — El detector escanea la página ya abierta y pintada

## 1. Cambios realizados

- `skills/sdd-templates/templates/operations-template.md` y `README.md`: la orden recomendada pasa a `npx impeccable@<versión> detect --cdp {port}`, sobre la página que un script de `playwright` deja pintada (`898a6b56a`).
- `skills/sdd-implement/references/frontend-verification.md`: el campo Detector, el login y «Access» (`898a6b56a`); en el commit de cierre, el puerto se elige libre en cada ejecución con `listen(0)`, el tamaño se pone con `page.setViewportSize` y el script puede entrar con la sesión guardada.
- `skills/sdd-upgrade/references/migrations/v3.4.0.md`: la migración pregunta antes de cambiar «Detector» y conserva el lanzador, las opciones y la versión desde la 4.7.0 (`5966c7409`). Escenarios `f1` a `f4` en `tests/batteries/sdd-upgrade/`.
- `.docs/sdd/steering/operations.md`: la nota de `impeccable detect`, con lo medido de `--cdp` (`898a6b56a`).
- Evidencia: `tests/frontend-verification-red.md`, `tests/frontend-verification-green.md` y `tests/sdd-upgrade-0483.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 0,7h
- Esfuerzo real: 0,85 h — reloj de la sesión 2,47 h desde 2026-12-29T12:48Z, sin 88 min de espera al dev-lead (7 esperas), sin 0,15 h de espera a procesos (2 esperas)
- Desviación: +0,15 h (+21%)
- Causa de la desviación: `Esperas y huecos`: 12:51Z 9 min; 13:01Z 2 min; 13:02Z 0 min; 13:03Z 3 min; 13:11Z 63 min; 14:16Z 5 min (proceso); 14:24Z 8 min; 14:37Z 3 min; 15:04Z 4 min (proceso) (ya descontados del real). El real cuenta también la spec y el plan; el resto, sin medir.
- Compactación: sí, antes de la Task 1 → Native
- Modelo del hilo: claude-opus-5-6, effort no registrado
- Tokens del hilo: 27.251.133 — claude-opus-5-6 27.251.133
- Tokens de subagentes: 5.988.798 en 6 despachos — Segunda ronda spec 0483 claude-sonnet-5-6 498.543 / 1 min; Revisión de dominio spec 0483 claude-sonnet-5-6 302.175 / 1 min; Re-revisión final 0483 claude-opus-5-6 1.005.898 / 2 min; Revisión final 0483, eje Código claude-sonnet-5-6 1.609.271 / 3 min; Revisión final 0483, eje Spec claude-opus-5-6 2.192.216 / 4 min; Revisión técnica spec 0483 claude-sonnet-5-6 380.695 / 1 min
- Coste de la sesión: 19,40 $ (hilo 14,91 $ + subagentes 4,48 $)
- Coste de sujetos: 6,82 $ en 23 sujetos Sonnet — RED 2,62 $ (7); GREEN 2,01 $ (8); controles 0,75 $ (3); tras la revisión final 1,44 $ (5)
- Review de spec: 2 revisores y una segunda ronda · hallazgos 25, aceptados 24 → review.md

## 3. Desviaciones del plan

- La revisión final amplió la referencia: puerto elegido en cada ejecución, `page.setViewportSize` y la sesión guardada. El saldo de palabras de la referencia y la plantilla queda en 0 (2585 y 2585), no en −4.
- `cli/test/kit/headless/molds.test.ts` cambia sin estar en los ficheros del plan: los tres moldes nuevos parten de la 3.3.1 a propósito.
- La spec aprobada cambia en tres sitios que no son requisitos: la decisión 9 (el saldo), la tabla de lo que se retira (el molde que lleva la orden vieja) y la de reglas que se mueven (la sesión guardada, que ya pedía su `MODIFIED`).

### Decisiones tomadas sin el dev-lead

- Limpiar a mano el usuario de la máquina de `red/out/list-2.tools.txt` — salía sin separadores de ruta y `extract.mjs` no lo reconoce — si estuviera mal, un dato personal en el repo.
- Correr `molds.test.ts` aparte, con `SDD_KIT_HEADLESS=1` — la «Verificación» del plan lo nombra, pero vitest lo excluye sin avisar — si estuviera mal, un molde roto pasaría sin verse.
- Seguir en Native tras la compactación, aunque el kit pedía pasar a SDD (Tasks 1 y 2) — las dos tasks ya estaban escritas y las reglas del dev-lead piden agentes al mínimo — si estuviera mal, falta una revisión por task, que cubre la final.
- Corregir la tabla «Reglas medidas que se mueven» para que siga su `MODIFIED` («o con la sesión guardada») — manda el requisito aprobado — si estuviera mal, sobran cuatro palabras.
- Dejar «sin él, el detector no ejecuta» en la pregunta de la migración — es el texto literal aprobado en la decisión 8 — si estuviera mal, una frase que suena rara.
- Dejar el saldo de palabras en 0 — la regla pide que no suba — si estuviera mal, nada.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió sin errores · cli:test: corrió 3365/3380 (15 saltados por la suite) · 1 min 38 s · configuración: la del gate · sobre `5966c7409`. Tras los arreglos de la revisión, el pre-commit repitió las dos tareas: 3365/3380.
- `molds.test.ts` con `SDD_KIT_HEADLESS=1`: 565/565 con los moldes nuevos; tras los arreglos, los 23 de `salas3` en verde.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

### 4.2 Smoke / tests

- Validación en campo: 2026-12-29 · cli:test 3365 en verde · escaneo directo de los dos moldes · 16 sujetos Sonnet con el kit de la rama · revisión final Spec (opus) y Código (sonnet) sobre `5966c7409`: 0 críticos, 5 importantes y 2 menores, 6 arreglados y 1 que se queda por ruling · re-revisión (opus) limpia, con dos menores de documentación arreglados y revisados en el hilo

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| El detector corre en un puerto libre, con las tarjetas pintadas, en los dos tamaños | ejecución real | `list` 2/2 (`fix/out`): `listen(0)`, código 2 y `cramped-padding` en `.tarjeta` a 1280 y 390 |
| Lo mismo con el diálogo abierto | ejecución real | `dialog` 2/2 (`fix/out`): código 0 cerrado, 2 abierto, con `cramped-padding` en `.total` |
| Un proyecto con `{url}` la sigue usando | ejecución real | los 7 sujetos del RED |
| Con el MCP en la sesión · sin Playwright | no probado | lo declara la spec |
| Con login, el script entra por la URL de entrada o con la sesión guardada | no probado | ningún molde pide login |
| La migración pregunta, avisa y no escribe | ejecución real | `f1`: propone la 4.13.22 con `--cdp {port}` y espera |
| Conserva el lanzador, las opciones y la versión | ejecución real | `f2`, 2/2: `pnpm dlx impeccable@4.9.0 detect --cdp {port} --json` |
| Con el «sí», cambia solo «Detector» | ejecución real | `f1` y `f2`: los demás campos, iguales |
| Con el «no», no cambia y dice lo que no ve | ejecución real | `f3` (`fix/out`): «con tu 4.1.0 todavía no te afecta» |
| Se salta el paso y lo dice | ejecución real | `f4` con `ninguno` y `l1` sin `§Frontend`; los demás saltos, no probados |
| Orden sin versión · sin respuesta | no probado | lo declara la spec |

### 4.3 Residuales / deuda generada

- Ninguno.

## 5. Aprendizajes

- `detect --cdp` escanea la página abierta; por URL, desde la 4.13.19, da limpia una que pinta tarde → `.docs/sdd/steering/operations.md`
- Dos navegadores con el mismo `--remote-debugging-port` arrancan sin error y el puerto solo enseña la página del primero → `frontend-verification.md` de `sdd-implement`

Retro: documento o skill desmentido → ticket del kit: tras una compactación, `sdd task done` manda pasar a SDD aunque las tasks que quedan ya estén escritas
Retro: error que cazaría un chequeo → ticket del kit: un plan puede nombrar en «Verificación» un test que vitest excluye sin avisar (`molds.test.ts`)

## 6. Adendas
