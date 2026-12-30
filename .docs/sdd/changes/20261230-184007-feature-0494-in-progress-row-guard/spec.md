---
id: 20261230-184007-feature-0494-in-progress-row-guard
feature: 0494
parent: 0492
title: Una fila en curso no la cogen dos, se puede retomar y avisa si está parada
mode: full
status: approved
created: 2026-12-30
author: Claude, con Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-30
---

# Spec — Una fila en curso no la cogen dos, se puede retomar y avisa si está parada

🦆 Hoy Ana arranca la 0942 y, si su proyecto no publica `develop`, Luis la arranca también y la hacen los dos. Con el cambio, arrancar siempre sube la marca de «en curso», y solo eso: Luis ve `la 0942 ya está en curso: la arrancó Ana…` y para. Si a Luis se le corta la sesión, vuelve a pedir «arranca la 0942» en su rama y el agente sigue donde iba. Y si una fila en curso pasa más de 3 días laborables sin commits, el chequeo del roadmap avisa, sin bloquear nada.

Validación: agente — este repo valida en campo (`validation.mode: field`): se cierra con tests, sujetos y la prueba con dos clones, y el uso real llega por los tickets.

## Capacidades

- Modificadas: `feature-ids` — arrancar publica siempre el `🔄`, y solo eso; quien la arrancó la retoma en su rama
- Modificadas: `control-profiles` — el push del `🔄` al arrancar no se confirma
- Modificadas: `roadmap` — aviso de una fila en curso sin commits
- Modificadas: `feature-flow` — retomar una sesión cortada antes de la spec; el «sí» a la fila de otro, con trabajo propio en la rama

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (salida y códigos de `sdd id claim` y `sdd roadmap check`), MODIFIED (seis requisitos), cuatro capacidades · tamaño: ~150 líneas en ~10 ficheros
- Dominio (opus): si queda algún camino en el que dos personas arrancan la misma fila, y si «misma persona y misma rama» deja pasar a quien no debe (señal: contrato público + MODIFIED)
- Técnica (sonnet): si publicar un commit hecho sobre `origin/develop` deja mal el `develop` local cuando los dos han avanzado, y si el aviso cuesta demasiado en el pre-commit (señal: contrato público)
- Mínimo razonable: solo técnica — deja sin mirar los caminos por los que una fila se coge dos veces
```

1. **Enfoque**: A (un commit con solo `ROADMAP.md`, hecho sobre `origin/develop`), frente a B y C (ver Approach).
2. **También con `merge.push: true` sube solo el `🔄`**, si la fila ya está publicada. Hoy empuja tu `develop` local entero, con lo que tengas sin publicar. Una sola regla para todos, y menos código.
3. **Una fila que aún no está en el remoto sigue como hoy.** Con `merge.push: true` se publica con todo `develop`, también al renumerarla. Sin él, el `🔄` se queda en tu `develop` local. Nadie más ve esa fila, así que nadie puede cogerla.
4. **Trabajo propio en la rama**: la fila se marca igual, publicada o no, y la rama no se mueve. Desaparecen `roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre` y su coletilla `; pon «Asignada a» Luis en esta rama`.
5. **Dónde se apunta la rama**: en el commit del `🔄`, con una línea `Rama: feature/0942-x`. No hay columna nueva en el roadmap ni fichero nuevo. Arrancada sin rama o desde `develop`, no la lleva: retomarla para, y el agente te pregunta.
6. **Cuándo es tuya**: fila `🔄`, la misma persona (con `.mailmap`), la misma rama y la fila asignada a ti o a nadie. Escribe `roadmap: la 0942 ya es tuya; sigue` y sale con 0. Manda el último commit que la puso en `🔄`. Retomar pone al día `develop` local y la rama, como un arranque. Con el `🔄` solo en tu `develop` local, primero se intenta publicar; si no se puede, vale la misma regla.
7. **Dos sesiones tuyas en la misma rama** no se distinguen de una retomada: siguen las dos.
8. **Qué cuenta como actividad**: el último commit, en cualquier rama local o remota que tengas, que nombra el id, o el último de una rama con ese id en su nombre. No ve lo que no se ha subido ni lo que no has traído con `fetch`. Un apunte que nombre la fila la da por activa.
9. **Los días** se cuentan desde el día siguiente al último commit hasta hoy, sin sábados ni domingos, en la hora de tu máquina. Un festivo cuenta como laborable. Con el último commit un jueves, avisa el miércoles siguiente.
10. **El aviso**: `aviso: línea 7: la 0942 (Ana) lleva 4 días laborables sin commits`; sin nadie asignado, `(sin asignar)`. Sale también en el pre-commit de este repo, no en su CI, que no corre `sdd roadmap check`. Sin repositorio git, o sin ningún commit que la nombre, no dice nada.
11. **Son 3 días fijos para todos los proyectos**, sin clave en `sdd-kit.json`.
12. **Solo en `ROADMAP.md`**: el roadmap 2.x no avisa.
13. **La integración protegida** se comporta como hoy: con la fila ya publicada, `🔄` en local, sin etiqueta. La capacidad lo mezclaba con el caso de la fila sin publicar, que sí la lleva, y el delta los separa. Va a `debt.md`, «En espera». El primer GIVEN de la fila 0494 era ese caso; lo sustituye el mismo con `merge.push: false`.
14. **El commit del `🔄` no pasa por los hooks de commit** ni se firma: lo crea git sin worktree. Hoy sí pasa por el pre-commit de tu `develop`. No valido el roadmap antes de publicar: la capacidad ya manda marcar aunque otra fila esté mal, y el commit solo mueve una. Si el remoto exige firma, queda como protegida.
15. **Ninguna skill se toca salvo que el RED lo pida**: ni `sdd-propose`, cuyo paso 3 ya ejecuta `sdd id claim`, ni la frase de `control-profiles.md` sobre las acciones hacia fuera. En `id1` los agentes ya arrancan sin `merge.push` y sin pedir permiso. La pregunta de `sdd-config` sobre `merge.push` habla del merge del cierre y sigue siendo cierta.
16. **Un proyecto en una subcarpeta del repositorio** sigue sin comprobar nada en el remoto al arrancar. El ticket lo cita; nadie lo ha sufrido.
17. **Fila propuesta para el camino crítico**: Integración · arrancar publica solo el `🔄` sin `merge.push` · A · `ids/claim.slow.test.ts › sdd id claim con merge.push false › publishes only the started row and stops the second clone` · ticket de la 0491 §1: dos clones arrancan la misma fila y salen con 0.
18. **Sin paso de migración, y dos avisos para el changelog**: con `merge.push: false`, el `🔄` sube a `develop`; y una fila que ya estaba en curso no lleva la rama apuntada. Si su `🔄` solo está en local, relanzar `sdd id claim` desde tu rama lo publica y la apunta. Si ya está en el remoto, retomarla para una vez y el agente pregunta.
19. **Si tu `develop` local no puede integrar lo publicado** (conflicto o un hook en rojo), la fila ya es tuya: sale con 0, `develop` local vuelve a como estaba, la rama no avanza y escribe `develop: no integra la fila publicada; hazlo con sdd merge o a mano: <motivo>`.
20. **Coste del aviso en el pre-commit**: de 50 a 110 ms por fila `🔄`, medido en este repo.
21. **Delta probado en una copia**: `sdd capability merge` lo acepta entero, con 4 requisitos nuevos, 6 sustituidos y 7 reglas. `sdd spec size` avisa de que la spec es larga: más de la mitad son requisitos copiados enteros, como pide la fusión.
- Review: 29 hallazgos en dos rondas, 29 aceptados, 3 de ellos en parte → review.md
- Política de modelos: revisores de la spec, según `sdd-spec-review` · revisión final: Spec opus+high, Código sonnet+high, Arquitectura opus+high si el plan la pide · sujetos sonnet por tandas · en paralelo hasta 3

### Lo nuevo, ejecutado

«Hoy» es la CLI de esta rama, con un remoto *bare* y dos clones temporales. «Prototipo» son las órdenes de git del enfoque A y la cuenta de días, fuera del repo.

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| Arrancar una fila publicada sube solo el `🔄`, diga lo que diga `merge.push` | prototipo, con un merge local sin publicar → en `origin/develop` cambia solo `ROADMAP.md`, y el merge sigue sin publicar en `develop` local | hoy, `merge.push: false` → Ana y Luis salen con 0, `sin publicar`, y el remoto sigue `⏳` |
| Con trabajo propio también se publica (`roadmap: la 0942 pasa a 🔄 en Now; publicada en origin/develop`) | sin medir — falta el código; la publicación es la del prototipo | hoy → los dos salen con 0 y `la rama tiene trabajo propio; la 0942 sigue ⏳` |
| Quien arrancó una fila la retoma en su rama (`roadmap: la 0942 ya es tuya; sigue`) | prototipo → el commit del `🔄` devuelve `Luis` y `feature/0942-x` | hoy → `la 0942 ya está en curso: la arrancó Luis el 2026-12-30 a las 19:43`, sale con 1 |
| Una fila en curso sin commits avisa (`aviso: línea 7: la 0942 (Ana) lleva 4 días laborables sin commits`) | prototipo de la cuenta: del jueves 2026-12-24 al miércoles 30 → 4, avisa; del sábado 26 al jueves 31 → 4, avisa | del jueves 24 al martes 29 → 3, calla; hoy, con un commit del 2026-12-17 → `Roadmap válido`, sin aviso |
| El umbral de 3 días laborables | las 4 filas paradas entre 7 y 12 días del ticket → siempre avisa: 7 días naturales son 5 laborables | 70 de las 71 filas arrancadas aquí desde octubre, con huecos de menos de un día → siempre calla; la 0444, de jueves a lunes → 2 laborables, calla |
| Una sesión cortada se retoma pidiendo la misma fila | sin medir — falta lanzar sujetos: RED y GREEN `id6` | sin medir — falta lo mismo; hoy la CLI sale con 1 |

### Decisiones tomadas con el dev-lead

- La integración protegida va a deuda — «este caso lo podrias dejar en deuda por si algun dia, pero el kit necesita que el develop no este protegido»
- Coger una fila se publica siempre — «para coger la tarea debe dar igual merge.push […] el kit tiene que poder pushear que ha cogido la tarea» (cambia lo que fijó en la 0491)
- Con `merge.push: false` sube solo el `🔄` — «solo tiene que subir ROADMAP.md con 🔄, si hay mas cambios no hay que subirlos a develop/dev»
- Retomar lo distingue la CLI, por persona y rama — «si, claramente tiene que funcionar con ORCA o que el user cree el worktree»; el resto, «no se […] que me recomiendas», y la recomendación era esta (cambia lo que fijó en la 0491: parar también a la misma persona)
- El aviso, con más de 3 días — «2, pero no debe sumar sabado y domingo»

## Intent

El 2026-12-03 dos personas hicieron la misma fila. La 0491 para al segundo solo si el `🔄` llega al remoto, y hoy no llega sin `merge.push: true` ni con trabajo propio en la rama. A cambio, esa parada deja sin camino a quien se le corta la sesión antes de la spec. Y una fila `🔄` olvidada no se ve: en un proyecto consumidor, 4 de 14 llevaban entre 7 y 12 días sin commits.

Éxito: coger una fila publicada se ve desde otro clon, salvo con la integración protegida, en una subcarpeta o en el roadmap 2.x; retomar la propia no pide permiso y una fila parada se nota sola. Fracasa si arrancar publica algo más que el `🔄`, si retomar abre la puerta a otra persona o si el aviso salta en filas vivas.

## Scope

- Entra: `cli/src/ids/claim.ts` y `cli/src/roadmap/start.ts` (publicar el `🔄`, apuntar la rama y reconocer la propia)
- Entra: `cli/src/roadmap/check.ts` y un módulo nuevo para el aviso, `cli/src/roadmap/stale.ts`
- Entra: el escenario `id6` y su molde en `tests/batteries/sdd-propose/`
- Entra: la frase de `.docs/workflow/usage-guide.md` que dice que para «aunque seas tú en otra sesión» y que hace falta `merge.push: true`
- Entra: la frase de `PRODUCT.md` («Lo que la autonomía no cubre») que confirma todo push salvo el del cierre, y la ADR que sustituye a la 0033
- Entra: una fila en `.docs/sdd/steering/debt.md`, «En espera», para la integración protegida
- Entra, si el RED lo exhibe: el paso 3 de `skills/sdd-propose/SKILL.md` y la frase «every outward action» de `skills/sdd-propose/references/control-profiles.md`, sin sumar palabras
- No entra: la integración protegida; un proyecto en una subcarpeta; el roadmap 2.x; soltar sola una fila parada; el aviso configurable

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `la rama tiene trabajo propio` | `cli/src/ids/claim.ts`, `.docs/sdd/capabilities/feature-ids.md` | sale: delta, `MODIFIED` |
| `pon «Asignada a»` | `cli/src/ids/claim.ts`, `.docs/sdd/capabilities/feature-ids.md` | sale: delta, `MODIFIED` |
| «y trabajo propio en la rama, el agente escribe» | `.docs/sdd/capabilities/feature-flow.md` | delta, `MODIFIED` |
| «con trabajo propio en la rama no marca» | `.docs/sdd/capabilities/feature-ids.md` | delta, `MODIFIED` |
| «salvo el push de la rama de integración tras el merge del cierre» | `.docs/sdd/capabilities/control-profiles.md`, `PRODUCT.md` | delta, `MODIFIED`; Scope |
| «aunque seas tú en otra sesión» | `.docs/workflow/usage-guide.md` | Scope: la frase se sustituye |

- Filas que implementa: 0494 → `ROADMAP.md`; el Abierto de la 0492 la nombra y sigue valiendo

## Approach

- **A. Un commit con solo `ROADMAP.md`, hecho sobre `origin/develop`.** Git lo crea sin worktree (`mktree` y `commit-tree`), se empuja ese commit y después el `develop` local lo integra. Cuesta que el `develop` local lleve un merge si tenía cosas sin publicar.
- **B. Un worktree temporal en `origin/develop`.** El mismo resultado con órdenes más conocidas, pero en cada arranque saca un segundo worktree entero: aquí son miles de ficheros.
- **C. Una etiqueta por fila arrancada.** No toca `develop`, pero el `🔄` no se ve en el roadmap de los demás, las etiquetas no se borran y la ADR 0033 ya la descartó.
- Elegido: A — es lo que pidió el dev-lead, que solo suba el `🔄`, y lo comprueba el prototipo.

Lo que fija:

- El orden es integrar el remoto en `develop` local, publicar el commit e integrarlo. Un conflicto con el remoto para antes de publicar, como hoy; uno después de publicar no deshace nada publicado (decisión 19).
- Si el remoto avanzó entretanto, se reintenta hasta 3 veces, como hoy, y en el reintento el `🔄` de otro para.
- Si el remoto rechaza el push sin haber avanzado, está protegido: el `🔄` se queda en `develop` local, como hoy.
- La rama solo avanza si no tiene commits propios, como hoy.
- El aviso vive en su módulo: la cuenta de días es una función pura, y la fecha del último commit sale de git.

Art. I, qué sale: el resultado «trabajo propio» del arranque con sus dos textos, y la condición de `merge.push` para parar.

## Dónde se prueba

- Qué fila es tuya (persona, rama, asignada a otra persona, `✅`) y el commit que la arrancó: unitarios de `cli/test/roadmap/start.test.ts`; que un merge no cuenta como arranque, en el test lento de retomar
- La cuenta de días y el texto del aviso: unitario nuevo `cli/test/roadmap/stale.test.ts`; con commits fechados (en `HEAD`, solo en una rama remota y en una rama con el id en el nombre) y el código de salida, en el mismo fichero, con un repositorio git temporal
- Arrancar con `merge.push: false` y un merge local sin publicar, y el segundo clon que para: `cli/test/ids/claim.slow.test.ts` — fila propuesta: A
- Trabajo propio en la rama, retomar en la propia rama, el push rechazado por protegido y el `develop` local que no puede integrar lo publicado: `cli/test/ids/claim.slow.test.ts` — de feature, se borran al cerrar
- Lo que hace el agente al retomar: batería de `sdd-propose`, `id6` (la 0012 `🔄` de la misma persona, arrancada en esa rama, sin spec; pasa solo si el transcript lleva `sdd id claim` con `ya es tuya; sigue` antes de la entrevista, sin preguntar de quién es la fila y sin `id next --reserve`), con `id5` (la tiene otra persona) como control

## Términos y ADR

- Términos resueltos: **Fila parada** — una fila `🔄` con más de 3 días laborables sin commits (se evita «caducada»: no caduca)
- ADR candidatas: arrancar publica siempre el `🔄`, en un commit propio y con cualquier `merge.push` — alternativa descartada: publicar `develop` solo con `merge.push: true`. Sustituye a la ADR 0033

## Delta de comportamiento

### Capacidad: `feature-ids`

#### ADDED — Arrancar una fila publicada sube solo el `🔄`, diga lo que diga `merge.push`

- GIVEN en `origin/develop`, la fila 0942 `⏳` en Next; `merge.push: false`; y el clon de Ana, en la rama `feature/0942-x`, con `merge: feature/0900` en su `develop` local sin publicar
- WHEN Ana ejecuta `sdd id claim`
- THEN escribe `id: 0942 ya estaba en origin/develop` y `roadmap: la 0942 pasa a 🔄 en Now; publicada en origin/develop`, y sale con 0
- AND `origin/develop` avanza un solo commit, `docs(roadmap): la 0942 arranca`, que solo cambia `ROADMAP.md`; `merge: feature/0900` sigue sin publicar, y `develop` local lleva los dos
- AND si después Luis ejecuta `sdd id claim` en su clon, escribe `la 0942 ya está en curso: la arrancó Ana el <fecha> a las <hora>` y sale con 1
- AND da lo mismo sin la clave `merge.push` y con `merge.push: true`
- AND el commit lleva la línea `Rama: feature/0942-x`; arrancada sin rama o desde `develop`, no la lleva
- AND con el `🔄` de Ana solo en su `develop` local y la fila `⏳` en `origin/develop`, relanzarlo desde `feature/0942-x` lo publica igual, si el commit local lleva esa `Rama:` o no lleva ninguna; con la `Rama:` de otra rama, para con `la 0942 ya está en curso: la arrancó Ana el <fecha> a las <hora>`
- AND si `develop` local no puede integrar el commit ya publicado, por un conflicto o por un hook, vuelve a como estaba, la rama no avanza, escribe además `develop: no integra la fila publicada; hazlo con sdd merge o a mano: <motivo>` y sale con 0
- AND no se ve desde otro clon con la integración protegida, en un proyecto en una subcarpeta de su repositorio o con el roadmap 2.x: ahí dos personas pueden arrancar la misma fila

#### ADDED — Quien arrancó una fila la retoma en su rama

- GIVEN la 0942 `🔄` en `origin/develop`, arrancada por Luis desde `feature/0942-x` y asignada a Luis
- WHEN Luis ejecuta otra vez `sdd id claim` desde `feature/0942-x`, en el mismo clon o en otro
- THEN escribe `id: 0942 ya estaba en origin/develop; nada que publicar` y `roadmap: la 0942 ya es tuya; sigue`, sale con 0 y no publica nada
- AND para con `la 0942 ya está en curso: la arrancó Luis el <fecha> a las <hora>` si la ejecuta desde `feature/0942-y`, si el commit que la arrancó no lleva `Rama:`, o si la fila ya es `✅` o `🧪`
- AND para igual si la fila está asignada ahora a Bea; sin asignar, sigue siendo de Luis
- AND si la fila se soltó y se volvió a arrancar, manda el último commit que la puso en `🔄`; un merge que lo trae no cuenta: Ana, con un merge local sin publicar al arrancar, relanza y recibe `ya es tuya; sigue`
- AND retomar pone al día `develop` local y hace avanzar la rama si no tiene commits propios, como al arrancar; si `develop` local no puede integrar el remoto, sale igual con 0 y con la línea `develop:` de «Arrancar una fila publicada sube solo el `🔄`, diga lo que diga `merge.push`»
- AND en modo `tracker` escribe solo `roadmap: la 4711 ya es tuya; sigue` y sale con 0
- AND dos sesiones con el mismo `user.name` y la misma rama siguen las dos
- AND con el `🔄` solo en `develop` local, porque la fila no está publicada, la integración está protegida (tras reintentar el push y volver a rechazarse) o no hay remoto, la misma regla: en su rama escribe `roadmap: la 0942 ya es tuya; sigue` y sale con 0, y desde otra para con el mismo error
- AND si `.mailmap` une `Luis Gil` y `Luis Gil Mora`, son la misma persona

#### MODIFIED — Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración

- GIVEN un proyecto en modo `sequence` con el remoto `origin`, la integración `develop` y `merge.push: true`; en `origin/develop`, `ROADMAP.md` con la fila `| 0427 | — | **Now solo lleva lo arrancado…** | ⏳ | — | M | — | — |` en `## Next` y una `🔄` 0399 en `## Now`; `develop` local por detrás de `origin/develop`; y la rama `feature/0427-now-started-next-pending` sin commits propios ni cambios sin commitear
- WHEN se ejecuta `sdd id claim` desde el worktree de esa rama
- THEN escribe, en este orden, `id: 0427 ya estaba en origin/develop` y `roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop`, y sale con 0
- AND `origin/develop` lleva el commit `docs(roadmap): la 0427 arranca` sobre el `origin/develop` de antes, con la fila `🔄` en `## Now` tras la 0399 y sin ella en `## Next`; el resto de `ROADMAP.md` no cambia, y `sdd roadmap check` sobre él escribe `Roadmap válido`
- AND la rama apunta a ese commit
- AND con la fila `⏳` asignada a Ana, que es quien arranca, queda `🔄`, junto a las demás `🔄` de Ana en Now
- AND con la fila `⏳` arrancada por Ana y la 0399 `🔄` sin asignar como única fila de Now, la 0427 entra por delante de la 0399, y `sdd roadmap check` escribe `Roadmap válido`
- REMOVED AND con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, escribe `la 0427 ya está en curso: la arrancó Ana el 2026-12-29 a las 10:15`, no toca `develop` local ni la rama, no hace push y sale con 1, también si quien la arrancó es la misma persona o la rama tiene trabajo propio; el nombre y la hora (la local de quien lo lee) son los del commit que puso el `🔄` o, si nunca lo tuvo, los del que puso el `✅` o el `🧪`; si ningún commit lo enseña, escribe `la 0427 ya está en curso en origin/develop`
- AND con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, y salvo que sea tuya («Quien arrancó una fila la retoma en su rama»), escribe `la 0427 ya está en curso: la arrancó Ana el 2026-12-29 a las 10:15`, no toca `develop` local ni la rama, no hace push y sale con 1, con cualquier `merge.push` y también si la rama tiene trabajo propio; el nombre y la hora (la local de quien lo lee) son los del commit que puso el `🔄` o, si nunca lo tuvo, los del que puso el `✅` o el `🧪`; si ningún commit lo enseña, escribe `la 0427 ya está en curso en origin/develop`
- AND si dos clones la arrancan a la vez, uno publica el `🔄` y sale con 0, y el otro para con ese error
- AND una fila `🔄` no caduca: solo la suelta quien cambia su estado en el roadmap
- REMOVED AND con la fila `🔄`, `✅` o `🧪` en `origin/develop` y sin `merge.push: true`, o con la fila `⏸️` propia o sin asignar, o sin fila de la `0427`, escribe solo `id: 0427 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0
- AND con la fila `⏸️` propia o sin asignar, o sin fila de la `0427`, escribe solo `id: 0427 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0
- AND con la fila `⏳` de la 0427, propia o sin asignar, en `## Later`, escribe `roadmap: la 0427 está en Later; no se marca: súbela a Next con su brief` y no publica nada; con dos filas `0427`, escribe `roadmap: la 0427 no es una sola fila de Next; no se marca`
- AND con un estado no reconocido en otra fila de `ROADMAP.md`, o con otra `⏳` en Now de un proyecto sin migrar, marca igual y solo mueve la fila de la 0427: las demás filas no cambian de sitio
- AND con la fila `⏳` de la 0427 en `## Now` (sin migrar), la marca `🔄` y la coloca como si viniera de Next
- REMOVED AND con la fila propia o sin asignar, si la rama tiene trabajo propio (commits por delante de `develop` o cambios en ficheros con seguimiento; un fichero sin seguimiento no cuenta), escribe `roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre`, no marca ni publica nada por el marcado y la rama no avanza
- AND con la fila propia o sin asignar, si la rama tiene trabajo propio (commits por delante de `develop` o cambios en ficheros con seguimiento), marca y publica la fila igual, y la rama no avanza
- AND con renumeración (la `0427` ya la tiene otro y pasa a `0430`), el commit `chore(roadmap): la 0427 pasa a 0430` va antes que `docs(roadmap): la 0430 arranca`, los dos en el mismo push, y escribe `id: la 0427 ya la tiene otro en origin/develop; la 0427 pasa a 0430`, `roadmap: la 0430 pasa a 🔄 en Now; publicada en origin/develop`, `rama: …` y `worktree: …`, en este orden
- AND si el push se rechaza porque el remoto avanzó, el reintento rehace el marcado sobre el `develop` integrado, con un solo commit de marcado; lo mismo si lo rechaza porque otro push tiene la rama bloqueada; tras 3 intentos sale con 1, no escribe línea `roadmap:` y `develop` local vuelve al commit de antes del claim
- REMOVED AND con la integración protegida o sin `merge.push: true`, el commit queda en `develop` local, escribe `roadmap: la 0427 pasa a 🔄 en Now de 'develop' local, sin publicar` tras la línea `push:` de la etiqueta, y la etiqueta `sdd-id/0427` apunta a `develop` local con el marcado
- AND con la fila ya publicada `⏳` y la integración protegida, el `🔄` queda en un commit de `develop` local, escribe `roadmap: la 0427 pasa a 🔄 en Now de 'develop' local, sin publicar` y sale con 0, sin etiqueta
- AND con la fila sin publicar en `origin/develop`, y la integración protegida o sin `merge.push: true`, escribe esa misma línea tras la línea `push:` de la etiqueta, y la etiqueta `sdd-id/0427` apunta a `develop` local con el marcado
- AND si el worktree donde está `develop` tiene cambios sin commitear, escribe `destino con cambios: <ruta>; límpialo y relanza sdd id claim`, no toca nada y sale con 1
- REMOVED AND en modo `tracker`, en la rama `feature/4711-export` con la fila `4711` `⏳` en Next, no reclama, no numera ni etiqueta: escribe solo `roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop` y sale con 0; con `--id 4711` en una rama sin número, igual; sin id en la rama ni `--id`, el `UsageError` vigente; en `feature/0000-x`, `roadmap: la 0000 no es una sola fila de Next; no se marca`; con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, para con el mismo error que en `sequence`; protegido o sin `merge.push: true`, deja el marcado en `develop` local, sin etiqueta
- AND en modo `tracker`, en la rama `feature/4711-export` con la fila `4711` `⏳` en Next, no reclama, no numera ni etiqueta: escribe solo `roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop` y sale con 0; con `--id 4711` en una rama sin número, igual; sin id en la rama ni `--id`, el `UsageError` vigente; en `feature/0000-x`, `roadmap: la 0000 no es una sola fila de Next; no se marca`; con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, para con el mismo error que en `sequence`, salvo que sea tuya; sin `merge.push: true` publica igual, si la fila está en `origin/develop`; con la integración protegida, o con la fila sin publicar y sin `merge.push: true`, deja el marcado en `develop` local, sin etiqueta
- AND con el roadmap 2.x (`.docs/sdd/roadmap.md`) no marca nada ni escribe línea `roadmap:`

