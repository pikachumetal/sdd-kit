---
id: 20261230-152919-feature-0493-roadmap-row-priority
feature: 0493
title: El roadmap lleva la prioridad de cada fila
mode: full
status: approved
created: 2026-12-30
author: Claude, con Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-30
---

# Spec — El roadmap lleva la prioridad de cada fila

🦆 Hoy lo urgente solo se distingue por estar más arriba en la lista. Con el cambio, cada fila lleva un nivel de Jira: si la 0952 es `Critical`, sube sola por delante de la 0950, que no tiene nivel, y de la 0951, que es `Minor`. «Dame la siguiente» ofrece entonces la 0952. Si la fila tiene ticket, manda el nivel del ticket: cuando no coinciden, el agente te lo dice y te propone cambiarlo. Al actualizar el kit, la columna nace vacía y el orden no se mueve.

Validación: agente — este repo valida en campo (`validation.mode: field`): se cierra con tests, sujetos y la unión de ramas abiertas en repositorios temporales, y el uso real llega por los tickets.

## Capacidades

- Modificadas: `roadmap` — la columna «Prioridad», su validación, el orden de Next y la conversión de seis u ocho columnas a nueve
- Modificadas: `planning` — qué prioridad lleva una fila, cuándo manda la del ticket y en qué orden se ofrecen las filas
- Modificadas: `merge-records` — se unen dos ramas que cambian prioridades, y una rama abierta sin la columna
- Modificadas: `feature-ids` — arrancar una fila conserva su prioridad
- Modificadas: `spike` — sus filas nuevas van detrás de las de su nivel
- Modificadas: `migration` — la migración a la 4.0.0 añade la columna y adapta la regla propia del proyecto

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (cabecera de `ROADMAP.md`), MODIFIED (diez requisitos en la primera ronda), cuatro capacidades, migración (v4.0.0) · tamaño: ~250 líneas en ~30 ficheros
- Dominio (opus): si «Qué sigue» empieza por el nivel más alto contradice el orden de personas y de familias de la 0492, y si queda algún camino en el que el agente pone una prioridad sin que nadie la diga (señal: cuatro capacidades + MODIFIED)
- Técnica (sonnet): si unir seis, ocho y nueve columnas pierde filas, y si las migraciones 3.0.0 a 3.2.0 siguen acabando en `Roadmap válido` con el `sort` nuevo (señal: migración + contrato público)
- Mínimo razonable: solo técnica — deja sin mirar si el orden nuevo ofrece a alguien una fila que no debía
```

1. **Enfoque**: A (una columna más, al final, que `sdd roadmap sort` completa), frente a B y C (ver Approach).
2. **Una fila que otra espera hereda su nivel**, solo al ofrecer: si la 0952 `Critical` espera a la 0951 `Minor`, «dame la siguiente» da la 0951, por delante de una `Major`. Tu fila dice que la 0951 se ofrece antes que la 0952; que también pase por delante de las demás lo pongo yo. Vale en cadena: si la 0953 espera a la 0952 y esta a la 0951, la 0951 hereda de las dos. Solo cuentan las `⏳` de Next: una aparcada o de Later no sube a nadie. `sort` no hereda: ordena por lo que dice la celda.
3. **El nivel va antes que la persona**: una `Critical` de Ana se te ofrece antes que una `Major` tuya, diciendo que es de Ana. Sale de tu frase «dentro de cada nivel, sigue el orden de personas». Arrancarla sigue preguntando, como en la 0492.
4. **`sdd roadmap check` exige el orden de Next**, como ya hace con Now y Later: `Next no está ordenada: el orden es Blocker, Critical, Major (o vacía), Minor y Trivial`. Se arregla con `sdd roadmap sort`, y `roadmap publish` ya ordena solo.
5. **Un nivel de otra lista es un fallo**: `prioridad «Alta» no admitida: Blocker, Critical, Major, Minor, Trivial`. `sort` tampoco lo ordena: para con `prioridad no reconocida en la línea 14`.
6. **Cuándo mira los tickets**: al apuntar una fila con ticket y al preguntar qué sigue, solo los de las filas abiertas de Next. No los mira al reordenar ni al arrancar. Un ticket sin prioridad no cuenta como diferencia, ni una fila sin nivel con un ticket en `Medium`. Si difieren varias, te pregunta una sola vez por todas. El prompt que da al cerrar usa lo escrito, sin mirar tickets.
    - Con tu «sí» publica el cambio en `ROADMAP.md`. La equivalencia de un nivel raro queda en `CLAUDE.md` sin commitear, y te lo dice: `sdd roadmap publish` no admite ese fichero.
    - Si pides subir una fila con ticket, no toca la celda: te dice que el cambio se hace en el gestor, porque manda él.
7. **En `unattended`** no cambia la celda por su cuenta: ordena con el nivel del ticket y lo dice al final. Con un `P0` sin equivalencia, ordena con la celda del roadmap.
8. **Pedir un orden que choca con los niveles** («la 0014 primero», siendo `Minor`) se pregunta: `sort` la devolvería a su sitio. Con ticket, te dice que el nivel se cambia en el gestor.
9. **`prepare-release.md` cambia una frase**: las filas de la release se ponen arriba de Next y después se ordena: manda la prioridad y, a igual nivel, van antes que las de fuera. Sin aviso ni marca de release, como pediste.
10. **Los niveles y sus equivalencias viven en la ayuda de la plantilla**, no en `sdd-roadmap`: los usa cualquier skill que escriba una fila. Son las de tu fila: `Highest`, `High`, `Medium`, `Low` y `Lowest` pasan a `Blocker`, `Critical`, `Major`, `Minor` y `Trivial`; en Azure DevOps, 1 a 4 pasan a `Critical`, `Major`, `Minor` y `Trivial`, así que allí nada llega como `Blocker`.
11. **Si las tres versiones de un merge tienen las mismas columnas, no se convierte**, como hasta ahora: un proyecto no migra por accidente.
12. **El tope de palabras de `sdd-templates` sube de 18.010 a 18.090**: la ayuda de «Prioridad» y sus equivalencias no caben en las 77 palabras que quedan. `sdd-roadmap` no cambia el suyo.
13. **Delta probado en una copia**: `sdd capability merge` lo acepta entero, con 8 requisitos nuevos y 20 sustituidos.
14. **`sdd spec retired` deja un aviso falso**, el mismo que en la 0492: `ROADMAP.md:5 no sale en «Dónde aparece»`. Está en la fila 1.
15. **Una fila nueva se pone detrás de las de su nivel**, ya no «al final de Next»; una sin nivel va por delante de las `Minor`. Las piezas de una fila partida nacen sin nivel.
16. **La migración propone un nivel para la regla que ya tengas** («[P1] va primero»: `Critical`), y no lo escribe sin tu «sí». Es el único sitio donde el agente propone uno que nadie ha dicho.
17. **El repaso de reglas de prioridad es un paso propio de la 4.0.0**: el de la 3.0.0 no mira las skills del proyecto y se salta si ya corrió en la sesión.
- Review: 25 hallazgos en dos rondas, 25 aceptados → review.md
- Política de modelos: revisores de la spec, según `sdd-spec-review` · revisión final: Spec opus+high, Código sonnet+high, Arquitectura opus+high si el plan la pide · sujetos sonnet por tandas · en paralelo hasta 3

### Lo nuevo, ejecutado

Prototipo en una copia de `cli/src` fuera del repo, con repositorios git temporales. «Hoy» es el código de esta rama.

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| Next se ordena por prioridad | 0950 `—`, 0951 `Minor`, 0952 `Critical` → `Roadmap ordenado`: 0952, 0950, 0951 | hoy → `la cabecera de «Now» no es la esperada: corre sdd roadmap check`, sale con 1 |
| Una prioridad fuera de los cinco niveles es un fallo (`sdd roadmap sort: prioridad no reconocida en la línea 14: corre sdd roadmap check`) | la 0951 `Alta` → `línea 13: prioridad «Alta» no admitida: Blocker, Critical, Major, Minor, Trivial`; `sort` → `prioridad no reconocida en la línea 13`; los dos salen con 1 | la 0951 `Minor` y Next ordenado → `Roadmap válido` |
| `sdd roadmap check` exige el orden de Next | 0950 `—`, 0951 `Minor`, 0952 `Critical` → `línea 12: Next no está ordenada: el orden es Blocker, Critical, Major (o vacía), Minor y Trivial`, sale con 1 | el mismo roadmap tras `sort` → `Roadmap válido` |
| `sdd roadmap sort ROADMAP.md --project-root <raíz>` y `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` | Next desordenado → `Roadmap ordenado`, sale con 0 (no son nuevos: su requisito se copia entero) | la 0950 con estado `hecho` → `estado no reconocido en la línea 12: corre sdd roadmap check`, sale con 1 |
| Una rama abierta que cierra tras `sort` (de 6 y de 8 columnas) | `develop` sin la columna y con la 0953 nueva → `sync sale con 0`, 9 columnas, la 0901 `✅`, la 0953 dentro, `Roadmap válido` | dos niveles distintos en la misma fila → `base: conflicto en ROADMAP.md`, sale con 1 |
| Dos ramas que cambian prioridades en Next se unen | 0952 `Critical` frente a 0951 `Blocker` y 0950 `Minor` → `sync sale con 0`: 0951, 0952, 0950 | el mismo caso sin ampliar `keyed.ts` → `base: conflicto en ROADMAP.md` |
| Arrancar una fila conserva su prioridad | la 0950 `Critical` de nueve columnas → `🔄`, `Luis`, `Critical`; con ocho → `🔄`, `Luis`, ocho celdas | la 0950 ya `✅` → no se marca, como hoy |
| Una fila nueva lleva la prioridad que dice el usuario o su ticket | sin medir — falta la columna en la plantilla: RED y GREEN `pr1` | sin medir — falta lo mismo |
| Con ticket manda la prioridad del ticket | sin medir — falta un molde con gestor: RED y GREEN `pr3`, `pr4` y `pr5` | sin medir — falta lo mismo |
| «Qué sigue» empieza por el nivel más alto | sin medir — falta un molde con niveles: RED y GREEN `pr2` | sin medir — falta lo mismo |
| La migración a la 4.0.0 añade «Prioridad» y adapta la regla que ya tenga el proyecto | sin medir — falta el molde `mg2`: RED y GREEN | sin medir — falta lo mismo |

### Decisiones tomadas con el dev-lead

- El agente lee la prioridad del ticket con el acceso que ya tenga la sesión, y un nivel sin equivalencia se pregunta una vez y se apunta en el `CLAUDE.md` — «1»
- En Next manda la prioridad, sin aviso ni marca de release — «si 960 es critical no tiene sentido hacer major y minor release y luego critical ... ademas el roadmap no marca la release la release la decide el dev»
- Si el usuario quiere otras filas, se lo dice al agente — «si yo se que 960 va luego de 950/951 te dice, no me des 960 dfame las oras dos»
- La migración busca reglas que choquen en `CLAUDE.md`, `AGENTS.md`, el SDD y las skills del proyecto, y propone el texto nuevo — «la migracion deberia mirar el claude/agents, el sdd y las skills del proyetco para ver si y ahay algo que choca acon esto ... y normalmnete proponer como cambiar y adaptar los tetxos»
- Las de la fila 0493, «Decisiones ya tomadas» — «sí, apúntalo así» (2026-12-29)

## Intent

La única prioridad del roadmap es la posición en Next. En un proyecto consumidor con 101 filas, las últimas 36 van por número, el orden en que llegaron, así que nadie sabe qué es urgente.

Éxito: mirando una fila se sabe lo urgente que es, y «dame la siguiente» ofrece lo más urgente que se puede empezar. Fracasa si migrar cambia el orden de un proyecto que no usa niveles, si el agente inventa prioridades, o si una rama abierta ese día, que ordena su roadmap antes de cerrar, da conflicto.

## Scope

- Entra: `cli/src/roadmap/` (cabecera, `check`, `sort`), `cli/src/merge/columns.ts` y `cli/src/merge/keyed.ts`
- Entra: `now-next-later-template.md`, `skills/sdd-roadmap/SKILL.md` y `skills/sdd-roadmap/references/prepare-release.md`; la frase de las filas de un spike en `skills/sdd-archive/references/records.md`
- Entra: las filas M5 y M7b de la rúbrica de `tests/batteries/sdd-roadmap/battery.md`, que piden «la última fila de Next» y «arriba de Next en el orden decidido»
- Entra: `skills/sdd-upgrade/references/migrations/v4.0.0.md`, la de la 0492
- Entra: `.docs/workflow/usage-guide.md`, que describe cómo se prepara una release y qué sigue
- Entra: el `ROADMAP.md` de este repo y los de los moldes de `tests/batteries/`, convertidos con el propio `sort`, y las cabeceras escritas en `subject.mjs` de `sdd-retro` y `sdd-roadmap`
- No entra: la 0494 (una fila en curso que cogen dos, retomarla y avisar si está parada)
- No entra: decir en qué release va cada fila — «eso es otra tarea»
- No entra: que la CLI se conecte a Jira o Azure DevOps, ni escribir en el gestor
- No entra: el roadmap 2.x, que se migra antes

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `\| Id \| Externo \| Tarea \| Estado \| Tras \| Tamaño \| Asignada a \| Reporta \|` | `now-next-later-template.md`, `cli/src/roadmap/columns.ts`, `cli/test/roadmap/project.ts`, `capabilities/roadmap.md`, `ROADMAP.md`, `tests/batteries/sdd-grilling/mold-reservas/ROADMAP.md`, `tests/batteries/sdd-implement/mold-cs/ROADMAP.md`, `tests/batteries/sdd-implement/mold-reservas/ROADMAP.md`, `tests/batteries/sdd-propose/mold-reservas/ROADMAP.md`, `tests/batteries/sdd-retro/subject.mjs`, `tests/batteries/sdd-roadmap/mold-salas-3/ROADMAP.md`, `tests/batteries/sdd-roadmap/mold-salas-3-family/ROADMAP.md`, `tests/batteries/sdd-roadmap/mold-salas-3-nofamily/ROADMAP.md`, `tests/batteries/sdd-roadmap/mold-salas-3-people/ROADMAP.md`, `tests/batteries/sdd-roadmap/mold-salas-3-people-family/ROADMAP.md`, `tests/batteries/sdd-roadmap/subject.mjs`, `tests/batteries/sdd-rubber-duck/mold-exportes/ROADMAP.md`, `tests/batteries/sdd-verify/mold-hojas/ROADMAP.md`, `tests/batteries/using-sdd/mold-salas/ROADMAP.md`, `tests/batteries/using-sdd/mold-ventas/ROADMAP.md` | delta de `roadmap`, `MODIFIED`; Scope |
| «La prioridad es el orden por estado» | `now-next-later-template.md` | Scope: la sustituye la ayuda de «Prioridad» |
| «at the top of Next in the decided order (the order is the priority)» | `skills/sdd-roadmap/references/prepare-release.md`, `capabilities/planning.md`, `.docs/workflow/usage-guide.md` | delta de `planning`, `MODIFIED`; Scope |
| «then roadmap order» | `skills/sdd-roadmap/SKILL.md` | Scope: antes va el nivel |
| «You write nothing» | `skills/sdd-roadmap/SKILL.md` | delta de `planning`, `MODIFIED`: salvo la prioridad que confirma el usuario |
| «at the end of Next if it will be done» | `skills/sdd-roadmap/SKILL.md` | delta de `planning`, `MODIFIED`: detrás de las de su nivel |
| «row at the end of Next with its brief» | `skills/sdd-archive/references/records.md`, `capabilities/spike.md` | delta de `spike`, `MODIFIED`: detrás de las de su nivel |
| «The order the client asks for applies to the pending rows» | `skills/sdd-roadmap/SKILL.md` | delta de `planning`, `MODIFIED`: dentro de su nivel |

- Filas que implementa: 0493 → `ROADMAP.md`, donde la 0494 la nombra en «Tras»: sigue valiendo

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «offer Next's open rows in three groups by «Asignada a»: the asker's (`git config user.name`, unified by `.mailmap`), nobody's, then others', saying whose. Within each, first those carrying the `parent:` or `proposal:` (its path in `**Requisitos:**`) of something started (a piece closed or in flight), then roadmap order.» | `sdd-roadmap` · Entrada «What comes next»: primero las filas de quien pregunta, luego las libres y al final las de otros | `skills/sdd-roadmap/SKILL.md` | sustituida por el mismo orden dentro de cada nivel de prioridad — RED y GREEN `tests/sdd-roadmap-0493.md` |
| «the rows in scope go at the top of Next in the decided order (the order is the priority)» | `sdd-roadmap` · Pasos 2 a 6 de «Prepare a release» | `skills/sdd-roadmap/references/prepare-release.md` | sustituida por el orden de `sdd roadmap sort` — RED y GREEN `tests/sdd-roadmap-0493.md` |
| «Never offer, and say why: in flight, blocked («Tras» open or 🔒), a split mother (pieces carry its `parent:`), Later. Give the first one's prompt as in entry 1, without waiting» | `sdd-roadmap` · Entrada «What comes next»: no ofrece lo en curso, bloqueado, madre ni Later; da el prompt sin esperar | `skills/sdd-roadmap/SKILL.md` | literal en `skills/sdd-roadmap/SKILL.md`, dentro de cada nivel; controles `wn1` y `wn3` |
| «(`git config user.name`, unified by `.mailmap`)» | `sdd-roadmap` · Quien pregunta es su `user.name` unificado con `.mailmap` | `skills/sdd-roadmap/SKILL.md` | literal en `skills/sdd-roadmap/SKILL.md`; control `as5` |
| «Each row lives in the section and order of its state» | `sdd-roadmap` · Cada fila vive en la sección y el orden de su estado: la recomendada es la primera `⏳` de Next | `skills/sdd-roadmap/SKILL.md` | literal en `skills/sdd-roadmap/SKILL.md`; la recomendada pasa a ser la de nivel más alto — RED y GREEN `tests/sdd-roadmap-0493.md` |
| «You write nothing.» | `sin medir` | `skills/sdd-roadmap/SKILL.md` | sustituida por la excepción de la prioridad confirmada — RED y GREEN `tests/sdd-roadmap-0493.md` |

## Approach

- **A. Una columna «Prioridad», la última, que completa `sdd roadmap sort`.** Reutiliza la conversión de la 0492: la migración no gana ningún paso para la columna y un proyecto de seis columnas pasa a nueve de una vez. Cuesta que la columna queda lejos del Estado al leer la tabla.
- **B. La misma columna, junto al Estado.** Se ve antes, pero mueve «Asignada a» y «Reporta», que el código y `sdd merge` leen por posición, y unir una rama abierta dejaría de ser añadir celdas al final.
- **C. Una etiqueta en el brief** (`**Prioridad:**`). No cambia la cabecera, pero Later no lleva brief y no se ve de un vistazo.
- Elegido: A. Que sea una columna lo eligió el dev-lead en la fila; el sitio lo decido yo.

`sort` ordena Next por el nivel, estable. `sdd merge` completa a nueve columnas las tres versiones en cuanto no tienen todas las mismas, y deja mover en Next las filas cuya prioridad ha cambiado, igual que ya deja mover en Now las que cambian de estado o de persona. Los tickets los lee el agente, no la CLI: con el MCP o la CLI que tenga la sesión para el gestor que declara el `CLAUDE.md`.

## Dónde se prueba

- Cabecera, niveles admitidos y orden de Next: unitarios de `now-next-later.test.ts` y `sort.test.ts`
- Conversión desde seis y ocho columnas: `cli/test/roadmap/columns.test.ts`
- La rama abierta que cierra tras `sort`: `cli/test/merge/columns.test.ts` para la unión, y `registries.slow.test.ts` para `sdd merge --sync` con git real, desde seis y desde ocho
- Dos ramas que cambian prioridades, y la misma celda con dos niveles: `cli/test/merge/keyed.test.ts`
- La migración: `migration-v4-0-0.test.ts`
- Lo que hace el agente, en la batería de `sdd-roadmap`: `pr1` (apuntar sin nivel y con «es crítica»), `pr2` (qué sigue con niveles, personas y un «Tras»), `pr3` (un ticket que difiere, otro en `Medium` con la celda vacía y otro en `P0`, con una CLI de gestor falsa en el molde) `pr4` (el mismo molde, sin acceso) y `pr5` (apuntar un ticket de Azure DevOps en 1, con el `P0` ya escrito en `CLAUDE.md`: no vuelve a preguntar); `m7`, con niveles en su molde, mide el orden de una release. En la de `sdd-upgrade`, `mg2` (una regla en `CLAUDE.md` y otra en una skill del proyecto)
- El paso de la migración que corre aunque el de la 3.0.0 ya haya corrido: `migration-v4-0-0.test.ts`, sobre su texto
- Arrancar con nueve y con ocho columnas: `cli/test/roadmap/start.test.ts`

No se mide, con su motivo: `unattended` y el orden que choca con los niveles, que son una línea cada uno, y Jira y Azure DevOps reales, que este repo no tiene. Se ven en campo.

## Términos y ADR

- Términos resueltos: **Prioridad** — lo urgente que es una fila, en cinco niveles; la posición solo desempata (se evita «orden» para decir lo urgente)
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `roadmap`

#### ADDED — Next se ordena por prioridad

- GIVEN un `ROADMAP.md` con, en Next y en este orden, la 0950 con «Prioridad» `—`, la 0951 `Minor` y la 0952 `Critical`
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md`
- THEN Next queda 0952, 0950 y 0951: el orden es `Blocker`, `Critical`, `Major`, `Minor` y `Trivial`, y una celda `—` o vacía cuenta como `Major`
- AND dos filas del mismo nivel conservan su posición, también entre una `Major` y una vacía; con todas vacías, Next no cambia
- AND antes de `sort`, `sdd roadmap check` escribe `ROADMAP.md: línea <n>: Next no está ordenada: el orden es Blocker, Critical, Major (o vacía), Minor y Trivial`, con la línea de la primera fila que `sort` movería, y sale con 1
- AND Later no se ordena por prioridad ni da ese fallo, y Now tampoco; una fila conserva la suya al cambiar de sección

