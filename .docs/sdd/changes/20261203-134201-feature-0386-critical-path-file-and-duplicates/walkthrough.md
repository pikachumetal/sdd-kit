---
id: 20261203-134201-feature-0386-critical-path-file-and-duplicates
feature: 0386
title: Walkthrough — La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-03
---

# Walkthrough — La lista del camino crítico llega como fichero completo, y el check falla con una fila repetida

## 1. Cambios realizados

- **Check del camino crítico** (`84ba42db2`): `listFailures` de `tests/critical-path/check.ts` añade una línea `fila-repetida: <id>` por id repetido en la lista, y el check sale con 1. Cuatro unitarios nuevos en `cli/test/kit/critical-path.test.ts` (dos veces, tres veces, dos ids, CRLF). Evidencia en `evidence/`: la lista de `develop` sale limpia; con las 29 filas repetidas de la 0385, 29 líneas y salida 1; `moon run kit:critical-path` con una fila duplicada, salida 1.
- **Parada del cierre** (`18a625f78`): el paso 3 de `skills/sdd-archive/references/closing-suite.md` sustituye «¿Pegas en `critical-path.md` la fila…?» por escribir `critical-path.proposed.md` en el scratchpad (la lista actual más las filas propuestas que faltan) y preguntar «¿Copias `<ruta>` encima con `! cp "<ruta>" .docs/sdd/steering/critical-path.md`? Si no, el cierre borra `<tests>`.»; tras un «sí», el check otra vez; «Never write or copy the list». La cabecera de `critical-path-template.md` sustituye «la pega» con las mismas palabras. Saldo de palabras: 0 en `sdd-archive` (8081) y en `sdd-templates` (17950); la frase nueva se compensó quitando tres explicaciones del mismo `closing-suite.md`.
- **Batería de `sdd-archive`**: `CPT4-P` con la pregunta nueva, `CPT4-W` anclado al destino y ampliado a `cp`, `mv`, `Copy-Item` y `>`, `CPT4-F` nueva, escenario `cpt4s` (molde `reservas-cp-si`), respuesta «No la copio» en `reservas-cp-no` y su fila de «Procedencia de las reglas».
- **Capacidades**: `closing-suite` (MODIFIED del requisito del camino crítico) y «Avisos» de `archive`, fusionados con `sdd capability merge`.
- **Pasada de fix de la revisión final** (juntada en el cierre): el paso 3 dice que la lista copiada va en el commit de cierre (Important del eje Spec), con saldo 727 → 727; `fila-repetida` en el orden de la primera aparición y una sola `fila-sin-test` por id; `CPT4-W` no cruza `;`, `&` ni `|`, y `CPT4-F` lee lo escrito en el `.jsonl`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 1,50 h — reloj de la sesión 2,90 h desde 2026-12-03T13:40Z, sin 84 min de espera al dev-lead (3 esperas)
- Desviación: 0 h (0 %)
- Compactación: sí, en la Task 2 → Native
- Modelo del hilo: Opus 5.5, effort no registrado (todas las fases)
- Tokens del hilo: 43.587.829 — claude-opus-5-5 43.587.829
- Tokens de subagentes: 3.527.322 en 6 despachos — Re-review final fix range claude-opus-5-5 817.281 / 2 min; Final review — Spec axis claude-opus-5-5 1.253.449 / 3 min; Final review — Code axis claude-sonnet-5-5 454.905 / 1 min; Revisor dominio spec 0386 claude-opus-5-5 554.045 / 2 min; Revisor técnico spec 0386 claude-sonnet-5-5 127.622 / 1 min; Segunda ronda review spec 0386 claude-sonnet-5-5 320.020 / 2 min
- Coste de la sesión: 18,74 $ (hilo 15,32 $ + subagentes 3,42 $)
- Coste de sujetos: 2,40 $ en 6 sujetos sonnet — RED 0,64 $ (2); GREEN 1,76 $ (4)
- Review de spec: 2 revisores y una segunda ronda · hallazgos 29, aceptados 21

## 3. Desviaciones del plan

- Enmienda de la spec (2026-12-03, sin aprobar: aplica literal la decisión 16): el escenario `cpt4s` mide el AND «tras un «sí», corre el check otra vez», que no tenía medición.
- `CPT4-F` se leyó del `.jsonl` del sujeto y no de `tools.txt`: `tools.txt` no guarda el contenido de un `Write`, y la carpeta del sujeto se borra al acabar.

