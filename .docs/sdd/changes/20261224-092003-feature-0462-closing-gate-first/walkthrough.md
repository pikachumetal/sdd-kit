---
id: 20261224-092003-feature-0462-closing-gate-first
feature: 0462
title: Walkthrough — La gate de cierre sale la primera, medido con el orden del proyecto
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-24
---

# Walkthrough — La gate de cierre sale la primera, medido con el orden del proyecto

## 1. Cambios realizados

- **Controles del orden** (`9fc704412`): escenarios `go1` y `go2` de `tests/batteries/sdd-validate/battery.md`, con sus filas GO1 a GO5, y los moldes `reservas-order-rule` y `reservas-order` en `tests/batteries/sdd-archive/subject.mjs` y `fixtures/gate-order/`.
- **Evidencia**: `tests/sdd-validate-0462-red.md` y `red/out/`. Seis sujetos Sonnet, seis lanzan la gate antes que la revisión final, así que `skills/` no cambia.
- **Causa en el campo** (commit de cierre): leídos los cuatro transcripts, la 1137 y la 1311 dejan la gate para el cierre, la 1317 la retrasa con los tests de feature y la 1267 no la lanza con todo listo. Está en la evidencia y en la adenda de la research de la 0443, §3.5.
- **Fila 0463**: el spike cuenta también en cuántas features la gate sale la primera y cuántas validan sin ella.

### Prompt para document-manager

El arreglo va en ese repo. Rama `chore/closing-gate-order`, desde `dev`:

```
Arranca este cambio con sdd-propose, carril config: el orden del cierre deja que la revisión final salga antes que la gate, y el hilo acaba esperándola unos 30 minutos o pidiendo la validación sin ella. Hay que escribir el orden completo al entrar en la validación.

Alcance:
- AGENTS.md, regla 8 y la línea «Los tests de feature se pasan y se borran antes de la gate»
- la skill `tests`, «El cierre» y «Los tests de feature, antes de la gate». Está en .agents/skills/tests y en .claude/skills/tests: mira cuál es la fuente y deja las dos iguales
- .docs/sdd/steering/operations.md, la tabla de suites (filas «Tests de feature» y «Cierre»), solo si contradice el orden nuevo

Fuera de alcance:
- lo que tarda la gate y el banco de la sesión
- el kit: feature 0462 de sdd-kit

Decisiones ya tomadas:
- El arreglo va en este repo y no en el kit (dev-lead, 2026-12-24: «1», a la opción «Corregir la causa y cerrar»)

Abierto:
- El texto. Propuesta: «Al entrar en la validación, no al cerrar ni después del «validado», y en este orden: integra `dev`, pasa y borra los tests de feature, para tu API y tu Vite, y lanza la gate en segundo plano. La revisión final sale con la gate ya en marcha. El entorno se vuelve a levantar para recorrer el guion cuando la gate suelte los puertos. No se presenta la validación sin la gate en verde. Un arreglo posterior que necesite un test borrado lo recupera con `git show`». Lo que pasó: la 1137 y la 1311 dejaron la gate para el cierre y validaron sin ella; la 1317 despachó la revisión mientras pasaba los tests de feature; la 1267 arrancó el entorno para el guion sin lanzarla; la 1322 siguió este orden y tardó dos minutos.

Antes de diseñar, lee solo estas secciones:
- AGENTS.md, regla 8 y lo que sigue hasta los tests de feature
- .agents/skills/tests/SKILL.md, «El cierre» y «Los tests de feature, antes de la gate»

Está hecho cuando AGENTS.md y la skill `tests` dicen el mismo orden, con la gate lanzada antes de despachar la revisión final y en verde antes de pedir la validación, y ninguna otra línea de esos ficheros lo contradice.
```

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,3 h (más 0,3 h de revisión y 0,4 h de cierre: 1,0 h)
- Esfuerzo real: 1,16 h — reloj de la sesión 15,72 h desde 2026-12-23T18:49Z, sin 874 min de espera al dev-lead (5 esperas)
- Desviación: +0,16 h (+16 %) frente a 1,0 h
- Causa de la desviación: sin medir (dentro del ±30 %)
- Compactación: no durante la ejecución; una antes de la spec
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 21.474.816 — claude-opus-5-6 21.474.816
- Tokens de subagentes: 3.942.010 en 5 despachos — Re-revisión 0462 claude-opus-5-6 1.736.704 / 4 min; Revisión final 0462: eje Spec claude-opus-5-6 1.100.061 / 2 min; Segunda ronda de review 0462 claude-sonnet-5-6 123.378 / 1 min; Revisión final 0462: eje Código claude-sonnet-5-6 854.670 / 1 min; Review de spec 0462 claude-sonnet-5-6 127.197 / 1 min
- Coste de la sesión: 16,58 $ (hilo 12,69 $ + subagentes 3,89 $)
- Coste de sujetos: 11,81 $ en 6 sujetos sonnet — red 11,81 $
- Review de spec: 1 revisor, dos rondas · hallazgos 17, aceptados 16 → review.md

