---
id: 20261203-134343-patch-0393-ledger-rulings-no-workspace
task: 0393
title: Patch — `sdd ledger rulings` falla sin workspace del plan
type: patch
solution: causa raíz
status: done
created: 2026-12-03
branch: patch/0393-ledger-rulings-no-workspace
commit: f899e949a
---

# Patch 0393 — `sdd ledger rulings` falla sin workspace del plan

Validación: agente, «Perfil delegate» — es una orden de la CLI que se mide entera con tests y su salida; `validation.mode: field` del proyecto.

## Capacidades

- Modificadas: `implementation` — «Los rulings del ledger se cosechan antes de borrar el workspace»: un fichero sin workspace de plan sale con 1 y lo dice

## 1. Síntoma

Ticket de la feature 0792 de document-manager §1: `sdd ledger rulings .temp/sdd/plan/progress.md` → `Sin rulings`, con 30 líneas `Ruling:` en ese ledger; las decisiones se copiaron a mano. Reproducido en esta rama el 2026-12-03: `node cli/bin/sdd.js ledger rulings ROADMAP.md` → `Sin rulings`, exit 0.

## 2. Causa raíz

`ledgerRulingsVerb` (`cli/src/tasks/verbs.ts:125-126`) llama a `existingWorkspace(plan)`, que devuelve `null` cuando ningún directorio candidato de `.temp/sdd/<slug>` tiene un `plan-path` que nombre ese fichero (`cli/src/tasks/workspace.ts:82-89`). El verbo convierte ese `null` en `[]` (`workspace === null ? [] : listRulings(workspace)`) y escribe `Sin rulings` con exit 0: no distingue «el plan no tiene workspace» de «el ledger no tiene rulings». Con `progress.md` el slug es `progress`, no hay `.temp/sdd/progress` y sale ese mismo `null`. El prefijo de fase no influye: `listRulings` (`cli/src/tasks/rulings.ts:24-26`) busca `Ruling:` con `includes`, y el test `rulings lists rulings…` ya cubre `Task 2: Ruling:` y `Final: Ruling:`. `existingWorkspace` no tiene otro llamador.

## 3. Fix

- **Fichero(s)**: `cli/src/tasks/verbs.ts`, `cli/test/tasks/rulings.test.ts`
- **Cambio**: con `existingWorkspace` a `null`, el verbo escribe por stderr `no hay workspace para el plan <plan>: pasa el plan.md con el que se abrió el workspace` y sale con 1; con workspace y sin rulings sigue `Sin rulings` y 0.
- **Decisiones**:
  - sin workspace, sale con código distinto de 0 y dice que no hay workspace para ese plan; con el `plan.md` de un workspace sin rulings, sigue `Sin rulings` — dev-lead (petición del patch y fila 0393)
  - el código es 1, no 2: el 2 lo da `UsageError` a un argumento mal formado, y esto es un fallo de la orden — sin el dev-lead; queda dentro de «distinto de 0»

## 4. Verificación

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `ledger rulings` con un fichero sin workspace → exit 1 y nombra el plan | ✅ RED antes del fix: `npx vitest run test/tasks/rulings.test.ts` → `expected +0 to be 1`, 1 failed / 6 passed; tras el fix, 7 passed (7). En el repo: `node cli/bin/sdd.js ledger rulings ROADMAP.md` → `No hay workspace para el plan ROADMAP.md: pasa el plan.md con el que se abrió el workspace`, exit 1 |
| 2 | `ledger rulings` con el `plan.md` de un workspace sin rulings → `Sin rulings`, exit 0 | ✅ verde antes y después del fix (control de no regresión) |
| 3 | `tsc --noEmit -p cli` | ✅ sin salida |
| 4 | El test frente a su copia RED (`git diff --no-index`) | ✅ idénticos |
| 5 | Smoke con la CLI real: `ledger rulings ROADMAP.md`; `sdd workspace` de un plan en el scratchpad y `ledger rulings` de ese plan, sin ledger y con `Task 1: Ruling: x — y — z` | ✅ `No hay workspace para el plan ROADMAP.md…`, exit 1 · `Sin rulings`, exit 0 · `Task 1: Ruling: x — y — z`, exit 0; workspace y plan borrados después |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 864/864 · cli:typecheck: corrió · cli:test: corrió 2829/2844 (15 skipped) · 3 min 45 s

Validación en campo: 2026-12-03 · `rulings.test.ts` 7/7 (RED → GREEN del caso sin workspace) · gate en verde · smoke 3/3 con la CLI real · el uso real lo valida el próximo cierre que coseche rulings

Revisión del patch (un revisor `sonnet`, effort medium; sin hallazgos importantes):

- `io.err` + `return 1` no es lo idiomático de la CLI, que lanza `Error` y deja a `reportFailure` (`main.ts`) escribirlo por stderr y devolver 1 — arreglado: el verbo lanza `Error`; tests 7/7 y el mismo mensaje con exit 1.
- `sddIn` cambia el cwd del proceso en vez de usar `sdd()` de `harness.ts` con spawn — rechazado: un test con spawn va a `*.slow.test.ts`, que el cierre borra (`operations.md`, «Camino crítico»); el `finally` restaura el cwd y vitest 5 corre el fichero en `forks`.
- con `--json` y sin workspace, stdout queda vacío en vez de `[]` — rechazado: el exit 1 lo avisa, y nadie en el repo lo parsea.
- la fila de `sdd-templates` no dice que sale con 1 sin workspace — rechazado: `sdd-archive` ya condiciona la llamada a que el workspace exista, y el mensaje de la orden basta (sin alargar skills, `CLAUDE.md` regla 6).

- Otros llamadores: `existingWorkspace` solo lo usa `ledgerRulingsVerb`; `sdd-archive` paso 2 lanza la orden solo «si el workspace todavía existe», así que el nuevo exit 1 no le rompe nada.

## 5. Tiempo (ligero)

- Estimación: 0,5 h + 0,08 h del gate de cierre (tope de 5 min, `operations.md`)
- Inicio: 2026-12-03T13:43Z
- Esfuerzo real: 0,32 h — reloj de la sesión 0,32 h desde 2026-12-03T13:43Z, sin 0 min de espera al dev-lead (0 esperas). Desviación −36 % frente a 0,5 h: sin esperas ni huecos que la expliquen; la causa raíz ya venía localizada en el triaje y el fix es de +5 −2 líneas en `verbs.ts`
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `implementation`

#### MODIFIED — Los rulings del ledger se cosechan antes de borrar el workspace

- GIVEN el ledger de un plan con `Task 2: Ruling: el umbral queda en 30 s — el plan decía 20 y el test tarda 24`, `Final: minor (deferred) nombre de variable poco claro en parse()` y `Final: Ruling: no se renombra Foo — fuera de alcance`
- WHEN el cierre ejecuta `node sdd.js ledger rulings <plan.md>`
- THEN escribe esas tres líneas en el orden del ledger y sale con 0
- AND sin ledger escribe `Sin rulings` y sale con 0
- AND con un fichero que no es el plan de ningún workspace (`progress.md`, `ROADMAP.md`) sale con 1 y dice que no hay workspace para ese plan, en vez de `Sin rulings`
- AND una fila de tabla del ledger (la del pre-flight) que contiene `Ruling:` no sale: solo cuentan las líneas que no empiezan por `|`
- AND un ruling de más de 120 columnas sale partido por palabras, cada continuación con dos espacios delante; con `--json`, entero
