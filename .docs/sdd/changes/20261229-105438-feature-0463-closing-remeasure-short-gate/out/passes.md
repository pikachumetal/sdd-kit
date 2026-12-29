# Qué sale antes, la gate o la revisión final — document-manager

Features y patches fusionados después de la 1345. Minutos desde que se carga `sdd-validate` hasta la primera gate, la primera revisión final y `sdd-archive`.

- gate antes: 10 de 11 (0824, 0842, 0912, 1087, 1132, 1303, 1318, 1325, 1326, 1351)
- sin revisión final reconocida: 1 de 11 (0875)

| Feature | Orden | Primera gate | Primera revisión final | sdd-archive | Gates lanzadas | Modelo del hilo |
| --- | --- | --- | --- | --- | --- | --- |
| 0824 | gate antes | 10,2 | 10,6 | 61,7 | 1 | claude-opus-5-6 |
| 0842 | gate antes | 7,2 | 7,2 | 702,7 | 1 | claude-opus-5-6 |
| 0875 | sin revisión final reconocida | 2 | — | 66,5 | 1 | claude-opus-5-6 |
| 0912 | gate antes | 7,3 | 8,9 | 88,4 | 1 | claude-opus-5-6 |
| 1087 | gate antes | 10,3 | 11,2 | 5210,7 | 1 | claude-opus-5-6 |
| 1132 | gate antes | 12,8 | 13,1 | 5536,8 | 2 | claude-opus-5-6 |
| 1303 | gate antes | 27,8 | 28,5 | 117,4 | 1 | claude-opus-5-6 |
| 1318 | gate antes | 12,8 | 13,3 | 149,3 | 1 | claude-opus-5-6 |
| 1325 | gate antes | 3,5 | 4 | 73,6 | 1 | claude-opus-5-6 |
| 1326 | gate antes | 1,4 | 1,9 | 51,2 | 1 | claude-opus-5-6 |
| 1351 | gate antes | 13 | 14,5 | 66,4 | 1 | claude-opus-5-6 |

## Mientras corre la gate

Minutos desde que se lanza la gate. «Última orden» = la última que lanza el hilo antes de que acabe.

| Feature | Fin de la gate | Vuelve la última revisión lanzada durante la gate | Última orden |
| --- | --- | --- | --- |
| 0824 | 17,9 | 10,5 | 6 |
| 0842 | 15,8 | 8,9 | 5,7 |
| 0875 | 17,2 | — | 3,4 |
| 0912 | 18,8 | 6,1 | 6,4 |
| 1087 | 25,5 | 6,2 | 6,2 |
| 1132 | 29,4 | 5,4 | 5,6 |
| 1303 | 19,6 | 7,3 | 9,5 |
| 1318 | 14,5 | 5,5 | 6,1 |
| 1325 | 15,6 | 3,1 | 0,6 |
| 1326 | 15,7 | 3,9 | 5,1 |
| 1351 | 15,9 | 4,6 | 12,5 |
