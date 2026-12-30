---
id: 20261230-104510-feature-0492-row-reporter-and-assignee
feature: 0492
title: El roadmap dice quién reporta cada fila y a quién está asignada
mode: full
status: approved
created: 2026-12-30
author: Claude, con Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-30
---

# Spec — El roadmap dice quién reporta cada fila y a quién está asignada

🦆 Hoy una fila pendiente dice `⏳ Ana` y nadie sabe si Ana la pidió o la va a hacer. Con el cambio, la 0943 dice «Asignada a: Ana» y «Reporta: Luis» en dos columnas, y el Estado queda en `⏳`. Si Luis la arranca, el agente le avisa de que es de Ana y le pregunta antes de publicar nada; con su «sí», queda en curso y a su nombre. Si Luis dice «apunta esto», él figura como quien la pide y la fila queda libre. Al actualizar el kit, cada nombre que haya en el Estado pasa solo a «Asignada a».

Validación: agente — este repo valida en campo (`validation.mode: field`): se cierra con tests, sujetos y la prueba con dos clones, y el uso real llega por los tickets.

## Capacidades

- Modificadas: `roadmap` — las dos columnas, el Estado sin nombres, el orden por «Asignada a» y la conversión de seis a ocho columnas
- Modificadas: `feature-ids` — arrancar asigna la fila, y para si es de otro
- Modificadas: `feature-flow` — el agente pregunta antes de quedarse una fila de otro
- Modificadas: `planning` — quién reporta, cómo se asigna y en qué orden se ofrecen las filas
- Modificadas: `merge-records` — una rama sin migrar se une a un roadmap migrado
- Modificadas: `migration` — la migración a la 4.0.0
- Modificadas: `control-profiles` — la parada ante una fila de otro, y `🔄` sin «en curso»

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (cabecera de `ROADMAP.md`, `sdd id claim --reassign`), MODIFIED (siete requisitos), seis capacidades, migración (v4.0.0) · tamaño: ~350 líneas en ~30 ficheros
- Dominio (opus): si «Arrancar una fila asignada a otro para y lo dice» deja algún camino en el que Luis se queda la fila de Ana sin saberlo, y si el orden de «Qué sigue» contradice el de la familia empezada (señal: seis capacidades + MODIFIED)
- Técnica (sonnet): si completar a ocho columnas dentro de un trozo en conflicto pierde filas, y si las migraciones 3.0.0 y 3.2.0 siguen acabando en `Roadmap válido` con el `sort` nuevo (señal: migración + contrato público)
- Mínimo razonable: solo técnica — deja sin mirar los caminos por los que una fila de otro se arranca sin aviso
```

1. **Enfoque**: A (dos columnas y conversión en `sdd roadmap sort`), frente a B y C (ver Approach).
2. **La confirmación viaja en una opción con el nombre**: `sdd id claim --reassign "Ana"`. Sin ella, una fila de otro sale con 1 y escribe `la 0943 está asignada a Ana; con el «sí» del usuario, relanza con --reassign "Ana"`. Si mientras tanto la fila pasa a Bea, vuelve a parar. No abre una fila ya `🔄`. El agente solo la usa tras un «sí» a esa pregunta: ni «arranca la 0943» ni «decide tú» valen.
3. **El aviso sale en toda fila sin empezar de otro**: también en Later o aparcada, con trabajo propio en la rama, sin `merge.push` o con la integración protegida. Con trabajo propio, tras el «sí» la fila sigue `⏳` en la integración, como hoy, y el agente pone a Luis en «Asignada a» en su rama: llega con el merge del cierre. Publicarlo antes es de la 0494.
4. **Quién soy**: mi `user.name` resuelto con `.mailmap`, más los nombres con los que `.mailmap` une mis commits. Una fila con cualquiera de ellos es mía, y al arrancarla se escribe el nombre canónico. Sin `.mailmap`, dos nombres son dos personas, y el aviso se resuelve con un «sí».
5. **Sin `user.name`**, arrancar para: `sin user.name: git config user.name "<tu nombre>"`. Lo propone el ticket §2.
6. **`roadmap check` rechaza un nombre en el Estado**: `estado «⏳ Ana» con texto de más: la persona va en «Asignada a»`. Se permite `✅ → 0500, 0501`, que escribe el cierre de un spike. Sin este fallo, un agente con la costumbre vieja volvería a mezclarlos.
7. **Solo `sdd roadmap sort` convierte** el roadmap de seis columnas, y escribe siempre cuántas `⏳` tiene cada persona. `roadmap publish` falla con seis columnas y `sdd merge` solo convierte si uno de los dos lados ya tiene ocho: un proyecto no migra por accidente. Un proyecto sin migrar arranca filas como hoy, sin avisar.
8. **Lo que siga a `⏳`, `🔄` o `✅` pasa entero a «Asignada a»**, aunque no sea un nombre («espera al cliente»): la CLI no los distingue. Se salvan `en curso`, que se quita, y el `→` de un spike. El motivo de una `🧪` o una `⏸️` no se toca. Lo enseña la línea del informe.
    - Un nombre con el que nadie firma commits sale señalado: si el roadmap dice «Ana» y ella firma «Ana Ruiz», sus propias filas le parecerían de otra. El informe ofrece «cambia Ana por Ana Ruiz», sin parar.
9. **La migración se llama `v4.0.0.md`**: la cabecera cambia de forma y el Art. V lo hace mayor. La versión definitiva la pones tú al cortar.
10. **«Dame la siguiente»**: la persona va antes que la familia empezada. Primero tus filas, luego las libres y al final las de otros; dentro de cada grupo, la familia empezada y el orden de Next.
11. **Las filas `🧪` también se agrupan por persona en Now**: desde ahora tienen «Asignada a». Al migrar quedan sin asignar.
12. **La regla propia del proyecto** no lleva pregunta nueva: la migración la nombra en el repaso de reglas que ya cierra cada migración (paso 8 de `v3.0.0.md`), que enseña una tabla y espera tu «sí».
13. **Arreglo en `sdd merge`, que no estaba en el encargo**: hoy una rama abierta con seis columnas da conflicto contra una integración de ocho (medido: `mergeKeyedHunk` devuelve `null`). Sin él, cada rama abierta el día de migrar acaba en un merge a mano, y este repo tiene la 0490 abierta. Suma una task: son 5, no 4.
14. **`sdd-propose` no se toca salvo que el RED lo pida**: en la 0491, 2 de 2 sujetos pararon y preguntaron solo con el mensaje de la CLI.
15. **Delta probado en una copia**: `sdd capability merge` lo acepta entero, con 9 requisitos nuevos y 12 sustituidos.
16. **`sdd spec retired` queda con un aviso, falso**: `ROADMAP.md:5 no sale en «Dónde aparece»`. Está en la fila 1, pero la orden no reconoce un fichero de la raíz cuando hay otros con su mismo nombre. No lo arreglo aquí: va al ticket del cierre.
17. **Las ramas abiertas el día de migrar** se ponen al día con `sdd merge --sync`, y el informe las nombra. Quien no lo haga verá parar al agente una vez, porque su fila ha cambiado de forma. No toco `sdd-implement` por algo que pasa una vez por proyecto. Reasignar una fila a mitad de la feature sigue siendo un posible desvío, como cualquier cambio de la fila.
- Review: 27 hallazgos, 27 aceptados → review.md
- Política de modelos: revisores de la spec, según `sdd-spec-review` · revisión final: Spec opus+high, Código sonnet+high, Arquitectura opus+high si el plan la pide · sujetos sonnet por tandas · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- La 0492 se parte y lo demás va a la 0494 — «1», a la opción «Partida»
- Al migrar, el nombre va a «Asignada a» y «Reporta» queda vacía, sin preguntar — «si tiene nombre asignado a ese nombre y en reported by vacio»
- En `unattended`, el agente coge las suyas y las libres, nunca las de otro — «coge tareas asignadas a el y las qu eno estan asignadaas a nadie siguiendo la prioridad»
- Las de la fila 0492, «Decisiones ya tomadas» — «sí, apúntalo así» (2026-12-29)
- Una fila de otro avisa y pregunta — «avisa y PREGUNTA» (2026-12-29)

## Intent

El nombre que sigue al emoji del Estado significa a la vez «la creé», «la quiero» y «la estoy haciendo». En un proyecto consumidor, 38 de sus 101 filas `⏳` llevan el de una misma persona sin que nadie las haya empezado, y las demás no saben cuáles están libres.

Éxito: mirando una fila se sabe quién la pide y quién la hace, y nadie se queda una fila de otro sin saberlo. Fracasa si la asignación bloquea a alguien, si migrar exige trabajo a mano o si las ramas abiertas ese día dan conflicto.

## Scope

- Entra: `cli/src/roadmap/` (cabecera, `check`, `sort`, arranque), `cli/src/ids/claim.ts` y `verbs.ts`, `cli/src/merge/keyed.ts` y `registries.ts`
- Entra: `now-next-later-template.md`, `skills/sdd-roadmap/SKILL.md`, `skills/sdd-upgrade/references/migrations/v4.0.0.md`
- Entra: `skills/sdd-propose/references/control-profiles.md` (el estado `🔄` y la parada ante una fila de otro)
- Entra: el `ROADMAP.md` de este repo y los de los moldes de `tests/batteries/`, convertidos con el propio `sort`, y las cabeceras escritas en `subject.mjs` de `sdd-retro` y `sdd-roadmap`
- Entra, si el RED lo exhibe: el paso 3 de `skills/sdd-propose/SKILL.md` (preguntar ante una fila de otro) y su comportamiento en `unattended`
- No entra: la prioridad (0493); el `🔄` que no llega al remoto, retomar una sesión cortada y el aviso de una `🔄` parada (0494). Hasta la 0494, una fila de otro ya `🔄` sin `merge.push: true` sale con 0, como decidió el dev-lead en la 0491, y un proyecto en una subcarpeta del repositorio no comprueba nada al arrancar
- No entra: qué es `unattended`. El dev-lead lo entiende «para una tarea no para que vaya cogiendo tareas solo», y hoy el kit lo define como «stops at no point until the release ends»: es una decisión aparte
- No entra: el roadmap 2.x, que se migra antes

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `\| Id \| Externo \| Tarea \| Estado \| Tras \| Tamaño \|` | `now-next-later-template.md`, `cli/src/roadmap/now-next-later.ts`, `capabilities/roadmap.md`, `ROADMAP.md`, `tests/batteries/sdd-grilling/mold-reservas/ROADMAP.md`, `tests/batteries/sdd-implement/mold-cs/ROADMAP.md`, `tests/batteries/sdd-implement/mold-reservas/ROADMAP.md`, `tests/batteries/sdd-propose/mold-reservas/ROADMAP.md`, `tests/batteries/sdd-roadmap/mold-salas-3/ROADMAP.md`, `tests/batteries/sdd-roadmap/mold-salas-3-family/ROADMAP.md`, `tests/batteries/sdd-roadmap/mold-salas-3-nofamily/ROADMAP.md`, `tests/batteries/sdd-rubber-duck/mold-exportes/ROADMAP.md`, `tests/batteries/sdd-verify/mold-hojas/ROADMAP.md`, `tests/batteries/using-sdd/mold-salas/ROADMAP.md`, `tests/batteries/using-sdd/mold-ventas/ROADMAP.md`, `tests/batteries/sdd-retro/subject.mjs`, `tests/batteries/sdd-roadmap/subject.mjs`, `cli/test/roadmap/project.ts` | delta de `roadmap`, `MODIFIED`; Scope |
| `⏳ Ana` | `capabilities/roadmap.md`, `capabilities/feature-ids.md`, `capabilities/planning.md`, `cli/test/roadmap/now-next-later.test.ts`, `cli/test/roadmap/sort.test.ts`, `cli/test/roadmap/start.test.ts`, `tests/batteries/sdd-roadmap/battery.md`, `tests/batteries/sdd-roadmap/mold-salas-3-nofamily/ROADMAP.md` | delta, `MODIFIED`; Scope |
| `🔄 Ana` | `capabilities/roadmap.md`, `capabilities/feature-ids.md`, `cli/test/roadmap/now-next-later.test.ts`, `cli/test/roadmap/sort.test.ts`, `cli/test/roadmap/start.test.ts` | delta, `MODIFIED` |
| «with no owner column» | `skills/sdd-roadmap/SKILL.md` | Scope: la frase se sustituye |
| `🔄 en curso` | `skills/sdd-propose/references/control-profiles.md`, `capabilities/control-profiles.md`, `capabilities/migration-v3.md`, `tests/batteries/sdd-upgrade/subject.mjs`, `skills/sdd-templates/templates/roadmap-template.md`, `cli/test/fixtures/roadmap-structure/roadmap-0fc231e-parent.md` | delta de `control-profiles`; en los cuatro últimos es el roadmap 2.x, que no cambia |

- Filas que implementa: 0492 → `ROADMAP.md`, donde la 0493 y la 0494 la nombran en «Tras»: siguen valiendo

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «After checklist step 1, offer first, in roadmap order, the open rows carrying the `parent:` or `proposal:` (its path in `**Requisitos:**`) of something started (a piece closed or in flight), then Next's open rows in order.» | `sdd-roadmap` · Entrada «What comes next»: la familia empezada, luego Next | `skills/sdd-roadmap/SKILL.md` | sustituida por el orden de personas, con la familia dentro de cada grupo — RED y GREEN `tests/sdd-roadmap-0492.md` |
| «Each row lives in the section and order of its state» | `sdd-roadmap` · Cada fila vive en la sección y el orden de su estado: la recomendada es la primera `⏳` de Next | `skills/sdd-roadmap/SKILL.md` | literal en `skills/sdd-roadmap/SKILL.md` |
| «say which row goes first and give its launch prompt» | `sdd-roadmap` · Paso 7: el cierre da el prompt de la fila que va primero y la frase «arráncalo» | `skills/sdd-roadmap/SKILL.md` | literal en `skills/sdd-roadmap/SKILL.md`; cambia qué fila va primero — RED y GREEN `tests/sdd-roadmap-0492.md` |
| «give the launch prompt in the exact form of» | `sdd-roadmap` · Entrada «Dar el prompt de una fila» | `skills/sdd-roadmap/SKILL.md` | literal en `skills/sdd-roadmap/SKILL.md`; se suma decir de quién es — RED y GREEN `tests/sdd-roadmap-0492.md` |

## Approach

- **A. Dos columnas, y `sdd roadmap sort` convierte.** La conversión es una función de una línea que usan `sort` y `merge`. Las migraciones viejas, que ya ejecutan `sort`, dejan el roadmap en la forma nueva sin tocarlas. Cuesta que `sort` haga algo más que ordenar.
- **B. Dos columnas y un verbo `sdd roadmap migrate`.** Más explícito, pero un proyecto que venga de la 3.1 correría el `sort` de `v3.2.0.md` contra una cabecera que ya no se admite: habría que editar dos migraciones publicadas.
- **C. Etiquetas en el brief** (`**Asignada a:**`). No cambia la cabecera, pero Later no lleva brief y el dato no se ve de un vistazo.
- Elegido: A. Las dos columnas las eligió el dev-lead: «no seria mejor poner columna nueva y no mezclar cosas en estado?».

El arranque mira la asignación en el mismo punto en que hoy ve si la fila está cogida, antes de escribir en la integración. El `merge` completa a ocho columnas las tres versiones de un trozo en conflicto antes de unirlas por id, si la cabecera de uno de los dos lados ya es de ocho, y el `sort` final completa las filas de fuera del trozo.

## Dónde se prueba

- Cabecera, Estado sin nombres y orden: unitarios de `now-next-later.test.ts` y `sort.test.ts`
- Conversión: `sort.test.ts`, con una fila de cada estado y con lo que deja `v3.0.0.md` (cabecera de ocho y filas de seis); de la migración, `migration-v4-0-0.test.ts`, como `migration-v3-2-0.test.ts`
- Asignar y parar ante otro: `start.test.ts` para la fila; publicar o no publicar, con dos clones, en `claim.slow.test.ts`, de feature, se borra al cerrar
- Nombres de `.mailmap`: unitario con un repositorio temporal en `claim.test.ts`
- Unir seis y ocho columnas: los unitarios de `keyed` en `cli/test/merge/`, en los dos sentidos, con la cabecera dentro del trozo y con los dos lados de seis, hasta el `sort` final incluido
- Lo que hace el agente: escenarios nuevos `as1` (apuntar, con una fila de otro la primera de Next: el prompt del cierre es de la primera libre), `as2` (qué sigue, con una familia a medias y filas de otro, propias y libres), `as3` (asignar, cambiar y quitar) y `as4` (el prompt de una fila de otro) en la batería de `sdd-roadmap`; `cl1` (fila de otro) y `cl2` (lo mismo en `unattended`) en la de `sdd-propose`; `mg1` (migrar) en la de `sdd-upgrade`. El molde firma commits como `Ana Ruiz` y `Luis Gil`, y la petición dice «Ana»: copiar el nombre a ojo no pasa

Lo que sigue el agente y no se mide, con su motivo: preguntar por un nombre sin commits, `Claude, con <persona>`, quien pide desde fuera y «para Ana y Luis», y poner el nombre en la rama con trabajo propio, que se lo dice el mensaje de la CLI. Son una línea de forma cada uno en la ayuda de la plantilla, y se ven en campo.

## Términos y ADR

- Términos resueltos: **Asignada a** — la persona que hace o va a hacer la fila; una sugerencia, no una reserva (se evita «dueño»). **Reporta** — quien pide la fila (se evita «autor»)
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `roadmap`

#### ADDED — La persona de una fila va en «Asignada a», no en el Estado

- GIVEN un `ROADMAP.md` de ocho columnas con, en Next, la fila `| 0943 | — | **…** | ⏳ Ana | — | S | — | — |`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea <n>: estado «⏳ Ana» con texto de más: la persona va en «Asignada a»` y sale con 1
- AND `🔄 Ana` y `✅ Ana` dan ese mismo fallo; `✅ → 0500, 0501` no lo da
- AND con el Estado `⏳` y «Asignada a» `Ana`, no da fallo; tampoco con las dos celdas vacías o con `—`
- AND una fila aparcada o cerrada conserva su «Asignada a»