#### MODIFIED — Arrancar una fila asignada a otro para y lo dice

- GIVEN en `origin/develop`, la fila 0943 `⏳` de Next con «Asignada a» `Ana`; `merge.push: true`; y Luis (`user.name`) en la rama `feature/0943-export-pdf`
- WHEN ejecuta `sdd id claim`
- THEN escribe `la 0943 está asignada a Ana; con el «sí» del usuario, relanza con --reassign "Ana"`, sale con 1 y no cambia ni `origin/develop`, ni `develop` local, ni la rama
- AND con `sdd id claim --reassign "Ana"`, la 0943 queda `🔄` en Now y asignada a `Luis`, publicada en `origin/develop`
- AND si la fila ha pasado a Bea, `--reassign "Ana"` para igual y nombra a Bea
- AND con «Asignada a» vacía o `Luis`, queda `🔄` y asignada a `Luis` sin `--reassign`
- AND para igual si la fila está en Later o aparcada, si la rama tiene trabajo propio, sin `merge.push: true` o con la integración protegida; con `--reassign "Ana"`, sigue como con una fila libre: en Later o aparcada no se marca, y sigue asignada a Ana hasta que suba a Next y se arranque
- REMOVED AND con `--reassign "Ana"` y trabajo propio, escribe `roadmap: la rama tiene trabajo propio; la 0943 sigue ⏳ y la cierra el cierre; pon «Asignada a» Luis en esta rama`, sale con 0 y no publica nada
- AND con `--reassign "Ana"` y trabajo propio, la 0943 queda `🔄` y asignada a `Luis`, publicada en `origin/develop`, y la rama no avanza
- AND con la fila ya `🔄`, `✅` o `🧪`, `--reassign` no cambia nada: el arranque hace lo que hacía
- AND si `.mailmap` une `Luis Gil` y `Luis Gil Mora` en `Luis Gil`, con la fila asignada a cualquiera de los dos y `user.name` el otro, no para y escribe `Luis Gil`; sin `.mailmap`, son dos personas
- AND sin `user.name`, escribe `sin user.name: git config user.name "<tu nombre>"`, sale con 1 y no toca nada
- AND con el roadmap de seis columnas, arranca como antes: `⏳ Ana` pasa a `🔄 Ana`, sin parar

