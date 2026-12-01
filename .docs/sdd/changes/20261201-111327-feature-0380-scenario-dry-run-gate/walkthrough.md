---
id: 20261201-111327-feature-0380-scenario-dry-run-gate
feature: 0380
title: Walkthrough — battery.mjs run no lanza sujetos de un escenario sin su pasada en seco con el molde actual
spec: ./spec.md
status: done
created: 2026-12-01
---

# Walkthrough — battery.mjs run no lanza sujetos de un escenario sin su pasada en seco con el molde actual

## 1. Cambios realizados

- **`tests/headless/lib.mjs`**: en seco, `commandFailure` guarda la salida de cada comando de `s.leave` en `<salida>/<etiqueta>.left.txt` (`$ <comando>`, `código: <n>` y su salida), vacío si el molde no deja comandos y hasta el que falla si uno falla.
- **`tests/headless/battery.mjs`**: `moldFingerprint` (sha256 de la carpeta de la batería salvo `battery.md` y los ocultos de su raíz, ordenada por ruta con `/` y con CRLF→LF, más `Petición`, `Molde` y las filas `mold:` del escenario). `DRY_RUN=1 battery.mjs run` escribe tras el veredicto `RUNS_DIR/dry/<PHASE>/checked/<id>.txt` (`huella: <sha>` y la salida de `s.leave` por etiqueta) para cada escenario sin `molde roto` con todas sus etiquetas acabadas. Sin `DRY_RUN`, `runBattery` frena antes de lanzar con código 4: «sin pasada en seco del molde actual: <ids> — lánzala con DRY_RUN=1, el mismo RUNS_DIR y la misma PHASE», también con `--resume`.
- **Escenarios nuevos**: un escenario sin fila con su `Id` y su `Molde` en el `battery.md` de `origin/develop` solo deja marca si declara un `s.leave` o una fila `mold:`; si no, el freno dice «<id> es nuevo y no declara su punto: añade s.leave o una fila mold:». La base se lee con `deps.git` en la carpeta de la batería (`origin/develop:./battery.md`); si no se puede leer, la regla no aplica y avisa «sin origin/develop: no compruebo escenarios nuevos».
- **`tests/headless/real-deps.mjs`**: `git(args, cwd)` con `spawnSync`.
- **`.docs/sdd/steering/operations.md`**: el punto (8) de «Comprobación previa de cada escenario» dice que `battery.mjs run` lo exige y que un escenario nuevo declara su punto, en 71 palabras (las mismas que antes).
- **Tests**: 4 en `lib.test.ts` y 27 en `battery.test.ts`; dos tests existentes de «ya existe» pasan a la tanda real, porque la pasada en seco repetida ya no choca.
- Commits: apertura `6adf19d5f`, Task 1 `9467a5e51`, Task 2 `851ec8388`, pasada de fix juntada en el cierre, arreglo tras la re-revisión juntado en el cierre.
- ADR: ninguna candidata.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 0,84 h — reloj de la sesión 1,76 h desde 2026-12-01T11:08Z, sin 55 min de espera al dev-lead (7 esperas)
- Desviación: −0,66 h (−44 %)
- Causa de la desviación: la línea base, los gates y las revisiones corrieron en segundo plano mientras el hilo escribía; esperas descontadas: 11:10Z 1 min; 11:12Z 0 min; 11:15Z 6 min; 11:24Z 2 min; 11:29Z 17 min; 11:57Z 15 min; 12:34Z 15 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 42.749.225 — claude-opus-5-5 42.749.225
- Tokens de subagentes: 4.980.725 en 6 despachos — Revisor técnico spec 0380 claude-sonnet-5-5 119.488 / 1 min; Segunda ronda spec 0380 claude-sonnet-5-5 276.340 / 1 min; Final review — Spec axis claude-opus-5-5 1.849.217 / 4 min; Revisor dominio spec 0380 claude-sonnet-5-5 197.645 / 1 min; Re-review fix pass 0380 claude-opus-5-5 1.175.680 / 3 min; Final review — Code axis claude-sonnet-5-5 1.362.355 / 3 min
- Coste de la sesión: 18,17 $ (hilo 14,40 $ + subagentes 3,77 $)
- Coste de sujetos: no aplica
- Review de spec: 2 revisores (dominio y técnica) y segunda ronda · hallazgos 30, aceptados 27

## 3. Desviaciones del plan

- Enmienda de la decisión 2 de la spec (aprobada, «1»): la huella salta solo los ocultos de la raíz de la carpeta de la batería; los de dentro de los moldes entran, porque 92 rutas versionadas con punto viven ahí (`.docs/`, `.claude/`).
- Enmienda de la decisión 3 (aprobada, «1»), de la revisión final: una pasada en seco sin `--resume` borra antes sus salidas en seco y la marca de lo que lanza, y cada etiqueta guarda en `<etiqueta>.huella.txt` la huella con la que se lanzó; con `--resume` solo marca si todas coinciden. Repetir la pasada en seco tras cambiar el molde chocaba con «ya existe», y `--resume` firmaba las salidas del molde viejo.
- Enmienda de la decisión 9 (aprobada, «1»): el punto (8) medía 58 palabras, no 71; queda en 58 y `operations.md` en 20907, como en `develop`.

### Decisiones tomadas sin el dev-lead

