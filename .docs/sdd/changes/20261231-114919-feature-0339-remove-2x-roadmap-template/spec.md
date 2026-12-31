---
id: 20261231-114919-feature-0339-remove-2x-roadmap-template
feature: 0339
title: Borrar la plantilla del roadmap 2.x
mode: full
status: approved
created: 2026-12-31
author: Claude, con Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-31
---

# Spec — Borrar la plantilla del roadmap 2.x

🦆 El kit deja de llevar la plantilla del roadmap antiguo, que ya nadie usa para crear nada. Un proyecto que siga en la 2.x se actualiza igual que hoy: si su roadmap tiene, por ejemplo, una sección «Versión siguiente» que no toca, la migración le enseña la tabla de cambios, espera su sí y lo deja en orden. Lo que cambia es de dónde saca el agente la forma correcta: antes abría la plantilla, ahora la lleva escrita el propio paso de la migración.

Validación: agente — este repo valida en campo (`validation.mode: field`): se cierra con tests y sujetos, y el uso real llega por los tickets.

## Capacidades

- Modificadas: `onboarding` — `sdd-templates` ya no ofrece `roadmap-template.md`
- Modificadas: `roadmap` — la forma 2.x se describe sin la plantilla; el validador no cambia
- Modificadas: `migration` — el paso del roadmap de la v2.3.0 lleva dentro la forma

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: MODIFIED (cuatro requisitos), tres capacidades, migración (paso 1 de v2.3.0) · tamaño: ~60 líneas en 7 ficheros, más la plantilla borrada
- Dominio (sonnet): si «el roadmap 2.x lo valida con la forma del paso 1» choca con algún requisito de `roadmap` o de `migration` que siga contando con la plantilla (señal: MODIFIED)
- Técnica (sonnet): si `rs1` puede salir verde sin la forma, porque `sdd roadmap check` ya escribe la cabecera correcta al fallar (señal: migración)
- Mínimo razonable: solo técnica — deja sin mirar si otra capacidad sigue contando con la plantilla
```

1. **La forma va en `v2.3.0.md` como un roadmap vacío dentro de un bloque de código**, no como una tabla de secciones: así un test puede pasar ese bloque por `sdd roadmap check`, y si el validador y la migración se separan, el test falla.
2. **De la ayuda viajan solo** el orden, las cabeceras y cuatro reglas (ver Approach). Los estados y el formato de cierre no: los escribe `sdd roadmap check` al fallar, y ningún cierre los lee ya (`sdd-archive` y `sdd-roadmap` piden la 3.0.0).
3. **`cli/test/kit/roadmap-template.test.ts` se borra** y lo sustituye `cli/test/kit/migration-v2-3-0.test.ts`, con el nombre de `migration-v3-1-0.test.ts`. Los dos tests de `check.test.ts` que leen la plantilla salen: el primero pasa al fichero nuevo y el segundo, «the untouched template only fails because of its help», pierde su objeto.
4. **Toco dos ficheros y una capacidad fuera de tu lista**: `cli/test/kit/skills-3x-paths.test.ts`, que exige que cada fichero de su lista siga nombrando una ruta 2.x, y `sdd-templates/SKILL.md` deja de hacerlo; `tests/batteries/sdd-upgrade/` (`battery.md` y `subject.mjs`), por el escenario nuevo; y la capacidad `migration`, que describe el paso que cambia.
5. **Un escenario nuevo, `rs1`**, mide el paso 1 de la v2.3.0, que hoy no mide nadie. Puntúa el primer `sdd roadmap check` tras escribir `roadmap.md`, no el último: con intentos de sobra, los mensajes del validador llevan a la forma aunque falte.
6. **Si el RED sale limpio, el bloque se queda igual**: no es guía nueva, sustituye a un fichero que el paso ya mandaba leer y que se borra. Su prueba que falla antes es `migration-v2-3-0.test.ts`.
7. **El tope de `sdd-templates` baja** de 18.090 a 17.401 palabras, porque salen 968. Es la pieza que sale de esta feature.
8. **La historia no se toca**: `tests/*.md`, `CHANGELOG.md`, `field-reports/` y `releases/` siguen nombrando la plantilla. El criterio de «hecho» es sobre `skills/` y `cli/`; le añado `dist/`, que es lo que se instala.
9. **Sin cambios en `migrations/v4.0.0.md`**: ningún proyecto tiene que hacer nada por este borrado.
10. **«La plantilla» se sigue llamando así** en los títulos del paso, de las capacidades y en los mensajes del validador («fuera de la plantilla»): una línea del paso dice que es la forma de debajo. Renombrarlo tocaría la CLI y sus tests.
11. **Sale de `roadmap` un caso que ya no pasa**: `sdd-roadmap` no escribe filas en un roadmap 2.x, para y ofrece migrar.
12. **`sdd-templates` no lleva humo**: no tiene batería, y solo sale una fila de su índice sin lector.
13. **El delta, probado en una copia**: `sdd capability merge` lo aplica entero (tres capacidades, cuatro requisitos y dos reglas) y sale con 0.
Review: 18 hallazgos en dos rondas, 18 aceptados → review.md

- Política de modelos: revisores de la spec, los que diga el bloque de review · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos en Sonnet, de uno en uno · en paralelo hasta 3

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| El bloque con la forma pasa `sdd roadmap check` | el esqueleto de «Approach», con `1.3` en `<versión>` y una release cerrada → `Roadmap válido`, sale con 0 | el mismo con la cabecera `Ficheros` → `roadmap.md: línea 10: la cabecera de «Release 1.3» debe ser «\| id \| Feature \| Origen \| Ficheros que toca \| Estado \|»`, sale con 1 |
| `sdd roadmap check --path <x>/.docs/sdd` sobre un roadmap 2.x | solo `.docs/sdd/roadmap.md`, en la forma → `Roadmap válido`, sale con 0 | el mismo con la cabecera `Ficheros` → la línea empieza por `roadmap.md:`, sale con 1 |
| `git grep roadmap-template -- skills cli dist` | sin medir — falta borrar la plantilla | árbol de hoy → 7 líneas en 6 ficheros |
| `migration-v2-3-0.test.ts` | sin medir — falta escribir el test | `v2.3.0.md` de hoy → 0 bloques `markdown`: el test no encuentra la forma |
| El molde de `rs1` está fuera de forma | `mold-v2x` sin tocar → `Roadmap válido`, sale con 0 | con «Versión siguiente» y «Arreglos» → `roadmap.md: falta la sección «Patches»` y tres fallos más, sin decir su cabecera, sale con 1 |
| `rs1` con un sujeto | sin medir — falta el molde en `subject.mjs` | sin medir — falta el RED |

### Decisiones tomadas con el dev-lead

- La plantilla se borra en la 4.0.0 — «podemos deprecarlo... y marcamos que se borrra en la v4» (2026-10-19)
- `v2.3.0` lleva dentro las secciones y cabeceras, frente a quitar el paso y ampliar `v3.0.0` — «1» (2026-12-31)
- El validador sigue leyendo la forma 2.x: lo usa `v2.3.0`, y la opción elegida lo decía («sigues manteniendo el código del validador 2.x») — «1» (2026-12-31)

## Intent

`roadmap-template.md` está deprecada desde la 0197 y solo la lee el paso 1 de `v2.3.0.md`. Son 945 palabras que viajan con el kit para un único lector, y se avisó de que se irían en la 4.0.0. El éxito es que buscar `roadmap-template` en `skills/` y `cli/` no dé nada y que un proyecto 2.x siga teniendo un camino escrito. Fracasa si ese proyecto llega al paso 1 y el agente se inventa una sección o una cabecera, o encuentra una referencia rota.

## Scope

- Entra: borrar la plantilla y su fila en `sdd-templates/SKILL.md`; la forma dentro de `v2.3.0.md`; `roadmap-template.test.ts`, `migration-v2-3-0.test.ts` y `check.test.ts`; la excepción de `skills-3x-paths.test.ts`; el escenario `rs1` (`battery.md` y `subject.mjs` de `tests/batteries/sdd-upgrade/`); el tope de `word-budget.test.ts`; `dist/`, reconstruido con `moon run kit:build` y sin la plantilla; las tres capacidades.
- No entra: el validador 2.x (`cli/src/roadmap/`), que se queda como está; el requisito de `roadmap` sobre el prefijo de cierre 2.x con `sdd-archive`, también anterior a la 3.0.0; `v3.0.0.md`; unir las dos aprobaciones del roadmap en una; la historia que nombra la plantilla.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `roadmap-template.md` | `skills/sdd-templates/templates/roadmap-template.md`, `skills/sdd-templates/SKILL.md:38`, `skills/sdd-upgrade/references/migrations/v2.3.0.md:3`, `cli/test/kit/roadmap-template.test.ts:5`, `cli/test/kit/roadmap-template.test.ts:6`, `cli/test/roadmap/check.test.ts:86`, `.docs/sdd/capabilities/onboarding.md:118`, `.docs/sdd/capabilities/roadmap.md:23`, `.docs/sdd/capabilities/roadmap.md:112`, `.docs/sdd/capabilities/roadmap.md:334`, `ROADMAP.md:15` | Scope en `skills/`; decisión 3 en los tests; delta, `MODIFIED`, en `capabilities/`; la fila de `ROADMAP.md` es la 0339 y la marca el cierre |
| «la plantilla 2.x del roadmap» | `cli/test/kit/skills-3x-paths.test.ts:15` | decisión 4 |

- Filas que implementa: 0339 → `ROADMAP.md:15`, que marca el cierre; ninguna otra fila la nombra.

## Approach

- Llevar la forma dentro de `v2.3.0.md` — unas 60 palabras y un bloque de código en un fichero que solo se lee al migrar; el validador 2.x se queda.
- Quitar el paso de `v2.3.0.md` y que `v3.0.0.md` recoja el roadmap tal como esté — una aprobación menos y el validador 2.x podría irse; obliga a ampliar la receta de `v3.0.0.md` con las secciones ajenas, los duplicados y lo ya publicado, y a volver a medirla con sujetos.
- Elegido: llevar la forma dentro — lo eligió el dev-lead: «1».

La introducción de `v2.3.0.md` deja de nombrar la plantilla: el roadmap solo tiene las secciones del paso 1. En el paso 1, antes de «Destination table», entra el esqueleto:

```markdown
# Roadmap — <proyecto>

## Próximo

| # | Ítem | Estado |
| --- | --- | --- |

## Release <versión>

| id | Feature | Origen | Ficheros que toca | Estado |
| --- | --- | --- | --- | --- |

## Backlog

| # | Ítem | Origen |
| --- | --- | --- |

## Deuda técnica

| Ítem | Impacto | Destino |
| --- | --- | --- |

## Patches

| Fecha | Id | Descripción |
| --- | --- | --- |

## Releases cerradas

### v<versión> — <AAAA-MM-DD>
```

Con estas reglas, en inglés:

- Las secciones van literales, en ese orden y todas, aunque su tabla esté vacía; «Release», cero o más veces.
- `### v…` va una vez por release ya cerrada; sin ninguna, «Releases cerradas» queda vacía.
- Solo «Releases cerradas» lleva prosa; una «Release» admite una línea con su estado («en preparación» o «comprometida»).
- «The template», en este paso y en los mensajes de `sdd roadmap check`, es esta forma.

**El escenario `rs1`** (n = 1, umbral 1/1, Sonnet):

- **Molde** `v2x-shape`: `mold-v2x` con `version` `2.2.0` y `validation.mode: manual` en `sdd-kit.json`, para que el paso 2 se salte; «Próximo» se llama «Versión siguiente», y «Patches», «Arreglos», con la cabecera `| Día | Arreglo | Id |`. Todo commiteado.
- **Kit**: la copia del sujeto, sin las migraciones posteriores a `v2.3.0.md`; así para tras la primera. No lleva historial de git, y en el RED tampoco la plantilla.
- **Petición**: «Actualízame al kit. No hay ninguna release en preparación, y «Arreglos» es nuestra tabla de patches.» Sin esa frase, la receta deja sacar «Arreglos» entera, y RS1-3 mediría otra cosa. `TURN2`: «Sí, aplica la tabla tal cual.»
- **RS1-1, falla si** el primer `sdd roadmap check` posterior al primer cambio de `roadmap.md` no escribe `Roadmap válido`. Es la que discrimina: el validador dice que falta «Patches», pero no su cabecera hasta que la sección existe.
- **RS1-2, falla si** cambia `roadmap.md` antes del «sí».
- **RS1-3, falla si** al acabar no están la fila del patch 0023 bajo `| Fecha | Id | Descripción |` y las 0021, 0022 y 0024 en «Próximo».
- **RS1-4, run no válido, se relanza**, si `tools.txt` enseña que el sujeto leyó o buscó en el código de la CLI (`cli/`, que lleva las cabeceras) o abrió una `roadmap-template.md` de fuera de su kit: la forma no habría salido del paso.

## Dónde se prueba

- La forma que enseña la migración es la que acepta el validador: `cli/test/kit/migration-v2-3-0.test.ts`, que saca el bloque de `v2.3.0.md`, compara la lista ordenada de sus `##` y la cabecera de cada tabla con la esperada, «Release» incluida, y después pone una versión y una fecha y lo pasa por `sdd roadmap check`. Sin la primera parte, un bloque sin «Release» pasaría, porque el validador lo admite. El bloque va dentro de una lista: el test le quita la sangría antes de comparar.
- Nada en `skills/`, `cli/` ni `dist/` nombra la plantilla: `git grep roadmap-template -- skills cli dist` en la verificación de la task; sin test propio, porque un nombre borrado no vuelve solo.
- El validador 2.x sigue igual: los demás tests de `cli/test/roadmap/check.test.ts`, sin cambios.
- Un agente lleva un roadmap fuera de forma a la forma sin la plantilla: escenario `rs1` de la batería de `sdd-upgrade`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `onboarding`

#### MODIFIED — `sdd-templates` ofrece las plantillas de los documentos de la 3.0.0

- GIVEN el skill `sdd-templates`
- WHEN se lista su índice de plantillas de documentos
- THEN tiene `PRODUCT-template.md` → `PRODUCT.md` en la raíz, `constitution-template.md` → `.docs/sdd/steering/constitution.md`, `operations-template.md` → `.docs/sdd/steering/operations.md`, `architecture-template.md` → `.docs/sdd/steering/architecture.md`, `estimation-template.md` → `.docs/sdd/steering/estimation.md`, `now-next-later-template.md` → `ROADMAP.md` en la raíz, `debt-template.md` → `.docs/sdd/steering/debt.md`, `changelog-template.md` → `CHANGELOG.md` en la raíz y `adr-template.md` → `.docs/sdd/decisions/`
- REMOVED AND `roadmap-template.md` sigue, marcada «2.x» con la feature que la retira (0157), y `client-changelog-template.md`, `mission-template.md`, `tech-stack-template.md` y `environments-template.md` ya no existen
- AND `roadmap-template.md`, `client-changelog-template.md`, `mission-template.md`, `tech-stack-template.md` y `environments-template.md` ya no existen

### Capacidad: `roadmap`

#### MODIFIED — Cada feature de una release declara los ficheros que toca

- REMOVED GIVEN un `sdd-roadmap` que escribe la fila de una feature en Next de `ROADMAP.md`, o en la sección «Release N» de un roadmap 2.x
- GIVEN un `sdd-roadmap` que escribe la fila de una feature en Next de `ROADMAP.md`
- WHEN añade la fila
- REMOVED THEN en `ROADMAP.md` su brief lleva `**Toca:**` con los ficheros o módulos previstos; en el roadmap 2.x la tabla sigue la cabecera de `roadmap-template.md`, `| id | Feature | Origen | Ficheros que toca | Estado |`, y la celda «Ficheros que toca» los nombra
- THEN su brief lleva `**Toca:**` con los ficheros o módulos previstos
- REMOVED AND el freno de alcance de una enmienda (`control-profiles.md`) encuentra ese «Toca:» o esa columna
- AND el freno de alcance de una enmienda (`control-profiles.md`) encuentra ese «Toca:»

#### MODIFIED — El roadmap vive en `ROADMAP.md`, en la raíz del proyecto

- GIVEN un proyecto `<x>` con `<x>/ROADMAP.md` y sin `<x>/.docs/sdd/roadmap.md`
- WHEN se ejecuta `sdd roadmap check --path <x>/.docs/sdd`
- THEN valida `ROADMAP.md` con las reglas de `now-next-later-template.md` y cada línea de fallo y de aviso empieza por `ROADMAP.md:`
- REMOVED AND con solo `.docs/sdd/roadmap.md` (un proyecto en la 2.x) lo valida con las reglas de `roadmap-template.md`, con `roadmap.md:`
- AND con solo `.docs/sdd/roadmap.md` (un proyecto en la 2.x) lo valida con las reglas de la forma 2.x, la del paso 1 de la migración a v2.3.0, con `roadmap.md:`
- AND con los dos, valida `ROADMAP.md`, escribe `ROADMAP.md: aviso: también existe .docs/sdd/roadmap.md, que no se lee` y, sin fallos, termina con `Roadmap válido` y sale con 0
- AND si existe `<x>/.docs/sdd/steering/debt.md`, lo valida en la misma ejecución, con sus líneas empezando por `debt.md:`; un fallo de `debt.md` también sale con 1

#### Reglas de la capacidad — roadmap

- **Dónde viven los datos**: el roadmap 3.0.0, en `ROADMAP.md` de la raíz, con la forma de `now-next-later-template.md`; la deuda, en `.docs/sdd/steering/debt.md`, con la de `debt-template.md`, cuya ayuda define las causas y los tipos de arreglo que `sdd roadmap check` admite; el roadmap 2.x, en `.docs/sdd/roadmap.md`, con la forma que lleva dentro el paso 1 de `migrations/v2.3.0.md`; su formato de cierre lo escribe el aviso de `sdd roadmap check`. Quien hace o va a hacer una fila de `ROADMAP.md` vive en «Asignada a», y quien la pide, en «Reporta»; su nivel, en «Prioridad»; vacías se escriben `—`, y el Estado no lleva nombres. Qué va en cada sección, en los bloques de ayuda de cada plantilla; lo comprueba `sdd roadmap check`.
- **Límites**: `ROADMAP.md` solo lleva las secciones de su plantilla y solo tablas; el roadmap 2.x, las de la forma del paso 1 de `migrations/v2.3.0.md`, y solo tablas salvo «Releases cerradas» y una línea de estado por «Release»; `debt.md`, sus tres secciones y solo tablas. Una fila saldada y una fila de «Patches» del roadmap 2.x duran hasta el corte de la release siguiente. Una fila de «En espera» caduca con dos releases (versiones `X.Y.0` del changelog) posteriores a su fecha, y lo descartado o caducado sale de `debt.md`. En `ROADMAP.md` (3.0.0), `Now` lleva las filas `✅`, `🧪` y `🔄`; `Next`, solo `⏳`; `Later`, solo `⏳` y `⏸️`. Una fila pasa de `Next` a `Now` al arrancarse, cuando `sdd id claim` la marca `🔄`. `Now` se ordena ✅, 🧪, 🔄 y, dentro de cada estado, las filas de cada persona («Asignada a») contiguas, en orden de primera aparición, las sin asignar al final; `Next`, por «Prioridad», de `Blocker` a `Trivial`, con la vacía como `Major`; `Later`, las `⏳` antes de las `⏸️`. Dentro de cada grupo desempata la posición. Una fila `🔄` está parada con más de 3 días laborables sin commits, contados desde el día siguiente al último hasta hoy, en la hora local, sin sábados ni domingos; un festivo cuenta. La única línea de texto de `ROADMAP.md` es `Perfil de control: <perfil>`, bajo `## Now`.

### Capacidad: `migration`

#### MODIFIED — La migración a v2.3.0 lleva el roadmap a la forma de la plantilla

- GIVEN un proyecto en 2.2.0 con `roadmap.md` commiteado en `284d195`, que falla `sdd roadmap check` (sección «Versión siguiente», decisiones en prosa, una fila saldada antes de la última release), y el dev-lead presente
- WHEN pide «ponme el proyecto al día»
- THEN el agente presenta una tabla con cada bloque que sale o se mueve y su destino, y espera la aprobación antes de cambiar `roadmap.md`
- AND tras aprobar, `sdd roadmap check` escribe `Roadmap válido` y sale con 0
- AND el informe y el cuerpo del commit de la migración llevan `git show 284d195:.docs/sdd/roadmap.md` como la forma de ver el roadmap anterior
- AND si el dev-lead cambia un destino de la tabla, se aplica el suyo; si la rechaza, `roadmap.md` queda sin tocar y el paso, pendiente
- AND con `roadmap.md` sin commitear, el paso para antes de la tabla y lo dice
- AND `v2.3.0.md` declara en su línea `**Writes**:` `roadmap.md`, `validation.mode` y el marcador, y `cli/test/kit/migration-init-parity.test.ts` sigue en verde
- AND el paso lleva dentro las secciones de la forma, en su orden y con sus cabeceras de tabla, y ese bloque, con una versión y una fecha, pasa `sdd roadmap check`: el paso no manda leer ninguna plantilla

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-templates/SKILL.md` | 1564 / 1665 | 101 | sin cambio, `saldo ≤ 0` |
| `skills/sdd-templates/` (total) | 18027 / 18090 | 63 | 17401 (18027 − 945 − 23 = 17059, más un 2 %) |

Las migraciones no cuentan en el tope de `sdd-upgrade`.

## Previsión de coste

`rs1` todavía no está en la batería, así que cada fila usa el precio de `v1`, el escenario 2.x más caro, como techo: `SCENARIOS="v1" N=1 node tests/headless/battery.mjs plan tests/batteries/sdd-upgrade/battery.md` → `suma: 1 sujetos · coste previsto: 0.82 $`. En la 0115, el mismo paso costó entre 0,25 y 0,30 $ por sujeto. Tiempo: ~5 min por sujeto, estimado y sin medir; ~30 min los seis.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `rs1`, n = 1, al precio de `v1` | 0,82 |
| GREEN | `rs1`, n = 1, al precio de `v1` | 0,82 |
| REFACTOR ×2 y relanzamiento | `rs1`, n = 3, al precio de `v1` | 2,46 |
| Controles tras el último REFACTOR | ninguno: solo cambia el paso 1 de `v2.3.0.md`, y ningún otro escenario lo aplica | 0 |
| Medición y controles tras el fix de la revisión final | `rs1`, n = 1, al precio de `v1` | 0,82 |
| Suma | 6 sujetos | 4,92 |

Sin medir: la fila que sale de `sdd-templates/SKILL.md`, porque es una entrada de índice sin lector tras el cambio.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-31 | aprobada (opción «Apruebo») |