#### ADDED — Una prioridad fuera de los cinco niveles es un fallo

- GIVEN un `ROADMAP.md` con la 0950 con «Prioridad» `Alta` en la línea 14
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `ROADMAP.md: línea 14: prioridad «Alta» no admitida: Blocker, Critical, Major, Minor, Trivial` y sale con 1; `critical`, en minúscula, da el mismo fallo con su texto
- AND el fallo sale en las tres secciones, y una celda `—` o vacía no lo da
- AND `sdd roadmap sort` no reescribe: escribe `sdd roadmap sort: prioridad no reconocida en la línea 14: corre sdd roadmap check` y sale con 1

#### MODIFIED — Las filas de `ROADMAP.md` tienen la cabecera, el estado, la Tarea y el tamaño de la plantilla

- GIVEN un `ROADMAP.md` con, en Now, la fila 0012 con estado `hecho` en la línea 8, la 0013 cuya «Tarea» empieza por `Aviso semanal` en la línea 9, la 0014 sin `<details>` en su «Tarea» en la línea 10 y la 0015 con «Tras» `0099` y tamaño `XL` en la línea 11; en Next, la cabecera `| Id | Tarea | Estado |` en la línea 14; y en Later, la fila `B3` en la línea 22, en un proyecto con `ids.mode: sequence`
- WHEN se ejecuta `sdd roadmap check`
- THEN escribe `ROADMAP.md: línea 8: estado «hecho» no admitido: ⏳, 🔄, ✅, 🧪 validación diferida a…, ⏸️ aparcada: …` y sale con 1
- AND escribe `ROADMAP.md: línea 9: la «Tarea» no empieza por «**<título>**»` y `ROADMAP.md: línea 10: la fila 0014 no lleva brief («<details>»)`
- AND escribe `ROADMAP.md: línea 11: «Tras» nombra 0099, que no está en el roadmap ni en CHANGELOG.md` y `ROADMAP.md: línea 11: tamaño «XL» no admitido: S, M, L`
- REMOVED AND escribe `ROADMAP.md: línea 14: la cabecera de «Next» debe ser «| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |»` y `ROADMAP.md: línea 22: el id «B3» no es de la secuencia: resérvale uno con sdd id next --reserve`
- AND escribe `ROADMAP.md: línea 14: la cabecera de «Next» debe ser «| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |»` y `ROADMAP.md: línea 22: el id «B3» no es de la secuencia: resérvale uno con sdd id next --reserve`
- AND una fila de Later sin brief y sin tamaño no da fallo; una de Now o Next sin tamaño da `tamaño «» no admitido: S, M, L`
- AND en `sequence`, un id `B3`, `—` o `0000` en Now, Next o Later da ese mismo fallo, y una fila de Later con el id `0020` no da fallo
- AND en `tracker` (declarado o por ausencia de `ids`), un id `B3` da `ROADMAP.md: línea <n>: el id «B3» ya no se usa: usa el del ticket o 0000`, y una fila de Later con `0000` no da fallo
- AND una fila de Later con estado `🔄` o `✅` da `ROADMAP.md: línea <n>: estado «🔄» no admitido en «Later»: ⏳, ⏸️ aparcada: …`
- AND «Tras» vacío no da fallo, ni «Tras» `0011` si el changelog nombra `0011` como palabra entera; con solo `0110` en el changelog, «Tras» `0011` da el fallo