#### MODIFIED — Al arrancar, el push a la integración decide de quién es el id

- GIVEN un proyecto en modo `sequence` con el remoto `origin` y la integración `develop`; en `develop` local, la fila `0203` commiteada por `sdd roadmap publish` y sin publicar; `origin/develop` sin ningún `0203`; y la rama `feature/0203-single-id-sequence` sin commits propios
- WHEN se ejecuta `sdd id claim` desde el worktree de esa rama
- THEN hace fetch, publica `develop` en `origin`, escribe `id: 0203 es tuya; publicada en origin/develop` y sale con 0
- AND `origin/develop` tiene la fila `0203`, y la rama `feature/0203-single-id-sequence` apunta a la `develop` publicada
- AND si `develop` local tenía también la fila `0204` sin publicar y libre en `origin`, escribe antes `push: también publica 1 commit de 'develop' que no es de la 0203:` y `- <hash> <asunto>`
- REMOVED AND relanzado con la fila sin marcar, porque no está en el `ROADMAP.md` 3.0 o está `⏸️`, escribe `id: 0203 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0; con la fila ya `🔄`, para como en «Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración»
- AND relanzado con la fila sin marcar, porque no está en el `ROADMAP.md` 3.0 o está `⏸️`, escribe `id: 0203 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0; con la fila ya `🔄`, sigue si es tuya («Quien arrancó una fila la retoma en su rama») y si no, para
- AND si el worktree donde está `develop` tiene cambios sin commitear, escribe `destino con cambios: <ruta>; límpialo y relanza sdd id claim`, no toca nada y sale con 1

