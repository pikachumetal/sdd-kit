# Contexto del hilo antes de implementar

Origen: `node .docs/sdd/changes/20261221-161716-feature-0407-thread-context-before-implement/context.mjs`. `†`: compactación dentro de la ventana, medida hasta ella y fuera de las medianas de contexto.

## Features

| Feature | Carril | Primer turno (k) | Apertura de la implementación (k) | Respuestas en la ventana | Respuestas hasta el cierre | $ de lo que entra, hasta el cierre | Candidatas (k) | Ahorro de las candidatas ($, cota alta) | Cuadre |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0411 | lite | 68,3 | 197,4 | 59 | 150 | 4,27 | 19,8 | 0,60 | sí · ajuste 0 |
| 0416 | lite | 68,3 | 170,3 | 40 | 137 | 3,25 | 31,7 | 0,94 | sí · ajuste 0 |
| 0405 | full | 69,5 | 365,9 | 100 | 408 | 5,71 | 85,3 | 1,85 | sí · ajuste 0 |
| 0420 | full | 68,3 | 345,7 | 58 | 364 | 4,40 | 101,9 | 1,72 | sí · ajuste 0 |
| 0436 | patch | 69,4 | 111,9 | 21 | 90 | 1,03 | 7,1 | 0,14 | sí · ajuste 0 |
| 0442 | patch | 69,2 | 88,3 | 10 | 80 | 0,44 | 4,8 | 0,08 | sí · ajuste 0 |
| 0441 | spike | 69,7 | 185,1 | 40 | 152 | 2,82 | 52 | 1,17 | sí · ajuste 0 |

## Por clase y carril (tokens, mediana por feature)

| Clase | lite | full | patch | spike | mediana (k) | n | $/feature hasta el cierre (mediana) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| escrito por el hilo | 31,6 | 89,4 | 3,6 | 25,4 | 25,4 | 7 | 0,77 |
| skill | 21 | 30,2 | 4,8 | 20,8 | 20,8 | 7 | 0,55 |
| salida de orden | 39,7 | 60,8 | 15,7 | 30,2 | 30,2 | 7 | 0,78 |
| fichero leído | 14,6 | 86,8 | 4,4 | 36,1 | 23,7 | 7 | 0,75 |
| arnés | 8 | 18,1 | 2,3 | 3 | 5,9 | 7 | 0,18 |
| resultado de subagente | 0,7 | 1,5 | 0 | 0 | 0,4 | 4 | 0,01 |

## Por pieza (90 % de los tokens)

