---
name: sdd-validate
description: Use when sdd-implement has finished its last task, or a patch its fix — «las tasks están acabadas», «valídala» — to run the closing gate, walk the dev's script, run the final review and take the dev's validation before sdd-archive. Not the entry of a change (that is sdd-propose), and not the review's briefs and evidence rules (that is sdd-verify).
---

# sdd-validate

## Overview

Write everything the user reads in the language of their message —announcements, notes between tool calls, after a failed one too—, also while the reference you follow is in English.
**Phase notice** — every time you move to another step or phase, your message opens with a plain line: `Ahora: <qué haces, dicho sin número de paso>. Queda: <lo que falta hasta la próxima parada del usuario>, ~<minutos>`, and `, ~<dólares>` if the step launches subagents or subjects; a counter («van 7 de 15») doesn't replace it.

## Order

**Before step 1**, in a feature or spike with no `Revisión final:` line in `tasks.md`: do the «Verificación visual» yourself and open the review session, which runs steps 1–3, not you: `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" review session --plan <plan; in lite, spec.md> --model <your model id>` through `watch command --` in the background. Exit 3: follow its brief. Exit 0: finish what it hands back, then step 4. Exit 1: steps 1–3 here, ledgering `Final: revisión en el hilo — <its reason>`. Both from `tasks.md`. In `delegate`, a `Política de modelos:` line in the approved spec's ✋ that names the axes is the confirmation a user instruction asks before parallelizing: open the session, or dispatch the axes, without asking again (two of two stopped here: `tests/sdd-propose-0185-green.md`, `tests/sdd-validate-0404-green.md`).

1. **The closing gate**, once («Running a gate» of `sdd-verify`).
2. **The script, walked by you**: every step of the dev's script, as the person will walk it, with the project's own means. A failing step goes to the turn below.
3. **The final review** of the axes: invoke `sdd-verify` with `Skill` and follow its «Closing the review».
4. **The dev's validation**, per its mode: first thing, read [validation-modes.md](references/validation-modes.md); with `manual`, the script you present is one you have walked ([dev-validation.md](references/dev-validation.md)).
5. **The record** in the draft walkthrough (in a patch, `patch.md` §4), then `sdd-archive` without asking (features through `sdd-implement-native`'s «Finish»): `delegate` merges by the complete `merge` block.

A patch, and a hotfix, has no final review: 1, 2, 4, 5. A spike: 1 when a committed file outside its `changes/` folder changed since the `merge-base`; 2 checks each objective's row of `research.md` against its evidence, with no script; 3 has the Spec axis alone; 5 goes in the draft walkthrough, never `tasks.md`.

## A failure goes back to `sdd-implement`

A failure of the script, of the final review or of the dev goes back to `sdd-implement` at once, as a new task at the end of the plan, with its test (RED, then GREEN); you return here when it commits. Each turn runs only what the fix touches: its tests; the gate with `--base <sha of the last green>` («Running a gate», point 3, of `sdd-verify`), whole if the fix touches a file of «Sin filtro»; the script steps it touches; and, if the turn comes after the final review, one review of its diff by `sdd-kit:effort-high` + `sonnet` (in a patch, the reviewer of `patch.md` §4), recorded as `Re-revisión:`, with its model, in `tasks.md` if none went out, whose open findings go to ✋ as `sin revisar: <sha>`. Before the final review, the final review covers the turn. In a spike, its task carries «Evidencia», its turn runs step 1's gate and rechecks the rows it touches, and what fails is a row that doesn't hold: an objective without its row, a `no medido` you can measure, an endurance table under 10 runs or without the worst load, a recommendation resting on an unmeasured row; `no cumple` and `no medido con una persona` are results.

## Closing drafts

**Every dispatch** and slow verification gets its silence watch: `node "${CLAUDE_PLUGIN_ROOT}/cli/bin/sdd.js" watch subagent --description "<its description>"` in the background, or `watch command -- <the command…>`; its warning, in [Silence watch](../sdd-propose/references/control-profiles.md#silence-watch).

## Red flags — STOP

- You're about to invoke `sdd-archive` without a line of validation in the draft walkthrough (in a patch, `patch.md` §4).
- You're about to present a script with a step you haven't walked, or to fix a failure here instead of in `sdd-implement`.

| Excuse | Reality |
| --- | --- |
| "The user is away: I close and they validate later" | A validation not recorded stays here; a deferred one is recorded as `Validación diferida:` with its trigger. |