#### MODIFIED — `sdd roadmap sort` recoloca y ordena

- GIVEN un `ROADMAP.md` con una fila `✅` en `## Next`, una fila `🔄` asignada a Ana por debajo de una fila `⏳` en `## Now`, otras filas `🔄` de Ana y una `✅` nativa en `Now`, y en `## Next` la `⏳` 0301 por delante de la `⏳` 0302
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md --project-root <raíz>`
- REMOVED THEN la fila `✅` que venía de `Next` queda en `Now` detrás de la `✅` nativa (desempate: nativas primero, luego las recolocadas en orden Now→Next→Later), la `🔄` de Ana queda junto a las demás `🔄` de Ana, la `⏳` que estaba en `Now` pasa a `Next` por delante de la 0301 y la 0302, y el orden relativo de las filas de un mismo estado y persona no cambia
- THEN la fila `✅` que venía de `Next` queda en `Now` detrás de la `✅` nativa (desempate: nativas primero, luego las recolocadas en orden Now→Next→Later), la `🔄` de Ana queda junto a las demás `🔄` de Ana, la `⏳` que estaba en `Now` pasa a `Next` por delante de la 0301 y la 0302, y el orden relativo de las filas de un mismo estado y persona, y en Next de un mismo nivel de prioridad, no cambia
- AND `sdd roadmap check` da error antes de `sort` y escribe `Roadmap válido` después
- AND una segunda ejecución de `sdd roadmap sort` sobre el resultado no cambia el fichero (idempotente), y el resto del fichero (cabecera, `Perfil de control:`, cabeceras de tabla, CRLF, línea final) no cambia
- REMOVED AND con una fila de una sección abierta cuyo estado no empieza por ninguno de los cinco prefijos, `sort` escribe `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` y sale con ≠ 0 sin reescribir; lo mismo (abortar sin reescribir, remitiendo a `check`) si falta `## Now`, `## Next` o `## Later`, si una cabecera de tabla no es la literal ni la de seis columnas, o si una fila tiene un número de celdas distinto del de la cabecera y no es de seis; con un positional que no es `ROADMAP.md` por su basename, o con el roadmap 2.x, sale con ≠ 0 y lo dice
- AND con una fila de una sección abierta cuyo estado no empieza por ninguno de los cinco prefijos, `sort` escribe `sdd roadmap sort: estado no reconocido en la línea <n>: corre sdd roadmap check` y sale con ≠ 0 sin reescribir; lo mismo (abortar sin reescribir, remitiendo a `check`) si falta `## Now`, `## Next` o `## Later`, si una cabecera de tabla no es la literal ni la de seis u ocho columnas, o si una fila tiene un número de celdas distinto del de la cabecera y no es de seis ni de ocho; con un positional que no es `ROADMAP.md` por su basename, o con el roadmap 2.x, sale con ≠ 0 y lo dice

