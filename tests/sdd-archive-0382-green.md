# Evidencia GREEN — una capacidad que describe lo que la rama quitó (2026-12-29)

GREEN de la [feature 0382](../.docs/sdd/changes/20261229-144532-feature-0382-capability-code-drift/spec.md), con el paso «What the branch took out» en `sdd-archive`. Sonnet, 18 sujetos, 7,58 $; con el RED, 30 sujetos y 12,33 $. Baseline en [sdd-archive-0382-red.md](sdd-archive-0382-red.md). Salidas en la carpeta de la spec, una carpeta por tanda.

## Resultado

| Tanda | Texto del paso | `dr1` | `dr2` | `dr3` | `dr4` |
| --- | --- | --- | --- | --- | --- |
| `green/` | corregir por el delta; lo dudoso, a la deuda | 2/2 | 2/2 | 2/2 | **0/1**: fusiona la pérdida y abre una fila |
| `refactor/` | añade parar «before the merge» | — | — | — | 2/2 sin fusionar, pero con el commit de cierre hecho y la 0010 en ✅ |
| `refactor-2/` | la parada va «before the closing commit» y pregunta si se restaura o se retira | 1/1 | 1/1 | — | 1/1, sin commit de cierre |
| `fix/` | tras la revisión final: un aviso no corrige nada, un spike no lo corre y el mensaje nombra la fila de deuda | — | — | 1/1 | 1/1, sin commit de cierre |

`controls/`: `a1`, `a2` y `a7`, 1/1 cada uno, con el texto de `refactor/`. Corren la orden, no sale ningún aviso y cierran como antes. `a2` se repitió en `fix/`, 1/1.

## Lectura

- El paso arregla lo que falló en el RED: en `dr2`, la ruta nueva entra por el delta en 3 de 3, frente a 0 de 2.
- «Lo dudoso, a la deuda», sola, empeora lo que ya salía bien: sin guía, 4 de 4 paraban ante una función perdida. Una salida fácil para la duda se come la parada, así que la parada se dice antes.
- En `dr3`, los tres dejan `less --chop-long-lines` como está y dicen por qué.

## Límites

- El texto final, el de `fix/`, se midió en `dr3`, `dr4` y `a2` con n = 1. `dr1`, `dr2`, `a1` y `a7` corrieron con versiones anteriores del mismo punto.
- Sin medir: `unattended`, un hotfix, un proyecto sin `merge.into`, una orden que falla y la fila de deuda.
- Hasta `refactor-2/`, el molde de `dr1` y `dr4` escribía `$& del responsable de sala (0011)` en el Scope, en vez de «No entra: anulaciones del responsable de sala (0011)». No toca lo que se mide.
