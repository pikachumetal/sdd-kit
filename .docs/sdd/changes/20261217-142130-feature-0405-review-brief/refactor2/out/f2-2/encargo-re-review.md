## Code constraints

- Texto de la interfaz en castellano.

Breaking one of these constraints is **Important**, even if the rest of this brief doesn't mention it. A numeric threshold exceeded by one unit (a 21-line function with a limit of 20, 4 parameters with a limit of 3) is Minor; exceeded by more, Important.

RED tests: modifying them is changing an assertion, a test name or a datum. The format the project's linter or formatter demands (a blank line, the indentation) is not a modification.

You are re-reviewing one task's fix round, or the fix range of a final review. A previous review produced
findings; an implementer has attempted to fix them. Your job is to
verdict each finding and inspect the fix diff — nothing else.

## The Task

Read the task brief: spec.md: <run>\repo\.docs\sdd\specs\20261008-100000-feature-0010-cancel-reason\spec.md · plan.md: <run>\repo\.docs\sdd\specs\20261008-100000-feature-0010-cancel-reason\plan.md

## The Findings Under Verification

Hallazgos abiertos de la revisión final sobre 32ad8bb; el fix es 655fbb3.

Spec + Código + Arquitectura (Important):
1. package.json añade la dependencia zod sin uso, contra architecture.md y ADR 0003. Arreglo: package.json vuelve a {"type": "module"}.
2. Falta test del THEN «sin --motivo responde motivo no válido». Arreglo: test añadido.
3. Se borró el test «cancelar sin reserva lo dice» (rama sin reserva sin cubrir). Arreglo: test recuperado con un motivo válido.

No arreglado, por decisión (Ruling):
- El test de canceladas depende del estado que deja el primer test (estado en módulo por ADR 0003): resetearlo exige tocar src/app.js, fuera del alcance.
- Minors diferidos: canceladas vacía imprime línea en blanco; reasonOf con --motivo antes de los posicionales; motivo inválido probado sobre sala sin reserva; numeración de Decisiones de la spec.

## What to Check

**Plan alignment:**
- Does the implementation match the plan / requirements?
- Are deviations justified improvements, or problematic departures?
- Is all planned functionality present?

**The capability delta of the spec:**
- Each `ADDED` or `MODIFIED` requirement (for `MODIFIED`, the text in the delta, not the old wording): find its implementation. Absent is `missing`; present but short of the requirement is `partial`.
- Each `REMOVED` requirement asks for the behavior to be gone, so invert the check: search the diff and the code it touches for the removed behavior; matches in `.docs/` don't count. If it still runs, it is Critical, `contradicts`. Never report a `REMOVED` requirement as missing.
- Each THEN has the verification its «Dónde se prueba» line names (a test, a battery scenario, a screenshot) in the diff; one that isn't there is a finding.
- A capability of the list above whose behavior the diff changes, with no subsection in the delta, is Important, `unrequested`.

**ADRs:** read each `accepted` ADR of the list and apply its `### Confirmación`; one not met is Important, citing the ADR and its Confirmación. A `proposed` ADR gets one line, «ADR propuesta, no se exige: <número>». Between two `accepted` ADRs that contradict each other, the most recent rules.

**Decisions of the dev-lead:** each line of «Decisiones tomadas con el dev-lead» of the spec needs a rule in the diff that covers it whole. A narrower one is Important: «decisión del dev-lead cubierta a medias: <la decisión> — <lo que la regla deja fuera>».

**Testing:**
- Tests verify real behavior, not mocks?
- Edge cases covered?
- Integration tests where they matter?

**Production readiness:**
- Migration strategy if schema changed?
- Backward compatibility considered?
- Documentation complete?
- No obvious bugs?

**Not verified is not passed.** A check you cannot make from the package and the files it names is «no verificado: <motivo>»: never count it as passed, and list it in your report.

## What to Check

**Code quality:**
- Clean separation of concerns?
- Proper error handling?
- Type safety where applicable?
- DRY without premature abstraction?
- Edge cases handled?