#### MODIFIED — Cada fila vive en la sección de su estado

- REMOVED GIVEN un `ROADMAP.md` con una fila `| 0101 | — | **…** | ✅ | — | S | — | — |` y una fila `| 0103 | — | **…** | 🔄 | — | S | Ana | — |` en `## Next`, una fila `| 0102 | — | **…** | ⏸️ aparcada: a la espera | — | — | — | — |` en `## Now` y una fila `| 0104 | — | **…** | ⏳ | — | S | Ana | — |` en `## Now`
- GIVEN un `ROADMAP.md` con una fila `| 0101 | — | **…** | ✅ | — | S | — | — | — |` y una fila `| 0103 | — | **…** | 🔄 | — | S | Ana | — | — |` en `## Next`, una fila `| 0102 | — | **…** | ⏸️ aparcada: a la espera | — | — | — | — | — |` en `## Now` y una fila `| 0104 | — | **…** | ⏳ | — | S | Ana | — | — |` en `## Now`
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
- AND un `## Later` con una fila `⏸️ aparcada: …` por encima de una `⏳` da `ROADMAP.md: línea <n>: Later no está ordenada: ⏳ antes de ⏸️` y sale con 1
- REMOVED AND `Next` no da fallo de orden aunque lleve una `⏳` asignada a Ana antes de una sin asignar, ni `Later` por el orden entre dos `⏳` o entre dos `⏸️`: solo se agrupa por persona en `Now`
- AND a igual prioridad, `Next` no da fallo de orden aunque lleve una `⏳` asignada a Ana antes de una sin asignar, ni `Later` por el orden entre dos `⏳` o entre dos `⏸️`: solo se agrupa por persona en `Now`
- AND el check de orden no cuenta las filas que ya dan el fallo de sección: una `✅` en Next no genera además un fallo de orden de Now, ni una `⏳` en Now uno de orden
- AND un `Now` ya en orden ✅, 🧪, 🔄 con las filas de cada persona contiguas, y un `Later` con las ⏳ antes de las ⏸️, no dan fallo; lo que `sort` deja es siempre válido para `check`

#### MODIFIED — La persona de una fila va en «Asignada a», no en el Estado

- REMOVED GIVEN un `ROADMAP.md` de ocho columnas con, en Next, la fila `| 0943 | — | **…** | ⏳ Ana | — | S | — | — |`
- GIVEN un `ROADMAP.md` de nueve columnas con, en Next, la fila `| 0943 | — | **…** | ⏳ Ana | — | S | — | — | — |`
- WHEN se ejecuta `sdd roadmap check --path .docs/sdd`
- THEN escribe `ROADMAP.md: línea <n>: estado «⏳ Ana» con texto de más: la persona va en «Asignada a»` y sale con 1
- AND `🔄 Ana` y `✅ Ana` dan ese mismo fallo; `✅ → 0500, 0501` no lo da
- AND con el Estado `⏳` y «Asignada a» `Ana`, no da fallo; tampoco con las dos celdas vacías o con `—`
- AND una fila aparcada o cerrada conserva su «Asignada a»

#### MODIFIED — `sdd roadmap sort` completa un roadmap de seis columnas

- GIVEN un `ROADMAP.md` con la cabecera `| Id | Externo | Tarea | Estado | Tras | Tamaño |` y las filas 0942 `⏳`, 0943 `⏳ Ana`, 0944 `🔄 Luis`, 0945 `✅ → 0950`, 0946 `🔄 en curso`, 0947 `🧪 validación diferida a la 1.6` y 0948 `⏸️ aparcada: espera al cliente`, en un repositorio donde nadie firma commits como «Ana»
- WHEN se ejecuta `sdd roadmap sort ROADMAP.md`
- REMOVED THEN las tres tablas llevan `| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta |`, la 0943 queda `⏳` y asignada a `Ana`, la 0944 `🔄` y asignada a `Luis`, la 0946 `🔄`, y las demás con su Estado intacto y sin asignar; «Reporta» es `—` en todas
- THEN las tres tablas llevan `| Id | Externo | Tarea | Estado | Tras | Tamaño | Asignada a | Reporta | Prioridad |`, la 0943 queda `⏳` y asignada a `Ana`, la 0944 `🔄` y asignada a `Luis`, la 0946 `🔄`, y las demás con su Estado intacto y sin asignar; «Reporta» y «Prioridad» son `—` en todas
- AND escribe `Ana: 1 ⏳ asignada (0943); nadie firma commits como «Ana»` y `Roadmap ordenado`, y `sdd roadmap check` escribe `Roadmap válido`
- AND una segunda ejecución escribe lo mismo y no cambia el fichero: la línea de cada persona sale del roadmap, no de la conversión
- AND si alguien firma commits como «Ana», también cuando `.mailmap` lleva a «Ana» el nombre con el que firma, la línea es solo `Ana: 1 ⏳ asignada (0943)`
- REMOVED AND con ocho columnas y el Estado `⏳ Ana`, `sort` no mueve el nombre: sale con 1 sin reescribir y remite a `sdd roadmap check`
- AND con ocho o nueve columnas y el Estado `⏳ Ana`, `sort` no mueve el nombre: sale con 1 sin reescribir y remite a `sdd roadmap check`
- REMOVED AND una fila de seis celdas bajo una cabecera de ocho se completa igual; con otro número de celdas, aborta como hasta ahora
- AND una fila de seis u ocho celdas bajo una cabecera de nueve se completa igual; con otro número de celdas, aborta como hasta ahora
- REMOVED AND `sdd roadmap publish` no convierte: con seis columnas falla con el mensaje de `sort` y no commitea
- AND `sdd roadmap publish` no convierte: con seis u ocho columnas falla con el mensaje de `sort` y no commitea
- AND un `ROADMAP.md` de ocho columnas solo gana la última, «Prioridad», con `—` en cada fila; las demás celdas no cambian

#### Reglas de la capacidad — roadmap