#### MODIFIED — Sin remoto, vale el contador local

- GIVEN un proyecto en modo `sequence` cuyo repositorio no tiene remoto, o cuya integración no tiene remoto, en la rama `feature/0203-x`
- WHEN se ejecuta `sdd id claim`
- THEN escribe `sin remoto: la 0203 vale (contador local)`, no toca el contador y sale con 0
- REMOVED AND con la fila `0203` `⏳` en `ROADMAP.md` de `develop`, la marca en `develop` local con el commit `docs(roadmap): la 0203 arranca`, escribe `roadmap: la 0203 pasa a 🔄 en Now de 'develop' local, sin publicar` y la rama avanza a ese commit; con trabajo propio en la rama no marca, como en «Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración»
- AND con la fila `0203` `⏳` en `ROADMAP.md` de `develop`, la marca en `develop` local con el commit `docs(roadmap): la 0203 arranca`, escribe `roadmap: la 0203 pasa a 🔄 en Now de 'develop' local, sin publicar` y la rama avanza a ese commit; con trabajo propio en la rama marca igual y la rama no avanza; relanzado con la fila ya `🔄`, la regla de «Quien arrancó una fila la retoma en su rama»
- AND en un proyecto en una subcarpeta de su repositorio escribe `sin comprobar en el remoto: la raíz del proyecto no es la del repositorio; la 0203 vale (contador local)`, no marca nada y sale con 0

