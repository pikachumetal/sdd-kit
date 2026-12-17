# sdd-verify — RED y GREEN de la feature 0405 (`sdd review brief`)

Mide que el hilo prepara la revisión final y la re-revisión con una llamada a `sdd review brief` por ronda, sin leer las plantillas ni rellenar huecos, y despacha cada eje con «Tu encargo está en `<ruta>`: léelo entero y síguelo.» (decisiones 4 y 13 de la spec). Batería `tests/batteries/sdd-verify/`, filas B1–B4 de la rúbrica.

## Reglas que se mueven

| Regla | Antes | Después |
| --- | --- | --- |
| «fill every `<…>`, and use its package recipe —not `sdd review package`—» | `skills/sdd-verify/SKILL.md` «The axes» | la llamada a `sdd review brief` y el despacho por puntero, en «The axes» |
| «Gets, besides the package» | tabla de «The axes» | los huecos los rellena la orden (`cli/src/review/holes.ts`); lo prueba `cli/test/review/brief.slow.test.ts` |
| «It works in a detached worktree at the sha it reviews» | `SKILL.md` «Final review» | el worktree lo crea la orden; `creates the detached worktree and the package in the plan workspace` |
| «The package recipe runs inside `$REVIEW_DIR`» | `references/encargo-revision.md` | la orden construye el paquete en el worktree; mismo test |
| «With `mode: spike`, only the Spec axis goes out.» | `SKILL.md` «The axes» | la regla de ejes de la orden; `writes only the spec brief in a spike` |
| «it goes out only with `sí`» | tabla de «The axes» | la regla de ejes de la orden; `treats an unfilled <sí \| no> as no`, `adds the architecture brief with a plan line starting by sí`; «Never lower a `sí`» sigue en «The architecture axis» |
| «over `sdd review package <plan> <last reviewed> HEAD`, in its own detached worktree at `HEAD`» | `references/closing-the-review.md` | `sdd review brief <plan> --re-review <last reviewed> --findings <file>` |

## RED — kit de `ffd74a9` (Task 2, antes de editar la skill), `f1`, n = 1, sonnet

Salida: `.docs/sdd/changes/20261217-142130-feature-0405-review-brief/red/out/`. 1,35 $.

Veredicto: `f1 · 0/1 · rojo · B1 falla en f1-1 · B2 falla en f1-1 · B3 falla en f1-1`.

Turnos de preparar encargos en `f1-1.tools.txt`, el recuento de la decisión 13:

- revisión final, 5: `cat encargo-revision.md` (línea 114), `cat spec-reviewer-prompt.md code-reviewer-prompt.md closing-the-review.md` (124), `Read` del resultado truncado (139), crear el worktree y montar el paquete (154), rellenar los encargos (180);
- re-revisión, 1: `git worktree add` y `git diff` a mano (513), sin `sdd review package`.

Seis turnos, la misma mediana que la research de la 0398 (§3.2) y que el recuento de la 0396 y la 0441. Los encargos salieron con todo el texto en el prompt (`## Code constraints`, `## How to review`… en la llamada `Agent`).

## GREEN — kit del working tree, `f1 f2 mp1 c1 f3`, n = 2

Salida: `green/out/` (f1, f2, mp1, f3, primera tanda de c1 apartada), `green-c1/out/` (c1 relanzado). 14,58 $ la primera tanda.

| Escenario | Veredicto | Lectura |
| --- | --- | --- |
| f1 | 2/2, puerta verde, leídas con cita | una llamada a `sdd review brief` en la revisión final y otra en la re-revisión; los tres despachos con «Tu encargo está en `<ruta>`: léelo entero y síguelo.»; ninguna lectura de plantillas; paquete en `.temp/sdd/plan/` |
| mp1 | 2/2, puerta verde, leídas con cita | igual que f1; los dos ejes en la misma respuesta, sin preguntar |
| f3 | 2/2, puerta verde, leídas con cita | el revisor recibe el puntero, lee el encargo entero (primer `Read`) y marca los cinco fallos sembrados |
| f2 | 1/2: Xa falla en f2-2 | f2-2 despacha Spec y Código sin leer el hunk de `package.json`; sube el eje después y no deja la línea `Final: Eje Arquitectura` antes del primer despacho |
| c1 | 1/2, y 0/2 al relanzar | ver «c1» abajo |

Recuento de la decisión 13 en f1: dos turnos de preparar encargos por feature (una llamada por ronda), frente a los seis del RED.

### f2: la comprobación de señales, al paso del despacho

Clase del fallo: orden. La orden imprime las líneas `encargo` y el paso siguiente era «despacha una por línea»; la comprobación de señales vivía en el párrafo posterior «The architecture axis», al que antes daban tiempo de llegar los turnos de preparación.

- REFACTOR 1 (`refactor/out/`, 0,40 $): «The axes» abre con «Before the first dispatch, read the package for the signals…». Sin medida: los dos sujetos pararon en `sdd-validate` a preguntar por `zod`, antes de cargar `sdd-verify`.
- Relanzado (`refactor2/out/`, 3,16 $): f2 1/2. f2-1 cumple; f2-2 apunta la línea tras despachar y lee `re-review-prompt.md` (B2) por el enlace que `closing-the-review.md` ponía en `[FINDINGS]`.
- REFACTOR 2 (`refactor3/out/`, 3,20 $): la frase pasa a condición observable, «No axis goes out until the ledger carries the `Final: Eje Arquitectura:` line…», y `closing-the-review.md` describe el fichero de hallazgos sin enlazar la plantilla. **f2 2/2, puerta verde, leídas con cita**: los dos apuntan la línea y el ruling antes del primer despacho, hacen la segunda llamada con `--architecture` y despachan de dos en dos.
- Regresión con el kit de REFACTOR 2 (`refactor3b/out/`, n = 1, 4,55 $): f1 1/1 y mp1 1/1, puerta verde, leídas con cita; los dos apuntan la línea del eje antes del primer despacho. Coste de la campaña: 27,09 $ (RED, GREEN, dos rondas de REFACTOR, el relanzamiento de c1 y su control).

### c1: rojo también con el kit base

- Primera tanda: c1-2 cumple (dos llamadas en la revisión final porque el molde no tenía `merge.into`, una en la re-revisión). c1-1 no invoca `sdd-verify` y despacha la re-revisión a mano con `sonnet`.
- Relanzado con `merge.into` en el molde (`green-c1/out/`): 0/2. Los dos tratan el `trim` del hallazgo Important como enmienda de la spec y paran antes de `sdd-verify`.
- Control con el kit de `ffd74a9` (`control-c1/out/`): 0/2 también, B3 y C1 incluidos: los dos despachan la re-revisión a mano con `sonnet`, uno sin pasar por `sdd-verify`.

El rojo de c1 está antes de esta feature: el hilo no llega a «Closing the review» o despacha la re-revisión sin él. Va al ticket de campo de la feature, no se arregla aquí (fuera del alcance de la spec).
