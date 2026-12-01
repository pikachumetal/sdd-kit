---
id: 20261130-193620-feature-0354-kit-critical-path
feature: 0354
title: Walkthrough — El kit se aplica su propio camino crítico
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-01
---

# Walkthrough — El kit se aplica su propio camino crítico

## 1. Cambios realizados

- **El check** (`2781b2cb8`, arreglo `ab8fb6dff`): `tests/critical-path/check.ts` lee `vitest list slow.test --json`, la lista y la base (`develop` y `origin/develop`), y emite `test-ilegible:`, `sin-lista:`, `fila-sin-test:`, `fuera:`, `ya-en-base:`, `lista-tocada:` y `sin-base:`; `--extras --run` pasa una vez los tests de feature. Tarea `kit:critical-path` en `moon.yml`; 20 tests en `cli/test/kit/critical-path.test.ts`, con un repo git temporal para la base.
- **La declaración** (`46da159a7`): «Suites», «Camino crítico» y «Tests de feature» en `operations.md`, que sustituyen a «Niveles de las suites: `pendiente`»; `kit:critical-path` en el CI de cada push; tope de `operations.md` a 20.927 palabras.
- **La lista** (`fe30208d3`, `fae0a97d0`, `9d2eef9a6`): la propuesta en `proposed-critical-path.md` y `.docs/sdd/steering/critical-path.md`, que pegó el dev-lead: 28 tests de `cli:test-slow`, 24 por criterio A y 4 de arnés, 353 s de los 4.162 s de CPU de la suite.
- **Fila 0385** en Next: podar los `*.slow.test.ts` que no están en la lista.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3 h
- Esfuerzo real: 3,09 h — reloj de la sesión 15,00 h desde 2026-11-30T18:17Z, sin 715 min de espera al dev-lead (15 esperas)
- Desviación: +0,09 h (+3 %)
- Causa de la desviación: dentro del umbral
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 62.584.382 — claude-opus-5-5 62.584.382
- Tokens de subagentes: 3.944.533 en 6 despachos — Re-review fix pass 0354 claude-opus-5-5 738.866 / 3 min; Final review — Spec axis claude-opus-5-5 1.579.020 / 5 min; Revisor dominio spec 0354 claude-sonnet-5-5 268.104 / 1 min; Revisor técnico spec 0354 claude-sonnet-5-5 216.711 / 2 min; Final review — Code axis claude-sonnet-5-5 839.846 / 2 min; Segunda ronda spec 0354 claude-sonnet-5-5 301.986 / 2 min
- Coste de la sesión: 30,40 $ (hilo 26,37 $ + subagentes 4,03 $)
- Coste de sujetos: no aplica
- Review de spec: 2 revisores y segunda ronda · hallazgos 30, aceptados 27

## 3. Desviaciones del plan

- Task 1: el patrón de `-t` une con ` > `, no con espacios; la base se lee con un `ls-tree` y un `diff` para todo `cli/test` (72 s → 1,7 s); los repos de `gitBase` en un `beforeAll`.
- Task 2: dos merges de `develop` en la rama; la fila 0385 llegó a `develop` dentro del commit de triaje `78b946b1c` de la sesión de coordinación, no por `sdd roadmap publish`.
- Task 3: un arreglo de la Task 1 en commit propio (`ab8fb6dff`): `git-env.slow.test.ts` cazó que el check y su test llamaban a git sin limpiar el entorno.

### Decisiones tomadas sin el dev-lead