#### ADDED — `sdd roadmap sort` completa un roadmap de seis columnas

- GIVEN un `ROADMAP.md` con la cabecera `| Id | Externo | Tarea | Estado | Tras | Tamaño |` y las filas 0942 `⏳`, 0943 `⏳ Ana`, 0944 `🔄 Luis`, 0945 `✅ → 0950`, 0946 `🔄 en curso`, 0947 `🧪 validación diferida a la 1.6` y 0948 `⏸️ aparcada: espera al cliente`, en un repositorio donde nadie firma commits como «Ana»
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md`
- THEN las tres tablas llevan `| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |`, la 0943 queda `⏳` y asignada a `Ana`, la 0944 `🔄` y asignada a `Luis`, la 0946 `🔄`, y las demás con su Estado intacto y sin asignar; «Reporta» es `—` en todas
- AND escribe `Ana: 1 ⏳ asignada (0943); nadie firma commits como «Ana»` y `Roadmap ordenado`, y `sdd roadmap check` escribe `Roadmap válido`
- AND una segunda ejecución escribe lo mismo y no cambia el fichero: la línea de cada persona sale del roadmap, no de la conversión
- AND si alguien firma commits como «Ana», también cuando `.mailmap` lleva a «Ana» el nombre con el que firma, la línea es solo `Ana: 1 ⏳ asignada (0943)`
- AND con ocho columnas y el Estado `⏳ Ana`, `sort` no mueve el nombre: sale con 1 sin reescribir y remite a `sdd roadmap check`
- AND una fila de seis celdas bajo una cabecera de ocho se completa igual; con otro número de celdas, aborta como hasta ahora
- AND `sdd roadmap publish` no convierte: con seis columnas falla con el mensaje de `sort` y no commitea

#### MODIFIED — Las filas de `ROADMAP.md` tienen la cabecera, el estado, la Tarea y el tamaño de la plantilla

- GIVEN un `ROADMAP.md` con, en Now, la fila 0012 con estado `hecho` en la línea 8, la 0013 cuya «Tarea» empieza por `Aviso semanal` en la línea 9, la 0014 sin `<details>` en su «Tarea» en la línea 10 y la 0015 con «Tras» `0099` y tamaño `XL` en la línea 11; en Next, la cabecera `| Id | Tarea | Estado |` en la línea 14; y en Later, la fila `B3` en la línea 22, en un proyecto con `ids.mode: sequence`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `ROADMAP.md: línea 8: estado «hecho» no admitido: ⏳, 🔄, ✅, 🧪 validación diferida a…, ⏸️ aparcada: …` y sale con 1
- AND escribe `ROADMAP.md: línea 9: la «Tarea» no empieza por «**<título>**»` y `ROADMAP.md: línea 10: la fila 0014 no lleva brief («<details>»)`
- AND escribe `ROADMAP.md: línea 11: «Tras» nombra 0099, que no está en el roadmap ni en CHANGELOG.md` y `ROADMAP.md: línea 11: tamaño «XL» no admitido: S, M, L`
- AND escribe `ROADMAP.md: línea 14: la cabecera de «Next» debe ser «| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |»` y `ROADMAP.md: línea 22: el id «B3» no es de la secuencia: resérvale uno con sdd id next --reserve`
- REMOVED AND escribe `ROADMAP.md: línea 14: la cabecera de «Next» debe ser «| Id | Externo | Tarea | Estado | Tras | Tamaño |»` y `ROADMAP.md: línea 22: el id «B3» no es de la secuencia: resérvale uno con sdd id next --reserve`
- AND una fila de Later sin brief y sin tamaño no da fallo; una de Now o Next sin tamaño da `tamaño «» no admitido: S, M, L`
- AND en `sequence`, un id `B3`, `—` o `0000` en Now, Next o Later da ese mismo fallo, y una fila de Later con el id `0020` no da fallo
- AND en `tracker` (declarado o por ausencia de `ids`), un id `B3` da `ROADMAP.md: línea <n>: el id «B3» ya no se usa: usa el del ticket o 0000`, y una fila de Later con `0000` no da fallo
- AND una fila de Later con estado `🔄` o `✅` da `ROADMAP.md: línea <n>: estado «🔄» no admitido en «Later»: ⏳, ⏸️ aparcada: …`
- AND «Tras» vacío no da fallo, ni «Tras» `0011` si el changelog nombra `0011` como palabra entera; con solo `0110` en el changelog, «Tras» `0011` da el fallo

#### MODIFIED — Cada fila vive en la sección de su estado

- GIVEN un `ROADMAP.md` con una fila `| 0101 | — | **…** | ✅ | — | S | — | — |` y una fila `| 0103 | — | **…** | 🔄 | — | S | Ana | — |` en `## Next`, una fila `| 0102 | — | **…** | ⏸️ aparcada: a la espera | — | — | — | — |` en `## Now` y una fila `| 0104 | — | **…** | ⏳ | — | S | Ana | — |` en `## Now`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea <n>: la 0101 está ✅: va en Now`, `ROADMAP.md: línea <n>: la 0103 está 🔄: va en Now`, `ROADMAP.md: línea <n>: la 0102 está ⏸️ aparcada: va en Later` y `ROADMAP.md: línea <n>: la 0104 está ⏳: va en Next`, y sale con 1
- AND una fila `🧪 validación diferida a …` en Next o Later da el fallo «va en Now» (si está en Next) o el fallo vigente «estado … no admitido en «Later»» (si está en Later)
- AND una `⏳` en Next o en Later no da este fallo
- AND una `🔄`, `🧪` o `✅` en Later sigue dando **solo** el fallo vigente «estado «<estado>» no admitido en «Later»: ⏳, ⏸️ aparcada: …», no el de «va en Now»: el mensaje de «va en Now» se limita a Next