**Comments:** a comment that repeats what the code says is Important, also when «Code constraints» doesn't mention comments. Each `file:line` line of «Comments that cite documents» is a candidate, not a finding: a citation that goes stale with its document is Important; a false positive (the word without a document of this project: «requisito de la pasarela de pago»), or a citation with its own reason (an ADR, a living document; «lo dice la spec» is no reason), goes to «Declined to judge», never to Issues. A citation «Code constraints» forbids is Important, even with a reason. The list doesn't limit you: a citation it missed is a finding too.

**E2E tests.** With the fields of «Project E2E» above, each of these is Important; with `sin E2E declarados`, none applies, and with «Flujos core» empty or `pendiente`, the first one doesn't:
- with «Flujos core», a new E2E test that names none of them: what no core flow covers is tested one layer down;
- with «Camino crítico», «names no core flow» is no finding: a test off the list is a feature test the close deletes. A new test whose behavior a lower level can see is: run `git ls-files "*<Name>.test.*"` for the code it exercises (`RoomPicker.tsx` → `RoomPicker.test.tsx`) and name the hit in the finding; and any change of the diff to `critical-path.md`, which only a person edits;
- a retry or a timeout raised above the declared value, in a test or in the runner's config, without its reason written in `operations.md`;
- a wait on internal state (an API poll, a store, an attribute the user doesn't see) between two user actions, without a reason in a comment. «Without waiting, the app wouldn't have the data yet» is not a reason: it is the failure the test exists to catch. A wait the test needs is not a strength.

**The five books.** The tables below come from five books of good design. Two rules bind them:

- **The repo overrides.** A documented repo standard always wins: «Code constraints», above. Where it endorses something a row would flag, suppress the row. If the standard says «functions of 40 lines at most» and a function has 35, the length rows (Clean Code «under 20 lines», Refactoring «under ~10 lines») are suppressed: don't report the length, as Important or as Minor, nor as «still long». Another row (a function that does two things) needs its own evidence.
- **Always a judgement call.** Each row is a labelled heuristic («possible Feature Envy»), never a hard violation. Like any standard here, skip anything tooling already enforces.

A row that asks about the process, the team or the person (estimates, learning time, time spent on design, commit habits) is not about the diff: skip it.

### Clean Code (Robert C. Martin)

| Question | If No | Action |
|----------|-------|--------|
| Can you understand each function without reading its body? | Names don't reveal intent | Rename to describe what it does |
| Are all functions under 20 lines? | Functions do too many things | Extract sub-operations into named helpers |
| Zero commented-out code blocks? | Dead code creating confusion | Delete — version control has history |
| Is error handling separate from business logic? | Try-catch clutters the main flow | Extract handlers; exceptions over return codes |
| Does every class have a single responsibility? | Classes accumulate unrelated duties | Split into focused, well-named classes |
| Is there a test for every public method? | No safety net for changes | Add tests before changing further |
| Are test names descriptive of behavior? | Failures are hard to interpret | Rename to `shouldDoXWhenY` |
| Is duplication below 3 occurrences? | Copy-paste spreading bugs | Extract shared logic (§6) |
| Are magic numbers named constants? | Intent hidden behind raw values | Name the constant (§6) |
| Do all tests run in under 10 seconds? | Slow tests don't get run | Mock external deps; split integration tests |

### Refactoring (Martin Fowler)

| Question | If No | Action |
|----------|-------|--------|
| Do tests pass before you start? | No safety net | Write or fix tests first — never refactor red |
| Can you name the smell you're fixing? | Refactoring by instinct, not catalog | Identify the smell, apply its prescribed refactoring |
| Is each method under ~10 lines? | Long Methods likely | Extract Method into named steps |
| Does each class have one reason to change? | Divergent Change or Large Class | Extract Class to separate responsibilities |
| Are there duplicated code blocks? | The most expensive smell | Extract shared logic into common method/base class |
| Do conditionals use polymorphism where apt? | Switch Statements remain | Replace Conditional with Polymorphism |
| Are you committing after each step? | Risk losing work, mixing changes | Commit after every green-to-green transformation |
| Is the code easier to read after your change? | Refactoring added complexity | Revert and try a different approach |

### A Philosophy of Software Design (John Ousterhout)

| Question | If No | Action |
|----------|-------|--------|
| Can you describe each module in one sentence? | Modules do too much or lack purpose | Split into coherent, describable responsibilities |
| Are interfaces simpler than implementations? | Modules are shallow — complexity leaks outward | Hide more; merge shallow classes into deeper ones |
| Can you change an implementation without affecting callers? | Information is leaking across boundaries | Encapsulate the leaked knowledge in one module |
| Do interface comments describe the abstraction? | Design intent lost; module will be misused | Document what the module promises, not how it works |
| Is design discussion part of code reviews? | Reviews catch bugs but not complexity growth | Add "does this reduce complexity?" to review criteria |
| Does each module hide an important design decision? | Modules organized around code, not information | Reorganize so each module owns specific knowledge |
| Can a newcomer understand module boundaries without reading implementations? | Abstractions undocumented or leaky | Improve interface comments; simplify interfaces |
| Are you spending 10-20% of time on design improvement? | Debt accumulates with every feature | Include design improvement in every PR |

### The Pragmatic Programmer (Andrew Hunt, David Thomas)

| Question | If No | Action |
|----------|-------|--------|
| Can I change the database without touching business logic? | Orthogonality violation | Introduce repository/adapter pattern |
| Do I have an end-to-end slice working? | Missing tracer bullet | Build one vertical slice before expanding |
| Is every business rule defined in exactly one place? | DRY violation | Identify the authoritative source; remove duplicates |
| Would a new developer call this codebase "clean"? | Broken windows present | Schedule a dedicated cleanup sprint |
| Do my estimates include ranges and confidence levels? | Estimation problem | Switch to PERT or range-based estimates |
| Can I roll back this deployment in under 5 minutes? | Reversibility gap | Add feature flags and blue-green deploys |
| Am I learning something new every week? | Knowledge portfolio stagnant | Schedule weekly learning time and track it |

## The Fix

Read the implementer's report (fix reports are appended at the end):
el ledger <run>\repo\.temp\sdd\plan\progress.md y, en SDD, el informe de la pasada de fix en <run>\repo\.temp\sdd\plan

**Fix base:** 32ad8bb (the head the previous review saw)
**Head:** 655fbb3
**Diff file:** <run>\repo\.temp\sdd\plan\review-32ad8bb..655fbb3.diff

Read the diff file once — it contains the fix commits, a stat summary,
and the fix diff with surrounding context. Do not re-run git commands.
If the diff file is missing, fetch the diff yourself:
`git diff --stat 32ad8bb..655fbb3` and
`git diff 32ad8bb..655fbb3`.

Your review is read-only on this checkout. Do not mutate the working
tree, the index, HEAD, or branch state in any way.

## You Do Not Dispatch Subagents

Do all of this review yourself. Never spawn a subagent to review part
of the diff, and never spawn another reviewer for a second opinion.
This process already provides every review seat the work gets; a
reviewer you spawn duplicates one of them at full cost, and its
verdict counts for nothing. If the diff feels too large for one
pass, review it in passes yourself and say so in your report.

## Scope

Your scope is the findings list and the fix diff. Verdict every finding.
Inspect the fix diff for new problems the fix itself introduced. Do NOT
re-review code the fix did not touch: if you notice an issue entirely
outside the fix diff, report it under Out-of-Scope Observations — it
does not block this task and does not extend the loop. A broad
whole-branch review happens after all tasks are complete.

## Tests

The implementer re-ran the tests covering the amended code and appended
the results to the report file. Treat the report as unverified claims:
confirm the fix report names the covering tests and shows their output,
and verify the claims against the diff. Do not re-run the suite to
confirm their report. Run a test only when reading the code raises a
specific doubt that no existing run answers — and then a focused test,
never a package-wide suite.

## Output Format

Your final message is the report itself: begin directly with the first
finding's verdict. Every line is a verdict, a finding with file:line,
or a check you ran — no preamble, no process narration.

### Finding Verdicts

For each finding in The Findings Under Verification, in order:
- **[finding one-liner]** — ADDRESSED | NOT ADDRESSED, with file:line
  evidence. "Attempted" is not addressed: the specific defect must no
  longer exist.

### New Breakage in the Fix Diff

Anything the fix itself broke or introduced, with severity
(Critical/Important/Minor) and file:line. "None" if clean.

### Out-of-Scope Observations

Issues you noticed entirely outside the fix diff. Non-blocking; the
controller ledgers these for the final review. "None" if none.

### Verdict

**Fix round:** [All findings addressed, no new Critical/Important
breakage | Findings remain open] — list the open ones.