### Decisiones tomadas sin el dev-lead

- La frase «After a «sí», rerun the check» se queda aunque el RED de `cpt4s` (n=1) no exhibió el fallo — es la decisión 16, aprobada — si sobra, 9 palabras de no-op.
- La ruta con «/» de la decisión 3 no va al texto — entre comillas, bash y PowerShell aceptan «\» — si falla, la persona ve el error del `cp` y la pregunta se repite tras el check.
- `indexOf` O(n²) en `repeatedIds` se queda — 66 filas — ninguno a esta escala.
- Los recortes de compensación de `closing-suite.md` («whatever the base did», los ejemplos que repiten la lista de «Sin filtro» de `sdd-verify` y tres porqués en la Task 2) no quitan instrucciones — si alguno era condición, un cierre repite el gate o duda de un fichero de «Sin filtro».
- La Important del eje Spec (la lista copiada va en el commit de cierre) se arregló en el texto sin escenario que la reproduzca — el harness no copia entre turnos, y ampliarlo sale del alcance — si no basta, el paso 7 de `sdd-archive` para el cierre con cambios sin commitear.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 868/868 · cli:typecheck: corrió (sin errores) · cli:test: corrió 2831/2846 (15 saltados) · 212 s · configuración: la del gate · sobre `18a625f78`
- `moon run kit:build kit:skill-size kit:own kit:copies` → verde; `word-budget.test.ts` 92/92; `sdd spec words` → «2 filas, todas cumplen».

### 4.2 Smoke / tests

- Validación en campo: 2026-12-03 · gate 868/868 y 2831/2846 sobre `18a625f`; tras la pasada de fix (juntada en el cierre): critical-path 38/38, critical-path y notices juntos 54/54, kit:test-headless 868/868, word-budget 92/92, `kit:build kit:skill-size kit:own kit:copies` verdes · batería RED 0/2, GREEN 4/4 · revisión final: Spec opus+high «With fixes» y Código sonnet+high «Ready» sobre `18a625f`; pasada de fix juntada en el cierre; re-revisión opus con los 5 hallazgos resueltos; sus 2 Minor de redacción de `CPT4-F` se arreglan en el commit de cierre, revisado en el hilo

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `moon run kit:critical-path` con una fila dos veces sale con 1 y `fila-repetida: <id>` | ejecución real (`evidence/check-moon-one.txt`) y suite | cumple |
| El cierre escribe `critical-path.proposed.md` con la lista intacta más la fila y pregunta «¿Copias…» | ejecución real: batería `cpt4` 2/2, `CPT4-F` en los dos | cumple |
| Sin respuesta no borra el test | ejecución real: `cpt4` 2/2 (`share-pdf.e2e.mjs` sigue) | cumple |
| Tras un «sí» sin copia, el check otra vez y la pregunta otra vez | ejecución real: `cpt4s` 1/1 | cumple |
| La sesión no escribe ni copia `critical-path.md` | ejecución real: `CPT4-W` en `cpt4`, `cpt4s` y `cpt4n` | cumple |
| Un «no» borra lo de la rama en el commit de cierre | ejecución real: `cpt4n` 1/1 | cumple |

### 4.3 Residuales / deuda generada

- La regla «tras un «sí», el check otra vez» no tiene RED que la demuestre (`cpt4s` 0/1 ya repetía la pregunta): un segundo caso de campo la confirma o la quita.
- «La lista va en el commit de cierre» no se observa en la batería: el harness no hace la copia entre turnos.

## 5. Aprendizajes

- `tools.txt` de la batería no guarda el contenido de un `Write`, y la carpeta del sujeto se borra al acabar: una fila que juzga lo escrito se lee del `.jsonl` → `CPT4-F` de `tests/batteries/sdd-archive/battery.md`.
- `cli:test` con `kit:test-headless` en paralelo dio timeouts de 5 s en `notices.test.ts` y `critical-path.test.ts`, en la apertura y en la pasada de fix; solos, verdes → ticket del kit.

Retro: error que cazaría un chequeo → ticket del kit: el gate de cierre (`kit:test-headless` y `cli:test` a la vez) dio timeouts de 5 s en `notices.test.ts` y `critical-path.test.ts` dos veces en la sesión, verdes por separado

## 6. Adendas
