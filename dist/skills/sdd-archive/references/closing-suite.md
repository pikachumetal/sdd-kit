# The suite of the close

Steps 2 and 6 of `sdd-archive`; the gate itself ran in `sdd-validate`, with its sha in the validation record. With E2E fields in `operations.md` §Testing («Flujos core», «Entorno de la suite»…), first read and follow [e2e-suite.md](e2e-suite.md).

## With «Camino crítico»

Here, in step 2, before the closing commit:

1. «Tests de feature» once; a red is a fix pass.
2. The check; decide by prefix, not exit code. Stop and name it, deleting nothing, on `sin-base:`, a prefix other than `fuera:`, `ya-en-base:`, `lista-tocada:`, `fila-nueva:` or `freno-modificado:`, a non-zero exit with no known prefix, a `cubre` suite missing from «Suites», or `critical-path.md` missing or empty («`Camino crítico` declarado sin `critical-path.md`: no borro nada.»).
3. Approved rows missing from the list: whole in the ✋ of the opening commit's spec, approved by the dev-lead (a delegation, in any wording, or the agent approves none), or with `aprobada: «…»`, never a «decide tú», in an amendment or `patch.md` §4. Add each to its table, taking level, evidence and `Test` from the final test and the check, nothing else changed; then, in its own call before any deletion, rerun the check: still `fuera:`, fix the name once; again, stop and name it. A path or criterion changed later without that mark, or a test that may no longer prove the path, isn't approved. Never write or ask for any other row: step 4 deletes its test.
4. Delete only `fuera:` tests of `integración` or `E2E` suites, finding each file in `git diff --name-only <merge-base>` by its path's end (two matches: stop, name both); remove that test (the file, if empty). In the closing commit, with the «Tests de feature» line.
5. The suite on the deleted tree: non-zero is red. A fix pass restarts at 1.

## What runs

A branch that only touches `.docs/` or `*.md` runs nothing. Otherwise each suite of «Suites» with level `unitario` or `pendiente` (a suite without a level counts as `pendiente`) runs whole, with its command, before the gate, unless its command is the gate's or one of the tasks the gate runs.
If the branch touches a file of «Sin filtro» —without the field, the list of «Running a gate» of `sdd-verify`: manifests, lockfiles, `.moon/**` and build and runner configs—, run the gate without `--affected`, every task of the line with `(sin filtro: cambia el build)`. After a red, «Running a gate» of `sdd-verify`.

Each run is recorded with the `Gate:` line of `sdd-verify`, one entry per task, `<tarea>: saltada (<porqué>)` too: it names every command that ran before the arrow: `` Gate: `<suite unitaria>` · `<gate>` → <suite>: corrió <N>/<M> · <tarea>: corrió <N>/<M> (sin filtro: cambia el build) ``.

## After the sync merge

- **What the base brought**: nothing runs if the base only brought `.docs/` or `*.md` and you resolved no conflict (`git diff --quiet <sha> HEAD -- . ':!.docs' ':!*.md'` holds). Otherwise the unit suites run whole, as above, and the gate runs where it crosses the branch, also for a file of «Sin filtro» from the base: before running, compare each task's inputs (`moon task <name>`, or the gate's own) with `git diff --name-only` from `<merge.into>` (the branch) and from `<sha of the closing gate's run>` (the base), and run only the tasks both select. Any other goes in the line as `saltada (solo la toca la base)`, or `saltada (la base no toca sus inputs)` if the base didn't touch its inputs. A gate that doesn't filter runs whole. With «Camino crítico» and code from the base, rerun the check here, deleting nothing.
- The merge carries `--verified-at` with the sha of that run, or of the closing gate's run if nothing ran. That sha, here and in the final message, is the closing commit's when step 5 squashed it in; never the last task's.

The final message (after the sync merge, if any): «La base trae `<cuántos>` tests fuera de la lista (`ya-en-base:`): `<test>`[, …]. Recomiendo un patch que los borre; decide el dev-lead.» (ten at most), and the `lista-tocada:`, `fila-nueva:` and `freno-modificado:` lines, except those step 3 caused; no debt row. One line each: «Añadida a `critical-path.md`: `<test>`[, antes `<nombre aprobado>`].»; and, for a deleted test the spec doesn't mark «de feature», «Borrado `<test>`, sin fila aprobada; está en `<sha>`.», a commit with the test, ancestor of the closing one, or «no queda en ningún commit».

## In the walkthrough

«4.1 Builds» gives the `Gate:` line of the closing gate's run, its duration, configuration and sha, or «sobre el commit de cierre» if step 5 squashes that sha. A run after the sync merge goes in the final message.