#### MODIFIED — Now se ordena por estado y por persona, y Later ordena ⏳ antes de ⏸️

- GIVEN un `ROADMAP.md` cuyo `## Now` lleva, en este orden, la 0202 `🔄` asignada a Ana, la 0203 `✅` y la 0204 `🔄` asignada a Ana
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe, una sola vez, en la línea de la primera fila de `Now` cuya posición difiere de la salida de `sort` (aquí la 0202, que debería ir tras la 0203), `ROADMAP.md: línea <n>: Now no está ordenada: el orden es ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona juntas`, y sale con 1
- AND un `Now` con una `🔄` sin asignar por encima de una asignada a Ana, o con tres `🔄` de Ana, Bea y Ana (dos personas intercaladas), da ese mismo fallo; de Ana, Ana y Bea no lo da; con `🧪`, igual
- REMOVED AND un `Now` con una `🔄` sin persona por encima de una `🔄 Ana`, o con `🔄 Ana`, `🔄 Bea`, `🔄 Ana` (dos personas intercaladas), da ese mismo fallo; `🔄 Ana`, `🔄 Ana`, `🔄 Bea` no lo da
- AND un `## Later` con una fila `⏸️ aparcada: …` por encima de una `⏳` da `ROADMAP.md: línea <n>: Later no está ordenada: ⏳ antes de ⏸️` y sale con 1
- AND `Next` no da fallo de orden aunque lleve una `⏳` asignada a Ana antes de una sin asignar, ni `Later` por el orden entre dos `⏳` o entre dos `⏸️`: solo se agrupa por persona en `Now`
- REMOVED AND `Next` no da fallo de orden aunque lleve `⏳ Ana` antes de una `⏳` sin persona, ni `Later` por el orden entre dos `⏳` o entre dos `⏸️`: solo se agrupa por persona en `Now`
- AND el check de orden no cuenta las filas que ya dan el fallo de sección: una `✅` en Next no genera además un fallo de orden de Now, ni una `⏳` en Now uno de orden
- AND un `Now` ya en orden ✅, 🧪, 🔄 con las filas de cada persona contiguas, y un `Later` con las ⏳ antes de las ⏸️, no dan fallo; lo que `sort` deja es siempre válido para `check`

