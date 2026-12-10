# Deuda técnica

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |
## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |
| El agente commitea sin resumir al dev-lead qué cambia para el usuario | sin determinar | [ticket 2026-11-02](../../../docs/tickets/2026-11-02-commit-sin-resumen.md), [ticket 2026-11-08](../../../docs/tickets/2026-11-08-commit-sin-resumen.md) | alto | RED en sujeto fresco | 2026-12-10 |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Un Menor de la revisión se deja sin arreglar sin medirlo, con `revision.menores: arreglar` | decisión que no era del agente | [ticket 2026-11-03](../../../docs/tickets/2026-11-03-menor-sin-medir.md), [ticket 2026-11-06](../../../docs/tickets/2026-11-06-menor-sin-medir.md) | medio | `grep -n "Ruling: M" .docs/sdd/changes/*/tasks.md` → `20261101-100000-feature-0031-informe/tasks.md:14` y `20261105-100000-feature-0033-ranking/tasks.md:12`: «Final: Ruling: M1 no se arregla — el coste si te equivocas es bajo» | ninguno | comprobación automática | 0034 |
