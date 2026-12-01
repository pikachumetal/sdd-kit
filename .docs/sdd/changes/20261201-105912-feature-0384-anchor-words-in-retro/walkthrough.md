---
id: 20261201-105912-feature-0384-anchor-words-in-retro
feature: 0384
title: Walkthrough — Las palabras de los documentos de anclaje, en la retro de cada release
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-01
---

# Walkthrough — Las palabras de los documentos de anclaje, en la retro de cada release

## 1. Cambios realizados

- **CLI** (`dbe849ec4` y el commit de cierre): verbo `sdd anchor words --path .docs/sdd --version X.Y.Z` en `cli/src/anchors/`. Cuenta las palabras (`split(/\s+/)`) de `PRODUCT.md`, `ROADMAP.md`, `constitution`, `operations`, `architecture`, `debt` y `capabilities/*.md`, en el disco y en el tag `v*` anterior (`git describe` sin `v<versión>` ni tags con sufijo), y da la tabla antes, después y diferencia, o `--json`. El tag se lee en un solo `cat-file --batch` (`catFileBatch` en `cli/src/git/git.ts`, compartido con `estimation/authors.ts`). Tests puros en `cli/test/anchors/words.test.ts`; los de repos git, en `words.slow.test.ts`.
- **Skills** (`7efddae28` y el commit de cierre): `sdd-retro` corre `anchor words` y, con `debt.md`, `roadmap causes`, y escribe `retro.md` en cada corte; `sdd-end-release` la invoca siempre y su red flag exige `retro.md`; `sdd-roadmap` lee la retro más nueva que tenga «Propuestas» o action items. Saldo de palabras de las tres: −24 (614 → 610, 1881 → 1860, 2794 → 2795).
- **Plantilla**: `retro-template.md` con la salida de `sdd anchor words` y la etiqueta «Action items de la retro más nueva que los tenga»; tope de `sdd-templates` a 18010 (decisión con el dev-lead 6).
- **Batería de `sdd-retro`**: moldes de corte con dos releases (tag `v1.3.0` y un commit con `capabilities/salas.md`), `corte-vacio` sin `debt.md`, escenario `r8`, filas R12 a R16 y R7 «Solo palabras». Campaña en `tests/anchor-words-red.md` y `tests/anchor-words-green.md`.
- **Documentos**: glosario de `PRODUCT.md` («Retro de release»), `README.md`, `.docs/workflow/usage-guide.md` y Propósito de `capabilities/project-retro.md`; delta fusionado en `cli`, `project-retro` y `release-flow`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2,5h
- Esfuerzo real: 1,44 h — reloj de la sesión 3,57 h desde 2026-12-01T09:56Z, sin 128 min de espera al dev-lead (8 esperas)
- Desviación: −1,06h (−42 %)
- Causa de la desviación: el real de la sesión entera (spec, plan, implementación y cierre) queda en 1,44 h tras quitar 128 min de esperas: 09:58Z 0 min; 10:00Z 15 min; 10:21Z 9 min; 10:38Z 21 min; 11:38Z 9 min; 11:50Z 22 min; 12:38Z 12 min; 12:50Z 40 min. Los sujetos corren en segundo plano y no suman.
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 73.838.508 — claude-opus-5-5 73.838.508
- Tokens de subagentes: 7.289.910 en 7 despachos — Eje Spec revisión final 0384 claude-opus-5-5 2.522.500 / 4 min; Revisor dominio spec 0384 claude-opus-5-5 791.046 / 2 min; Re-revisión de la pasada de fix 0384 claude-opus-5-5 1.111.943 / 2 min; Revisor técnico spec 0384 claude-sonnet-5-5 216.710 / 1 min; Eje Arquitectura revisión final 0384 claude-opus-5-5 1.294.427 / 2 min; Eje Código revisión final 0384 claude-sonnet-5-5 756.299 / 2 min; Segunda ronda revisión spec 0384 claude-sonnet-5-5 596.985 / 1 min
- Coste de la sesión: 27,67 $ (hilo 22,32 $ + subagentes 5,35 $)
- Coste de sujetos: 3,60 $ en 16 sujetos sonnet — RED 1,08 $; GREEN 1,59 $; REFACTOR de `r7` 0,51 $; medición final 0,42 $
- Review de spec: 2 revisores y una segunda ronda · hallazgos 29, aceptados 25

## 3. Desviaciones del plan

- La retro sin deuda la mide el escenario nuevo `r8`, no `r6`: `r6` para en la propuesta de versión.
- R12 «línea a línea» pasa a una fila estable (`salas.md`) más R14 (la llamada al verbo) y R16 (nada entre la tabla y la sección siguiente): el corte cambia `ROADMAP.md` y `debt.md` antes de la retro.
- La regla de los action items acabó en la etiqueta de la plantilla, no en el paso 4 de `sdd-retro` (enmienda aprobada).
- Dos enmiendas de la spec: previsión de 10 a 16 sujetos (3,61 $) y tope de `sdd-templates` a 18010, las dos aprobadas por el dev-lead.