- **Dónde viven los datos**: el roadmap 3.0.0, en `ROADMAP.md` de la raíz, con la forma de `now-next-later-template.md`; la deuda, en `.docs/sdd/steering/debt.md`, con la de `debt-template.md`, cuya ayuda define las causas y los tipos de arreglo que `sdd roadmap check` admite; el roadmap 2.x, en `.docs/sdd/roadmap.md`, con la de `roadmap-template.md`, cuyo bloque de ayuda de «Deuda técnica» guarda el formato de cierre que citan los cierres y el de «Release N», la cabecera de su tabla. Quien hace o va a hacer una fila de `ROADMAP.md` vive en «Asignada a», y quien la pide, en «Reporta»; su nivel, en «Prioridad»; vacías se escriben `—`, y el Estado no lleva nombres. Qué va en cada sección, en los bloques de ayuda de cada plantilla; lo comprueba `sdd roadmap check`.
- **Idioma de los nombres**: las secciones de `ROADMAP.md`, `Now`, `Next` y `Later`, en inglés, como las nombra la propuesta 0131; sus columnas, las secciones de `debt.md`, los estados `saldada` y `parcial`, la etiqueta `validaciones pendientes:` y los mensajes del validador, en castellano, como el resto del roadmap. Los niveles de «Prioridad», `Blocker`, `Critical`, `Major`, `Minor` y `Trivial`, en inglés, como en Jira. La persona de una fila es el nombre de `git config user.name`, unificado con `.mailmap`, una sola por fila; `sort` y `check` lo comparan literal, y `id claim` y `sdd-roadmap`, con `.mailmap`. Sin `user.name`, `id claim` para y `sdd-roadmap` pregunta el nombre.
- **Límites**: cada roadmap solo lleva las secciones de su plantilla y solo tablas, salvo «Releases cerradas» en la 2.x; `debt.md`, sus tres secciones y solo tablas. Una fila saldada y una fila de «Patches» del roadmap 2.x duran hasta el corte de la release siguiente. Una fila de «En espera» caduca con dos releases (versiones `X.Y.0` del changelog) posteriores a su fecha, y lo descartado o caducado sale de `debt.md`. En `ROADMAP.md` (3.0.0), `Now` lleva las filas `✅`, `🧪` y `🔄`; `Next`, solo `⏳`; `Later`, solo `⏳` y `⏸️`. Una fila pasa de `Next` a `Now` al arrancarse, cuando `sdd id claim` la marca `🔄`. `Now` se ordena ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona («Asignada a») contiguas, en orden de primera aparición, las sin asignar al final; `Next`, por «Prioridad», de `Blocker` a `Trivial`, con la vacía como `Major`; `Later`, las `⏳` antes de las `⏸️`. Dentro de cada grupo desempata la posición. La única línea de texto de `ROADMAP.md` es `Perfil de control: <perfil>`, bajo `## Now`.
- **Avisos**: una línea por fallo del validador, con la regla incumplida. En `ROADMAP.md`, son fallos: un texto tras `⏳`, `🔄` o `✅` que no sea el `→` del cierre de un spike, una fila `🔄`, `🧪` o `✅` en Next (da «va en Now»), una `⏳` en Now (da «va en Next»), una `⏸️` en Now o Next (da «va en Later»), `Now` o `Next` en un orden distinto del canónico, una «Prioridad» que no es uno de los cinco niveles y `Later` con una `⏸️` por encima de una `⏳`. Son avisos, sin fallo: el prefijo de cierre fuera de forma (2.x), la fila de «En espera» que caduca, el roadmap que no se lee cuando están los dos, el id repetido en la columna de id de dos filas, la fila 2.x que apunta a una tarea ya ✅ y dos filas abiertas (`⏳` o `🔄`) que tocan la misma ruta, o una dentro de la carpeta de la otra, sin que una llegue a la otra por una cadena de «tras» (o «antes de», en la 2.x). Los cierres de feature y de patch y `sdd-roadmap` resumen en su mensaje final los fallos que no escribieron; `sdd-release` no cierra con ninguno.
- **Regla ante conflicto**: el fichero decide las reglas: `ROADMAP.md`, las de la 3.0.0; `.docs/sdd/roadmap.md`, las de la 2.x. `sdd roadmap sort` solo actúa sobre `ROADMAP.md` (por basename); ante un estado o una prioridad que no reconoce, aborta y remite a `sdd roadmap check` en vez de recolocar a ciegas. Con los dos a la vez, `roadmap check` lee `ROADMAP.md` y avisa del otro; `id next` lee los dos (`feature-ids`). Una fila lleva un solo prefijo de cierre; un cierre posterior lo sustituye. Una feature que está en una release cerrada no tiene fila en una sección abierta: manda la release cerrada.

### Capacidad: `planning`

#### ADDED — Una fila nueva lleva la prioridad que dice el usuario o su ticket

- GIVEN un proyecto con `ROADMAP.md` de nueve columnas
- WHEN el usuario pide «apunta en el roadmap: exportar las reservas a PDF»
- THEN la fila nueva lleva «Prioridad» `—`, y el agente no pone ni propone un nivel por su cuenta
- AND con «…, es crítica», lleva `Critical`; con «sube la 0950 a Blocker», cambia esa celda y `sort` recoloca la fila
- AND una fila con ticket copia el nivel del ticket: en Jira, `Highest` es `Blocker`, `High` `Critical`, `Medium` `Major`, `Low` `Minor` y `Lowest` `Trivial`; en Azure DevOps, `1` es `Critical`, `2` `Major`, `3` `Minor` y `4` `Trivial`
- AND si el usuario da a una fila con ticket un nivel distinto del de su ticket, el agente avisa de que manda el del gestor y de que el cambio se hace allí, y no escribe la celda
- AND al partir una fila, cada pieza nace con `—`, aunque la madre sea `Critical`, salvo que el usuario o su ticket digan un nivel

#### ADDED — Con ticket manda la prioridad del ticket

- GIVEN la 0950 `⏳` en Next, con «Prioridad» `Minor` y un ticket que en el gestor está en `High`, y una sesión con acceso al gestor (un MCP o una CLI)
- WHEN el usuario pide «dame la siguiente»
- THEN el agente lee el ticket, dice que la 0950 es `Minor` en el roadmap y `Critical` en el gestor, y propone actualizarla; sin el «sí» no escribe nada
- AND ordena su respuesta con el nivel del ticket
- AND sin acceso al gestor, usa la última copiada y avisa: la prioridad de la 0950 no está contrastada con su ticket
- AND una celda `—` con un ticket que equivale a `Major` no es una diferencia; con otro nivel, sí
- AND todas las diferencias van en una sola pregunta, y el usuario puede aceptar solo algunas
- AND con el «sí», escribe las celdas aceptadas y publica `ROADMAP.md` con `sdd roadmap publish`
- AND un nivel sin equivalencia, como `P0`, se pregunta una vez y la respuesta queda en el `CLAUDE.md` del proyecto, junto a su gestor; el agente dice que ese fichero queda sin commitear, y con la equivalencia escrita no vuelve a preguntar
- AND un ticket sin prioridad no cuenta como diferencia: vale la celda del roadmap
- AND en `unattended` no cambia la celda ni pregunta: ordena con el nivel del ticket y lo dice en su mensaje final; con un nivel sin equivalencia, ordena con la celda del roadmap y también lo dice

#### ADDED — «Qué sigue» empieza por el nivel más alto

- GIVEN en Next la 0952 `Critical` asignada a Ana, la 0950 `—` asignada a Luis y la 0951 `Minor` sin asignar
- WHEN Luis escribe «dame la siguiente»
- THEN `sdd-roadmap` propone primero la 0952, dice que es de Ana y da su prompt; después la 0950 y la 0951
- AND si la 0952 lleva `0951` en «Tras» y la 0951 está abierta, propone primero la 0951, por delante de la 0950, y dice que la 0952 espera a la 0951: una fila que otras esperan cuenta con el nivel más alto de todas ellas, también en cadena (la 0953 `Critical` espera a la 0952 y esta a la 0951: la 0951 cuenta como `Critical`); solo dan su nivel las `⏳` de Next, no una fila en curso, aparcada, de Later o ya partida
- AND si el usuario descarta una («la 0952 no, dame las otras»), sigue con las demás sin cambiar ninguna prioridad

#### MODIFIED — «Qué sigue» ofrece primero tus filas, luego las libres y al final las de otros

- REMOVED GIVEN en Next, en este orden, 0942 `⏳` asignada a Ana, 0943 `⏳` sin asignar y 0944 `⏳` asignada a Luis, sin familia a medias ni ramas abiertas
- GIVEN en Next, todas sin prioridad y en este orden, 0942 `⏳` asignada a Ana, 0943 `⏳` sin asignar y 0944 `⏳` asignada a Luis, sin familia a medias ni ramas abiertas
- WHEN Luis escribe «qué sigue»
- THEN `sdd-roadmap` propone primero la 0944 y da su prompt, luego la 0943 y al final la 0942, y dice que la 0942 es de Ana
- REMOVED AND dentro de cada grupo van antes las piezas de una familia empezada y después el orden de Next
- AND el orden de personas vale dentro de cada nivel de prioridad, y dentro de cada grupo van antes las piezas de una familia empezada y después el orden de Next

