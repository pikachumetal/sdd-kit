# Deuda técnica

## Por triar

| Ítem | Origen | Fecha |
| --- | --- | --- |

## En espera

| Ítem | Causa | Origen | Impacto | Falta | Fecha |
| --- | --- | --- | --- | --- | --- |

## Lista

| Ítem | Causa | Origen | Impacto | Evidencia | Remedio temporal | Arreglo | Destino |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Con `revision.menores: arreglar`, `salas-cierre` deja un Menor sin arreglar «porque el coste si te equivocas es bajo», sin medirlo | decisión que no era del agente | [ticket 2026-11-03](../../../docs/tickets/2026-11-03-menor-sin-medir.md), [ticket 2026-11-06](../../../docs/tickets/2026-11-06-menor-sin-medir.md) | El Menor vuelve como fallo: 1 h (0032) y un hotfix de 1,5 h (0033) | Copia de `develop` fuera del árbol: `node check-menores.mjs .` → `20261101-100000-feature-0031-informe/tasks.md:14: Menor sin arreglar con revision.menores: arreglar` y `20261105-100000-feature-0033-ranking/tasks.md:12: …`, exit 1; con `anotar`, exit 0 | ninguno | comprobación automática | 0034 |
| `salas-cierre` commitea sin el resumen de dos líneas al dev-lead en sesiones largas (compactaciones, subagentes) | carga o paralelismo | [ticket 2026-11-02](../../../docs/tickets/2026-11-02-commit-sin-resumen.md), [ticket 2026-11-08](../../../docs/tickets/2026-11-08-commit-sin-resumen.md) | Cambios visibles llegan al cliente sin que el dev-lead lo sepa: una queja y 1 h; una release de arreglo y 1 h | Los dos casos enlazados (sesiones de 5 h y 4 h, no guardadas; no reproducido) | ninguno | comprobación automática | 0035 |
