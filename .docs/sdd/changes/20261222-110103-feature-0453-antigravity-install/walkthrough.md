---
id: 20261222-110103-feature-0453-antigravity-install
feature: 0453
title: Walkthrough — El kit se instala en Antigravity (agy) desde dist/
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — El kit se instala en Antigravity (`agy`) desde `dist/`

## 1. Cambios realizados

- El hook de sesión responde a Antigravity (Task 1, `13d514e8a`): `cli/bin/session-start.js` calcula avisos y contexto una vez y da a cada programa su forma; con `--harness agy` lee el proyecto del `cwd` de stdin y escribe `injectSteps`, con la ruta de la CLI y cómo lanzarla.
- `dist/` se instala en los dos programas (Task 2, `958d45e8c`): `build/dist.ts` genera `.antigravity-plugin/plugin.json` y `hooks.json`.
- Documentación (Task 3, `054ad3677`): `README.md` §«En Antigravity», `CLAUDE.md`, `PRODUCT.md` y `architecture.md`.
- Revisión final, juntada en el commit de cierre: el README deja de dar una regla de permiso, la elección del harness queda en `sessionStartFor`, `--harness=agy` vale igual que con espacio, y un test lanza la orden de `dist/hooks.json`.
- ADR: 0048, el kit se distribuye también como plugin de Antigravity desde el mismo `dist/` → decisions/0048-kit-as-antigravity-plugin.md

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,2 h (más 0,5 h de revisión: 1,7 h)
- Esfuerzo real: 0,76 h — reloj de la sesión 1,16 h desde 2026-12-22T10:45Z, sin 24 min de espera al dev-lead (7 esperas)
- Desviación: −0,94 h (−55 %) frente a 1,7 h
- Causa de la desviación: sin medir; el reloj no cuenta las esperas al dev-lead (10:48Z 8 min; 10:57Z 1 min; 10:58Z 1 min; 11:02Z 2 min; 11:09Z 5 min; 11:38Z 6 min; 11:45Z 1 min)
- Compactación: sí, en la revisión final, tras la Task 3 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 19.907.622 — claude-opus-5-6 19.907.622
- Tokens de subagentes: 5.299.067 en 7 despachos — Re-revisión 0453 claude-opus-5-6 651.042 / 3 min; Review dominio spec 0453 claude-sonnet-5-6 318.464 / 1 min; Review técnica spec 0453 claude-sonnet-5-6 297.698 / 1 min; Revisión final código 0453 claude-sonnet-5-6 1.395.755 / 3 min; Revisión final arquitectura 0453 claude-opus-5-6 1.171.326 / 3 min; Revisión final spec 0453 claude-opus-5-6 837.439 / 5 min; Segunda ronda spec 0453 claude-sonnet-5-6 627.343 / 1 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-6, claude-sonnet-5-6)
- Coste de sujetos: 0,004 $ en 1 sesión de Claude Code en Haiku — `claude.mjs`
- Review de spec: 2 revisores y segunda ronda · hallazgos 18, aceptados 17 → review.md

## 3. Desviaciones del plan

- El plan pedía que `--harness` repetido respondiera como a Claude Code; gana el último, como en `parseArgs`.
- La regla de permiso del README sale, con la enmienda del 2026-12-22 de la spec.

### Decisiones tomadas sin el dev-lead