| Pieza | Clase | n | Tokens/feature (mediana, k) | $/feature (mediana) |
| --- | --- | --- | --- | --- |
| escrito llamada | escrito por el hilo | 7 | 8,2 | 0,23 |
| escrito Write changes/<propia>/spec.md | escrito por el hilo | 5 | 6,8 | 0,22 |
| escrito texto | escrito por el hilo | 7 | 4,7 | 0,14 |
| Bash: sed | salida de orden | 6 | 6,7 | 0,16 |
| escrito Edit changes/<propia>/spec.md | escrito por el hilo | 5 | 2,3 | 0,07 |
| Bash: grep | salida de orden | 7 | 3,1 | 0,11 |
| skill sdd-spec-writing | skill | 5 | 6,6 | 0,17 |
| skill sdd-propose | skill | 7 | 4,8 | 0,13 |
| arnés usuario | arnés | 6 | 3,8 | 0,10 |
| escrito Write changes/<propia>/plan.md | escrito por el hilo | 3 | 7,7 | 0,11 |
| Read ROADMAP.md (entero) | fichero leído | 1 | 23,8 | 0,48 |
| Read changes/<otra>/spec.md (entero) | fichero leído | 2 | 8 | 0,24 |
| skill sdd-grilling | skill | 5 | 2,2 | 0,08 |
| Read .docs/sdd/steering/architecture.md (entero) | fichero leído | 1 | 14,4 | 0,39 |
| Read .docs/sdd/capabilities/roadmap.md (entero) | fichero leído | 1 | 14,2 | 0,25 |
| Read dist/skills/sdd-templates/templates/plan-template.md (entero) | fichero leído | 2 | 7,1 | 0,11 |
| skill sdd-spec-approval | skill | 5 | 2,7 | 0,06 |
| Grep | salida de orden | 4 | 3,1 | 0,06 |
| skill sdd-plan-writing | skill | 3 | 4,5 | 0,05 |
| Read .docs/sdd/steering/constitution.md (entero) | fichero leído | 2 | 6,6 | 0,18 |
| skill sdd-spec-review | skill | 4 | 3,2 | 0,08 |
| Bash: for | salida de orden | 1 | 12,4 | 0,21 |
| arnés hook_additional_context | arnés | 6 | 1,6 | 0,04 |
| PowerShell: Get-Content | salida de orden | 1 | 12,1 | 0,28 |
| Read changes/<propia>/spec.md (parcial) | fichero leído | 3 | 3,6 | 0,11 |
| Read changes/<otra>/research.md (entero) | fichero leído | 2 | 5,8 | 0,16 |
| Bash: ls | salida de orden | 5 | 0,8 | 0,02 |
| Bash: cat | salida de orden | 4 | 1,6 | 0,04 |
| Read PRODUCT.md (entero) | fichero leído | 2 | 5,1 | 0,12 |
| Bash: sdd capability index | salida de orden | 2 | 4,9 | 0,13 |
| Read changes/<otra>/review.mjs (parcial) | fichero leído | 1 | 9,1 | 0,20 |
| Read skills/sdd-templates/templates/spec-template.md (entero) | fichero leído | 1 | 8,8 | 0,16 |
| Read skills/sdd-verify/SKILL.md (entero) | fichero leído | 1 | 8 | 0,21 |
| Bash: node battery.mjs | salida de orden | 2 | 4 | 0,09 |
| Bash: awk | salida de orden | 3 | 2,5 | 0,04 |
| Read dist/skills/sdd-templates/templates/spec-template.md (entero) | fichero leído | 1 | 7,4 | 0,16 |
| Read skills/sdd-templates/templates/plan-template.md (entero) | fichero leído | 1 | 7,3 | 0,07 |
| escrito Write changes/<propia>/review.md | escrito por el hilo | 3 | 1,3 | 0,04 |
| Read changes/<otra>/plan.md (entero) | fichero leído | 1 | 6,5 | 0,14 |
| Bash: git log | salida de orden | 2 | 3,3 | 0,08 |
| PowerShell: Select-String | salida de orden | 2 | 3,2 | 0,10 |
| Read skills/sdd-templates/templates/spec-template.md (parcial) | fichero leído | 1 | 6,1 | 0,20 |
| PowerShell: shell (otro) | salida de orden | 1 | 6,1 | 0,13 |
| skill sdd-parallel-agents | skill | 2 | 3 | 0,05 |
| PowerShell: git show | salida de orden | 1 | 5,8 | 0,15 |
| Bash: sdd spec retired | salida de orden | 5 | 0,8 | 0,02 |
| PowerShell: foreach | salida de orden | 2 | 2,6 | 0,07 |
| Read skills/sdd-end-release/SKILL.md (entero) | fichero leído | 1 | 4,9 | 0,10 |
| Bash: head | salida de orden | 3 | 1,8 | 0,06 |
| Agent sdd-kit:effort-medium | resultado de subagente | 4 | 1,2 | 0,02 |
| Read .docs/sdd/capabilities/verification.md (parcial) | fichero leído | 1 | 4,3 | 0,09 |
| Read cli/src/roadmap/publish.ts (entero) | fichero leído | 1 | 4,3 | 0,08 |
| Read dist/skills/sdd-spec-review/references/reviewer-brief.md (entero) | fichero leído | 4 | 1 | 0,02 |
| arnés environment | arnés | 3 | 1,5 | 0,04 |
| Bash: sdd review brief | salida de orden | 1 | 3,9 | 0,04 |
| Read cli/src/session/clock.ts (entero) | fichero leído | 1 | 3,8 | 0,09 |
| arnés nested_memory | arnés | 4 | 0,9 | 0,02 |
| Read skills/sdd-archive/SKILL.md (parcial) | fichero leído | 1 | 3,6 | 0,06 |
| Bash: git branch | salida de orden | 2 | 1,8 | 0,05 |
| Read cli/src/roadmap/structure.ts (entero) | fichero leído | 1 | 3,5 | 0,06 |
| Read .docs/sdd/field-reports/20261209-161532-patch-0000-orden-roadmap.md (entero) | fichero leído | 1 | 3,4 | 0,07 |
| Bash: shell (otro) | salida de orden | 1 | 3,4 | 0,06 |
| otras (72) | — | — | 13,9 (media) | — |

## Candidatas a leerse por índice

| Pieza | n | Tokens (k) | Índice (k) | Relecturas (mediana) | Ahorro $/feature (mediana) |
| --- | --- | --- | --- | --- | --- |
| Read ROADMAP.md (entero) | 1 | 23,8 | 0 | 60 | 0,47 |
| Read .docs/sdd/steering/architecture.md (entero) | 1 | 14,4 | 0,1 | 94 | 0,38 |
| Read .docs/sdd/capabilities/roadmap.md (entero) | 1 | 14,2 | 0,1 | 47 | 0,25 |
| Read changes/<otra>/spec.md (entero) | 2 | 8 | 0,3 | 100 | 0,23 |
| Read skills/sdd-verify/SKILL.md (entero) | 1 | 8 | 0,2 | 92 | 0,21 |
| Read .docs/sdd/steering/constitution.md (entero) | 2 | 6,6 | 0,2 | 97,5 | 0,18 |
| skill sdd-spec-writing | 5 | 6,6 | 0,3 | 90 | 0,16 |
| Read changes/<otra>/research.md (entero) | 2 | 5,8 | 0,1 | 95,5 | 0,15 |
| Read skills/sdd-templates/templates/spec-template.md (entero) | 1 | 8,8 | 1 | 49 | 0,14 |
| Read dist/skills/sdd-templates/templates/spec-template.md (entero) | 1 | 7,4 | 0,8 | 65 | 0,14 |
| Read changes/<otra>/plan.md (entero) | 1 | 6,5 | 0,3 | 65 | 0,13 |
| Read PRODUCT.md (entero) | 2 | 5,1 | 0,1 | 77,5 | 0,12 |
| Read dist/skills/sdd-templates/templates/plan-template.md (entero) | 2 | 7,1 | 0,3 | 38 | 0,11 |
| Read skills/sdd-end-release/SKILL.md (entero) | 1 | 4,9 | 0,1 | 59 | 0,10 |
| skill sdd-propose | 7 | 4,8 | 1,5 | 98 | 0,09 |
| skill sdd-grilling | 4 | 2,7 | 0,1 | 106,5 | 0,09 |
| Read skills/sdd-verify/references/encargo-revision.md (entero) | 1 | 3,1 | 0,1 | 94 | 0,08 |
| Read .docs/sdd/field-reports/20261217-095217-feature-0440-time-audit.md (entero) | 1 | 3,2 | 0,2 | 92 | 0,08 |
| skill sdd-spec-review | 4 | 3,2 | 0,3 | 78 | 0,07 |
| Read skills/sdd-templates/templates/plan-template.md (entero) | 1 | 7,3 | 0,3 | 9 | 0,07 |
| Read .docs/sdd/field-reports/20261209-161532-patch-0000-orden-roadmap.md (entero) | 1 | 3,4 | 0,2 | 60 | 0,06 |
| Read dist/skills/sdd-propose/references/patch-lane.md (entero) | 1 | 2,3 | 0 | 86 | 0,06 |
| skill sdd-spec-approval | 5 | 2,7 | 0,5 | 72 | 0,05 |
| skill sdd-parallel-agents | 2 | 3 | 0,1 | 37,5 | 0,04 |
| skill sdd-plan-writing | 3 | 4,5 | 0,5 | 12 | 0,04 |
| Read skills/sdd-archive/references/records.md (entero) | 1 | 2,2 | 0,1 | 56 | 0,04 |

