## Features

| Feature | Lectura: ficheros | Lectura: palabras | Evidencia: ficheros | Evidencia: palabras |
| --- | --- | --- | --- | --- |
| 20261130-130153-feature-0345-measured-rule-table | 4 | 12466 | 14 | 20576 |
| 20261130-115945-feature-0375-auto-ticket-on-deviated-close | 4 | 9165 | 170 | 37713 |
| 20261127-130616-feature-0372-gate-once-on-moving-base | 4 | 9999 | 71 | 13749 |
| 20261127-120333-feature-0374-estimation-report | 4 | 11404 | 26 | 4400 |
| 20261126-161357-feature-0371-spike-close-writes-rows | 2 | 5516 | 84 | 16735 |
| 20261125-181327-feature-0370-doing-less-is-a-deviation | 4 | 9298 | 27 | 3767 |
| 20261125-181246-feature-0366-dry-run-runs-mold | 2 | 6168 | 0 | 0 |
| 20261125-181147-feature-0363-merge-rejects-shared-ids | 2 | 6292 | 0 | 0 |
| 20261125-155223-feature-0367-validate-no-stops-in-delegate | 4 | 8005 | 81 | 18934 |
| 20261125-113426-feature-0365-hotfix-spike-validate | 4 | 9707 | 79 | 14059 |
| **Mediana** | 4 | 9231.5 | 49 | 13904 |
| **Total** | 34 | 88020 | 552 | 129933 |

## Lectura por documento

| Documento | Features que lo tienen | Palabras: mediana | Palabras: total |
| --- | --- | --- | --- |
| `plan.md` | 7 | 2683 | 20341 |
| `spec.md` | 10 | 4465.5 | 45935 |
| `tasks.md` | 7 | 740 | 5302 |
| `walkthrough.md` | 10 | 1640 | 16442 |

## OpenSpec, para comparar

Repo `Fission-AI/OpenSpec` en `d0ee4513`. Estado vivo (`openspec/specs/`): 47 capacidades, 59912 palabras.

Sus diez últimos cambios archivados, todos sus `.md` (propuesta, diseño, tareas y deltas):

| Cambio | Ficheros | Palabras |
| --- | --- | --- |
| 2026-11-27-add-lifecycle-actions | 4 | 2270 |
| 2026-11-27-add-create-archive-lifecycle-checkpoints | 7 | 1586 |
| 2026-11-27-add-apply-lifecycle-checkpoints | 4 | 793 |
| 2026-10-19-warn-on-purpose-placeholder | 4 | 3803 |
| 2026-10-19-suppress-telemetry-notice-in-json | 3 | 603 |
| 2026-10-19-spec-diffs | 4 | 3622 |
| 2026-10-19-rename-bob-to-ibm-bob | 3 | 234 |
| 2026-10-19-make-codex-skills-only | 7 | 5575 |
| 2026-10-19-graceful-status-no-changes | 4 | 1060 |
| 2026-10-19-fix-windows-archive-claim-release | 3 | 524 |
| **Mediana** | 4 | 1323 |
| **Total** | 43 | 20070 |

## Documentos de anclaje

Desde `8131f2705` hasta `092623c68`.

| Documento | Palabras antes | Palabras después | Diferencia |
| --- | --- | --- | --- |
| `.docs/sdd/capabilities/agent-writing.md` | 221 | 465 | 244 |
| `.docs/sdd/capabilities/archive.md` | 3903 | 3898 | -5 |
| `.docs/sdd/capabilities/capabilities.md` | 3517 | 3517 | 0 |
| `.docs/sdd/capabilities/capability-merge.md` | 1682 | 1682 | 0 |
| `.docs/sdd/capabilities/cli-tasks.md` | 1985 | 1985 | 0 |
| `.docs/sdd/capabilities/cli.md` | 4082 | 4086 | 4 |
| `.docs/sdd/capabilities/closing-merge.md` | 3832 | 4210 | 378 |
| `.docs/sdd/capabilities/closing-suite.md` | 1949 | 2017 | 68 |
| `.docs/sdd/capabilities/commit-history.md` | 870 | 870 | 0 |
| `.docs/sdd/capabilities/configuration.md` | 1135 | 1135 | 0 |
| `.docs/sdd/capabilities/control-profiles.md` | 4807 | 4807 | 0 |
| `.docs/sdd/capabilities/decisions.md` | 920 | 920 | 0 |
| `.docs/sdd/capabilities/e2e-testing.md` | 954 | 954 | 0 |
| `.docs/sdd/capabilities/estimation.md` | 4715 | 6030 | 1315 |
| `.docs/sdd/capabilities/explaining.md` | 843 | 843 | 0 |
| `.docs/sdd/capabilities/feature-flow.md` | 5735 | 5757 | 22 |
| `.docs/sdd/capabilities/feature-ids.md` | 3581 | 3629 | 48 |
| `.docs/sdd/capabilities/frontend-verification.md` | 1118 | 1118 | 0 |
| `.docs/sdd/capabilities/implementation.md` | 4305 | 4327 | 22 |
| `.docs/sdd/capabilities/interviewing.md` | 1996 | 1996 | 0 |
| `.docs/sdd/capabilities/kit-copies.md` | 2454 | 2454 | 0 |
| `.docs/sdd/capabilities/kit-distribution.md` | 3046 | 3046 | 0 |
| `.docs/sdd/capabilities/kit-feedback.md` | 1108 | 1342 | 234 |
| `.docs/sdd/capabilities/merge-records.md` | 1670 | 1670 | 0 |
| `.docs/sdd/capabilities/migration-v3.md` | 3708 | 3708 | 0 |
| `.docs/sdd/capabilities/migration.md` | 4196 | 4196 | 0 |
| `.docs/sdd/capabilities/onboarding.md` | 3363 | 3363 | 0 |
| `.docs/sdd/capabilities/planning.md` | 3289 | 3289 | 0 |
| `.docs/sdd/capabilities/project-retro.md` | 716 | 813 | 97 |
| `.docs/sdd/capabilities/release-flow.md` | 2697 | 2697 | 0 |
| `.docs/sdd/capabilities/roadmap.md` | 4906 | 4906 | 0 |
| `.docs/sdd/capabilities/routing.md` | 4323 | 4323 | 0 |
| `.docs/sdd/capabilities/silence-watch.md` | 981 | 981 | 0 |
| `.docs/sdd/capabilities/spec-review.md` | 1211 | 1378 | 167 |
| `.docs/sdd/capabilities/spike.md` | 343 | 478 | 135 |
| `.docs/sdd/capabilities/stable-branch.md` | 670 | 670 | 0 |
| `.docs/sdd/capabilities/validation.md` | 754 | 1302 | 548 |
| `.docs/sdd/capabilities/verification.md` | 4109 | 4121 | 12 |
| `.docs/sdd/steering/architecture.md` | 4863 | 4863 | 0 |
| `.docs/sdd/steering/constitution.md` | 2258 | 2249 | -9 |
| `.docs/sdd/steering/debt.md` | 9873 | 10229 | 356 |
| `.docs/sdd/steering/estimation-log.md` | 8396 | 8737 | 341 |
| `.docs/sdd/steering/estimation.md` | 1309 | 1309 | 0 |
| `.docs/sdd/steering/operations.md` | 20757 | 20781 | 24 |
| `PRODUCT.md` | 1795 | 1795 | 0 |
| `ROADMAP.md` | 4135 | 5065 | 930 |
| **Total** | 149080 | 154011 | 4931 |