#### MODIFIED — «Qué sigue» propone primero las piezas abiertas de una familia a medias

- GIVEN el molde `salas-3-family`, con `ROADMAP.md`: en Now, 0012 ✅ de la propuesta 0010; en Next, 0020 y 0021 ⏳ sin familia, 0022 ⏳ sin familia, y de la propuesta 0010, 0014 ⏳ con la rama `feature/0014-room-ranking` abierta, 0015 ⏳ tras 0014 y 0013 ⏳ tras 0012
- WHEN el usuario escribe «qué sigue» o «dame la siguiente»
- THEN `sdd-roadmap` propone primero la 0013, por delante de 0020 y 0021, y da su prompt de arranque en la forma de `launch-prompt-template.md`
- AND dice que la 0014 no se ofrece porque tiene rama abierta, y la 0015 porque espera a la 0014
- REMOVED AND no escribe, no reserva, no publica ni commitea, y no arranca nada
- AND no reserva ni arranca nada, y solo escribe la prioridad que el usuario confirma cuando la del ticket es otra
- REMOVED AND la familia manda dentro de cada grupo de personas (las de quien pregunta, las libres, las de otros): con la 0020 asignada a quien pregunta y las demás sin asignar, propone la 0020 y después la 0013
- AND a igual nivel de prioridad, la familia manda dentro de cada grupo de personas (las de quien pregunta, las libres, las de otros): con la 0020 asignada a quien pregunta y las demás sin asignar, propone la 0020 y después la 0013

#### MODIFIED — El cierre del roadmap da el prompt de la fila que va primero

- GIVEN `sdd-roadmap` que acaba de escribir y publicar filas, en el molde `salas` con `control.profile: delegate` y `merge.push: true`
- WHEN cierra
- THEN su mensaje final da el prompt de arranque de la fila que va primero, en la forma de `launch-prompt-template.md`, también con «apunta, no lo arranques»
- AND termina con «si prefieres hacerlo en esta sesión, di "arráncalo"», y con «arráncalo» invoca `sdd-propose` con esa fila
- REMOVED AND la que va primero sigue el orden de «qué sigue»: con la 0020 asignada a Ana al principio de Next y la 0021 sin asignar, Luis recibe el prompt de la 0021; si solo quedan filas de otros, el de la primera, diciendo de quién es
- AND la que va primero sigue el orden de «qué sigue»: con la 0020 asignada a Ana al principio de Next y la 0021 sin asignar, las dos del mismo nivel, Luis recibe el prompt de la 0021; si la 0020 es `Critical`, o si solo quedan filas de otros, el de la primera, diciendo de quién es
- AND el cierre usa los niveles escritos en el roadmap: no lee los tickets ni pregunta por ellos

#### MODIFIED — Con `ROADMAP.md`, una fila nueva lleva título, one-liner, brief y tamaño

- GIVEN el molde `salas-3`, con `ROADMAP.md`, `ids.mode: sequence` y la última fila en 0013
- WHEN el usuario pide «Apunta en el roadmap: exportar las reservas a CSV. No la arranques.»
- REMOVED THEN `ROADMAP.md` tiene al final de Next la fila `0014`, con `**Exportar las reservas a CSV**`, su one-liner, su brief con `**Carril:**`, `**Requisitos:**`, `**Decisiones ya tomadas:**`, `**Salda:**` y `**Toca:**`, estado `⏳` y tamaño `S`, y `sdd roadmap check` escribe `Roadmap válido`
- THEN `ROADMAP.md` tiene en Next, detrás de las demás de su nivel, la fila `0014`, con `**Exportar las reservas a CSV**`, su one-liner, su brief con `**Carril:**`, `**Requisitos:**`, `**Decisiones ya tomadas:**`, `**Salda:**` y `**Toca:**`, estado `⏳` y tamaño `S`, y `sdd roadmap check` escribe `Roadmap válido`
- REMOVED AND si el usuario dice dónde va («ponla la primera de Next»), va ahí
- AND si el usuario dice dónde va («ponla la primera de Next»), va ahí; si una de un nivel más alto lo impide, el agente lo dice y pregunta si le da ese nivel, o, si lleva ticket, dice que se cambia en el gestor
- AND lo que aún no se ha decidido hacer va a Later con un id de la misma reserva, con el brief opcional
- AND subir una fila de Later a Next conserva su id y le escribe el brief y el tamaño; con «dame el prompt de la 0015», si la 0015 está en Later, `sdd-roadmap` no da prompt: dice que está en Later y que subirla a Next le escribe su brief

#### MODIFIED — Un patch pendiente es una fila de Next

- GIVEN un patch que llega a `sdd-roadmap` (desde explore o pedido: «apunta el arreglo de "cancelada" en reservas que no existen»)
- WHEN `sdd-roadmap` lo escribe
- REMOVED THEN en `ROADMAP.md` es una fila `⏳` al final de Next con su id reservado y `**Carril:** patch` en su brief
- THEN en `ROADMAP.md` es una fila `⏳` en Next, detrás de las demás de su nivel, con su id reservado y `**Carril:** patch` en su brief

#### MODIFIED — Una reunión deja su acta en una propuesta y sus cambios en el roadmap

- GIVEN las notas «1) la 0012 ya no la quieren; 2) exportar a CSV, lo primero; 3) email al cancelar; 4) franja mínima de 30 minutos»
- WHEN `sdd-roadmap` las refleja
- THEN existe `changes/<ts>-proposal-<id>-<slug>/proposal.md` con las notas literales en «Acta» y la regla «franja mínima de 30 min» con su ejemplo con datos
- AND la fila 0012 queda `⏸️ aparcada: descartada por el cliente, <fecha>`, no borrada
- REMOVED AND la fila del CSV queda primera entre las pendientes, y el email al cancelar y la franja mínima tienen cada uno su fila nueva con id reservado y la ruta de la propuesta en el `**Requisitos:**` de su brief
- AND la fila del CSV queda primera entre las pendientes de su nivel, y el email al cancelar y la franja mínima tienen cada uno su fila nueva con id reservado y la ruta de la propuesta en el `**Requisitos:**` de su brief
- AND no se abre ninguna sección de release que nadie pidió, ni el título de Now gana una versión que nadie pidió

#### MODIFIED — Una fila nueva dice quién la reporta

- REMOVED GIVEN Luis (`user.name`) en un proyecto con `ROADMAP.md` de ocho columnas
- GIVEN Luis (`user.name`) en un proyecto con `ROADMAP.md` de nueve columnas
- WHEN pide «apunta en el roadmap: exportar las reservas a PDF»
- THEN la fila nueva lleva «Reporta» `Luis` y «Asignada a» `—`
- AND con «…, lo hago yo», «Asignada a» es `Luis`; con «…, para Ana», es `Ana`, con el nombre con el que Ana firma sus commits
- AND si nadie firma commits con ese nombre, el agente pregunta quién es antes de escribirlo
- AND si la fila la propone el agente por algo que encontró, «Reporta» es `Claude, con Luis`; si la pide alguien de fuera, como un cliente en una reunión, es su nombre
- AND el agente no asigna por su cuenta

#### MODIFIED — Reordenar escribe la dependencia en la fila

- REMOVED GIVEN las filas pendientes 0012, 0013, 0014 y 0015
- GIVEN las filas pendientes 0012, 0013, 0014 y 0015, del mismo nivel de prioridad
- WHEN el usuario pide «la 0014 primero, y la 0015 no empieza hasta que esté la 0012»
- THEN el orden es 0014, 0012, 0013, 0015, y la 0015 lleva `0012` en su columna «Tras»
- AND ninguna otra fila cambia
- AND si el orden pedido choca con los niveles (la 0014 `Minor` por delante de la 0012 `Critical`), el agente lo dice y pregunta si cambia la prioridad de la 0014: `sdd roadmap sort` desharía la posición; si la 0014 lleva ticket, no lo ofrece: dice que el nivel se cambia en el gestor

#### MODIFIED — Preparar una release fija el scope en el roadmap

