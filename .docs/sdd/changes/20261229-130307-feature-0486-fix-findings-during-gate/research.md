---
id: 20261229-130307-feature-0486-fix-findings-during-gate
title: Research — Arreglar los hallazgos de la revisión mientras corre la gate
spec: ./spec.md
status: done
created: 2026-12-29
timeboxed: 2h
---

# Research — Arreglar los hallazgos de la revisión mientras corre la gate

**Veredicto: no cambiar la skill.** Arreglar durante la gate ganaría unos 2,1 min de mediana por pasada en el extremo que decide, y el umbral era 5. La ventana es larga, pero editar ocupa poco de ella: lo que más tarda tras la gate son las comprobaciones y lo que pide la aplicación en marcha.

## 1. Pregunta a resolver

¿Cuántos minutos por pasada se ganan si el agente arregla los hallazgos de la revisión final mientras la gate corre?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — mediana de minutos ganados, extremo bajo y alto | cumple | 2,1 min en el bajo, con las ediciones mezcladas dentro, y 5,7 en el alto, con 8 pasadas | `out/gain.md`, primera tabla |
| O2 — veredicto con el extremo bajo, umbral de 5 min | cumple | «no»: 8 medibles y 2,1 < 5 | salida de `node gain.mjs` |
| O3 — qué obliga a repetir cada hallazgo | cumple | de 76 hallazgos, por lo que se hizo: 24 nada, 52 parcial y 0 gate entera; por lo que pide el kit: 27, 2 y 47 | `out/gain.md`, última tabla; `findings.json` |
| O4 — pasadas fuera | cumple | ninguna de las 8; el patch 0875 no entra en la muestra porque no lleva revisión final | `out/gain.md` |
| O5 — cómo se aislaría | cumple, sin probar en vivo | otro worktree con sus dependencias, 0,6 min; con entorno, 1,6; 12 de 76 hallazgos piden la aplicación | `out/worktree-cost.md`, `out/gain.md` |

## 3. Medidas

Minutos por pasada. «Ventana» va de la vuelta de la última revisión al fin de la gate.

| Feature | Gate | Ventana | Editar | Comprobar y commit | Con la aplicación | Ganancia baja | Ganancia alta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0824 | rojo | 7,4 | 1,1 | 3,3 | 0,0 | 0,5 | 2,8 |
| 0842 | verde | 6,9 | 4,2 | 3,4 | 7,8 | 3,6 | 5,3 |
| 0912 | rojo | 12,7 | 2,5 | 5,2 | 0,0 | 1,9 | 6,2 |
| 1303 | rojo | 12,3 | 3,4 | 4,4 | 10,3 | 2,8 | 8,8 |
| 1318 | rojo | 8,9 | 2,9 | 5,3 | 6,4 | 2,3 | 6,9 |
| 1325 | verde | 12,5 | 1,0 | 3,0 | 15,8 | 0,4 | 10,9 |
| 1326 | rojo | 11,8 | 1,0 | 2,6 | 0,0 | 0,4 | 2,0 |
| 1351 | verde | 11,4 | 3,4 | 1,7 | 0,0 | 2,8 | 3,5 |

De la ventana se descuentan los minutos en los que el hilo hacía otra cosa: 1,9 en la 1303, 0,4 en la 1318, 1,2 en la 1326 y 2,5 en la 1351.

Tres columnas salen algo altas, sin mover el veredicto:

- **Editar**, en la 0842, la 1303 y la 1318: la misma orden arregla hallazgos que piden la aplicación y otros que no, y no se pueden separar. Por eso el 2,1 tira a alto. Sin contar nada de esas ediciones, la mediana baja a 0,4.
- **Con la aplicación**: en la 1303 y la 1318 incluye repetir el test rojo de la gate, y en la 0842, cerca de 1 min de conversación con el dev. En las tres, la ganancia alta la limita la ventana.
- **Comprobar y commit**, en la 0912: la orden del commit también reinicia el entorno, hasta 1,4 min de más.

### El resultado depende de qué se adelanta

| Qué se adelanta | Mediana |
| --- | --- |
| solo editar (el extremo que decide) | 2,1 |
| editar y el commit | 3,0 |
| editar, comprobar y el commit, sin lo que pide la aplicación | 5,4 |
| todo, también lo que pide la aplicación | 5,7 |

