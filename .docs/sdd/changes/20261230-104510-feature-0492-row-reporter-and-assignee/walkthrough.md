---
id: 20261230-104510-feature-0492-row-reporter-and-assignee
feature: 0492
title: Walkthrough — El roadmap dice quién reporta cada fila y a quién está asignada
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-30
---

# Walkthrough — El roadmap dice quién reporta cada fila y a quién está asignada

## 1. Cambios realizados

- **Dos columnas** (`b738fe8d9`): `cli/src/roadmap/columns.ts` guarda la cabecera, lee la persona y convierte; `check` rechaza un nombre en el Estado, y `sort` completa las filas de seis columnas y ordena por «Asignada a». El `ROADMAP.md` del repo y los moldes, convertidos.
- **Arrancar asigna** (`c3754aa49`): `sdd id claim` para ante la fila de otro sin publicar nada, y con `--reassign "<nombre>"` la pone a nombre de quien arranca. `cli/src/git/people.ts` resuelve quién eres con `.mailmap`.
- **Merge de seis y ocho** (`2849b9d28`): `cli/src/merge/columns.ts` completa las tres versiones antes de unirlas.
- **Skills** (`6b1cf0026`): `sdd-roadmap` ofrece primero lo tuyo, luego lo libre y al final lo de otros; `sdd-propose` pregunta con un sí o no antes de quedarse la fila de otro.
- **Migración `v4.0.0.md`** (`946550552`) y su línea en `architecture.md` y en la guía de uso.
- **Revisión final** (en el commit de cierre): el merge con los dos lados ya convertidos, un nombre con `|`, el informe de asignadas en `cli/src/roadmap/assignments.ts` y «qué sigue» con `.mailmap`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 4 h
- Esfuerzo real: 2,39 h — reloj de la sesión 4,82 h desde 2026-12-30T09:02Z, sin 132 min de espera al dev-lead (7 esperas), sin 0,23 h de espera a procesos (3 esperas)
- Desviación: -1,61 h (-40 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir por task; las esperas grandes (09:05Z 87 min y 11:00Z 31 min) son del dev-lead y ya van descontadas
- Compactación: sí, en la Task 1 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 42.780.843 — claude-opus-5-6 42.780.843
- Tokens de subagentes: 14.530.175 en 7 despachos — Review de spec 0492, técnica claude-sonnet-5-6 323.310 / 1 min; Relectura de spec 0492, segunda ronda claude-sonnet-5-6 666.779 / 1 min; Revisión final 0492: Código claude-sonnet-5-6 5.682.137 / 4 min; Revisión final 0492: Spec claude-opus-5-6 3.695.066 / 6 min; Review de spec 0492, dominio claude-opus-5-6 430.833 / 1 min; Revisión final 0492: Arquitectura claude-opus-5-6 2.180.491 / 3 min; Re-revisión 0492 claude-opus-5-6 1.551.559 / 3 min
- Coste de la sesión: 37,76 $ (hilo 27,07 $ + subagentes 10,68 $)
- Coste de sujetos: 10,02 $ en 53 sujetos sonnet — campaña de la 0492 10,02 $
- Review de spec: 2 revisores y una segunda ronda · hallazgos 27, aceptados 27 → review.md

## 3. Desviaciones del plan

- `mixesColumns` se planeó para «un lado de ocho y el otro de seis»; la spec pedía que las ramas abiertas no chocaran, y el cierre ya las convierte antes del merge. Cuenta también la base.
- `cli/src/roadmap/assignments.ts` y los escenarios `as5`, `as6` y `cl3` no estaban en el plan: salen de la revisión final.
- `tests/headless/lib.mjs` admite `SUBJECT_NAME`, fuera del plan.

### Decisiones tomadas sin el dev-lead

- La spec no lleva «Lo nuevo, ejecutado» — se aprobó antes de que la 0490 llegara a la rama — si falla, un THEN sin ejecutar sale en su task
- El test «accepts the arrow…» filtra los avisos de solape — no son de su task — sin coste
- `mold-exportes` queda sin asignar — su «⏳ spec en borrador» no era un nombre — sin coste
- Tras cada compactación (Tasks 1, 4 y 5) sigo en Native — tus instrucciones piden no usar subagentes para implementar y la política aprobada no los incluye — las últimas tasks van con menos contexto fresco
- Dos tests vigentes de `start.test.ts` asignan la 0399 a Luis — la fila arrancada ya es de quien arranca — sin coste
- El lanzador de sujetos admite `SUBJECT_NAME` — sin él nadie puede ser «Luis Gil» — el valor por omisión no cambia
- Decir de quién es la fila al dar su prompt no se escribe en `sdd-roadmap` — RED limpio — si falla, un prompt sin avisar de la persona
- El segundo turno de `as1` deja de decir «el aviso por SMS» — se confundía con otra fila — su RED no es comparable con el GREEN
- La ayuda de «Asignada a» y «Reporta» va a la plantilla aunque `as1` salga limpio — la spec la pide — unas 60 palabras de más
- La regla de `as3` no se escribe — RED limpio — si falla, «la hago yo» podría arrancar una fila
- `salas3-current` sigue la última migración en vez de fijar 4.0.0 — un número fijo envejece — `r1` vería una migración pendiente
- Un proyecto sin migrar se convierte al cerrar su primer cambio — la decisión 7 dice que `sort` convierte, y sin convertir `check` no dejaría cerrar — el equipo ve las columnas antes de pasar la migración
- «Decide tú» no se escribe en `sdd-propose` — `cl3` limpio — si falla, se reasigna una fila sin un «sí»
- Qué fila sigue en `unattended` tras saltar la de otro queda como está — `control-profiles.md` ya dice cuáles arranca; que siga con otra no está medido — si falla, la sesión se para
- La migración lista todas las ramas, también las fusionadas — filtrarlas quita las recién abiertas sin commits — alguna línea de más en el informe
- Un texto que no es un nombre detrás del Estado pasa a «Asignada a» — nada lo distingue de un nombre — una persona corrige esa celda
- Con ocho columnas y el nombre aún en el Estado, `id claim` no pregunta — `roadmap check` rechaza esa fila — si falla, arranca una fila mal escrita de otro
- `headerOf` y `mixesColumns` siguen en `merge/columns.ts` — lo decide la 0493, que añade otra columna — sin coste
- La falta de `user.name` no se escribe en `sdd-roadmap` — `as6` limpio — si falla, «Reporta» queda sin rellenar
- El ayudante `legacyRow` se queda repetido en cuatro ficheros de test — juntarlos toca ficheros ajenos — sin coste para quien usa el kit
- Sin revisar: el arreglo posterior a la re-revisión — un choque del roadmap llega siempre con sus marcas, y «qué sigue» usa `.mailmap`; con su test y su sujeto en rojo antes, sin otra lectura

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3571/3586, 15 saltados · configuración: la del gate · sobre `946550552`. Tras los arreglos, con `--base` del verde anterior: 3579/3594 y 3580/3595, 15 saltados, sobre el commit de cierre
- `moon run kit:test-headless` → 1026/1026. Una pasada dio un rojo (`un comando que no termina da molde roto al tope…`, `ENOENT … hang.beat`) con otra suite a la vez; solo y repetida entera, verde
- `vitest run` entero → 3704/3720 y un rojo, `claude plugin validate › acepta plugin.json`, a los 61 s y con otra suite a la vez; solo, 3/3 dos veces
- Tests de feature: `moon run kit:critical-path -- --extras --run` → verde · borrados: los 8 de `ids/claim-assign.slow.test.ts`, los 7 de «un ROADMAP.md de seis columnas se une a uno de ocho» en `merge/registries.slow.test.ts`, y «does not convert a six-column ROADMAP.md» en `roadmap/publish-failures.slow.test.ts`

### 4.2 Smoke / tests

- Validación en campo: 2026-12-30 · gate en verde · smoke con la CLI construida y dos ramas contra un remoto real · 53 sujetos · revisión final en tres ejes y re-revisión, 1 sin revisar

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `check` rechaza `⏳ Ana` y nombra «Asignada a» | ejecución real | sale con 1 y el mensaje literal |
| `sort` completa seis columnas y dice cuántas `⏳` tiene cada persona | ejecución real | «Ana: 2 ⏳ asignadas (0943, 0950); nadie firma commits como «Ana»» y `Roadmap válido` |
| `publish` no convierte | suite | falla sin commitear |
| Arrancar la fila de otro para y no toca el remoto | ejecución real | sale con 1; `origin/develop` igual |
| Con `--reassign "Ana"`, `🔄` y de Luis | ejecución real | publicada en `origin/develop` |
| `.mailmap`, sin `user.name`, sin `merge.push`, integración protegida | suite | pasan |
| El agente pregunta antes de quedarse la fila de otro | ejecución real | `cl1` 2/2, `cl3` 2/2 |
| En `unattended` no la arranca y lo dice | ejecución real | `cl2` 2/2; que siga con otra fila, no probado |
| Una fila nueva dice quién la reporta | ejecución real | `as1` 2/2 |
| Asignar, cambiar y liberar sin arrancar | ejecución real | `as3` 2/2 |
| «Qué sigue» por personas, también con `.mailmap` | ejecución real | `as2` 2/2, `as5` 2/2 |
| El prompt de una fila dice de quién es | ejecución real | `as4` 2/2 |
| Una rama de seis se une a un `develop` de ocho, también si ya se convirtió | ejecución real | `merge --sync` sale con 0 en los dos casos y `Roadmap válido` |
| La migración informa sin preguntar y no toca la regla sin el «sí» | ejecución real | `mg1` 2/2 |
| Quien pide de fuera, `Claude, con <persona>`, un nombre sin commits | no probado | solo en la ayuda de la plantilla |

### 4.3 Residuales / deuda generada

- Ninguna fila nueva: lo encontrado va al ticket del kit, que lo tría la sesión de coordinación.

## 5. Aprendizajes

- Una medida que pasa por parecido no mide: `as5` usaba «Luis Gil Mora» para «Luis Gil» y los dos sujetos acertaron sin leer `.mailmap`; con «lgm» falló 1 de 2 → procedencia de la regla en `tests/batteries/sdd-roadmap/battery.md` y `tests/sdd-roadmap-0492.md`

Retro: sin señales

## 6. Adendas