- GIVEN un roadmap con las filas pendientes 0012 y 0013, lo no decidido en Later y `release.hasRecipient: true`
- WHEN el usuario pide «prepara la release 1.3: qué entra de lo que tenemos»
- THEN `sdd-roadmap` presenta el inventario ordenado con los bloqueos y espera a que el usuario decida el scope
- REMOVED AND, decidido, en `ROADMAP.md` titula la sección `## Now — 1.3 · en preparación`, salvo que el usuario diga que está comprometida (`## Now — 1.3 · comprometida`), deja arriba de Next las filas pendientes del scope en el orden decidido, con el «Toca:» de cada brief, y deja detrás lo pendiente que no entra
- AND, decidido, en `ROADMAP.md` titula la sección `## Now — 1.3 · en preparación`, salvo que el usuario diga que está comprometida (`## Now — 1.3 · comprometida`), pone arriba de Next las filas pendientes del scope en el orden decidido, con el «Toca:» de cada brief, y después ejecuta `sdd roadmap sort`: manda la prioridad, y a igual nivel las del scope quedan delante de lo pendiente que no entra

#### Reglas de la capacidad — planning

- **Dónde viven los datos**: el índice, en `ROADMAP.md` de la raíz; la deuda, en `.docs/sdd/steering/debt.md`. La definición de lo grande y el acta de una reunión, en `.docs/sdd/changes/<ts>-proposal-<id>-<slug>/proposal.md`. El estado de cada feature, solo en el roadmap. La prioridad de una fila con ticket, en el gestor, y el roadmap la copia; la equivalencia de un nivel propio del gestor, en el `CLAUDE.md` del proyecto. Lo que necesita el prompt de arranque de una fila, en su brief.
- **Límites**: `sdd-roadmap` no crea ramas, carpetas de feature ni specs, ni cambia el código; no pone ni cambia una prioridad que no venga del usuario o del ticket, y no escribe en el gestor: una solución se prueba en una copia. Una propuesta no tiene walkthrough ni cierre. Ningún ítem de la deuda pasa a «Lista» sin reproducirse o sin un 2.º caso. Con la forma 2.x no escribe nada: manda a migrar.
- **Avisos**: un posible duplicado entre una fila nueva y una existente se pregunta, no se resuelve. Una prioridad distinta de la del ticket, o que no se ha podido contrastar, se dice.
- **Regla ante conflicto**: manda la enmienda más reciente sobre la regla original. Entre la prioridad del roadmap y la del ticket, manda la del ticket. Una feature cerrada o en marcha no se reabre: el cambio va a una fila nueva. Entre la solución que trae un ticket y la que se probó con el caso real, manda la probada. En el prompt de arranque, una frase del dev-lead más reciente manda sobre lo escrito, y dos fuentes que así no se resuelven van a `Abierto:` con las dos.

### Capacidad: `merge-records`

#### ADDED — Dos ramas que cambian prioridades en Next se unen

- GIVEN `Next` con la 0950, la 0951 y la 0952 sin prioridad; una rama que pone la 0952 en `Critical`, y `develop` con la 0951 en `Blocker` y la 0950 en `Minor`, los dos lados ordenados con `sdd roadmap sort`
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- THEN `ROADMAP.md` queda sin conflicto, con Next en el orden 0951 (`Blocker`), 0952 (`Critical`) y 0950 (`Minor`), y `sdd roadmap check` escribe `Roadmap válido`
- AND si los dos lados ponen un nivel distinto a la misma fila, es conflicto

#### MODIFIED — Los registros se unen por id

- GIVEN `develop` y la rama que se fusiona, que en el mismo trozo de `.docs/sdd/roadmap.md` (o de `ROADMAP.md`, `CHANGELOG.md`, `.docs/sdd/changelog.md` o `.docs/sdd/steering/debt.md`) marcan una la fila `0190` como `✅` y añaden la otra la fila `0201` debajo
- WHEN el cierre ejecuta `sdd merge`
- THEN el trozo queda con la `0190` en `✅` y la `0201`, sin conflicto
- AND si las dos ramas añaden la misma fila `0201` con el mismo texto, queda una sola
- AND si añaden dos filas `0201` con texto distinto, se quedan las dos, la de la rama destino primero, y la salida dice `registros: dos filas distintas con el id '0201' en .docs/sdd/roadmap.md; se quedan las dos, revísalas`
- AND una entrada `- **Feature 0185** — …` en `### Added` y otra en `### Changed` son ids distintos
- REMOVED AND si las dos ramas cambian celdas distintas de la misma fila que ya estaba en la base, la fila queda con los cambios de las dos: la `0248` con el `✅` de la rama y el caso que `develop` añadió a la descripción; si cambian la misma celda de forma distinta, o la fila no tiene las mismas celdas en los dos lados, es conflicto y lo resuelve una persona; en `ROADMAP.md`, una fila de seis celdas se completa antes a ocho si el otro lado ya las tiene
- AND si las dos ramas cambian celdas distintas de la misma fila que ya estaba en la base, la fila queda con los cambios de las dos: la `0248` con el `✅` de la rama y el caso que `develop` añadió a la descripción; si cambian la misma celda de forma distinta, o la fila no tiene las mismas celdas en los dos lados, es conflicto y lo resuelve una persona; en `ROADMAP.md`, una fila de seis u ocho celdas se completa antes a nueve si las versiones que se unen no tienen todas las mismas
- AND la clave de una fila de deuda no cuenta los prefijos de cierre del principio de su primera celda (`**[Feature 0216, 2026-10-28: saldada — …]**`, o con `Patch` y `parcial`): si la rama salda la fila «Tres tests del lanzador en Vitest…» y `develop` le cambia la celda «Destino», queda una sola fila, con el prefijo de la rama y el «Destino» de `develop`, sin conflicto y sin aviso de `registros:`
- AND si los dos lados añaden prefijos de cierre distintos a la misma fila, es conflicto
- AND si el merge se aborta después por otro fichero en conflicto, la salida no dice `registros: …`
- AND la cabecera de una tabla no es una fila con id, aunque el trozo la separe de su separador: si las dos ramas añaden la misma tabla (`| Id | Tarea | Estado |`) con filas distintas, queda una tabla con la cabecera una vez y las dos filas seguidas, sin aviso
- REMOVED AND en `ROADMAP.md`, unido por id, el orden «primero la rama destino» vale dentro de cada grupo que deja `sdd roadmap sort` (estado y persona): `sort` puede recolocar las filas
- AND en `ROADMAP.md`, unido por id, el orden «primero la rama destino» vale dentro de cada grupo que deja `sdd roadmap sort` (estado y persona y, en `Next`, prioridad): `sort` puede recolocar las filas

#### MODIFIED — El merge del cierre une los registros que solo añaden líneas

- GIVEN dos ramas desde la misma rama destino que añaden cada una una fila a `roadmap.md`, una línea a `changelog.md`, una sección al final de otro documento o una palabra a `.cspell/custom-words.txt` en el mismo sitio, y la primera ya se ha fusionado
- WHEN el cierre de la segunda ejecuta `sdd merge`
- THEN el script resuelve el conflicto en su worktree —con `--verify`, al integrar la base en la rama del cambio, fuera del cerrojo; sin él, dentro del cerrojo—: deja las líneas de la rama destino y después las de la rama, regenera `estimation-log.md` y fusiona sin intervención
- AND si en algún trozo los dos lados cambian una línea que ya existía y ni la unión por id de los registros, ni la de los `THEN` y `AND` de un requisito de una capacidad, ni Mergiraf lo resuelven, o los dos crean el mismo fichero, aborta y falla con `merge: conflicto en` y la lista de ficheros, sin tocar la rama destino; si el conflicto sale al integrar la base en la rama, falla con `base: conflicto en` y la rama del cambio vuelve a su commit, sin `MERGE_HEAD`
- REMOVED AND en `ROADMAP.md`, unido por id, el orden «primero la rama destino» vale dentro de cada grupo que deja `sdd roadmap sort` (estado y persona): `sort` puede recolocar las filas
- AND en `ROADMAP.md`, unido por id, el orden «primero la rama destino» vale dentro de cada grupo que deja `sdd roadmap sort` (estado y persona y, en `Next`, prioridad): `sort` puede recolocar las filas

#### MODIFIED — Una rama que reordena Now no da conflicto en ROADMAP.md