#### MODIFIED — `sdd roadmap sort` recoloca y ordena

- GIVEN un `ROADMAP.md` con una fila `✅` en `## Next`, una fila `🔄` asignada a Ana por debajo de una fila `⏳` en `## Now`, otras filas `🔄` de Ana y una `✅` nativa en `Now`, y en `## Next` la `⏳` 0301 por delante de la `⏳` 0302
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md --project-root <raíz>`
- THEN la fila `✅` que venía de `Next` queda en `Now` detrás de la `✅` nativa (desempate: nativas primero, luego las recolocadas en orden Now→Next→Later), la `🔄` de Ana queda junto a las demás `🔄` de Ana, la `⏳` que estaba en `Now` pasa a `Next` por delante de la 0301 y la 0302, y el orden relativo de las filas de un mismo estado y persona no cambia
- AND `sdd roadmap check` da error antes de `sort` y escribe `Roadmap válido` después
- AND una segunda ejecución de `sdd roadmap sort` sobre el resultado no cambia el fichero (idempotente), y el resto del fichero (cabecera, `Perfil de control:`, cabeceras de tabla, CRLF, línea final) no cambia
- AND con una fila de una sección abierta cuyo estado no empieza por ninguno de los cinco prefijos, `sort` escribe `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` y sale con ≠ 0 sin reescribir; lo mismo (abortar sin reescribir, remitiendo a `check`) si falta `## Now`, `## Next` o `## Later`, si una cabecera de tabla no es la literal ni la de seis columnas, o si una fila tiene un número de celdas distinto del de la cabecera y no es de seis; con un positional que no es `ROADMAP.md` por su basename, o con el roadmap 2.x, sale con ≠ 0 y lo dice
- REMOVED AND con una fila de una sección abierta cuyo estado no empieza por ninguno de los cinco prefijos, `sort` escribe `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` y sale con ≠ 0 sin reescribir; lo mismo (abortar sin reescribir, remitiendo a `check`) si falta `## Now`, `## Next` o `## Later`, si una cabecera de tabla no es la literal, o si una fila tiene un número de celdas distinto del de la cabecera; con un positional que no es `ROADMAP.md` por su basename, o con el roadmap 2.x, sale con ≠ 0 y lo dice

#### Reglas de la capacidad — roadmap