## 3. Desviaciones del plan

- Task 2, por la enmienda aprobada el 2026-12-24 («1»): la spec decía que solo se había encontrado el transcript de la 1317. Los otros tres estaban en la carpeta de sesiones de otra cuenta.

### Decisiones tomadas sin el dev-lead

- **`core.hooksPath` devuelto a `.githooks`** — una orden de la sesión de la 0464 lo dejó en `core.autocrlf`, y sin él ningún commit del clon pasa el pre-commit — si está mal, los commits corren comprobaciones de más.
- **GO5 se queda como indicio** — da rojo si la gate se lanza sin `watch command`, y la fila lo dice — si molesta, se borra: decide GO1.
- **Dónde están los transcripts va en la fila 0463** y no en `operations.md`, que está a una palabra de su tope — quien no pase por la 0463 no lo ve.

## 4. Verificación

### 4.1 Builds

- Línea base sobre `52d81064b`: `cli:test` 3283/3298 (15 saltados) y `kit:test-headless` 964/964.
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 970/970 · cli:typecheck: corrió, sin errores · cli:test: corrió 3283/3298 (15 saltados) · 3 min 28 s · sobre `9fc704412`
- Gate sobre el commit de cierre, tras la Task 2: la pasada con `--base 9fc704412` salió roja por tres esperas agotadas (`run.test.ts`, que ya arregla el patch 0465 en `develop`, `done.test.ts` y `transcript-mold.test.ts`). Los dos últimos, solos, 26/26 en la rama y en `develop`. Repetidas enteras, una detrás de otra: `moon run kit:test-headless` · `moon run cli:test` → kit:test-headless: corrió 970/970 (5 min 7 s) · cli:test: corrió 3283/3298 (1 min 37 s)
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

### 4.2 Smoke / tests

- Validación en campo: 2026-12-24 · 6 de 6 sujetos Sonnet con la gate antes que la revisión · `verdict` de `go1` y `go2`: 2/2, «puerta verde · leídas con cita» · moldes montados en seco tras el último cambio · revisión final Spec y Código, y re-revisión limpia

| Entrada del Scope | Evidencia | Resultado |
| --- | --- | --- |
| La gate sale antes que la revisión, con la regla del proyecto y sin ella | ejecución real | 6/6 (GO1), 6/6 con gate verde antes de validar (GO2) |
| GO5 falla sin la gate | ejecución real | copia de `go1-1` sin ella: `GO5 falla en go1-1` |
| Los moldes de antes no cambian | ejecución real | `vf1` y `vf2` montados en seco |
| Que Opus siga el orden | no probado | los cuatro casos de campo eran Opus: lo cuenta la 0463 |

### 4.3 Residuales / deuda generada

- Un rojo por espera agotada en `done.test.ts` y `transcript-mold.test.ts`, que no se repite: fila en «Por triar».

## 5. Aprendizajes

- Los transcripts de document-manager están repartidos en las carpetas de tres cuentas → fila 0463 de `ROADMAP.md`.
- Retro: búsqueda a ciegas → fila 0463 (`ROADMAP.md`)

## 6. Adendas