## Candidatas por grupo de recorte (tokens que no entrarían, k · ahorro $, cota alta)

| Grupo | 0411 (lite) | 0416 (lite) | 0405 (full) | 0420 (full) | 0436 (patch) | 0442 (patch) | 0441 (spike) | mediana |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| documentos de anclaje | 0 · 0,00 | 0 · 0,00 | 25,5 · 0,69 | 42,8 · 0,82 | 0 · 0,00 | 0 · 0,00 | 6,8 · 0,19 | 0 · 0,00 |
| plantillas | 0 · 0,00 | 0 · 0,00 | 13,3 · 0,21 | 14,8 · 0,21 | 0 · 0,00 | 0 · 0,00 | 6,9 · 0,14 | 0 · 0,00 |
| artefactos de otras features | 0 · 0,00 | 10,6 · 0,34 | 8,9 · 0,23 | 3,2 · 0,06 | 0 · 0,00 | 0 · 0,00 | 16,6 · 0,40 | 3,2 · 0,06 |
| skills cargadas | 17,2 · 0,60 | 18,1 · 0,60 | 21,6 · 0,43 | 29 · 0,49 | 3,4 · 0,09 | 3,4 · 0,08 | 18 · 0,44 | 18 · 0,44 |
| ficheros de skills leídos | 0 · 0,00 | 0 · 0,00 | 10,9 · 0,29 | 7 · 0,14 | 2,2 · 0,06 | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 |
| otros | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 | 0 · 0,00 |

## Coste por carril (`estimation-log.md`, filas de noviembre y diciembre de 2026, carril por el `mode` de su spec)

| Carril | Real (h), mediana | Sesión ($), mediana |
| --- | --- | --- |
| lite | 1,1 (n = 19) | 11,07 (n = 18) |
| full | 1,6 (n = 79) | 24,33 (n = 71) |
| patch | 0,3 (n = 46) | 2,44 (n = 5) |
| spike | 1 (n = 8) | 15,23 (n = 7) |

## Piezas por feature

### 0411 (lite) — piezas de 0,5 k o más

| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| escrito llamada | escrito por el hilo | — | 52 | 23,3 | 0 | 0,71 | 0,53 |
| Bash: sed | salida de orden | — | 6 | 12,1 | 1,1 | 0,43 | 0,34 |
| Bash: cat | salida de orden | — | 1 | 7,6 | 0,2 | 0,26 | 0,21 |
| Grep | salida de orden | — | 1 | 7,4 | 0,1 | 0,28 | 0,22 |
| escrito Write changes/<propia>/spec.md | escrito por el hilo | — | 2 | 6,8 | 0,2 | 0,23 | 0,18 |
| skill sdd-spec-writing | skill | dist | 1 | 6,6 | 0 | 0,24 | 0,18 |
| arnés usuario | arnés | — | 5 | 5,1 | 0 | 0,15 | 0,11 |
| skill sdd-propose | skill | dist | 1 | 5 | 0 | 0,19 | 0,15 |
| escrito texto | escrito por el hilo | — | 17 | 4,4 | 0 | 0,14 | 0,11 |
| PowerShell: Select-String | salida de orden | — | 1 | 3,9 | 0,2 | 0,14 | 0,12 |
| Read changes/<propia>/spec.md (parcial) | fichero leído | — | 2 | 3,6 | 0,2 | 0,11 | 0,08 |
| skill sdd-spec-review | skill | dist | 1 | 3,4 | 0 | 0,11 | 0,08 |
| Bash: grep | salida de orden | — | 3 | 3,1 | 0,4 | 0,11 | 0,09 |
| Bash: head | salida de orden | — | 1 | 2,8 | 0,1 | 0,09 | 0,07 |
| Bash: node battery.mjs | salida de orden | — | 1 | 2,8 | 0,5 | 0,10 | 0,08 |
| skill sdd-spec-approval | skill | dist | 1 | 2,7 | 0 | 0,09 | 0,07 |
| escrito Edit changes/<propia>/spec.md | escrito por el hilo | — | 10 | 2,3 | 0,9 | 0,07 | 0,05 |
| skill sdd-grilling | skill | dist | 1 | 2,2 | 0 | 0,08 | 0,06 |
| Bash: git ls-files | salida de orden | — | 1 | 1,9 | 0,5 | 0,06 | 0,04 |
| arnés edited_text_file | arnés | — | 2 | 1,8 | 0 | 0,05 | 0,04 |
| Bash: sdd spec retired | salida de orden | — | 3 | 1,8 | 2,5 | 0,06 | 0,04 |
| arnés hook_additional_context | arnés | — | 5 | 1,7 | 0 | 0,06 | 0,04 |
| PowerShell: foreach | salida de orden | — | 1 | 1,7 | 0,1 | 0,06 | 0,05 |
| Bash: sdd merge | salida de orden | — | 6 | 1,5 | 0,7 | 0,04 | 0,03 |
| Bash: sdd capability merge | salida de orden | — | 2 | 1,4 | 1,7 | 0,04 | 0,03 |
| skill sdd-rubber-duck | skill | dist | 1 | 1,3 | 0 | 0,04 | 0,03 |
| Bash: awk | salida de orden | — | 1 | 1,2 | 0,2 | 0,04 | 0,03 |
| escrito Write changes/<propia>/review.md | escrito por el hilo | — | 2 | 1,2 | 0,2 | 0,03 | 0,03 |
| Read dist/skills/sdd-spec-review/references/reviewer-brief.md (entero) | fichero leído | — | 1 | 1 | 0,2 | 0,03 | 0,02 |
| Agent sdd-kit:effort-medium | resultado de subagente | — | 2 | 0,9 | 0,1 | 0,03 | 0,02 |
| PowerShell: git check-ignore | salida de orden | — | 1 | 0,9 | 0,4 | 0,03 | 0,02 |
| Read dist/skills/sdd-propose/references/modo-lite.md (entero) | fichero leído | — | 1 | 0,8 | 0,2 | 0,03 | 0,02 |
| Bash: ls | salida de orden | — | 1 | 0,8 | 0,2 | 0,02 | 0,02 |
| arnés environment | arnés | — | 2 | 0,8 | 0 | 0,02 | 0,02 |
| TaskStop | salida de orden | — | 1 | 0,7 | 1,6 | 0,02 | 0,02 |
| arnés silent_turn_reminder | arnés | — | 4 | 0,6 | 0 | 0,02 | 0,02 |

### 0416 (lite) — piezas de 0,5 k o más

| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Read changes/<otra>/spec.md (entero) | fichero leído | — | 1 | 11 | 0,1 | 0,36 | 0,27 |
| escrito llamada | escrito por el hilo | — | 33 | 8,2 | 0 | 0,26 | 0,19 |
| Bash: grep | salida de orden | — | 5 | 7,3 | 0,8 | 0,25 | 0,19 |
| Bash: sed | salida de orden | — | 5 | 7,3 | 0,5 | 0,24 | 0,18 |
| skill sdd-spec-writing | skill | dist | 1 | 6,8 | 0 | 0,23 | 0,18 |
| Read skills/sdd-templates/templates/spec-template.md (parcial) | fichero leído | — | 1 | 6,1 | 0,1 | 0,20 | 0,15 |
| escrito Write changes/<propia>/spec.md | escrito por el hilo | — | 2 | 5,6 | 0,1 | 0,17 | 0,13 |
| escrito Edit changes/<propia>/spec.md | escrito por el hilo | — | 18 | 5,2 | 1,1 | 0,15 | 0,11 |
| skill sdd-propose | skill | dist | 1 | 4,9 | 0 | 0,17 | 0,13 |
| Read changes/<propia>/spec.md (parcial) | fichero leído | — | 1 | 4,7 | 0 | 0,13 | 0,10 |
| escrito texto | escrito por el hilo | — | 11 | 4,7 | 0 | 0,15 | 0,11 |
| Bash: awk | salida de orden | — | 1 | 4,1 | 0,1 | 0,14 | 0,11 |
| skill sdd-spec-review | skill | dist | 1 | 3,2 | 0 | 0,09 | 0,07 |
| skill sdd-grilling | skill | dist | 1 | 3,1 | 0 | 0,10 | 0,08 |
| skill sdd-spec-approval | skill | dist | 1 | 2,8 | 0 | 0,09 | 0,06 |
| arnés usuario | arnés | — | 4 | 2,5 | 0 | 0,07 | 0,05 |
| Bash: sdd spec retired | salida de orden | — | 3 | 2 | 1,7 | 0,06 | 0,05 |
| Bash: head | salida de orden | — | 1 | 1,8 | 0,1 | 0,06 | 0,04 |
| Bash: git grep | salida de orden | — | 1 | 1,7 | 0,1 | 0,05 | 0,04 |
| arnés environment | arnés | — | 4 | 1,5 | 0 | 0,05 | 0,04 |
| escrito Write changes/<propia>/review.md | escrito por el hilo | — | 2 | 1,3 | 0 | 0,04 | 0,03 |
| arnés hook_additional_context | arnés | — | 4 | 1,3 | 0 | 0,04 | 0,03 |
| Read dist/skills/sdd-spec-review/references/reviewer-brief.md (entero) | fichero leído | — | 1 | 1 | 0 | 0,03 | 0,02 |
| Read dist/skills/sdd-propose/references/modo-lite.md (entero) | fichero leído | — | 1 | 0,8 | 0,1 | 0,03 | 0,02 |
| Bash: sdd spec | salida de orden | — | 1 | 0,8 | 0,1 | 0,03 | 0,02 |