- **Dónde viven los datos**: el roadmap 3.0.0, en `ROADMAP.md` de la raíz, con la forma de `now-next-later-template.md`; la deuda, en `.docs/sdd/steering/debt.md`, con la de `debt-template.md`, cuya ayuda define las causas y los tipos de arreglo que `sdd roadmap check` admite; el roadmap 2.x, en `.docs/sdd/roadmap.md`, con la de `roadmap-template.md`, cuyo bloque de ayuda de «Deuda técnica» guarda el formato de cierre que citan los cierres y el de «Release N», la cabecera de su tabla. Quien hace o va a hacer una fila de `ROADMAP.md` vive en «Asignada a», y quien la pide, en «Reporta»; vacías se escriben `—`, y el Estado no lleva nombres. Qué va en cada sección, en los bloques de ayuda de cada plantilla; lo comprueba `sdd roadmap check`.
- **Idioma de los nombres**: las secciones de `ROADMAP.md`, `Now`, `Next` y `Later`, en inglés, como las nombra la propuesta 0131; sus columnas, las secciones de `debt.md`, los estados `saldada` y `parcial`, la etiqueta `validaciones pendientes:` y los mensajes del validador, en castellano, como el resto del roadmap. La persona de una fila es el nombre de `git config user.name`, unificado con `.mailmap`, una sola por fila; `sort` y `check` lo comparan literal, y `id claim` y `sdd-roadmap`, con `.mailmap`. Sin `user.name`, `id claim` para y `sdd-roadmap` pregunta el nombre.
- **Límites**: cada roadmap solo lleva las secciones de su plantilla y solo tablas, salvo «Releases cerradas» en la 2.x; `debt.md`, sus tres secciones y solo tablas. Una fila saldada y una fila de «Patches» del roadmap 2.x duran hasta el corte de la release siguiente. Una fila de «En espera» caduca con dos releases (versiones `X.Y.0` del changelog) posteriores a su fecha, y lo descartado o caducado sale de `debt.md`. En `ROADMAP.md` (3.0.0), `Now` lleva las filas `✅`, `🧪` y `🔄`; `Next`, solo `⏳`; `Later`, solo `⏳` y `⏸️`. Una fila pasa de `Next` a `Now` al arrancarse, cuando `sdd id claim` la marca `🔄`. `Now` se ordena ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona («Asignada a») contiguas, en orden de primera aparición, las sin asignar al final; `Later`, las `⏳` antes de las `⏸️`. Dentro de cada grupo de estado y persona, la prioridad sigue siendo el orden de las filas. La única línea de texto de `ROADMAP.md` es `Perfil de control: <perfil>`, bajo `## Now`.
- **Avisos**: una línea por fallo del validador, con la regla incumplida. En `ROADMAP.md`, son fallos: un texto tras `⏳`, `🔄` o `✅` que no sea el `→` del cierre de un spike, una fila `🔄`, `🧪` o `✅` en Next (da «va en Now»), una `⏳` en Now (da «va en Next»), una `⏸️` en Now o Next (da «va en Later»), `Now` en un orden distinto del canónico y `Later` con una `⏸️` por encima de una `⏳`. Son avisos, sin fallo: el prefijo de cierre fuera de forma (2.x), la fila de «En espera» que caduca, el roadmap que no se lee cuando están los dos, el id repetido en la columna de id de dos filas, la fila 2.x que apunta a una tarea ya ✅ y dos filas abiertas (`⏳` o `🔄`) que tocan la misma ruta, o una dentro de la carpeta de la otra, sin que una llegue a la otra por una cadena de «tras» (o «antes de», en la 2.x). Los cierres de feature y de patch y `sdd-roadmap` resumen en su mensaje final los fallos que no escribieron; `sdd-release` no cierra con ninguno.

### Capacidad: `feature-ids`

#### ADDED — Arrancar una fila asignada a otro para y lo dice

- GIVEN en `origin/develop`, la fila 0943 `⏳` de Next con «Asignada a» `Ana`; `merge.push: true`; y Luis (`user.name`) en la rama `feature/0943-export-pdf`
- WHEN ejecuta `sdd id claim`
- THEN escribe `la 0943 está asignada a Ana; con el «sí» del usuario, relanza con --reassign "Ana"`, sale con 1 y no cambia ni `origin/develop`, ni `develop` local, ni la rama
- AND con `sdd id claim --reassign "Ana"`, la 0943 queda `🔄` en Now y asignada a `Luis`, publicada en `origin/develop`
- AND si la fila ha pasado a Bea, `--reassign "Ana"` para igual y nombra a Bea
- AND con «Asignada a» vacía o `Luis`, queda `🔄` y asignada a `Luis` sin `--reassign`
- AND para igual si la fila está en Later o aparcada, si la rama tiene trabajo propio, sin `merge.push: true` o con la integración protegida; con `--reassign "Ana"`, sigue como con una fila libre: en Later o aparcada no se marca, y sigue asignada a Ana hasta que suba a Next y se arranque
- AND con `--reassign "Ana"` y trabajo propio, escribe `roadmap: la rama tiene trabajo propio; la 0943 sigue ⏳ y la cierra el cierre; pon «Asignada a» Luis en esta rama`, sale con 0 y no publica nada
- AND con la fila ya `🔄`, `✅` o `🧪`, `--reassign` no cambia nada: el arranque hace lo que hacía
- AND si `.mailmap` une `Luis Gil` y `Luis Gil Mora` en `Luis Gil`, con la fila asignada a cualquiera de los dos y `user.name` el otro, no para y escribe `Luis Gil`; sin `.mailmap`, son dos personas
- AND sin `user.name`, escribe `sin user.name: git config user.name "<tu nombre>"`, sale con 1 y no toca nada
- AND con el roadmap de seis columnas, arranca como antes: `⏳ Ana` pasa a `🔄 Ana`, sin parar

#### MODIFIED — Al arrancar, la fila de la tarea pasa a `🔄` en Now de la integración