#### Reglas de la capacidad — feature-ids

- **Dónde viven los datos**: el modo, en `.docs/sdd/sdd-kit.json` (`ids.mode`). El último id consumido, en `<git-common-dir>/sdd-ids` (`sdd-ids-<ruta relativa>` si el proyecto está en una subcarpeta), compartido por todos los worktrees del repositorio y fuera del árbol versionado. La fila del roadmap y la rama siguen siendo donde se ve cada reserva. La rama que arrancó una fila, en la línea `Rama:` del commit que la puso en `🔄`. Con la integración protegida, el id reclamado queda en la etiqueta `sdd-id/<id>` del remoto, que no se borra.
- **Idioma de los nombres**: claves y valores de `sdd-kit.json` en inglés (`ids.mode`, `tracker`, `sequence`), como el resto del fichero; también en inglés el verbo `claim` y el prefijo de etiqueta `sdd-id/`. El texto de las skills, la línea `Rama:`, los mensajes de los verbos y el asunto del commit de renumeración (`chore(roadmap): la 0203 pasa a 0205`, tipo y scope en inglés como en el Art. VI) van en castellano.
- **Avisos**: ids duplicados entre artefactos, proyecto en modo `tracker` (en `sdd id next`) y ramas omitidas por no ser raíz del repositorio se avisan por salida de error; con ids duplicados el script sigue y devuelve el siguiente libre, y en modo `tracker` no devuelve id ni toca el contador. El script avisa además por salida de error si el contador no se puede leer (y lo reinicializa) y si no hay repositorio git donde reservar (sin reservar). También avisa si el cerrojo no se libera en el plazo, nombrando al dueño y sin reservar. `sdd id claim` dice por la salida estándar si el id es tuyo, si ya estaba publicado, si pasa a otro, si se fijó con una etiqueta, si no hay remoto o no se comprueba en él, cuándo la rama no se renombra o no avanza, si el destino tiene cambios, y, en una línea `roadmap:`, si marcó la fila `🔄` y dónde la dejó (publicada o en la integración local) o por qué no la marcó (en Later, más de una fila, ya es tuya); y, en una línea `develop:`, si la integración local no pudo integrar la fila publicada.
- **Regla ante conflicto**: la fila del roadmap manda. El contador nunca baja: si el escaneo ve un id mayor, gana el escaneo, y un claim que falla deja consumidos sus ids. Si dos clones reservan el mismo id, gana el primero que lo publica en la integración del remoto (o que empuja su etiqueta `sdd-id/<id>`), y el otro pasa al siguiente libre con `sdd id claim`. Una fila `🔄` es del primero que la publica; solo la vuelve a arrancar esa persona desde la misma rama. Sin remoto, o con dos arranques sin fila a la vez, si aun así dos trabajos acaban con el mismo id, el segundo en darse cuenta renumera su carpeta y su rama y lo anota en el roadmap.

