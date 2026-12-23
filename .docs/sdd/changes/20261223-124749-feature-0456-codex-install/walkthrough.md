---
id: 20261223-124749-feature-0456-codex-install
feature: 0456
title: Walkthrough — El kit funciona instalado en Codex
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-23
---

# Walkthrough — El kit funciona instalado en Codex

## 1. Cambios realizados

- **Hook** (086f548aa): `cli/bin/session-start.js` responde a `--harness codex` con los avisos, la ruta de la CLI y `using-sdd`.
- **Build** (690897389): `build/dist.ts` genera `dist/.codex-plugin/plugin.json` y `dist/codex-hooks.json`, con la versión de `.claude-plugin/plugin.json`.
- **Medida y documentación** (f994d516d): 12 sesiones reales de Codex, README, `PRODUCT.md`, `CLAUDE.md` y `architecture.md`.
- **Cierre**: arreglos de la revisión final, la medida de las 29 skills y la de una sesión interactiva.
- ADR: el kit se distribuye también como plugin de Codex desde el mismo `dist/`, con su propio fichero de hooks → decisions/0050-kit-as-codex-plugin.md.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2 h (más 0,5 h de revisión: 2,5 h)
- Esfuerzo real: 1,15 h — reloj de la sesión 2,37 h desde 2026-12-23T11:59Z, sin 73 min de espera al dev-lead (6 esperas)
- Desviación: −1,35 h (−54 %) frente a 2,5 h
- Causa de la desviación: sin medir; el reloj no cuenta las esperas al dev-lead (12:07Z 30 min; 12:37Z 1 min; 12:38Z 9 min; 12:51Z 3 min; 12:59Z 28 min; 13:39Z 2 min)
- Compactación: sí, en la revisión final, tras la Task 3 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 24.718.540 — claude-opus-5-6 24.718.540
- Tokens de subagentes: 5.669.106 en 6 despachos — Revisión final: eje Arquitectura claude-opus-5-6 1.072.206 / 4 min; Review spec 0456 técnica claude-sonnet-5-6 399.747 / 1 min; Re-revisión de los arreglos 0456 claude-opus-5-6 1.138.915 / 4 min; Revisión final: eje Spec claude-opus-5-6 1.043.437 / 6 min; Review spec 0456 dominio claude-sonnet-5-6 411.598 / 1 min; Revisión final: eje Código claude-sonnet-5-6 1.603.203 / 6 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-6, claude-sonnet-5-6)
- Coste de sujetos: sin dólares medidos — 18 sesiones de Codex con `gpt-6-luna` contra la cuenta del dev-lead, 6 de ellas descartadas
- Review de spec: 2 revisores · hallazgos 14, aceptados 11 → review.md

## 3. Desviaciones del plan

- Seis sesiones de Codex de más: la primera tanda corrió sin el kit instalado.
- La medida de las 29 skills, que el plan daba por hecha, faltaba: la pidió la revisión final y se hizo en el cierre.
- `probe/codex-tui.mjs` no estaba en el plan: mide la sesión interactiva, que el plan daba por no observable.
- La fila de la 0456 no se reclamó al arrancar: siguió en Next como `⏳` hasta este cierre. Ninguna otra sesión la tomó.

### Decisiones tomadas sin el dev-lead

- La primera tanda de sesiones reales se descarta y se repite — corrió sin el kit porque `codex plugin add` falló con «Access is denied» — si se contaran, medirían Codex sin kit
- El README nombra Antigravity y Codex también en su primera frase, y dice que se repita `codex plugin add` si falla — la frase decía solo Claude Code y el fallo salió en la medida — dos líneas de README
- Los dos tests que lanzan procesos se quedan en la suite rápida — sus gemelos de Antigravity hacen lo mismo y tardan menos de 2 s; en `*.slow`, el cierre los borraría — moverlos de fichero
- Los adaptadores de los tres programas siguen en `session-start.js` — partirlo ahora no lo pide nadie; con un cuarto programa conviene un fichero por adaptador — un refactor posterior
- Una sesión de Codex reanudada tras actualizar conserva la ruta borrada de la CLI — la spec aprobada fija que `resume` no escribe nada; el README lo avisa y va al ticket — la CLI falla en esa sesión hasta abrir otra
- El rojo del gate en `run.test.ts` no es de la rama — un timeout de 30 s que no se repite, en verde solo en la rama y en `develop`; fila en `debt.md` — un test roto en `develop`

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → tras el rojo en f994d516d, arreglo en el cierre: kit:test-headless: corrió 964/964 (963 en la pasada roja y el que agotó el tiempo, solo) · cli:typecheck: corrió · cli:test: corrió 3258/3273, con 15 omitidos · 1 min 40 s · configuración: la del gate · sobre el commit de cierre
- El rojo: `run.test.ts`, «Test timed out in 30000ms.». Solo, 7 de 7 en la rama y en `develop`.
- Entorno de la suite: no aplica