- GIVEN un proyecto en modo `sequence` con el remoto `origin`, la integración `develop` y `merge.push: true`; en `origin/develop`, `ROADMAP.md` con la fila `| 0427 | — | **Now solo lleva lo arrancado…** | ⏳ | — | M | — | — |` en `## Next` y una `🔄` 0399 en `## Now`; `develop` local por detrás de `origin/develop`; y la rama `feature/0427-now-started-next-pending` sin commits propios ni cambios sin commitear
- WHEN se ejecuta `sdd id claim` desde el worktree de esa rama
- THEN escribe, en este orden, `id: 0427 ya estaba en origin/develop` y `roadmap: la 0427 pasa a 🔄 en Now; publicada en origin/develop`, y sale con 0
- AND `origin/develop` lleva el commit `docs(roadmap): la 0427 arranca` sobre el `origin/develop` de antes, con la fila `🔄` en `## Now` tras la 0399 y sin ella en `## Next`; el resto de `ROADMAP.md` no cambia, y `sdd roadmap check` sobre él escribe `Roadmap válido`
- AND la rama apunta a ese commit
- AND con la fila `⏳` asignada a Ana, que es quien arranca, queda `🔄`, junto a las demás `🔄` de Ana en Now
- REMOVED AND con la fila `⏳ Ana`, queda `🔄 Ana`, junto a las demás `🔄 Ana` de Now
- AND con la fila `⏳` arrancada por Ana y la 0399 `🔄` sin asignar como única fila de Now, la 0427 entra por delante de la 0399, y `sdd roadmap check` escribe `Roadmap válido`
- REMOVED AND con la fila `⏳ Ana` y la 0399 `🔄` sin persona como única fila de Now, la 0427 `🔄 Ana` entra por delante de la 0399, y `sdd roadmap check` escribe `Roadmap válido`
- AND con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, escribe `la 0427 ya está en curso: la arrancó Ana el 2026-12-29 a las 10:15`, no toca `develop` local ni la rama, no hace push y sale con 1, también si quien la arrancó es la misma persona o la rama tiene trabajo propio; el nombre y la hora (la local de quien lo lee) son los del commit que puso el `🔄` o, si nunca lo tuvo, los del que puso el `✅` o el `🧪`; si ningún commit lo enseña, escribe `la 0427 ya está en curso en origin/develop`
- AND si dos clones la arrancan a la vez, uno publica el `🔄` y sale con 0, y el otro para con ese error
- AND una fila `🔄` no caduca: solo la suelta quien cambia su estado en el roadmap
- AND con la fila `🔄`, `✅` o `🧪` en `origin/develop` y sin `merge.push: true`, o con la fila `⏸️` propia o sin asignar, o sin fila de la `0427`, escribe solo `id: 0427 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0
- REMOVED AND con la fila `🔄`, `✅` o `🧪` en `origin/develop` y sin `merge.push: true`, o con la fila `⏸️`, o sin fila de la `0427`, escribe solo `id: 0427 ya estaba en origin/develop; nada que publicar`, no hace push y sale con 0
- AND con la fila `⏳` de la 0427, propia o sin asignar, en `## Later`, escribe `roadmap: la 0427 está en Later; no se marca: súbela a Next con su brief` y no publica nada; con dos filas `0427`, escribe `roadmap: la 0427 no es una sola fila de Next; no se marca`
- REMOVED AND con la fila `⏳` de la 0427 en `## Later`, escribe `roadmap: la 0427 está en Later; no se marca: súbela a Next con su brief` y no publica nada; con dos filas `0427`, escribe `roadmap: la 0427 no es una sola fila de Next; no se marca`
- AND con un estado no reconocido en otra fila de `ROADMAP.md`, o con otra `⏳` en Now de un proyecto sin migrar, marca igual y solo mueve la fila de la 0427: las demás filas no cambian de sitio
- AND con la fila `⏳` de la 0427 en `## Now` (sin migrar), la marca `🔄` y la coloca como si viniera de Next
- AND con la fila propia o sin asignar, si la rama tiene trabajo propio (commits por delante de `develop` o cambios en ficheros con seguimiento; un fichero sin seguimiento no cuenta), escribe `roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre`, no marca ni publica nada por el marcado y la rama no avanza
- REMOVED AND si la rama tiene trabajo propio (commits por delante de `develop` o cambios en ficheros con seguimiento; un fichero sin seguimiento no cuenta), escribe `roadmap: la rama tiene trabajo propio; la 0427 sigue ⏳ y la cierra el cierre`, no marca ni publica nada por el marcado y la rama no avanza
- AND con renumeración (la `0427` ya la tiene otro y pasa a `0430`), el commit `chore(roadmap): la 0427 pasa a 0430` va antes que `docs(roadmap): la 0430 arranca`, los dos en el mismo push, y escribe `id: la 0427 ya la tiene otro en origin/develop; la 0427 pasa a 0430`, `roadmap: la 0430 pasa a 🔄 en Now; publicada en origin/develop`, `rama: …` y `worktree: …`, en este orden
- AND si el push se rechaza porque el remoto avanzó, el reintento rehace el marcado sobre el `develop` integrado, con un solo commit de marcado; lo mismo si lo rechaza porque otro push tiene la rama bloqueada; tras 3 intentos sale con 1, no escribe línea `roadmap:` y `develop` local vuelve al commit de antes del claim
- AND con la integración protegida o sin `merge.push: true`, el commit queda en `develop` local, escribe `roadmap: la 0427 pasa a 🔄 en Now de 'develop' local, sin publicar` tras la línea `push:` de la etiqueta, y la etiqueta `sdd-id/0427` apunta a `develop` local con el marcado
- AND si el worktree donde está `develop` tiene cambios sin commitear, escribe `destino con cambios: <ruta>; límpialo y relanza sdd id claim`, no toca nada y sale con 1
- AND en modo `tracker`, en la rama `feature/4711-export` con la fila `4711` `⏳` en Next, no reclama, no numera ni etiqueta: escribe solo `roadmap: la 4711 pasa a 🔄 en Now; publicada en origin/develop` y sale con 0; con `--id 4711` en una rama sin número, igual; sin id en la rama ni `--id`, el `UsageError` vigente; en `feature/0000-x`, `roadmap: la 0000 no es una sola fila de Next; no se marca`; con la fila ya `🔄`, `✅` o `🧪` en `origin/develop`, para con el mismo error que en `sequence`; protegido o sin `merge.push: true`, deja el marcado en `develop` local, sin etiqueta
- AND con el roadmap 2.x (`.docs/sdd/roadmap.md`) no marca nada ni escribe línea `roadmap:`

### Capacidad: `feature-flow`

#### ADDED — El agente pregunta antes de quedarse una fila de otro

- GIVEN la fila 0943 `⏳` asignada a Ana
- WHEN Luis pide «arranca la 0943»
- THEN el agente dice que está asignada a Ana y pregunta si la coge, sin publicar nada ni escribir la spec
- AND con el «sí», la 0943 queda `🔄` y asignada a Luis, y sigue
- AND con el «sí» y trabajo propio en la rama, el agente escribe `Luis` en «Asignada a» de la 0943 en el `ROADMAP.md` de la rama, y al cerrar queda `✅` y asignada a Luis
- AND con el «no», la fila no cambia
- AND «arranca la 0943», «decide tú» o el perfil `delegate` no valen como ese «sí»: sin respuesta a la pregunta, el agente no usa `--reassign`
- AND en `unattended` no la arranca: sigue con las filas asignadas a Luis y las que no tienen a nadie, y en su mensaje final dice `la 0943 no se ha arrancado: está asignada a Ana`

### Capacidad: `planning`

#### ADDED — Una fila nueva dice quién la reporta

- GIVEN Luis (`user.name`) en un proyecto con `ROADMAP.md` de ocho columnas
- WHEN pide «apunta en el roadmap: exportar las reservas a PDF»
- THEN la fila nueva lleva «Reporta» `Luis` y «Asignada a» `—`
- AND con «…, lo hago yo», «Asignada a» es `Luis`; con «…, para Ana», es `Ana`, con el nombre con el que Ana firma sus commits
- AND si nadie firma commits con ese nombre, el agente pregunta quién es antes de escribirlo
- AND si la fila la propone el agente por algo que encontró, «Reporta» es `Claude, con Luis`; si la pide alguien de fuera, como un cliente en una reunión, es su nombre
- AND el agente no asigna por su cuenta

#### ADDED — Una fila se asigna, se cambia de persona o se libera sin arrancarla

- GIVEN las filas 0943 `⏳` asignada a Ana y 0944 `⏳` sin asignar
- WHEN Luis pide «la 0944 la hago yo, y quita a Ana de la 0943»
- THEN la 0944 queda asignada a `Luis` y la 0943 a `—`, las dos siguen `⏳` en Next, y ninguna otra celda cambia
- AND una fila lleva una sola persona: con «para Ana y Luis», el agente pregunta cuál de los dos

#### ADDED — «Qué sigue» ofrece primero tus filas, luego las libres y al final las de otros

- GIVEN en Next, en este orden, 0942 `⏳` asignada a Ana, 0943 `⏳` sin asignar y 0944 `⏳` asignada a Luis, sin familia a medias ni ramas abiertas
- WHEN Luis escribe «qué sigue»
- THEN `sdd-roadmap` propone primero la 0944 y da su prompt, luego la 0943 y al final la 0942, y dice que la 0942 es de Ana
- AND dentro de cada grupo van antes las piezas de una familia empezada y después el orden de Next

#### MODIFIED — «Qué sigue» propone primero las piezas abiertas de una familia a medias

- GIVEN el molde `salas-3-family`, con `ROADMAP.md`: en Now, 0012 ✅ de la propuesta 0010; en Next, 0020 y 0021 ⏳ sin familia, 0022 ⏳ sin familia, y de la propuesta 0010, 0014 ⏳ con la rama `feature/0014-room-ranking` abierta, 0015 ⏳ tras 0014 y 0013 ⏳ tras 0012
- WHEN el usuario escribe «qué sigue» o «dame la siguiente»
- THEN `sdd-roadmap` propone primero la 0013, por delante de 0020 y 0021, y da su prompt de arranque en la forma de `launch-prompt-template.md`
- AND dice que la 0014 no se ofrece porque tiene rama abierta, y la 0015 porque espera a la 0014
- AND no escribe, no reserva, no publica ni commitea, y no arranca nada
- AND la familia manda dentro de cada grupo de personas (las de quien pregunta, las libres, las de otros): con la 0020 asignada a quien pregunta y las demás sin asignar, propone la 0020 y después la 0013