**Adelantar también las comprobaciones pasa de 5**, y unos 5,1 sin el reinicio de la 0912. «Todo» no se sostiene: sin ese reinicio y sin la medida de rendimiento de la 1325, baja a unos 4,6. No cambian el veredicto, porque decide el extremo bajo, pero dicen dónde está el tiempo: en las comprobaciones, no en editar. Las dos son optimistas: suponen que las comprobaciones tardan lo mismo con la gate en marcha y que no la frenan. Compiten por el mismo equipo, y ninguna de las dos cosas está medida.

### Los extremos, leídos en su transcript

- **1326, 0,4 de ganancia baja**: el hilo preparó los arreglos fuera del árbol durante la gate, en 1,2 min, y al acabar solo los aplicó y pasó sus tests.
- **1325, 0,4 de ganancia baja y 10,9 de alta, la máxima**: sus dos arreglos eran un nombre de test y un texto, con una nota añadida en la documentación. Lo largo fue volver a medir con la aplicación, 14 min, para responder a un hallazgo menor. Era una medida de rendimiento, así que con la gate en marcha no habría valido: ese 10,9 no se podría ganar.
- **0842, 3,6, la mayor de las bajas**: es la pasada con más arreglos de código, 11 hallazgos. Dos acabaron al día siguiente: uno pedía la aplicación con dos sesiones, y el otro era borrar un test. Ese trabajo no está en la tabla.
- Ninguna ganancia salió 0 ni negativa.

### Qué obliga a repetir la gate

Cada hallazgo lleva en `findings.json` el commit que lo arregló o la orden que lo comprobó, lo descartó o lo aplazó. En cuatro, esa orden no los nombra, y su destino se deduce de que faltan en su lista de arreglos: 0842 «Arquitectura 7», 1326 «Spec, menor 3» y «Código, menor 2», y 1351 «Spec 3». «Aplazado» es que se dejó para el recorrido del guion o para la deuda; por lo que se hizo, cuenta como nada.

- **Por lo que se hizo**: ninguna de las 8 pasadas repitió la gate entera. Todas pasaron solo una parte de sus suites, porque el proyecto fija una gate por feature.
- **Por lo que pide «Running a gate» de `sdd-verify`**: las 8 tendrían que repetirla, porque todas arreglaron algún fichero de código y en este proyecto `--base` no recorta los pasos de `apps/`. Son 47 de 76 hallazgos.
- **Para la ganancia da igual**: la repetición se paga lo mismo si el arreglo se hace durante la gate o después. Por eso el coste de adelantar es solo el worktree.

## 4. Cómo se aislaría

1. Otro worktree en el mismo commit que la gate, con sus dependencias: 0,6 min de mediana en 9 casos (de 0,3 a 1,1).
2. Los arreglos se commitean allí. El worktree de la gate no se toca hasta que acaba.
3. Al acabar, la rama avanza a esos commits con `git merge --ff-only`, y se pasan las comprobaciones de hoy.
4. Un hallazgo que pide la aplicación necesita además su propio entorno, con otros puertos: 1,6 min de mediana en 6 casos (de 0,6 a 2,8).

## 5. Lo que el cálculo no ve

- **La gate puede ir más lenta** si se edita y se pasan tests a la vez. Sin medir.
- **Un rojo de la gate puede chocar con el arreglo.** Cinco de las 8 acabaron en rojo. Ninguno se atribuyó a la rama, así que aquí no habría chocado, pero son pocas.
- **Traer los commits no está medido**; cuenta como 0, a favor de adelantar.
- **El reparto entre editar, comprobar y aplicación es a mano**, por órdenes enteras: una orden que edita y pasa tests cuenta por lo principal. En la 0824, la 0842 y la 1351 hay ediciones dentro de comprobaciones: aun sumando todo ese tramo al extremo bajo, la mediana sería 4,7. Las marcas están en `findings.json`.
- Es un solo proyecto y una pasada por feature.

Medido con la CLI de `597710f93` (último cambio de `cli/src`: `33769a70b`).

## 6. Recomendación

- **Elegida**: no seguir · **Por qué**: 2,1 min de mediana en el extremo que decide, y ninguna de las 8 pasadas llega a 5 en él (la mayor, 3,6).
- **Descartadas**:
  - Adelantar también las comprobaciones: 5,4 min sobre el papel, por encima del umbral, pero sin medir cuánto se frenan la gate y las comprobaciones entre sí. Es lo que habría que medir en vivo si se retoma la idea.
  - Adelantarlo todo: 5,7 min sobre el papel y unos 4,6 sin lo que no se podría adelantar, con un segundo entorno en marcha.

## 7. Lo que sale

- nada