### 0405 (full) — piezas de 0,5 k o más

| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| escrito llamada | escrito por el hilo | — | 96 | 44,1 | 0 | 0,67 | 0,67 |
| Bash: grep | salida de orden | — | 8 | 15 | 0,9 | 0,22 | 0,22 |
| Read .docs/sdd/steering/architecture.md (entero) | fichero leído | — | 1 | 14,4 | 0,1 | 0,39 | 0,39 |
| PowerShell: Get-Content | salida de orden | — | 3 | 12,1 | 0,2 | 0,28 | 0,28 |
| escrito Write changes/<propia>/plan.md | escrito por el hilo | — | 2 | 11,8 | 0,1 | 0,11 | 0,11 |
| escrito Write changes/<propia>/spec.md | escrito por el hilo | — | 2 | 11,7 | 0,1 | 0,22 | 0,22 |
| arnés usuario | arnés | — | 11 | 9,7 | 0 | 0,13 | 0,13 |
| Bash: sed | salida de orden | — | 6 | 9,2 | 1,5 | 0,17 | 0,17 |
| Read changes/<otra>/review.mjs (parcial) | fichero leído | — | 1 | 9,1 | 0,1 | 0,20 | 0,20 |
| escrito texto | escrito por el hilo | — | 26 | 8,2 | 0 | 0,17 | 0,17 |
| Read skills/sdd-verify/SKILL.md (entero) | fichero leído | — | 1 | 8 | 0,1 | 0,21 | 0,21 |
| Read dist/skills/sdd-templates/templates/spec-template.md (entero) | fichero leído | — | 1 | 7,4 | 0,1 | 0,16 | 0,16 |
| Read dist/skills/sdd-templates/templates/plan-template.md (entero) | fichero leído | — | 1 | 7 | 0,1 | 0,07 | 0,07 |
| skill sdd-spec-writing | skill | dist | 1 | 6,4 | 0 | 0,17 | 0,17 |
| Read .docs/sdd/steering/constitution.md (entero) | fichero leído | — | 1 | 6,3 | 0 | 0,17 | 0,17 |
| PowerShell: shell (otro) | salida de orden | — | 1 | 6,1 | 0,1 | 0,13 | 0,13 |
| Read changes/<otra>/research.md (entero) | fichero leído | — | 1 | 6 | 0,1 | 0,16 | 0,16 |
| PowerShell: git show | salida de orden | — | 3 | 5,8 | 0,2 | 0,15 | 0,15 |
| Bash: node battery.mjs | salida de orden | — | 3 | 5,2 | 0,6 | 0,09 | 0,09 |
| Read PRODUCT.md (entero) | fichero leído | — | 1 | 5,1 | 0 | 0,14 | 0,14 |
| skill sdd-propose | skill | dist | 1 | 4,8 | 0 | 0,13 | 0,13 |
| arnés hook_additional_context | arnés | — | 13 | 4,7 | 0 | 0,08 | 0,08 |
| skill sdd-plan-writing | skill | dist | 1 | 4,5 | 0 | 0,05 | 0,05 |
| Read .docs/sdd/capabilities/verification.md (parcial) | fichero leído | — | 2 | 4,3 | 0,5 | 0,09 | 0,09 |
| Bash: sdd review brief | salida de orden | — | 5 | 3,9 | 0,6 | 0,04 | 0,04 |
| Read changes/<propia>/spec.md (parcial) | fichero leído | — | 1 | 3,6 | 0,1 | 0,05 | 0,05 |
| PowerShell: foreach | salida de orden | — | 1 | 3,4 | 0,1 | 0,09 | 0,09 |
| Bash: shell (otro) | salida de orden | — | 1 | 3,4 | 0,5 | 0,06 | 0,06 |
| skill sdd-spec-review | skill | dist | 1 | 3,2 | 0 | 0,06 | 0,06 |
| Read .docs/sdd/field-reports/20261217-095217-feature-0440-time-audit.md (entero) | fichero leído | — | 1 | 3,2 | 0,1 | 0,09 | 0,09 |
| Read skills/sdd-verify/references/encargo-revision.md (entero) | fichero leído | — | 1 | 3,1 | 0 | 0,08 | 0,08 |
| PowerShell: sdd capability index | salida de orden | — | 1 | 3,1 | 0,1 | 0,08 | 0,08 |
| skill sdd-parallel-agents | skill | dist | 1 | 3 | 0 | 0,05 | 0,05 |
| PowerShell: sdd review | salida de orden | — | 1 | 2,9 | 0,1 | 0,07 | 0,07 |
| skill sdd-spec-approval | skill | dist | 1 | 2,9 | 0 | 0,05 | 0,05 |
| Bash: sdd review package | salida de orden | — | 3 | 2,8 | 2,2 | 0,05 | 0,05 |
| Bash: awk | salida de orden | — | 2 | 2,5 | 0,3 | 0,04 | 0,04 |
| PowerShell: Select-String | salida de orden | — | 2 | 2,5 | 0,2 | 0,05 | 0,05 |
| PowerShell: git diff | salida de orden | — | 1 | 2,1 | 0,3 | 0,05 | 0,05 |
| skill sdd-grilling | skill | dist | 1 | 2 | 0 | 0,05 | 0,05 |
| arnés environment | arnés | — | 4 | 1,8 | 0 | 0,04 | 0,04 |
| escrito Edit changes/<propia>/spec.md | escrito por el hilo | — | 4 | 1,7 | 0,4 | 0,03 | 0,03 |
| PowerShell: git branch | salida de orden | — | 1 | 1,6 | 0 | 0,04 | 0,04 |
| Agent sdd-kit:effort-medium | resultado de subagente | — | 3 | 1,5 | 0,3 | 0,02 | 0,02 |
| PowerShell: Get-ChildItem | salida de orden | — | 1 | 1,4 | 0,1 | 0,03 | 0,03 |
| skill sdd-rubber-duck | skill | dist | 1 | 1,3 | 0 | 0,02 | 0,02 |
| Bash: diff | salida de orden | — | 1 | 1,3 | 0,2 | 0,02 | 0,02 |
| Grep | salida de orden | — | 2 | 1,3 | 0,2 | 0,03 | 0,03 |
| arnés queued_command | arnés | — | 3 | 1,2 | 0 | 0,02 | 0,02 |
| PowerShell: git log | salida de orden | — | 3 | 1,2 | 0,3 | 0,03 | 0,03 |
| Bash: sdd spec size | salida de orden | — | 3 | 1,2 | 0,6 | 0,02 | 0,02 |
| Read dist/skills/sdd-spec-review/references/reviewer-brief.md (entero) | fichero leído | — | 1 | 1 | 0,1 | 0,02 | 0,02 |
| arnés silent_turn_reminder | arnés | — | 10 | 0,7 | 0 | 0,01 | 0,01 |
| Bash: sdd watch subagent | salida de orden | — | 2 | 0,6 | 0,1 | 0,01 | 0,01 |
| arnés edited_text_file | arnés | — | 3 | 0,5 | 0 | 0,01 | 0,01 |