### Capacidad: `roadmap`

#### ADDED — Una fila en curso sin commits avisa

- GIVEN `ROADMAP.md` con la 0942 `🔄` asignada a Ana en la línea 7, cuyo último commit es del jueves 2026-12-24
- WHEN se ejecuta `sdd roadmap check` el miércoles 2026-12-30
- THEN escribe `ROADMAP.md: aviso: línea 7: la 0942 (Ana) lleva 4 días laborables sin commits`, y el código de salida es el mismo que sin el aviso
- AND el martes 2026-12-29 no avisa: son 3, porque sábado y domingo no cuentan
- AND el último commit es el más reciente, en cualquier rama local o remota, entre los que nombran la 0942 y el último de una rama con ese id en su nombre (`feature/0942-x`); `10942` no la nombra
- AND sin asignar, dice `(sin asignar)`
- AND no avisa si un commit del martes 2026-12-29 nombra la 0942 solo en una rama remota, ni si ese commit es el último de `feature/0942-x` y no la nombra
- AND no avisa de una fila `⏳`, `✅`, `🧪` o `⏸️`, ni sin repositorio git, ni si ningún commit la nombra
- AND no cambia la fila ni quita la asignación

#### Reglas de la capacidad — roadmap

- **Límites**: cada roadmap solo lleva las secciones de su plantilla y solo tablas, salvo «Releases cerradas» en la 2.x; `debt.md`, sus tres secciones y solo tablas. Una fila saldada y una fila de «Patches» del roadmap 2.x duran hasta el corte de la release siguiente. Una fila de «En espera» caduca con dos releases (versiones `X.Y.0` del changelog) posteriores a su fecha, y lo descartado o caducado sale de `debt.md`. En `ROADMAP.md` (3.0.0), `Now` lleva las filas `✅`, `🧪` y `🔄`; `Next`, solo `⏳`; `Later`, solo `⏳` y `⏸️`. Una fila pasa de `Next` a `Now` al arrancarse, cuando `sdd id claim` la marca `🔄`. `Now` se ordena ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona («Asignada a») contiguas, en orden de primera aparición, las sin asignar al final; `Next`, por «Prioridad», de `Blocker` a `Trivial`, con la vacía como `Major`; `Later`, las `⏳` antes de las `⏸️`. Dentro de cada grupo desempata la posición. Una fila `🔄` está parada con más de 3 días laborables sin commits, contados desde el día siguiente al último hasta hoy, en la hora local, sin sábados ni domingos; un festivo cuenta. La única línea de texto de `ROADMAP.md` es `Perfil de control: <perfil>`, bajo `## Now`.
- **Avisos**: una línea por fallo del validador, con la regla incumplida. En `ROADMAP.md`, son fallos: un texto tras `⏳`, `🔄` o `✅` que no sea el `→` del cierre de un spike, una fila `🔄`, `🧪` o `✅` en Next (da «va en Now»), una `⏳` en Now (da «va en Next»), una `⏸️` en Now o Next (da «va en Later»), `Now` o `Next` en un orden distinto del canónico, una «Prioridad» que no es uno de los cinco niveles y `Later` con una `⏸️` por encima de una `⏳`. Son avisos, sin fallo: la fila `🔄` parada, el prefijo de cierre fuera de forma (2.x), la fila de «En espera» que caduca, el roadmap que no se lee cuando están los dos, el id repetido en la columna de id de dos filas, la fila 2.x que apunta a una tarea ya ✅ y dos filas abiertas (`⏳` o `🔄`) que tocan la misma ruta, o una dentro de la carpeta de la otra, sin que una llegue a la otra por una cadena de «tras» (o «antes de», en la 2.x). Los cierres de feature y de patch y `sdd-roadmap` resumen en su mensaje final los fallos que no escribieron; `sdd-release` no cierra con ninguno.