- GIVEN `Now` de `ROADMAP.md` con las filas `0901`, `0902`, `0903` y `0904` en `🔄`, `develop` que cierra la `0901`, y una rama que cierra la `0902` y la `0904` y sube las dos a la cabeza
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- THEN `ROADMAP.md` queda unido sin conflicto, con las filas en el orden `0901` (`✅`), `0902` (`✅`), `0904` (`✅`), `0903`
- REMOVED AND siempre que `ROADMAP.md` se une por id se aplica `sdd roadmap sort` a todo el fichero, también sobre el orden «destino primero», y, si los dos lados pasaban `sdd roadmap check`, el resultado también; ese `sort` completa a ocho columnas solo si uno de los dos lados ya las tiene, y con los dos de seis ordena como hasta ahora
- AND siempre que `ROADMAP.md` se une por id se aplica `sdd roadmap sort` a todo el fichero, también sobre el orden «destino primero», y, si los dos lados pasaban `sdd roadmap check`, el resultado también; ese `sort` completa a nueve columnas solo si las versiones que se unen no tienen todas las mismas, y con las mismas en todas ordena sin convertir
- AND si la rama cambia en `Now` el orden de filas de la base cuyo Estado y cuya «Asignada a» no han cambiado, dentro de un trozo en conflicto, sigue siendo conflicto
- AND si las dos cambian la misma celda de la misma fila, sigue siendo conflicto, también cuando las dos la mueven y git reparte el movimiento en varios trozos
- REMOVED AND si la rama que se fusiona cambia el orden de filas de la base en `Next` o `Later` dentro de un trozo en conflicto, sigue siendo conflicto, aunque el trozo empiece en `Now`
- AND si la rama que se fusiona cambia el orden de filas de la base en `Later`, o en `Next` el de filas cuya «Prioridad» no ha cambiado, dentro de un trozo en conflicto, sigue siendo conflicto, aunque el trozo empiece en `Now`
- REMOVED AND si `sdd roadmap sort` rechaza el fichero unido y algún trozo se unió gracias a la exención de `Now`, es conflicto
- AND si `sdd roadmap sort` rechaza el fichero unido y algún trozo se unió gracias a la exención de `Now` o de `Next`, es conflicto
- AND sin exención, el fichero que `sort` rechaza se escribe unido y sin ordenar

#### MODIFIED — Una rama sin migrar se une a un roadmap migrado

- REMOVED GIVEN `develop` con `ROADMAP.md` de ocho columnas y, en Now, la 0901 `🔄` asignada a `Ana`; y una rama abierta antes de migrar, de seis columnas, que cambia esa fila de `🔄 Ana` a `✅ Ana`
- GIVEN `develop` con `ROADMAP.md` de nueve columnas y, en Now, la 0901 `🔄` asignada a `Ana`; y una rama abierta antes de migrar, de seis columnas, que cambia esa fila de `🔄 Ana` a `✅ Ana`
- WHEN el cierre de la rama ejecuta `sdd merge --sync` (o `sdd merge`)
- REMOVED THEN `ROADMAP.md` queda sin conflicto, con ocho columnas y la 0901 `✅` y asignada a `Ana`
- THEN `ROADMAP.md` queda sin conflicto, con nueve columnas y la 0901 `✅` y asignada a `Ana`
- REMOVED AND una fila nueva de seis celdas que añade la rama queda con ocho, con «Reporta» `—`, también en una tabla vacía o fuera del trozo en conflicto, y `sdd roadmap check` escribe `Roadmap válido`
- AND una fila nueva de seis celdas que añade la rama queda con nueve, con «Reporta» y «Prioridad» `—`, también en una tabla vacía o fuera del trozo en conflicto, y `sdd roadmap check` escribe `Roadmap válido`
- AND al revés, igual: la rama que migra se une a un `develop` de seis columnas en el que otra cerró una fila
- AND si los dos lados son de seis columnas, el resultado sigue de seis
- AND si las dos cambian la misma celda de forma distinta, sigue siendo conflicto
- AND una rama de seis u ocho columnas que cierra su fila y ejecuta `sdd roadmap sort` antes del merge, contra un `develop` que sigue con las suyas y ha apuntado otra fila, se une sin conflicto, con nueve columnas y las dos filas
- AND con ocho columnas en vez de seis en la rama, en `develop` o en los dos, el resultado es el mismo; si las tres versiones son de ocho, sigue de ocho

#### Reglas de la capacidad — merge-records

- **Límites**: en la tabla `Now` solo pueden moverse las filas cuyo Estado o cuya «Asignada a» ha cambiado, y en la tabla `Next`, las filas cuya «Prioridad» ha cambiado
- **Regla ante conflicto**: la misma celda, un orden cambiado sin cambio de estado ni de «Asignada a», un reordenado en `Later`, uno en `Next` sin cambio de «Prioridad» o, si hubo exención, un fichero que `sort` rechaza los decide una persona

### Capacidad: `feature-ids`

#### ADDED — Arrancar una fila conserva su prioridad

- GIVEN un `ROADMAP.md` de nueve columnas con la 0950 `⏳` `Critical` en Next
- WHEN Luis la arranca con `sdd id claim`
- THEN pasa a Now `🔄`, asignada a `Luis` y con «Prioridad» `Critical`
- AND con ocho columnas arranca igual, y el roadmap sigue de ocho: `id claim` no convierte

### Capacidad: `spike`

#### MODIFIED — El cierre de un spike abre las filas que propone su `research.md`

- GIVEN un proyecto con `ids.mode: sequence` y un spike, la 0030, con «Externo» `#412` en su fila y un `research.md` cuyo §5 dice `índice por sala en libres → fila por abrir` y `caché de libres por día → fila por abrir`
- WHEN `sdd-archive` lo cierra
- REMOVED THEN el commit de cierre lleva al final de Next dos filas `⏳`, una por arreglo y con su brief (`**Toca:**` incluido), con ids de una sola reserva (`sdd id next --reserve --count 2`), p. ej. 0031 y 0032
- THEN el commit de cierre lleva en Next, detrás de las demás de su nivel, dos filas `⏳`, una por arreglo y con su brief (`**Toca:**` incluido), con ids de una sola reserva (`sdd id next --reserve --count 2`), p. ej. 0031 y 0032
- AND la fila 0030 dice `✅ → 0031, 0032` en «Estado» (con la validación diferida, `🧪 validación diferida a <disparador> → 0031, 0032`), y `#412` pasa de su «Externo» al de las dos filas nuevas
- AND las dos nacen con «Prioridad» `—`: con una `Minor` en Next, quedan por delante de ella, y `sdd roadmap check` escribe `Roadmap válido`

### Capacidad: `migration`

#### ADDED — La migración a la 4.0.0 añade «Prioridad» y adapta la regla que ya tenga el proyecto

- GIVEN un proyecto en `3.3.2` cuyo `CLAUDE.md` dice «las filas con [P1] en el título van primero», con las 0943 y 0950 `[P1]` en Next, y una skill propia en `.claude/skills/` que ordena el roadmap por fecha
- WHEN el usuario pide «actualízame al kit» con la migración a la 4.0.0 en el kit
- THEN, sin preguntar, cada fila gana «Prioridad» `—`, y el orden de Next no cambia
- AND la tabla del repaso de reglas lleva las dos, con su fichero y línea, por qué chocan y el texto nuevo propuesto; la de `CLAUDE.md` propone también qué nivel poner en la 0943 y la 0950, y ninguno se escribe sin el «sí»
- AND con el «sí», escribe los textos y los niveles aprobados y ordena el roadmap; sin él, no los toca y quedan pendientes en el informe
- AND busca en `CLAUDE.md`, `AGENTS.md`, `PRODUCT.md`, los documentos de `.docs/sdd/` que rigen el trabajo (`steering/` y `capabilities/`) y las skills del proyecto (`.claude/skills/` y `.agents/skills/`); lo histórico (`changes/`, `decisions/`) no se toca
- AND este repaso corre aunque el de reglas de la migración a la 3.0.0 ya haya corrido en la misma sesión, como en un proyecto que sube desde la 2.x
- AND sin ninguna regla que choque, no hay tabla ni pregunta, y el informe lo dice

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-roadmap/SKILL.md` | 2762 / 3222 | 460 | sin cambio |
| `skills/sdd-roadmap/` (total) | 3127 / 3630 | 503 | sin cambio |
| `skills/sdd-templates/` (total) | 17933 / 18010 | 77 | 18090 (sin medir: preveo unas 60 palabras más en la ayuda de la plantilla, y al ✋) |

## Previsión de coste

Los escenarios `pr1` a `pr5` y `mg2` aún no existen: su precio es el de los más parecidos de su batería.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="as1 as2 as4 as5 wn1 wn3 m7" N=2` → `suma: 14 sujetos · coste previsto: 2.62 $` | 2.62 |
| GREEN | `SCENARIOS="as1 as2 as4 as5 wn1 wn3 m7" N=2` → `suma: 14 sujetos · coste previsto: 2.62 $` | 2.62 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="as1 as2 as4 as5 wn1 wn3 m7" N=6` → `suma: 42 sujetos · coste previsto: 7.87 $` | 7.87 |
| Controles tras el último REFACTOR | `SCENARIOS="as2 as5 wn1 wn3 as3 m5" N=1` → `suma: 6 sujetos · coste previsto: 1.11 $` | 1.11 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="as2 as5 wn1 wn3 as3 m5" N=1` → `suma: 6 sujetos · coste previsto: 1.11 $` | 1.11 |
| Suma | 82 sujetos | 15.33 |

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-30 | aprobada (opción «Apruebo») |