### 4.2 Smoke / tests

- Validación en campo: 2026-12-23 · cli:test 3258 en verde · puerta 9 de 9 y CLI 3 de 3 en sesiones reales de Codex · smoke de los THEN en la tabla · revisión final Spec, Código y Arquitectura sobre f994d516d, re-revisión limpia; su único Minor, de README, corregido y revisado en el hilo

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `kit-distribution` — el plugin lleva los dos ficheros nuevos y nada de más | suite · ejecución real (listado de `dist/`) | cumple; el caché de Claude Code tras un `update` no se ha mirado |
| `kit-distribution` — `validate --strict` sale con 0 y Claude Code ejecuta un solo `SessionStart` | ejecución real, Windows y Linux | cumple; también corren `ruling-guard` y el cierre |
| `kit-distribution` — Codex instala con 0 y ofrece las 29 skills | ejecución real | cumple, 29 en Linux (`out/final-linux.txt`); en Windows, 29 y 4 propias de Codex con el prefijo del kit, por medir dentro de este repo. `plugin add` falló 1 vez de 10 |
| `kit-distribution` — manifest y `codex-hooks.json` con sus literales, y la versión sigue a `plugin.json` | suite | cumple |
| `kit-distribution` — aprobado el hook, `using-sdd` llega antes de la primera petición, con espacios en la ruta | ejecución real: aprobación interactiva en Linux (`out/tui.txt`); en Windows, saltando la aprobación | cumple |
| `kit-distribution` — una sola llamada a `sdd.js`, sin `ruling-guard` ni `session-end` | ejecución real | cumple |
| `kit-distribution` — sin aprobar, el hook no corre | ejecución real | cumple |
| `kit-distribution` — `agy plugin validate dist` sale con 0 y un aviso | ejecución real | cumple |
| `kit-distribution` — `marketplace upgrade` pasa de la 3.2.1 a la 3.3.0 | ejecución real con un kit mínimo del mismo formato | cumple; con el `dist/` entero, no probado |
| `cli` — un verbo, una opción o un tope malos salen con 2 | ejecución real | cumple |
| `cli` — `hook session-start` con otra opción u otro valor responde como a Claude Code | suite · ejecución real | cumple |
| `cli` — con `--harness codex` no repara el `/tmp` | suite | cumple |
| `cli` — JSON, orden del contexto, texto de la CLI y proyecto del `cwd` | suite · ejecución real desde una ruta con espacio y tilde | cumple |
| `cli` — sin avisos no lleva `systemMessage` | suite · ejecución real | cumple |
| `cli` — Node viejo: último aviso | suite (20.11.0 inyectado) | cumple |
| `cli` — los `source` que responden, y `resume`, subcarpeta, `cwd` vacío o ausente y entrada ilegible, sin salida | suite · ejecución real | cumple |
| `cli` — no escribe la marca de la sesión | suite | cumple |
| `migration` — el usuario y el agente reciben el aviso con la orden de Codex | suite · ejecución real (`out/tui.txt`) | cumple |

Sin medir: macOS, la app de escritorio, la sesión interactiva en Windows y si Codex pide aprobar otra vez tras actualizar.

### 4.3 Residuales / deuda generada

- Test inestable de `cli/test/kit/headless/run.test.ts` → `steering/debt.md`, «Por triar».
- Los despachos de subagentes en Codex → 0457, ya en el roadmap.

## 5. Aprendizajes

- Codex ignora `args` e `if` en un hook, y el `hooks` del manifest sustituye a `hooks/hooks.json` → ADR 0050 y `architecture.md`
- En la lista de `/hooks`, `t` aprueba todos los hooks pendientes; dentro del evento, solo el elegido → README
- Una medida de Codex hecha dentro de este repo pone el prefijo `sdd-kit:` a cuatro skills de Codex: el recuento se hace fuera → `research.md`

Retro: documento o skill desmentido → ticket del kit: `sdd watch command` sale con 0 aunque la orden vigilada salga con 1, y el aviso del harness dio el gate por bueno
Retro: error que cazaría un chequeo → ticket del kit: `sdd capability merge` acepta en la pasada de coherencia un bloque «Capacidades» que `capability check` rechaza en el cierre
Retro: error que cazaría un chequeo → ticket del kit: nada avisa de que la fila sigue `⏳` en Next con la spec aprobada, si no se corrió `sdd id claim`

## 6. Adendas