- El test «cambiar %s vuelve a frenar» esperaba solo `r1` al cambiar `subject.mjs` o un fichero del molde; la huella es de la carpeta entera y frenan `r1` y `r2`: se corrige lo esperado por caso (cambia la copia RED) — coste si está mal: si se quisiera huella por molde, sería otra decisión.
- `deps.git(args, cwd)` corre en la carpeta de la batería con `origin/develop:./battery.md`, no desde la raíz del repo como decía el plan: una batería fuera del repo cae en «base ilegible» sin calcular rutas — coste si está mal: con otra sintaxis de git, la base sería siempre ilegible y la regla de nuevos no aplicaría, con aviso visible.
- Helper `moldRowsOf` con las filas crudas, en vez de pasar `fs` a `moldChecks`, que devuelve regex compiladas — coste si está mal: ninguno.
- Los tests de `--resume` van en el `describe` nuevo del freno — coste si está mal: ninguno.
- Gate de cierre, primera pasada roja en `mold-commands` («un comando que no termina … no deja vivo el proceso que lanzó»: `isAlive` verdadero justo tras el tope, con `cli:test` en paralelo); solo, 3 de 3 en verde, y la segunda pasada del gate en verde: va al ticket, con un solo caso — coste si está mal: un rojo intermitente del gate que se repite.
- Revisión final y re-revisión: 14 hallazgos arreglados en la pasada de fix (juntada en el cierre) y 3 más que dejó abiertos la re-revisión (juntado en el cierre); los no arreglados, con su motivo en `tasks.md` («Rulings»): el aviso de base ilegible también en la tanda real, `real-deps.git` sin test con git real (lo ejercitan las pasadas de punta a punta), la pista de `git fetch` en el mensaje (literal de la decisión 12; al ticket), el texto «no declara» con salidas viejas hasta repetir la pasada, ids repetidos entre baterías con el mismo `RUNS_DIR` y `PHASE`, y un `cat-file` que falla por otra causa — coste si está mal: el de cada línea de «Rulings».

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → tras el rojo intermitente en 851ec8388 (`mold-commands`, «no deja vivo el proceso que lanzó», solo 3/3 en verde): kit:test-headless: corrió 859/859 · cli:typecheck: corrió · cli:test: corrió 2751/2766 (15 saltados) · 136 s
- Gate tras la pasada de fix (juntada en el cierre): mismo comando → kit:test-headless: corrió 865/865 · cli:typecheck: corrió · cli:test: corrió 2757/2772 (15 saltados) · 129 s
- Gate tras el arreglo de la re-revisión: `moon run kit:test-headless cli:typecheck cli:test --affected --base <pasada de fix>` → kit:test-headless: corrió 866/866 · cli:typecheck: corrió · cli:test: corrió 2758/2773 (15 saltados) · 129 s, sobre el árbol del cierre
- Línea base (worktree desanclado en `a623ea8bb`): `moon run kit:test-headless cli:typecheck cli:test` → kit:test-headless 834/834 · cli:typecheck · cli:test 2726/2741 (15 saltados)
- Revisión final: Spec opus+high, With fixes, 3 sin verificar (verificados después: punta a punta, EISDIR, `./` desde `.temp/`) · Código sonnet+high, With fixes · Arquitectura no (plan, sin señales), sobre 851ec8388
- Re-revisión: 851ec8388..pasada de fix, juntada en el cierre, opus+high, 3 abiertos, arreglados después, juntados en el cierre, 1 sin revisar (commit de cierre)

### 4.2 Smoke / tests

- Validación en campo: 2026-12-01 · gate verde sobre el árbol del cierre · revisión final y re-revisión con sus arreglos, 1 sin revisar (commit de cierre: huella por etiqueta, punto (8), cabecera) · guion recorrido con una batería de juguete en `.temp/` y un `claude` falso: sin pasada en seco, `battery.mjs run` sale con 4 y no lanza; `DRY_RUN=1` deja la marca y la tanda real lanza; tocar `subject.mjs` vuelve a dar 4, la pasada en seco repetida en el mismo `RUNS_DIR` y `PHASE` pasa y la real lanza; un escenario nuevo sin `s.leave` sale con 4 y «e1 es nuevo y no declara su punto: añade s.leave o una fila mold:»

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Sin pasada en seco, `battery.mjs run` sale con código distinto de 0 sin lanzar sujetos | punta a punta y `frena sin marca con código 4 y no lanza` | 4, ningún `tools.txt` |
| Tras `DRY_RUN=1`, lanza | punta a punta y `tras la pasada en seco, la tanda real lanza` | 0, sujeto lanzado |
| Cambiar el molde invalida la marca | `cambiar %s vuelve a frenar` y punta a punta | 4, y lanza tras repetir la pasada |
| Un escenario nuevo declara su punto | siete tests de la regla y punta a punta | 4 con su texto |

### 4.3 Residuales / deuda generada

Ninguna fila de deuda nueva: los residuales tienen un solo caso y van al ticket (regla 6 de `CLAUDE.md`).

- Rojo intermitente de `mold-commands` en el gate con la máquina cargada (1 caso).
- La regla de nuevos con `origin/develop` local sin `fetch` pide declarar a un escenario ya fusionado, sin pista en el mensaje.
- Un escenario nuevo sobre un molde reutilizado hereda sus `s.leave` y cumple sin declarar nada propio (límite de la decisión 12).

## 5. Aprendizajes

- La comprobación previa de cada escenario se ejecuta: `battery.mjs run` no lanza sin la pasada en seco del molde actual, y un escenario nuevo declara su punto → `.docs/sdd/steering/operations.md`, punto (8) de «Comprobación previa de cada escenario», y la cabecera de `tests/headless/battery.mjs`.
- Medir el saldo de palabras de un trozo de línea contando hasta el final de la línea dio 71 en vez de 58, y la spec prometió un saldo que el texto no cumplía → al ticket del kit (un solo caso).

Retro: sin señales