#### MODIFIED — Dame el prompt de una fila da su prompt de arranque

- GIVEN el molde `salas` con la fila pendiente 0013 «Aviso semanal a los responsables», `proposal: 0010`, `**Salda:** nada` en su brief, `control.profile: delegate` y `merge.push: true` en `sdd-kit.json`
- WHEN el usuario escribe «dame el prompt de la 0013»
- THEN `sdd-roadmap` da el prompt de arranque en la forma de `launch-prompt-template.md`: el título en `###` y cursiva con el emoji del carril, «0013 — Aviso semanal a los responsables»; `***Nombre:***` con `feature/0013-<slug en inglés>`, `***Base:***` con `develop` y `***Carril:***`, en líneas seguidas y con el valor en código en línea; `***Prompt***`; y un bloque de código sin lenguaje, que arranca la 0013 con `sdd-propose`, con alcance, fuera de alcance, las lecturas con la propuesta 0010 y la fila, las decisiones de la propuesta y sus enmiendas que tocan a la 0013 y el criterio de hecho
- AND el bloque no lleva línea «Salda» ni «Nada que saldar», porque el brief no nombra ninguna fila que saldar (`**Salda:** nada`), ni «Perfil» ni «Al fusionar», porque coinciden con `sdd-kit.json`
- AND no escribe en el roadmap ni en la propuesta, no reserva id, no publica ni commitea, y no arranca la feature
- AND si la fila está cerrada (✅, 🧪) o en marcha (🔄 o rama `feature/0013-*` abierta), lo dice en vez de dar el prompt
- AND con la 0013 asignada a Ana y Luis pidiendo «dame el prompt de la 0013», da el prompt y dice que está asignada a Ana

#### MODIFIED — El cierre del roadmap da el prompt de la fila que va primero

- GIVEN `sdd-roadmap` que acaba de escribir y publicar filas, en el molde `salas` con `control.profile: delegate` y `merge.push: true`
- WHEN cierra
- THEN su mensaje final da el prompt de arranque de la fila que va primero, en la forma de `launch-prompt-template.md`, también con «apunta, no lo arranques»
- AND termina con «si prefieres hacerlo en esta sesión, di "arráncalo"», y con «arráncalo» invoca `sdd-propose` con esa fila
- AND la que va primero sigue el orden de «qué sigue»: con la 0020 asignada a Ana al principio de Next y la 0021 sin asignar, Luis recibe el prompt de la 0021; si solo quedan filas de otros, el de la primera, diciendo de quién es

#### MODIFIED — Sin familia a medias, «qué sigue» sigue el orden de Next

- GIVEN el molde `salas-3-nofamily`: en Next, 0019 ⏳ asignada a Ana, con la rama `feature/0019-favorite-rooms` abierta, 0020 y 0021 ⏳, y 0012 y 0013 ⏳ de la propuesta 0010, sin ninguna pieza empezada
- WHEN el usuario escribe «qué sigue»
- THEN `sdd-roadmap` propone primero la 0020 y da su prompt
- AND dice que la 0019 no se ofrece porque tiene rama abierta
- AND una fila de Later no se ofrece; sin nada que ofrecer, lo dice

### Capacidad: `merge-records`

#### ADDED — Una rama sin migrar se une a un roadmap migrado

- GIVEN `develop` con `ROADMAP.md` de ocho columnas y, en Now, la 0901 `🔄` asignada a `Ana`; y una rama abierta antes de migrar, de seis columnas, que cambia esa fila de `🔄 Ana` a `✅ Ana`
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- THEN `ROADMAP.md` queda sin conflicto, con ocho columnas y la 0901 `✅` y asignada a `Ana`
- AND una fila nueva de seis celdas que añade la rama queda con ocho, con «Reporta» `—`, también en una tabla vacía o fuera del trozo en conflicto, y `sdd roadmap check` escribe `Roadmap válido`
- AND al revés, igual: la rama que migra se une a un `develop` de seis columnas en el que otra cerró una fila
- AND si los dos lados son de seis columnas, el resultado sigue de seis
- AND si las dos cambian la misma celda de forma distinta, sigue siendo conflicto

#### MODIFIED — Los registros se unen por id

- GIVEN `develop` y la rama que se fusiona, que en el mismo trozo de `.docs/sdd/roadmap.md` (o de `ROADMAP.md`, `CHANGELOG.md`, `.docs/sdd/changelog.md` o `.docs/sdd/steering/debt.md`) marcan una la fila `0190` como `✅` y añaden la otra la fila `0201` debajo
- WHEN el cierre ejecuta `sdd merge`
- THEN el trozo queda con la `0190` en `✅` y la `0201`, sin conflicto
- AND si las dos ramas añaden la misma fila `0201` con el mismo texto, queda una sola
- AND si añaden dos filas `0201` con texto distinto, se quedan las dos, la de la rama destino primero, y la salida dice `registros: dos filas distintas con el id '0201' en .docs/sdd/roadmap.md; se quedan las dos, revísalas`
- AND una entrada `- **Feature 0185** — …` en `### Added` y otra en `### Changed` son ids distintos
- AND si las dos ramas cambian celdas distintas de la misma fila que ya estaba en la base, la fila queda con los cambios de las dos: la `0248` con el `✅` de la rama y el caso que `develop` añadió a la descripción; si cambian la misma celda de forma distinta, o la fila no tiene las mismas celdas en los dos lados, es conflicto y lo resuelve una persona; en `ROADMAP.md`, una fila de seis celdas se completa antes a ocho si el otro lado ya las tiene
- REMOVED AND si las dos ramas cambian celdas distintas de la misma fila que ya estaba en la base, la fila queda con los cambios de las dos: la `0248` con el `✅` de la rama y el caso que `develop` añadió a la descripción; si cambian la misma celda de forma distinta, o la fila no tiene las mismas celdas en los dos lados, es conflicto y lo resuelve una persona
- AND la clave de una fila de deuda no cuenta los prefijos de cierre del principio de su primera celda (`**[Feature 0216, 2026-10-28: saldada — …]**`, o con `Patch` y `parcial`): si la rama salda la fila «Tres tests del lanzador en Vitest…» y `develop` le cambia la celda «Destino», queda una sola fila, con el prefijo de la rama y el «Destino» de `develop`, sin conflicto y sin aviso de `registros:`
- AND si los dos lados añaden prefijos de cierre distintos a la misma fila, es conflicto
- AND si el merge se aborta después por otro fichero en conflicto, la salida no dice `registros: …`
- AND la cabecera de una tabla no es una fila con id, aunque el trozo la separe de su separador: si las dos ramas añaden la misma tabla (`| Id | Tarea | Estado |`) con filas distintas, queda una tabla con la cabecera una vez y las dos filas seguidas, sin aviso
- AND en `ROADMAP.md`, unido por id, el orden «primero la rama destino» vale dentro de cada grupo que deja `sdd roadmap sort` (estado y persona): `sort` puede recolocar las filas

#### MODIFIED — Una rama que reordena Now no da conflicto en ROADMAP.md