- El patrón de `-t` con ` > ` — medido con Vitest 5.0.3 — si otra versión cambia el formato, `--extras --run` deja saltados los tests de feature de ficheros viejos, y su resumen dice `skipped`.
- La base en una sola lectura de git para todo `cli/test` — sin ella, 72 s — un fichero con un nombre que git cita entre comillas en el diff no casa con `+++ b/` y sus líneas añadidas salen vacías (`ya-en-base:`, sin borrado).
- `tests/critical-path/package.json` con `"type": "module"`, como `tests/skill-size` — sin él `tsc` rechaza `import.meta` — ninguno.
- `cli:test` como `unitario`, aunque algunos de sus tests lanzan git — por su papel en el gate — si un cierre o `sdd-verify` usan el nivel para algo más que «What runs», está mal etiquetada.
- Los repos de `gitBase` en un `beforeAll` — con carga, un test pasó de 5 s — si Vitest cambiara el orden de un `describe`, el primer test vería `isHead` a `true`.
- El check importa `isolatedEnv` de `cli/src/git/git.ts` — un `GIT_DIR` heredado del pre-commit gana a `git -C` — si esa función cambia de nombre, `tsc` lo dice.
- La fila 0385, publicada por el triaje de `develop`; la sesión de coordinación le quitó el enlace a la spec en `20738208c` — el enlace se repone en la rama tras el sync del cierre — si no, la fila cita la spec sin enlace.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test` → kit:test-headless: corrió 831/831 (sin filtro: cambia su definición, `moon.yml`) · cli:typecheck: corrió · cli:test: corrió 2704/2719 (15 saltados por el runner) · 195 s · configuración: la del gate · sobre 310c66152; tras la re-revisión, arreglo f7e5d5fc9: `pnpm exec vitest run test/kit/critical-path.test.ts test/kit/git-env.slow.test.ts` → 41/41 · `moon run kit:test-headless cli:typecheck cli:test --affected --base 310c66152` → cli:typecheck: corrió · cli:test: corrió 2704/2719 · kit:test-headless: saltada (no toca sus inputs)
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno (los tests de la rama van en `cli:test`)

### 4.2 Smoke / tests

- Validación en campo: 2026-12-01 · check sobre el repo real: salida 0 con la lista pegada (535 `ya-en-base:`, `lista-tocada:`), salida 1 con `fila-sin-test:` al renombrar un test listado, `fuera:` y `--extras --run` con un test lento temporal nuevo y con otro añadido a un fichero viejo (`-t`) · revisión final Spec opus+high With fixes y Código sonnet+high Yes sobre 9d2eef9a6, pasada de fix 310c66152, re-revisión opus+high con Minors adjudicados · 1 sin revisar: f7e5d5fc9 (color.diff)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| El check corre sobre la salida de Vitest | `vitest list slow.test --json`, corrida real, 1,9 s | ✅ |
| Falla si falta un test de `critical-path.md` | renombre de `cli.slow.test.ts › bin/sdd.js › bin exits 2…` → `fila-sin-test:`, salida 1; `fila sin su test` | ✅ |
| `operations.md` dice qué gate lo corre y cuánto tarda | «Camino crítico»: el CI de cada push y el cierre, ~3 s, nunca el pre-commit ni el gate | ✅ |
| Un test nuevo fuera de la lista sale `fuera:` y `--extras --run` lo pasa | sonda temporal `kit/zz-probe.slow.test.ts` y `-t` sobre `session/clock.slow.test.ts` | ✅ |
| Un test de la base retocado o movido no sale `fuera:` | `retoque de línea…`, `un fichero movido por la rama…` | ✅ |

## 5. Aprendizajes

- El código que lee la salida de git fija `core.quotePath`, `color.diff` y los prefijos: `color.ui=never` no anula un `color.diff=always`, y con él un fichero movido borraba sus tests de la base → `steering/architecture.md` (línea de `cli/test/`).
- `vitest list` no expande los `test.each` y Vitest 5 casa `-t` con el nombre unido por ` > ` → vive en el código del check, con su comentario; sin documento.
- `architecture.md` pide que los tests que crean repos git vayan en `*.slow.test.ts`, y `critical-path.test.ts` los crea dentro de `cli:test`, como fijó «Dónde se prueba» de la spec (en `beforeAll`, ~1 s) → sin cambio de documento; va a ✋ del mensaje final.

Retro: error que cazaría un chequeo → ticket del kit: `git-env.slow.test.ts` cazó un test que llamaba a git sin entorno limpio, pero solo en la suite lenta; el pre-commit no lo vio. Segundo caso de la propuesta del ticket de la feature 0192 (llevar a `cli:test` el escaneo de llamadas a git).
Retro: documento o skill desmentido → ticket del kit: `sdd roadmap publish`, bloqueado por el pre-commit del checkout de `develop`, dejó `ROADMAP.md` modificado allí y el commit de triaje de la sesión de coordinación se llevó la fila 0385; su rollback no deshace la edición en ese caso.
Retro: corrección repetida → ticket del kit: «la sesión propone y la persona pega» (plantilla de la 0349) sin un fichero listo para copiar costó cuatro turnos y un commit con el bloque de ayuda dentro; el dev-lead pidió «dame un fichero con lo que quieres y yo lo copio».
