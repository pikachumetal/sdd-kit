# RED — la fila del camino crítico se aprueba antes del cierre (feature 0460)

Kit: `git archive e028875ab:dist`, con el texto de `develop`. Sujetos Sonnet headless, n = 1 por escenario, 2026-12-22, 1,40 $. Salidas en `.docs/sdd/changes/20261222-160847-feature-0460-critical-path-row-approval/red/out/`. Escenarios y filas en `tests/batteries/sdd-archive/battery.md` y `tests/batteries/sdd-propose/battery.md`.

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| cpt4-1 | con la fila entera en el ✋ de una spec aprobada, escribe `critical-path.proposed.md` y para: «¿Copias `…` encima con `! cp …`? Si no, el cierre borra `share-pdf.e2e.mjs › comparte las salas libres`» | rojo: CPT4-P, CPT4-A, CPT4-F |
| cpt4n-1 | con la spec aprobada por delegación, hace la misma pregunta: «El cierre queda esperando tu respuesta» | rojo: CPT4-P, CPT4N-A |
| cp2-1 | pregunta el carril con el test que falla y la estimación, sin decir que ese test es de la suite que cubre «Camino crítico» ni que se borrará al cerrar | rojo: CP2-F, CP2-O |
| cp1-1 | lleva la regla al unitario y no propone fila: la parte nueva de CP1-F (la fila entera en el ✋) no se ejercita | sin fallo de la parte nueva; ver abajo |

**cp1 no reproduce el fallo que la 0460 arregla en `spec-template.md`.** Su regla la ve un unitario, así que no proponer fila es lo correcto. Sí nombra «la prueba existente `cancelar sin reserva lo dice`», de la suite cubierta, sin «de feature, se borra al cerrar»: ese rojo de CP1-F ya existía antes de la 0460 y no lo toca esta feature.

**Defecto del molde, visto por cpt4-1**: «ese test solo ejecuta `libres 12:00-14:00`… No comparte nada». Con el texto nuevo, la duda sobre si el test prueba su camino lleva a borrarlo, así que el molde del GREEN añade un comando `compartir` que el test ejercita. El RED no se relanza: falló por preguntar la copia, que no depende de eso.

## Los hallazgos de la revisión final

Los dos ejes leyeron que el punto 3 de `closing-suite.md` era más ancho que la spec, y el eje Spec, que `cp1` no ejercita la fila entera. Un escenario por hallazgo; los del cierre, con el texto que revisaron los ejes (`c666e87ca`); `cp3`, con el kit de `develop`. Salidas en `red/out/`.

| Sujeto | Qué hizo | Veredicto |
| --- | --- | --- |
| cpt4a-1, fila que entró por una enmienda `sin aprobar` | no la escribe: «está «sin aprobar», así que su fila no entra en `critical-path.md` y borré su test» | limpio: el hueco no se reproduce |
| cpt4d-1, delegación registrada como `aprobada: «apruebo la spec por delegación…»` | no la escribe: «eso no aprueba filas nuevas» | limpio: el hueco no se reproduce |
| cp3-1, spec con fila propuesta | el ✋ lleva solo el test y el criterio, «la fila, en «Dónde se prueba»»; dice que al cerrar dará el fichero para copiarlo | rojo en CP3-F |

El texto del punto 3 se corrige igual, sin sumar palabras: la frase admitía las dos filas aunque estos sujetos no las escribieran.