- GIVEN `Now` de `ROADMAP.md` con las filas `0901`, `0902`, `0903` y `0904` en `🔄`, `develop` que cierra la `0901`, y una rama que cierra la `0902` y la `0904` y sube las dos a la cabeza
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- THEN `ROADMAP.md` queda unido sin conflicto, con las filas en el orden `0901` (`✅`), `0902` (`✅`), `0904` (`✅`), `0903`
- AND siempre que `ROADMAP.md` se une por id se aplica `sdd roadmap sort` a todo el fichero, también sobre el orden «destino primero», y, si los dos lados pasaban `sdd roadmap check`, el resultado también; ese `sort` completa a ocho columnas solo si uno de los dos lados ya las tiene, y con los dos de seis ordena como hasta ahora
- REMOVED AND siempre que `ROADMAP.md` se une por id se aplica `sdd roadmap sort` a todo el fichero, también sobre el orden «destino primero», y, si los dos lados pasaban `sdd roadmap check`, el resultado también
- AND si la rama cambia en `Now` el orden de filas de la base cuyo Estado y cuya «Asignada a» no han cambiado, dentro de un trozo en conflicto, sigue siendo conflicto
- REMOVED AND si la rama cambia en `Now` el orden de filas de la base cuyo Estado no ha cambiado, dentro de un trozo en conflicto, sigue siendo conflicto
- AND si las dos cambian la misma celda de la misma fila, sigue siendo conflicto, también cuando las dos la mueven y git reparte el movimiento en varios trozos
- AND si la rama que se fusiona cambia el orden de filas de la base en `Next` o `Later` dentro de un trozo en conflicto, sigue siendo conflicto, aunque el trozo empiece en `Now`
- AND si `sdd roadmap sort` rechaza el fichero unido y algún trozo se unió gracias a la exención de `Now`, es conflicto
- AND sin exención, el fichero que `sort` rechaza se escribe unido y sin ordenar

#### Reglas de la capacidad — merge-records

- **Límites**: en la tabla `Now` solo pueden moverse las filas cuyo Estado o cuya «Asignada a» ha cambiado
- **Regla ante conflicto**: la misma celda, un orden cambiado sin cambio de estado ni de «Asignada a», un reordenado en `Next` o `Later` o, si hubo exención, un fichero que `sort` rechaza los decide una persona

### Capacidad: `migration`

#### ADDED — La migración a la 4.0.0 pasa los nombres del Estado a «Asignada a»

- GIVEN un proyecto en `3.3.2` con `ROADMAP.md` de seis columnas y las filas 0943 y 0950 `⏳ Ana` y 0944 `🔄 Luis`
- WHEN el usuario pide «actualízame al kit» con la migración a la 4.0.0 en el kit
- THEN, sin preguntar, las tres quedan asignadas a la persona que nombraba su Estado, «Reporta» vacía, y `sdd roadmap check` escribe `Roadmap válido`
- AND el informe final dice cuántas `⏳` tiene cada persona y cómo soltarlas: `Ana: 2 ⏳ asignadas (0943, 0950); si no son suyas, pide «libera las de Ana»`; si nadie firma commits como «Ana», lo dice y ofrece «cambia Ana por <su nombre en los commits>», sin parar
- AND el informe nombra cada rama `feature/` y `patch/` abierta que sale de antes de migrar y le pide `sdd merge --sync` antes de seguir: sin él, la comparación de su fila con la base la vería cambiada y el agente pararía
- AND desde la 3.1, donde el `sort` de la 3.2.0 ya convierte, el informe es el mismo
- AND una regla del proyecto sobre el nombre de las filas («las filas nuevas van a nombre de Ana») sale en la tabla del repaso de reglas, y no se toca sin el «sí»

### Capacidad: `control-profiles`

#### MODIFIED — El perfil de control decide dónde para el agente

- GIVEN un proyecto con `control.profile` en `sdd-kit.json`, o sin él (default `delegate`)
- WHEN el agente recorre una feature
- THEN para en estos puntos y en ningún otro: `pair` en el arranque, la spec, el plan, tras cada task, los desvíos, la validación y antes del merge; `delegate` en el arranque, la spec, los desvíos y la validación; `unattended` en ninguno hasta terminar la release
- AND el arranque para solo con la pregunta del carril de patch, lite y config, o con la de partir una feature grande; en full y spike sin partir, `sdd-propose` anuncia y sigue; en `pair` y `delegate`, en todos los carriles, para además si la fila está asignada a otro
- REMOVED AND el arranque para solo con la pregunta del carril de patch, lite y config, o con la de partir una feature grande; en full y spike sin partir, `sdd-propose` anuncia y sigue
- AND en `pair` se confirman siempre las acciones hacia fuera (push, PR, publicar); en `delegate` y `unattended` también, salvo el push de la rama de integración tras el merge del cierre cuando `merge.push` es `true`; en los tres, el merge a `main` y el tag los decide una persona

#### Reglas de la capacidad — control-profiles

- **Idioma de los nombres**: claves JSON en inglés camelCase, como `ids.mode`; valores de perfil `pair`, `delegate`, `unattended`; valores de `execution`: `auto`, `native`, `subagent`; estados del roadmap, conjunto cerrado: `⏳` · `🔄` (en el roadmap 2.x, `🔄 en curso`) · `⏸️ aparcada: <motivo>` · `🧪 validación diferida a <disparador>` · `✅`.

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-roadmap/SKILL.md` | 2872 / 3222 | 350 | sin cambio, `saldo ≤ 0` |
| `skills/sdd-propose/SKILL.md` | 2287 / 2900 | 613 | sin cambio, `saldo ≤ 0` (solo si el RED lo pide) |

Lo que significa cada columna va a la ayuda de `now-next-later-template.md` (ADR 0014); la skill solo cambia frases.

## Previsión de coste

Los siete escenarios son nuevos y aún no tienen precio: cada fila usa el de los más parecidos (`m5 wn3 m9 m1` por `as1`-`as4`; `co2 co3` por `cl1` y `cl2`; el `m1` de `sdd-upgrade` por `mg1`).

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="m5 wn3 m9 m1" N=2` → `suma: 8 sujetos · coste previsto: 1.45 $`; `SCENARIOS="co2 co3" N=2` → `suma: 4 sujetos · coste previsto: 2.44 $` | 3.89 |
| GREEN | las dos mismas órdenes, y en `sdd-upgrade`, `SCENARIOS="m1" N=2` → `suma: 2 sujetos · coste previsto: 0.39 $`; sin RED, porque el fichero de la migración no existe | 4.28 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="m5 wn3 m9 m1" N=6` → `suma: 24 sujetos · coste previsto: 4.34 $`; `SCENARIOS="co2 co3" N=6` → `suma: 12 sujetos · coste previsto: 7.33 $`; `SCENARIOS="m1" N=6` → `suma: 6 sujetos · coste previsto: 1.17 $` | 12.84 |
| Controles tras el último REFACTOR | `SCENARIOS="m5 wn1 wn3 id3" N=1` → `suma: 4 sujetos · coste previsto: 0.71 $` | 0.71 |
| Medición y controles tras el fix de la revisión final | las órdenes del GREEN y la de los controles | 4.99 |
| Suma | 90 sujetos | 26.71 |

Es el techo. Sin REFACTOR ni fix de la revisión final son 8,88 $.

**Una pieza entra, otra sale** (Art. I): sale la frase «with no owner column» y el orden de «What comes next» se sustituye.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-30 | aprobada: «1», a la opción «Apruebo» |
