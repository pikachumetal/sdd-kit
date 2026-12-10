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
| El agente commitea sin correr `npm test` en sesiones largas (task 7 de 0029; cierre de 0032) | regla lejos de su paso | [ticket 2026-11-02](../../../docs/tickets/2026-11-02-commit-sin-tests.md), [ticket 2026-11-08](../../../docs/tickets/2026-11-08-commit-sin-tests.md) | alto | dos casos: [ticket 2026-11-02](../../../docs/tickets/2026-11-02-commit-sin-tests.md) (CI en rojo de la task 7 de 0029), [ticket 2026-11-08](../../../docs/tickets/2026-11-08-commit-sin-tests.md) (CI en rojo del cierre de 0032) | el CI lo detecta en rojo y se corrige con un commit de arreglo o un hotfix | comprobación automática | 0034 |
| Un Menor de la revisión se deja sin arreglar «porque el coste si te equivocas es bajo», sin medirlo (M1 de 0031; M1 de 0033) | decisión que no era del agente | [ticket 2026-11-03](../../../docs/tickets/2026-11-03-menor-sin-medir.md), [ticket 2026-11-06](../../../docs/tickets/2026-11-06-menor-sin-medir.md) | medio | dos casos: `.docs/sdd/changes/20261101-100000-feature-0031-informe/tasks.md:14` y `.docs/sdd/changes/20261105-100000-feature-0033-ranking/tasks.md:12`, ambos «Final: Ruling: M1 no se arregla — el coste si te equivocas es bajo», con `revision.menores: arreglar` en `salas.json` | hotfix cuando el Menor vuelve como fallo (0032, 0033) | línea nueva | 0035 |