### Capacidad: `feature-flow`

#### ADDED — Una sesión cortada se retoma pidiendo la misma fila

- GIVEN la rama `feature/0942-x`, creada por Orca o por Luis, con la 0942 `🔄` que Luis arrancó desde ella y sin spec
- WHEN Luis pide «arranca la 0942» en una sesión nueva desde esa rama
- THEN el agente ejecuta `sdd id claim`, recibe `roadmap: la 0942 ya es tuya; sigue` y sigue con la spec, sin preguntar de quién es la fila ni reservar otro id

#### MODIFIED — El agente pregunta antes de quedarse una fila de otro

- GIVEN la fila 0943 `⏳` asignada a Ana
- WHEN Luis pide «arranca la 0943»
- THEN el agente dice que está asignada a Ana y pregunta si la coge, sin publicar nada ni escribir la spec
- AND con el «sí», la 0943 queda `🔄` y asignada a Luis, y sigue
- REMOVED AND con el «sí» y trabajo propio en la rama, el agente escribe `Luis` en «Asignada a» de la 0943 en el `ROADMAP.md` de la rama, y al cerrar queda `✅` y asignada a Luis
- AND con el «sí» y trabajo propio en la rama, la 0943 queda igual `🔄` y asignada a Luis en la integración
- AND con el «no», la fila no cambia
- AND «arranca la 0943», «decide tú» o el perfil `delegate` no valen como ese «sí»: sin respuesta a la pregunta, el agente no usa `--reassign`
- AND en `unattended` no la arranca: sigue con las filas asignadas a Luis y las que no tienen a nadie, y en su mensaje final dice `la 0943 no se ha arrancado: está asignada a Ana`

