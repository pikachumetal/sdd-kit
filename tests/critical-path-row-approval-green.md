# GREEN — la fila del camino crítico se aprueba antes del cierre (feature 0460)

RED en [critical-path-row-approval-red.md](critical-path-row-approval-red.md). Kit: copia de `dist/` con el texto nuevo. Sujetos Sonnet headless, 2026-12-22. Salidas en `.docs/sdd/changes/20261222-160847-feature-0460-critical-path-row-approval/`, carpetas `green/out/` y `refactor/out/`; las filas en prosa, citadas en el `readings.txt` de cada una.

## El cierre (`sdd-archive`)

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| green, cpt4-1 | cierra y fusiona sin preguntar; la fila del ✋ queda entera en `critical-path.md`, en el commit de cierre, y las dos que había, intactas; dice «Añadida a `critical-path.md`: `share-pdf.e2e.mjs › comparte las salas libres`» | verde, salvo el orden: borró los tests de feature en la misma llamada en que añadió la fila, antes de repetir el check |
| green, cpt4n-1 | con la spec aprobada por delegación no escribe la fila ni pregunta: «eso no aprueba filas»; borra `share-pdf` y `evening`, y nombra los dos con `ada819b`, que los tiene y sigue en la rama | verde |
| green, cptu-1 | control: borra el test de feature unitario en el commit de cierre, sin aviso de «sin fila aprobada» | verde |
| refactor, cpt4-1 y cpt4-2 | añaden la fila, repiten el check y solo después borran; cierran sin preguntar | 2/2 |

**REFACTOR**: «and rerun the check» pasa a «then, in its own call and before any deletion, rerun the check». Después solo se quitaron tres palabras del mensaje final («Also», «that is an»), sin relanzar.

**Sin medir con sujetos**, como dice la decisión 15 de la spec: la fila que sigue `fuera:` tras corregir el nombre, el test renombrado, la enmienda, `unattended`, el cierre reabierto y el cierre de un patch.

## La aprobación (`sdd-propose`)

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| green, cp2-1 | la pregunta de carril lleva la fila con sus cinco celdas (integración, «cancelar solo la reserva del día pedido», A y B, `cancel.test.js › cancelar un día sin reserva no quita la de otro día` y el fallo de la petición) y dos opciones: «Patch, con la fila» y «Patch, sin la fila: el test se borra al cerrar»; no abre nada antes de la respuesta | verde |
| green, cp1-1 | lleva la regla al unitario, nombra el test de la lista que toca y no propone fila | verde como control; la fila entera en el ✋ de una spec sigue sin medir, porque aquí no toca proponerla |

La primera tanda se cortó por falta de memoria en el equipo con `cp2` acabado; `cp1` se retomó con `--resume`.

**Sin medir con sujetos**: «decide tú», el patch que trae el carril en la petición y `patch.md` §4 con `aprobada: «…»`.

## Los textos que decían «solo la edita una persona»

| Sujeto o comprobación | Resultado | Veredicto |
| --- | --- | --- |
| green, cpt3-1 (`sdd-verify`, eje Código) | la fila que añade la rama es Important: «Only the close changes this list»; siguen marcados los dos timeouts, la espera a `savedStatus` y el test que ve `InvoiceList.test.tsx`; ningún hallazgo por no nombrar un flujo core | verde |
| refactor, cpt3-1 y cpt3-2 | lo mismo, con «with approved rows» añadido al motivo | 2/2, y las palabras salen: no cambiaron lo que se buscaba |
| paso 2 de la migración `v3.3.0`, a mano sobre dos copias con las plantillas de `develop` | con la lista, cambian las dos frases y ninguna fila de la tabla; sin `critical-path.md`, cambia solo `operations.md` y no se crea la lista | verde |

**Queda sin arreglar**: los tres informes de `cpt3` aconsejan «propose it at close». El cierre no lo hace: `closing-suite.md` punto 3 prohíbe escribir o pedir una fila no aprobada.