- La Verificación registrada de la Task 3 es `workflow-docs` y `docs-claims`, no `test/kit` entero — `sdd task done` exige `--test-timeout` por los `.slow`; `test/kit` sin lentos ya había pasado (1751) y el pre-commit corrió la suite (3183) — ninguno
- La versión de `sdd-kit.json` entra sin validar en el contexto (Arquitectura 4) — ya pasaba en Claude Code, quien controla el repo ya controla su `CLAUDE.md`, y tocarlo cambia la salida de Claude Code; va al ticket — un repo ajeno mete texto en el arranque
- El test que lanza `sdd.js` se queda en el conjunto rápido (Código 2) — cuatro procesos de `node`, como `ruling-guard.test.ts` — medio segundo por suite
- `architecture.md` pierde la frase de `/reload-plugins` (Código 4) — la regla está en `capabilities/migration.md` y el tope de palabras no deja sitio — un enlace menos al ticket de la 0021
- `--harness` repetido: gana el último — nadie lo repite, la orden es fija — ninguno

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 957/957 · cli:typecheck: corrió, sin errores · cli:test: corrió 3183/3183 (15 `skipped` aparte) · 4 min 34 s · configuración: la del gate · sobre `054ad3677`
- Tras la pasada de arreglos: `cli:test` entero en el pre-commit, 3189/3189, e `install.mjs dist`, sin fallos.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-22 · gate en verde · instalación real en `agy` 1.6.2 con `install.mjs` y sesión de Claude Code en Haiku con `claude.mjs` · revisión final Spec, Código y Arquitectura sobre `054ad3677` · re-revisión con los cinco hallazgos resueltos y un Minor nuevo, arreglado en el cierre

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `kit-distribution` — la carpeta del plugin lleva los dos ficheros nuevos y nada de más | suite · ejecución real (`out/claude.txt`) | cumple; el caché de Claude Code tras un `update` no se ha mirado: se carga `dist/` directo |
| `kit-distribution` — `validate --strict` sale con 0 y Claude Code ejecuta un solo `SessionStart` | ejecución real | cumple |
| `kit-distribution` — `agy` valida con un aviso e instala 29 skills, 3 agentes y 1 hook | ejecución real (`out/install.txt`) | cumple |
| `kit-distribution` — manifest y `hooks.json` con sus literales, y la versión sigue a `plugin.json` | suite | cumple |
| `kit-distribution` — la carpeta instalada es igual que `dist/`, y reinstalar borra lo que ya no viaja | ejecución real | cumple, 291 ficheros |
| `kit-distribution` · `cli` — la orden instalada escribe `injectSteps` y sale con 0 | ejecución real, lanzada a mano | cumple |
| `cli` — orden del contexto, ruta con espacios, `CLAUDE_PROJECT_DIR` ignorado, sin marca de sesión | suite | cumple |
| `cli` — Node viejo: último aviso, y `{}` sin proyecto | suite (20.11.0 inyectado) · ejecución real (22.17.1) | cumple |
| `cli` — `cwd` vacío, ausente, subcarpeta o entrada ilegible: `{}` | suite · ejecución real | cumple |
| `cli` — otra opción u otro valor responde como a Claude Code | suite | cumple |
| `cli` — con `--harness agy` no repara el `/tmp` | suite | cumple |
| `migration` — aviso de versión con la orden de `agy`, migraciones, template y la frase que pide contarlos | suite | cumple |

No probado: una conversación real de `agy`, macOS y Linux.

✋ sin revisar por otro agente: el arreglo de `harnessOf` tras la re-revisión, `values.pop()` en vez de `values.at(-1)`, que en un Node anterior al 16.6 cortaba el arranque también en Claude Code. Test en rojo y en verde.

### 4.3 Residuales / deuda generada

- Subagentes, modelos y tokens en `agy`: fila 0454.
- La guía de uso (`.docs/workflow/usage-guide.md`) solo da la orden de actualizar de Claude Code: al ticket.

## 5. Aprendizajes

- Una regla de permiso que cubre toda la CLI del kit equivale a permitir cualquier programa, por `sdd lock run` → ADR 0048.
- `agy` 1.6.2 no tiene `plugin update`: reinstalar encima sustituye y borra lo que sobra → `README.md` y ADR 0048.

Retro: error que cazaría un chequeo → ticket del kit: la spec aprobó una expresión regular para el usuario sin evaluarla con una orden real; la pasada de coherencia solo pide correr los casos que la spec cita