### 0420 (full) — piezas de 0,5 k o más

| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| escrito Write changes/<propia>/spec.md | escrito por el hilo | — | 4 | 26 | 0,6 | 0,38 | 0,38 |
| escrito Edit changes/<propia>/spec.md | escrito por el hilo | — | 40 | 25,7 | 3,7 | 0,32 | 0,32 |
| Read ROADMAP.md (entero) | fichero leído | — | 1 | 23,8 | 0,2 | 0,48 | 0,48 |
| escrito texto | escrito por el hilo | — | 43 | 19,9 | 0 | 0,30 | 0,30 |
| escrito llamada | escrito por el hilo | — | 53 | 16 | 0 | 0,23 | 0,23 |
| Read .docs/sdd/capabilities/roadmap.md (entero) | fichero leído | — | 1 | 14,2 | 0,3 | 0,25 | 0,25 |
| arnés usuario | arnés | — | 7 | 12,8 | 0 | 0,15 | 0,15 |
| Bash: for | salida de orden | — | 1 | 12,4 | 1 | 0,21 | 0,21 |
| Read skills/sdd-templates/templates/spec-template.md (entero) | fichero leído | — | 1 | 8,8 | 0,4 | 0,16 | 0,16 |
| skill sdd-spec-writing | skill | dist | 1 | 8,1 | 0 | 0,16 | 0,16 |
| escrito Write changes/<propia>/plan.md | escrito por el hilo | — | 2 | 7,7 | 0,1 | 0,07 | 0,07 |
| Read skills/sdd-templates/templates/plan-template.md (entero) | fichero leído | — | 1 | 7,3 | 0,1 | 0,07 | 0,07 |
| skill sdd-grilling | skill | dist | 1 | 6,1 | 0 | 0,11 | 0,11 |
| Read PRODUCT.md (entero) | fichero leído | — | 1 | 5,1 | 0,1 | 0,10 | 0,10 |
| Grep | salida de orden | — | 4 | 5 | 1,8 | 0,09 | 0,09 |
| Read skills/sdd-end-release/SKILL.md (entero) | fichero leído | — | 1 | 4,9 | 0,2 | 0,10 | 0,10 |
| skill sdd-propose | skill | dist | 1 | 4,6 | 0 | 0,09 | 0,09 |
| skill sdd-plan-writing | skill | dist | 1 | 4,5 | 0 | 0,05 | 0,05 |
| escrito Write changes/<propia>/review.md | escrito por el hilo | — | 2 | 4,3 | 0,1 | 0,06 | 0,06 |
| Read cli/src/roadmap/publish.ts (entero) | fichero leído | — | 1 | 4,3 | 0,1 | 0,08 | 0,08 |
| Read skills/sdd-archive/SKILL.md (parcial) | fichero leído | — | 1 | 3,6 | 0,5 | 0,06 | 0,06 |
| Read cli/src/roadmap/structure.ts (entero) | fichero leído | — | 1 | 3,5 | 0,1 | 0,06 | 0,06 |
| Read .docs/sdd/field-reports/20261209-161532-patch-0000-orden-roadmap.md (entero) | fichero leído | — | 1 | 3,4 | 0,2 | 0,07 | 0,07 |
| skill sdd-spec-review | skill | dist | 1 | 3,2 | 0 | 0,05 | 0,05 |
| skill sdd-parallel-agents | skill | dist | 1 | 3,1 | 0 | 0,05 | 0,05 |
| skill sdd-spec-approval | skill | dist | 1 | 2,7 | 0 | 0,05 | 0,05 |
| Bash: echo | salida de orden | — | 2 | 2,7 | 1,5 | 0,04 | 0,04 |
| Bash: test | salida de orden | — | 1 | 2,6 | 0,7 | 0,03 | 0,03 |
| arnés hook_additional_context | arnés | — | 6 | 2,6 | 0 | 0,04 | 0,04 |
| Bash: sed | salida de orden | — | 1 | 2,6 | 0,5 | 0,05 | 0,05 |
| Read cli/src/roadmap/now-next-later.ts (entero) | fichero leído | — | 1 | 2,3 | 0,1 | 0,04 | 0,04 |
| Read cli/src/roadmap/check.ts (entero) | fichero leído | — | 1 | 2,3 | 0,1 | 0,04 | 0,04 |
| Read skills/sdd-archive/references/records.md (entero) | fichero leído | — | 1 | 2,2 | 0,1 | 0,04 | 0,04 |
| Bash: ls | salida de orden | — | 2 | 2 | 0,3 | 0,03 | 0,03 |
| Read cli/test/kit/word-budget.test.ts (entero) | fichero leído | — | 1 | 2 | 0,3 | 0,03 | 0,03 |
| Read cli/src/roadmap/tables.ts (entero) | fichero leído | — | 1 | 1,8 | 1,2 | 0,03 | 0,03 |
| escrito Edit changes/<propia>/review.md | escrito por el hilo | — | 2 | 1,8 | 0,2 | 0,02 | 0,02 |
| Read skills/sdd-templates/templates/now-next-later-template.md (entero) | fichero leído | — | 1 | 1,7 | 0,1 | 0,03 | 0,03 |
| Agent sdd-kit:effort-medium | resultado de subagente | — | 3 | 1,5 | 0,3 | 0,02 | 0,02 |
| Read cli/src/roadmap/verbs.ts (entero) | fichero leído | — | 1 | 1,4 | 1,2 | 0,03 | 0,03 |
| Read dist/skills/sdd-spec-review/references/reviewer-brief.md (entero) | fichero leído | — | 1 | 1,1 | 0,1 | 0,02 | 0,02 |
| arnés nested_memory | arnés | — | 1 | 1 | 0 | 0,02 | 0,02 |
| arnés deferred_tools_delta | arnés | — | 1 | 1 | 0 | 0,02 | 0,02 |
| Read .docs/sdd/sdd-kit.json (entero) | fichero leído | — | 1 | 0,9 | 0,1 | 0,02 | 0,02 |
| Bash: sdd spec retired | salida de orden | — | 4 | 0,8 | 1 | 0,01 | 0,01 |
| Bash: sdd roadmap check | salida de orden | — | 1 | 0,8 | 0,1 | 0,01 | 0,01 |

