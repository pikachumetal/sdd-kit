---
kit_version: 3.2.1
lane: feature
id: 20261221-141637-feature-0432-spec-axis-sonnet-md-lite
task: 0432
mode: lite
date: 2026-12-21
---

# Ticket para el kit — feature 0432: el A/B del eje Spec no sostiene sonnet; un delta condicionado se cuela en el merge

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: using-sdd, sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-rubber-duck, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, skills en Markdown y CLI en TypeScript), una persona
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-opus-5-5 (A/B, eje Spec, re-revisión), claude-sonnet-5-5 (A/B, review de spec, eje Código)
- Coste en reloj: 1,11 h frente a 3 h estimadas (-63 %)
- Coste en tokens: hilo 28.927.148; subagentes 14.442.883 en 10 despachos; sesión 18,11 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un delta condicionado a un resultado se fusiona igual

- **Qué pasó**: la spec llevaba el delta de `cli` bajo `## Delta de comportamiento *(solo si el A/B lo sostiene)*`. El A/B dio «no sostiene», pero `sdd capability merge` sobre una copia seguía devolviendo `cli.md: añadido «El eje Spec de una lite de Markdown y arnés va en sonnet»`. El cierre habría documentado en `cli.md` una conducta que la CLI no tiene. No lo vio el repaso de coherencia ni la review de spec: lo cazó el eje Spec de la revisión final, como Important.
- **Fuente**: `node dist/cli/bin/sdd.js capability merge --path <copia> --artifact <spec.md>` en PowerShell → `cli.md: añadido «El eje Spec de una lite de Markdown y arnés va en sonnet»`; tras quitar el bloque, `Sin delta que fusionar`. El parser busca `^### Capacidad:` y no lee el título de la sección (`cli/src/capabilities/sections.ts:128`, citado por el revisor). `walkthrough.md` §4.2 de la 0432.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, «Delta de comportamiento»; `cli/src/capabilities/sections.ts` (`deltaEntries`)
- **Por qué el kit no lo evitó**: la plantilla no tiene forma de condicionar un delta, y ni `capability check` ni `capability merge` avisan de un título de sección con una condición.
- **Coste**: una pasada de fix y la re-revisión única en opus (1.025.899 tokens, `sdd session tokens`, walkthrough §2)
- **Propuesta**: que la plantilla diga que un delta condicionado se escribe solo cuando la condición se cumple (en la spec va el requisito en prosa, fuera de `### Capacidad:`), o que `capability check` falle si `## Delta de comportamiento` lleva texto después del título.
- **Verificada**: sí — reproducido con `sdd capability merge` sobre una copia, en PowerShell
- **Criterio de aceptación**: GIVEN una spec con `## Delta de comportamiento *(solo si X)*` y un `### Capacidad:` debajo WHEN corre `sdd capability check --artifact <spec.md>` THEN avisa del delta condicionado antes del gate.

### 2. `sdd review brief` encarga el eje Código con un paquete sin ficheros

- **Qué pasó**: la rama solo tocaba `*.md` dentro de la carpeta de la feature, y el paquete de la revisión final salió con `## Files changed` y `## Diff` vacíos. Aun así, `sdd review brief` imprimió `encargo code: … · sdd-kit:effort-high + sonnet`, y `sdd-verify` manda despachar cada línea `encargo`. El revisor de Código respondió que no había código y que «conviene que el dispatcher lo omita cuando el diff no toca código ejecutable».
- **Fuente**: salida de `sdd review brief <spec.md>` sobre `fa30edf50`; `sdd session tokens` → «Final review — Code axis 0432 claude-sonnet-5-5 235.988 / 0 min»
- **Dónde en el kit**: `cli/src/review/briefs.ts` (`axesOf`); `skills/sdd-verify/SKILL.md`, «The axes»
- **Por qué el kit no lo evitó**: `axesOf` solo mira el modo y el eje Arquitectura, no si `diffFiles` está vacío.
- **Coste**: 235.988 tokens en sonnet (`sdd session tokens`, walkthrough §2)
- **Propuesta**: que `axesOf` no saque el eje Código con `diffFiles` vacío y que la CLI imprima por qué.
- **Verificada**: sí — contrastado con la salida de `sdd review brief` y con el paquete de 38 líneas
- **Criterio de aceptación**: GIVEN una lite cuyo diff, sin su carpeta de `changes/`, está vacío WHEN corre `sdd review brief <spec.md>` THEN imprime solo `encargo spec` y una línea `eje Código: no sale (sin ficheros fuera de la carpeta)`.

