# Review brief — mandatory header

The briefs of **each axis of the final review**, of its **fix pass** in SDD and of its **re-review** start like this, before the axis brief ([`sdd-verify`](../SKILL.md), «Final review»). Those of the task reviewer and the re-reviewer already carry it inside: [task-reviewer-prompt.md](../../sdd-implement-subagent/task-reviewer-prompt.md) and [re-review-prompt.md](../../sdd-implement-subagent/re-review-prompt.md) of `sdd-implement-subagent`.

```markdown
## Code constraints

<literal copy of the «De código» block of plan.md's Restricciones globales, the code quality article included; in lite mode, without a plan: the constitution's code quality article, literal>

Breaking one of these constraints is **Important**, even if the template below doesn't mention it. A numeric threshold exceeded by one unit (a 21-line function with a limit of 20, 4 parameters with a limit of 3) is Minor; exceeded by more, Important.

RED tests: modifying them is changing an assertion, a test name or a datum. The format the project's linter or formatter demands (a blank line, the indentation) is not a modification.

---

<el encargo del eje a partir de aquí>
```

No block travels other than «De código». The «De proceso» one (model policy, execution method, commit attribution) is for whoever dispatches: superpowers' `task-reviewer-prompt.md` keeps that slot for what the spec demands, «not process rules», and a reviewer who reads them audits them. With the whole block and «every breach is Important», 2 of 2 reviewers returned «Needs fixes» on a correct diff.

## Final reviewer («Revisor final»)

Each axis is dispatched with the type and model that `sdd review brief` prints for it, those of the «Final review» table of `sdd-verify`, also in Native, where the thread dispatches them. Like every dispatch, it carries its silence watch, also in the re-review: [Silence watch](../../sdd-propose/references/control-profiles.md#silence-watch).

The thread keeps working and committing while the axes review. That is why `sdd review brief` puts them in a worktree detached at the sha they review, `review-<id>-<sha corto>`, next to the repo's other worktrees, and builds the package there; the brief names it as their only directory and forbids later branches or commits. When every axis has returned, the thread runs the `al volver:` line the command printed (Windows: a busy folder can stay after git unregisters it; remove the folder). The re-review of a range `<a>..<b>` is anchored the same way, at `<b>`.

The package goes from the merge-base with the integration branch (`merge.into`, or `--base <ref>`), computed at review time: a merge of the base midway doesn't bring other features' work. With a remote, `git fetch` first. Deleted files go by name only: with them, the reviewer's first `Read` failed on size (its field ticket, §3). It leaves out `red/`, `green/` and `out/` under `.docs/sdd/changes/`, what `.gitattributes` marks `linguist-generated`, and the feature's folder, whose spec and plan reach the Spec axis by their path; in a spike, only the `.md` at its root, so its scripts are reviewed. A project whose `operations.md` declares other evidence folders marks them `linguist-generated`.

After the header and before the axis brief:

```markdown
## How to review

Read the review package `<path of the package the recipe prints>` in 400-line chunks with `offset` and `limit`: it has the commits, the summary, the deleted files by name and the diff of the rest of the branch, without the spec's folder. Don't redo the diff with git. Don't run the suite, the build or the lint: the task reports bring the test evidence, and the main thread runs the whole suite. If you think a heavy verification is missing, recommend it in your report.
```

With the header and without this section, 2 of 2 final reviewers redid the diff and ran the suite and the lint.

In the Spec axis brief, if the plan has `## Review Focus`, this section goes after «How to review»:

```markdown
## Review Focus

<literal copy of the plan's `## Review Focus` section: all its lines, whole>

Check each line on purpose: the input, the expected behavior and the test or verification that pins it. A line without a named test or verification, or whose code doesn't give that behavior, is a finding.
```

It is what superpowers' `executing-plans` asked for («the plan's Review Focus section verbatim»), and pointing at the plan isn't enough: with the pointer («the plan has a Review Focus section, check it»), 1 of 2 briefs on Opus went out without its lines.

## Implementer brief

It lives in [implementer-prompt.md](../../sdd-implement-subagent/implementer-prompt.md) of `sdd-implement-subagent`, with the same «Code constraints» section and, besides, the contract of the RED tests, the task's «Verificación» and the implementer's rules.
