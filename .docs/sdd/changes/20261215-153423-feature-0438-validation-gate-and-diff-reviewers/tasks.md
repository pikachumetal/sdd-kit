# Tasks — feature 0438 (La validación vuelve al hilo)

Registro vivo. Estado y commit por task.

| Task | Estado | Commits |
| --- | --- | --- |
| 1 — Borrar la CLI de `review session` y sus tests | completa | cb6037a..b6099ac (atómico) |
| 2 — Capacidades, ADR y CHANGELOG | completa | cb6037a..b6099ac (atómico) |
| 3 — Revert + paralelo en las skills | completa | cb6037a..b6099ac (atómico) |
| 4 — Baterías y evidencia RED/GREEN | completa | cb6037a..b6099ac (atómico) |

Revisión final: Spec opus+high, limpia · Código sonnet+high, 1 Important (FAKE_CLAUDE_DIR muerto) · Re-revisión sonnet del fix 938a6c4c0, limpia.

## Rulings

- Task 1: commit atómico — borrar el verbo + skills + capacidades + fixture docs-claims + evidencia measured-rules van en un commit; `docs-claims.test.ts:84` (`verbo inexistente`) y `measured-rules` atan skills↔evidencia, ningún estado intermedio queda verde. Si estuviera mal, un commit intermedio quedaría rojo y el pre-commit lo frenaría.
- Task 1: compactación — sigo con Native, quedan 4 tasks.
- Task 2: ADR nueva asignada 0047 (siguiente libre) en implementación, no diferida — el commit atómico necesita que «superseded by» de la 0045 resuelva a una ADR existente (`decision check`).
- Task 3: skills como revert de la 0404 + modelo paralelo; no reañadí la línea de Overview ni el párrafo pre-0404 de «Closing drafts» (contexto opcional, mantiene el saldo negativo); mp1 vuelve a `sdd-verify` «The axes»; saldo combinado −18 ≤ 0.
- Task 4: el plan preveía un escenario `<nuevo>` que reemplazaba a `vf11`; lo cubre `vf1` reescrito (orden paralelo + flujo del hilo), un solo escenario, como dice la fila `vf11` de la spec («medido por vf1»).
- Validación: silence watch de los ejes omitido — la herramienta `Agent` notifica fin/fallo directamente; redundante en este harness.