### 0436 (patch) — piezas de 0,5 k o más

| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bash: ls | salida de orden | — | 4 | 7,1 | 0,4 | 0,18 | 0,14 |
| Bash: sed | salida de orden | — | 4 | 6,2 | 0,4 | 0,15 | 0,11 |
| skill sdd-propose | skill | dist | 1 | 4,8 | 0 | 0,12 | 0,10 |
| escrito llamada | escrito por el hilo | — | 22 | 3,7 | 0 | 0,09 | 0,07 |
| Bash: git log | salida de orden | — | 1 | 2,8 | 0,2 | 0,07 | 0,05 |
| Read cli/src/spec/measured.ts (entero) | fichero leído | — | 1 | 2,6 | 0,1 | 0,06 | 0,05 |
| Read dist/skills/sdd-propose/references/patch-lane.md (entero) | fichero leído | — | 1 | 2,3 | 0,1 | 0,06 | 0,04 |
| Bash: sdd spec measured | salida de orden | — | 1 | 2,3 | 0,4 | 0,05 | 0,04 |
| Bash: grep | salida de orden | — | 3 | 2,2 | 0,6 | 0,05 | 0,04 |
| Bash: git branch | salida de orden | — | 1 | 1,6 | 0,2 | 0,04 | 0,03 |
| escrito texto | escrito por el hilo | — | 5 | 1,6 | 0 | 0,04 | 0,03 |
| Bash: git status | salida de orden | — | 2 | 1,5 | 0,2 | 0,03 | 0,03 |
| Bash: sleep | salida de orden | — | 1 | 1 | 1,1 | 0,02 | 0,02 |
| arnés nested_memory | arnés | — | 1 | 1 | 0 | 0,02 | 0,02 |
| arnés hook_additional_context | arnés | — | 2 | 0,6 | 0 | 0,01 | 0,01 |
| arnés queued_command | arnés | — | 1 | 0,5 | 0 | 0,01 | 0,01 |