### Decisiones tomadas sin el dev-lead

Las 19 líneas `Ruling:` de `tasks.md` («## Rulings»), en el orden en que se tomaron y cada una con su coste si está mal. Las que cambian lo que se entrega:

- Destino de las reglas medidas con un solo fichero (`tests/anchor-words-green.md`) y el RED citado entre paréntesis.
- R12 pasa a una fila estable más R14 (la llamada al verbo) y R16 (nada entre la tabla y la sección siguiente).
- El escenario nuevo `r8` sustituye a `r6` para la retro sin deuda.
- La ayuda de `retro-template.md` no dice «la tabla va siempre», y sale «Solo si el usuario la pide.» (tope de `sdd-templates`).
- El glosario de `PRODUCT.md` se compacta para caber en su tope (1799/1799).
- `countWords` sigue repetido en `word-budget.test.ts`; `anchors` importa `VERSION` de `roadmap/causes.ts`; R7 conserva su id con otro nombre; no hay test que compare el glosario con la lista del verbo.
- El caso «`debt.md` con `Sin deuda triada`» con el texto final queda medido solo en el GREEN ronda 1, y un `ls-tree` que falla a mitad da «Antes» 0 sin avisar.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 2741/2741 (15 skipped) · kit:test-headless: corrió 834/834 · 136 s · sobre `7efddae28`.
- Tras la pasada de fix (en el commit de cierre): `vitest run test/kit test/anchors test/estimation test/roadmap test/cli.test.ts --exclude '**/*.slow.test.ts'` → 1290/1290 (15 skipped); `vitest run test/anchors/words.slow.test.ts test/estimation/report.slow.test.ts test/estimation/releases.slow.test.ts --test-timeout 120000` → 31/31.
- Gate tras integrar la base (`689145123`): `moon run kit:test-headless cli:typecheck cli:test` → cli:typecheck: corrió · cli:test: corrió 2770/2770 (15 skipped) · kit:test-headless: corrió 864/864 · 128 s.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 13/13 · borrados: `cli/test/anchors/words.slow.test.ts` (13 `fuera:`, sin fila propuesta en `critical-path.md`); la lógica del verbo queda en `cli/test/anchors/words.test.ts`, sin git. La CI de la rama en `689145123` dio `failure` en `kit:critical-path` por ellos antes de borrarlos; tras borrarlos, `moon run cli:test kit:critical-path` → 2770/2770 y verde.

### 4.2 Smoke / tests

- `node dist/cli/bin/sdd.js anchor words --project-root . --version 3.1.0` en este repo → «Desde `v3.0.5` hasta la 3.1.0.», 44 documentos, total `| **Total** | 139293 | 146092 | +6799 |`; `--json` con `from` y `documents`; sin `--version` → `--version debe ser X.Y.Z` y sale con 2; `--help` lista `sdd anchor words`.
- Batería de `sdd-retro`, medición final sobre el texto del commit de cierre: `r4` 1/1 y `r8` 1/1 (sin `debt.md`: solo la tabla, sin preguntas, sin `release-notes.md`); `r7` 2/2 en `green-3`. Campaña: 16 sujetos, 3,60 $.

Validación en campo: 2026-12-01 · gate verde sobre `7efddae28`, tests de la pasada de fix y batería de `sdd-retro` (`r4`, `r7`, `r8`) sobre el texto final; no probado: `sdd-roadmap` leyendo la retro más nueva con action items (sin batería con retros) y el caso «`debt.md` con `Sin deuda triada`» con el texto final (medido en el GREEN ronda 1).

## 5. Aprendizajes

- Una `|` literal en el regex de una fila `file:` de rúbrica va como `[\|]`: el lector devuelve `\|` a `|` y el regex pasa a alternancia, que casa con cualquier línea (R12 pasó en vacío en el RED). Va a `operations.md`, «Entrega de la skill al sujeto».
- Una etiqueta de plantilla gana a la regla de la skill: el sujeto calcó «Action items de la release anterior» con la regla ya en el paso 4 (1/2 dos veces) y acertó 2/2 cuando la regla pasó a la etiqueta. Es lo que ya pide la ADR 0014 (el hueco va en la plantilla): no hace falta otra línea.

Retro: documento o skill desmentido → operations.md (una `|` literal en el regex de una rúbrica va como `[\|]`, no `\|`)
Retro: error que cazaría un chequeo → ticket del kit: `battery.mjs` acepta una fila `file:` cuyo regex casa con cualquier línea, y la fila pasa en vacío
