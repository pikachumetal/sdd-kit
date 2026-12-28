---
id: 20261228-120947-feature-0475-lint-merged-capabilities
feature: 0475
title: Walkthrough — `sdd capability merge` pasa el lint de docs del proyecto a lo que fusiona
spec: ./spec.md
status: done
created: 2026-12-28
---

# Walkthrough — `sdd capability merge` pasa el lint de docs del proyecto a lo que fusiona

## 1. Cambios realizados

- **La fusión pasa el lint** (`fd8eb457a` y el commit de cierre): `cli/src/capabilities/lint.ts` lee la orden `docs:` de «Lint» en §Testing de `operations.md` y la corre desde la raíz del proyecto; `cli/src/capabilities/merge.ts` guarda los bytes de antes, escribe, pasa el lint y restaura si falla el lint o una escritura.
- **Un solo lector de órdenes**: `splitCommand` sale de `cli/src/merge/verify.ts` a `cli/src/tasks/command.ts`, y `parseGate` lo usa.
- **`markdown.ts` pasa de `cli/src/review/` a `cli/src/cli/`**: sin eso, `capabilities` y `review` se importaban la una a la otra.
- **La plantilla** (`operations-template.md`): el hueco de «Lint» gana la orden de docs, con `npx markdownlint-cli2 --no-globs {files}` de ejemplo.
- **La receta de `sdd-archive`** (`merge-recipe.md`): tras resolver a mano un `.md` de la base, el lint de docs corre antes del commit del merge. La cabecera se recorta y paga las palabras: −5 en la receta, +5 en la plantilla.
- **Batería**: escenario `m9` con su molde `reservas-docs-lint`. Evidencia en `tests/sdd-archive-0475-red.md` y `tests/sdd-archive-0475-green.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,2h
- Esfuerzo real: 0,58 h — reloj de la sesión 1,05 h desde 2026-12-28T12:00Z, sin 19 min de espera al dev-lead (3 esperas), sin 0,15 h de espera a procesos (3 esperas)
- Desviación: −0,62h (−52 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir; las esperas (19 min al dev-lead y 9 min a procesos) ya están descontadas
- Compactación: sí, en la Task 1 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 20.936.436 — claude-opus-5-6 20.936.436
- Tokens de subagentes: 3.375.779 en 6 despachos — Re-revisión 0475 pasada de fix claude-opus-5-6 628.203 / 2 min; Segunda ronda de la spec 0475 claude-sonnet-5-6 239.438 / 1 min; Revisión final 0475 eje Spec claude-opus-5-6 953.405 / 3 min; Review de la spec 0475 claude-sonnet-5-6 321.268 / 1 min; Revisión final 0475 eje Arquitectura claude-opus-5-6 444.764 / 1 min; Revisión final 0475 eje Código claude-sonnet-5-6 788.701 / 1 min
- Coste de la sesión: 15,09 $ (hilo 11,02 $ + subagentes 4,07 $)
- Coste de sujetos: 2,97 $ en 6 sujetos sonnet — RED 1,55 $; GREEN 1,42 $
- Review de spec: 1 revisor (los siete puntos), dos rondas · hallazgos 20, aceptados 18 → review.md

## 3. Desviaciones del plan

- La spec daba 1 sujeto al RED y 2 al GREEN. Fueron 3 y 3: la regla de quitar un ítem con el RED limpio pide n = 3, y el fallo salió en 1 de 3.

### Decisiones tomadas sin el dev-lead

- La frase de la receta entra: el RED no sale limpio. Los 3 sujetos pasan el lint y a `develop` llega bien, pero `m9-2` commitea el merge con la línea de 155 columnas, lintea después y hace `--amend` — la rúbrica escrita antes de lanzar pide el lint antes del commit (decisión 14) — si es un error, sobran unas palabras en la receta, ya pagadas.
- El relleno de `lineOf` en `lint.test.ts` pasa de ` x` a `x` tras el RED — la fusión recorta los espacios finales y la línea de 121 quedaba en 120; las aserciones no cambian — si es un error, el test mide otra longitud.
- La raíz del proyecto es el primer `.docs/sdd` hacia arriba, no el primer `operations.md` — un proyecto sin `operations.md` dentro de otro repo correría el lint del repo de fuera — si es un error, un proyecto anidado sin `operations.md` se queda sin lint y sin aviso.
- GREEN con `m9` n = 2 y `m3` n = 1 — un solo sujeto no dice nada de un fallo de 1 en 3, y cabe en los 3,54 $ aprobados — si es un error, un sujeto de más, ~0,5 $.
- `ninguno` delante de `docs:` habla solo del lint de código, y la orden de docs corre — la spec callaba el aviso con `ninguno` sin decir qué pasa si detrás hay `docs:` — si es un error, corre un lint que el proyecto escribió y no quería.
- El eje Arquitectura sale en la revisión final — módulo nuevo y contrato nuevo del campo «Lint» — si es un error, ~1 $.
- La cabecera del rojo dice «arregla la línea en el delta» también con la orden fuera del `PATH` o encadenada — es el literal del THEN aprobado y la causa va en la línea siguiente — si es un error, el agente busca un momento una línea que no existe.
- Con paréntesis en la ruta de la copia, `markdownlint-cli2` 0.18.1 mira 0 ficheros y sale en verde (medido) — solo afecta a la prueba en una copia; en el cierre la ruta es relativa a la raíz — si es un error, la línea sale en el cierre y no al probar la spec.
- Una orden `docs:` encadenada y sin `{files}` para en vez de avisar — la spec no fija cuál gana y así no escribe nada — si es un error, un aviso habría bastado.
- Con `` `moon run docs:lint` · docs: `ninguno` `` sale el aviso de más — no se salta ningún lint y la fusión sale con 0; arreglarlo tras la re-revisión sería un commit sin revisar — si es un error, un proyecto así ve una línea que no le toca.
- Linux y macOS no se han probado aquí — Linux lo cubre la CI de la rama antes del merge — si es un error, sale rojo ahí.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → `cli:typecheck`: corrió 1/1 · `cli:test`: corrió 3336/3336 (15 saltados por el propio test). Tras la pasada de fix, con `--base fd8eb457a`: `cli:typecheck`: corrió 1/1 · `cli:test`: corrió 3340/3340 (15 saltados) · configuración: la del gate · sobre el commit de cierre
- `moon run kit:skill-size kit:own kit:copies` → en verde

### 4.2 Smoke / tests

- Validación en campo: 2026-12-28 · suite 3340/3340 · smoke con `markdownlint-cli2` 0.18.1 real, en una copia y en el sitio · revisión final Spec, Código y Arquitectura sobre `fd8eb457a`: 6 hallazgos (1 Important), arreglados · re-revisión: los 6 resueltos, 1 Minor nuevo que queda como decisión

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Línea larga: sale con 1, enseña la línea y no escribe, con copia y en el sitio | ejecución real | cumple |
| Una capacidad nueva no queda creada y una retirada sigue ahí | ejecución real | cumple |
| Dentro del tope: fusiona y escribe `lint de docs: en verde (bookings.md)` | ejecución real | cumple |
| Lintea también una capacidad ya fusionada, y ninguna otra | suite | cumple |
| Un delta que solo retira no corre el lint | suite | cumple |
| Solo corre la orden de `docs:`, con otra de código delante o con `ninguno` delante | ejecución real | cumple |
| Aviso sin orden `docs:`; silencio con `ninguno`, ``docs: `ninguno` `` o sin `operations.md` | ejecución real | cumple |
| Sin el campo «Lint», silencio | suite | cumple |
| Orden fuera del `PATH` o encadenada: sale con 1 y no escribe | ejecución real | cumple |
| Tras un conflicto resuelto a mano, el lint corre antes del commit del merge | ejecución real (`m9`, 2 sujetos) | 2 de 2 |
| Una línea ajena en rojo dentro del fichero resuelto no para el commit | no probado | el molde no la tiene |

### 4.3 Residuales / deuda generada

- La próxima migración del kit tiene que contar la forma nueva de «Lint» a los proyectos que ya lo usan. La escribe el corte de la release (decisión 15 de la spec); hasta entonces lo dice el aviso de la CLI.

## 5. Aprendizajes

- `markdownlint-cli2` añade los `globs` de su configuración a las rutas que recibe: la orden de docs lleva `--no-globs` → `operations-template.md`, en el ejemplo de «Lint».

Retro: error que cazaría un chequeo → ticket del kit: `tests/headless/battery.mjs run` en seco escribe «rojo · M9a falla» y un coste, igual que con un sujeto real, y se leyó como el RED