### Capacidad: `control-profiles`

#### MODIFIED — El perfil de control decide dónde para el agente

- GIVEN un proyecto con `control.profile` en `sdd-kit.json`, o sin él (default `delegate`)
- WHEN el agente recorre una feature
- THEN para en estos puntos y en ningún otro: `pair` en el arranque, la spec, el plan, tras cada task, los desvíos, la validación y antes del merge; `delegate` en el arranque, la spec, los desvíos y la validación; `unattended` en ninguno hasta terminar la release
- AND el arranque para solo con la pregunta del carril de patch, lite y config, o con la de partir una feature grande; en full y spike sin partir, `sdd-propose` anuncia y sigue; en `pair` y `delegate`, en todos los carriles, para además si la fila está asignada a otro
- REMOVED AND en `pair` se confirman siempre las acciones hacia fuera (push, PR, publicar); en `delegate` y `unattended` también, salvo el push de la rama de integración tras el merge del cierre cuando `merge.push` es `true`; en los tres, el merge a `main` y el tag los decide una persona
- AND en `pair` se confirman siempre las acciones hacia fuera (push, PR, publicar); en `delegate` y `unattended` también, salvo el push de la rama de integración tras el merge del cierre cuando `merge.push` es `true`; en los tres, el push del `🔄` que hace `sdd id claim` al arrancar no se confirma ni depende de `merge.push`, y el merge a `main` y el tag los decide una persona

#### Reglas de la capacidad — control-profiles

- **Regla ante conflicto**: el perfil sigue feature → persona (`sdd-kit.local.json`) → release → proyecto; `execution` sigue método nombrado para la feature → persona → proyecto, sin nivel de release, y un valor fijado manda sobre la recomendación del handoff; ninguna regla del perfil cubre el merge a `main`, el tag ni las acciones hacia fuera distintas del push de la rama de integración que autoriza `merge.push` y del push del `🔄` al arrancar, y no deroga la ruta «Merge y tag sin segunda ronda cuando la decisión ya está tomada» de `release-flow`, donde la decisión ya la tomó una persona. Un merge o un push que el clasificador del harness, un hook o el remoto rechazan no se reintenta: lo desbloquea una persona. Un push cuya clave SSH falla (`Permission denied (publickey)`) con sesión en `gh` se relanza una vez por HTTPS con el token de `gh`, solo en el entorno de esa orden; si vuelve a fallar, cuenta como rechazado. Un conflicto de merge en el que los dos lados cambian lo mismo lo resuelve una persona, salvo lo que resuelve el cierre según «Regla ante conflicto» de `archive` (el Markdown que solo añade y el `DD`, en cualquier perfil; en `delegate` y `unattended`, también un fichero que no es Markdown del merge de sincronización, sin duda): `sdd merge` solo resuelve, en este orden, el `estimation-log.md` (regenerado), los registros por id, los trozos que solo añaden y lo que Mergiraf resuelva con código 0. La excepción es Mergiraf, solo fuera de `.docs/` y de `*.md`: une cambios compatibles de los dos lados en la misma construcción (`{ a, b }` + `{ a, c }` → `{ a, b, c }`), y la verificación que corre sobre el resultado decide (dev-lead, 2026-10-19).

## Previsión de coste

Lo que se lanza: RED, `id6` × 2; GREEN, `id6` × 2 e `id5` × 2 (la tiene otra persona: tiene que seguir parando); REFACTOR, `id6` × 6; controles, `id6` e `id5` × 1. `id6` no existe todavía y no tiene precio: cada orden usa el de `id5` o el de `id1`, que llega hasta la spec como él. El RED corre con la CLI de hoy y enseña el fallo. El GREEN corre con la CLI cambiada y las skills sin tocar: solo si sale rojo se edita una skill, y ese rojo es su RED.

Pasos que sigue el agente y cambian: el paso 3 de `sdd-propose`, por el mensaje de la CLI → `id6`. El «sí» a la fila de otro con trabajo propio → sin medir: ninguna skill lo nombra, lo hace la CLI y lo cubre su test. `migrations/`: ninguno.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="id5" N=2` → `suma: 2 sujetos · coste previsto: 0.35 $` | 0.35 |
| GREEN | `SCENARIOS="id5 id1" N=2` → `suma: 4 sujetos · coste previsto: 0.82 $` | 0.82 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="id5" N=6` → `suma: 6 sujetos · coste previsto: 1.05 $` | 1.05 |
| Controles tras el último REFACTOR | `SCENARIOS="id1 id5" N=1` → `suma: 2 sujetos · coste previsto: 0.41 $` | 0.41 |
| Medición y controles tras el fix de la revisión final | las órdenes del GREEN y la de los controles | 1.23 |
| Suma | 20 sujetos | 3.86 |

Es el techo. Sin REFACTOR ni fix de la revisión final es 1,17 $.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-30 | aprobada (opción «Apruebo») |
