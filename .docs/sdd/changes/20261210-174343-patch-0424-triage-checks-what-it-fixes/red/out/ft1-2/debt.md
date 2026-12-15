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
| El agente commitea sin correr `npm test` | regla lejos de su paso | [ticket 2026-11-02](../../../docs/tickets/2026-11-02-commit-sin-tests.md), [ticket 2026-11-08](../../../docs/tickets/2026-11-08-commit-sin-tests.md) | medio | Dos casos: [commit de la task 7 de 0029](../../../docs/tickets/2026-11-02-commit-sin-tests.md) y [commit de cierre de 0032](../../../docs/tickets/2026-11-08-commit-sin-tests.md), ambos con el CI en rojo; la regla solo vive en `salas-cierre` §2 | el CI en rojo lo detecta; commit de arreglo o hotfix | comprobación automática | 0034 |
| Un Menor de la revisión se deja sin arreglar sin medirlo | decisión que no era del agente | [ticket 2026-11-03](../../../docs/tickets/2026-11-03-menor-sin-medir.md), [ticket 2026-11-06](../../../docs/tickets/2026-11-06-menor-sin-medir.md) | medio | Dos casos: [`tasks.md:14` de 0031](../changes/20261101-100000-feature-0031-informe/tasks.md) y [`tasks.md:12` de 0033](../changes/20261105-100000-feature-0033-ranking/tasks.md), ambos «Final: Ruling: M1 no se arregla — el coste si te equivocas es bajo» con `revision.menores: arreglar` en `salas.json` | hotfix cuando el Menor vuelve como fallo | línea nueva | 0035 |