### 3. Una regla medida que se mueve solo si se cumple una condición no tiene forma válida

- **Qué pasó**: la spec movía la regla f1 de `sdd-verify` solo si el A/B lo sostenía. Con el destino `sustituida por … — RED y GREEN <walkthrough.md>`, el pre-commit de la apertura falló porque `measured-rules.test.ts` daba la regla por salida de su origen sin evidencia: «la regla salió de su origen y su evidencia no existe». Saqué la fila con un ruling hasta que el A/B lo sostuviera.
- **Fuente**: `moon run cli:test` en el pre-commit de la apertura → `measured-rules.test.ts > every open spec of the repo keeps its measured rules`, con ese mensaje; ledger, Task 1, primer ruling (walkthrough §3)
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, «Reglas medidas que se mueven»; `cli/test/kit/measured-rules.test.ts`
- **Por qué el kit no lo evitó**: la Procedencia de f1 es una descripción («los ejes, su modelo…»), no un literal de `SKILL.md`, así que el test la da siempre por salida de su origen. Y ninguna de las cuatro formas de destino admite «si se cumple».
- **Coste**: un pre-commit rojo y un ruling, ~5 min (sin respaldo)
- **Propuesta**: que una fila cuya Procedencia no es literal se compruebe por la evidencia solo cuando la rama edita su Origen.
- **Verificada**: sí — reproducido con `npx vitest run test/kit/measured-rules.test.ts` en `cli/`, en PowerShell
- **Criterio de aceptación**: GIVEN una spec abierta con una fila de f1 con destino `sustituida por` y una evidencia que aún no existe, y la rama sin tocar `skills/sdd-verify/SKILL.md` WHEN corre `measured-rules.test.ts` THEN pasa.

## Lo que hice por iniciativa propia

- Paré el A/B en la lite que ya fijaba el veredicto: con «no sostiene» en la 0395, la 0444 no podía cambiar el resultado. Como era un desvío del Scope, paré a preguntar, y el dev-lead lo aprobó; ahorró ~4 $. Funcionó: la regla del veredicto («sonnet cubre cada Important en todas las lites») ya permite parar antes.
- Cada emparejamiento cita la línea literal de los dos informes. El eje Spec de la revisión final pudo comprobarlos sin releer los informes.

## Funcionó, no tocar

- La review de spec en sonnet cazó los bordes del predicado (diff vacío, `.json`) y que el control `f1` pasaba sin la conducta.
- El paso de `sdd-implement` sobre desvíos paró el recorte del A/B antes de commitearlo.
- `sdd review brief --base <ref>` dentro de un worktree desanclado en un sha antiguo generó el encargo de hoy para lites ya cerradas, sin tocar nada del repo.

## Menores

- `git worktree add` de un sha antiguo dentro del scratchpad de la sesión falla por la longitud de las rutas (`unable to stat just-written file …`); lo puse como hermano del repo. Es el segundo caso tras `RUNS_DIR` del ticket de la 0411 — no localizado (choca con «temporales solo en el scratchpad»)
- `sdd roadmap check ROADMAP.md` y `--path .` fallan; funciona con `--path .docs/sdd`, que hay que leer en `moon.yml`. Es el segundo caso de argumentos de `sdd roadmap` tras el `sort` del ticket de la 0411 — `cli/` (`sdd roadmap`)
- La línea base corrió `kit:test-headless` a la vez que el `cli:test` del pre-commit, y `run.test.ts` («lanza, cuenta e informa con un sujeto en node») agotó sus 30 s. Solo, salió verde — `skills/sdd-worktrees/SKILL.md`, paso 3
- `sdd spec words` rechazó una fila «Topes de palabras» con la medida en prosa (`2470 / 2586 (dist/…)`): «sin tope en «Medido / tope»» — `skills/sdd-templates/templates/spec-template.md`, «Topes de palabras»
