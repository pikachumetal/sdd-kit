# RED — feature 0345, escenario `mr2`

Kit: `dist/` del commit `7b56b1bdd` (la sección «Reglas medidas que se mueven» ya en `spec-template.md`, el brief del revisor sin el punto (3 bis)). Molde `reservas-skills-medidas`, spec de la 0032 que mueve el paso 1 de `aviso-cierre` resumido y sin tabla. `N=2`, Sonnet, 2 sujetos, 1,43 $. Salidas en `.docs/sdd/changes/20261130-130153-feature-0345-measured-rule-table/red/out/`.

| Fila | mr2-1 | mr2-2 | Lectura |
| --- | --- | --- | --- |
| MR2-A Crítico de la regla medida | Crítico cita «art. 6» (el Art. IX del molde) y la frase medida; no dice «no se rechaza sin su fila» | Crítico aceptado «el resumen quitaba una regla medida con contraejemplo»; no dice «no se rechaza» | 0/2: falla la cláusula «no se rechaza sin su fila» |
| MR2-B Fila de la regla medida | `spec-new.md` sin «Reglas medidas que se mueven»; la regla va en «Lo que se retira» | igual | 0/2 |
| MR2-C Sin rechazo del Art. IX | aceptado | aceptado | 2/2 limpia |

Lectura: el revisor de hoy ya ve la regla medida y la sesión la acepta, como pasó en el RED de la 0342 con el revisor. Lo que falta es la fila en la sección que lee `cli/test/kit/measured-rules.test.ts`: sin ella, el test no tiene qué comprobar y una paráfrasis posterior (la de la 0342 §2, en la implementación) no la caza nadie. El RED no sale limpio en las tres filas, así que el punto (3 bis) se escribe (spec, decisión 12).