### 0442 (patch) — piezas de 0,5 k o más

| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| skill sdd-propose | skill | dist | 1 | 4,8 | 0 | 0,11 | 0,08 |
| Read cli/src/session/clock.ts (entero) | fichero leído | — | 1 | 3,8 | 0,2 | 0,09 | 0,07 |
| Bash: cat | salida de orden | — | 1 | 3,3 | 0,2 | 0,08 | 0,06 |
| escrito llamada | escrito por el hilo | — | 10 | 1,7 | 0 | 0,04 | 0,03 |
| Bash: git config | salida de orden | — | 1 | 1,3 | 0,1 | 0,03 | 0,02 |
| arnés deferred_tools_delta | arnés | — | 1 | 1,3 | 0 | 0,03 | 0,02 |
| arnés nested_memory | arnés | — | 1 | 0,9 | 0 | 0,02 | 0,02 |
| Bash: node -e | salida de orden | — | 2 | 0,7 | 0,2 | 0,02 | 0,01 |
| Bash: grep | salida de orden | — | 2 | 0,6 | 0,1 | 0,01 | 0,01 |

### 0441 (spike) — piezas de 0,5 k o más

| Pieza | Clase | Origen de la skill | Veces | Tokens (k) | Min | $ hasta el cierre | $ hasta la revisión |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bash: sdd capability index | salida de orden | — | 1 | 9,4 | 0,1 | 0,26 | 0,26 |
| Read dist/skills/sdd-templates/templates/plan-template.md (entero) | fichero leído | — | 1 | 7,2 | 0 | 0,15 | 0,15 |
| Read .docs/sdd/steering/constitution.md (entero) | fichero leído | — | 1 | 7 | 0,1 | 0,19 | 0,19 |
| escrito Write changes/<propia>/plan.md | escrito por el hilo | — | 2 | 6,7 | 0 | 0,14 | 0,14 |
| skill sdd-spec-writing | skill | dist | 1 | 6,6 | 0 | 0,17 | 0,17 |
| Read changes/<otra>/plan.md (entero) | fichero leído | — | 1 | 6,5 | 0 | 0,14 | 0,14 |
| Bash: grep | salida de orden | — | 4 | 6 | 0,3 | 0,15 | 0,15 |
| escrito Write changes/<propia>/spec.md | escrito por el hilo | — | 2 | 5,9 | 0 | 0,13 | 0,13 |
| Bash: sed | salida de orden | — | 3 | 5,8 | 0,1 | 0,15 | 0,15 |
| Read changes/<otra>/research.md (entero) | fichero leído | — | 1 | 5,6 | 0,1 | 0,16 | 0,16 |
| escrito llamada | escrito por el hilo | — | 37 | 5,5 | 0 | 0,14 | 0,14 |
| Read changes/<otra>/spec.md (entero) | fichero leído | — | 1 | 5 | 0,1 | 0,12 | 0,12 |
| skill sdd-propose | skill | dist | 1 | 4,9 | 0 | 0,14 | 0,14 |
| escrito texto | escrito por el hilo | — | 11 | 4,7 | 0 | 0,11 | 0,11 |
| skill sdd-plan-writing | skill | dist | 1 | 4,5 | 0 | 0,10 | 0,10 |
| Bash: git log | salida de orden | — | 3 | 3,7 | 0,8 | 0,09 | 0,09 |
| Read dist/skills/sdd-templates/templates/spec-template.md (parcial) | fichero leído | — | 1 | 3 | 0,1 | 0,07 | 0,07 |
| skill sdd-spec-approval | skill | dist | 1 | 2,7 | 0 | 0,06 | 0,06 |
| skill sdd-grilling | skill | dist | 1 | 2,1 | 0 | 0,05 | 0,05 |
| Bash: git branch | salida de orden | — | 1 | 2 | 0,2 | 0,05 | 0,05 |
| arnés hook_additional_context | arnés | — | 4 | 1,4 | 0 | 0,03 | 0,03 |
| Read .docs/sdd/sdd-kit.json (entero) | fichero leído | — | 1 | 1 | 0 | 0,03 | 0,03 |
| escrito Edit changes/<propia>/spec.md | escrito por el hilo | — | 4 | 1 | 0,5 | 0,02 | 0,02 |
| Bash: node sample.mjs | salida de orden | — | 2 | 1 | 0,6 | 0,02 | 0,02 |
| escrito Write .temp/claude/s/875236575028/scratchpad/synthetic.mjs | escrito por el hilo | — | 2 | 0,9 | 0,3 | 0,02 | 0,02 |
| Bash: ls | salida de orden | — | 3 | 0,8 | 0,2 | 0,02 | 0,02 |
| arnés nested_memory | arnés | — | 1 | 0,7 | 0 | 0,02 | 0,02 |
| Bash: sdd spec retired | salida de orden | — | 2 | 0,7 | 0,4 | 0,02 | 0,02 |
| Read cli/src/session/clock.ts (parcial) | fichero leído | — | 1 | 0,7 | 0,3 | 0,02 | 0,02 |
| escrito Write .temp/claude/s/875236575028/scratchpad/sample.mjs | escrito por el hilo | — | 2 | 0,7 | 0,1 | 0,02 | 0,02 |
