---
id: 20261228-120947-feature-0475-lint-merged-capabilities
feature: 0475
title: "`sdd capability merge` pasa el lint de docs del proyecto a lo que fusiona"
mode: lite
status: approved
created: 2026-12-28
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-28
---

# Spec — `sdd capability merge` pasa el lint de docs del proyecto a lo que fusiona

🦆 Tu proyecto no admite líneas de más de 120 columnas y la spec trae una de 121. Hoy se fusiona sin queja y la gate la rechaza a los 7 minutos; ahora la fusión se para en segundos, te enseña la línea y no escribe nada. Pasa igual al probar la spec antes de aprobarla y al cerrar. Si has resuelto un conflicto a mano, el agente pasa ese mismo lint antes del commit. Para que funcione, el proyecto escribe una vez qué orden revisa sus documentos.

Validación: agente — es una orden de la CLI sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `capability-merge` — la fusión pasa el lint de docs del proyecto y, si falla, no escribe nada
- Modificadas: `archive` — el agente pasa ese lint a los `.md` que resuelve, antes de commitear el merge

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: MODIFIED (`archive`), contrato público (el campo «Lint» de `operations.md`, que escriben los proyectos) · tamaño: ~200 líneas en 6 ficheros, más de la mitad tests
- Siete puntos (sonnet): si restaurar tras un lint en rojo cumple «falla sin escribir nada» también con una capacidad nueva y una retirada, y si algún valor real de «Lint» haría correr una orden que no es la de docs (señal: contrato público)
- Mínimo razonable: el mismo
```

Review: 20 hallazgos en dos rondas, 18 aceptados → `review.md`.

1. Enfoque: A (fusionar, pasar el lint y restaurar si falla), frente a B y C, ver Approach.
2. El lint recibe todas las capacidades que nombra el delta y siguen existiendo, también las que ya estaban fusionadas y no cambian: en el cierre, `sdd-validate` puede haber dejado el borrador fusionado. Si el delta solo retira capacidades, no corre.
3. Con el lint en rojo sale con 1, deja `capabilities/` como estaba y escribe el mensaje del THEN, la salida entera del lint y el texto de cada línea que esta nombra: el número solo no sirve, porque el fichero ya se ha restaurado.
4. Una línea que ya estaba mal en la capacidad también para la fusión, porque el lint mira el fichero entero: se arregla con un `MODIFIED`, nunca a mano. Solo pasa en un proyecto que no lintea sus capacidades en la gate.
5. Con el lint en verde añade `lint de docs: en verde (bookings.md)`, para que se vea que corrió.
6. «Lint» con valor y sin orden de docs: fusiona y avisa con `aviso: «Lint» no tiene una orden «docs:» con {files}: las capacidades se fusionan sin pasar el lint de docs`. No sale con `ninguno`, sin el campo o sin `operations.md`. Un proyecto con lint de código y sin lint de docs lo calla con ``docs: `ninguno` ``.
7. Si la orden no se encuentra (`npx` fuera del `PATH`), es un fallo como el del punto 3, con `no se encuentra 'npx' en el PATH`: seguir sin lint sería el silencio que esto quita.
8. La orden es la que va entre comillas invertidas detrás de `docs:`, con `{files}` como palabra suelta. Exigir `docs:` ajusta lo que elegiste: sin él, un `eslint --fix {files}` escrito delante correría sobre las capacidades.
9. Corre sin shell y sin tope de tiempo, como `--verify`, desde la raíz del proyecto donde vive el `spec.md` o el `patch.md`, no desde la copia. Con `&&` o una tubería falla y lo dice.
10. En la copia solo vale la configuración de la raíz del proyecto: una regla que el lint tenga solo para la carpeta de las capacidades, o un enlace relativo, puede dar otro resultado que en el cierre. Un fichero que el lint tenga ignorado sale en verde, como en la gate.
11. `sdd-spec-approval` y el paso 3 de `sdd-archive` no se editan: ya mandan correr `sdd capability merge` y arreglar lo que rechace. Solo cambian la receta del conflicto y la línea «Lint» de `operations-template.md`, con `npx markdownlint-cli2 --no-globs {files}` de ejemplo: sin `--no-globs`, medido, añade los ficheros que diga su configuración.
12. El caso de la 0023 queda fuera: su lint era un test de la suite que no acepta ficheros sueltos.
13. Tras un conflicto, el agente arregla solo lo que el lint señala en las líneas que ha juntado; una línea ajena en rojo no para el commit, porque no la trae este merge.
14. Si el RED sale limpio, la frase de la receta no se escribe, y salen del delta el `MODIFIED` y «Modificadas: `archive`».
15. La próxima migración tiene que contar la forma nueva de «Lint» a los proyectos que ya usan el kit. La escribe el corte de la release (Art. V); hasta entonces lo dice el aviso del punto 6.
- Delta probado en una copia: `capability-merge.md: añadido «La fusión pasa el lint de docs del proyecto»`, `capability-merge.md: regla «…» añadida` por cada una de las cinco reglas, y `archive.md: sustituido «Un conflicto de la base solo en docs que junta dos añadidos lo resuelve el agente»`.
- Política de modelos (solo en `delegate`): un revisor de la spec (sonnet) · revisión final según `sdd-verify` · sujetos de la batería de uno en uno (sonnet) · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- Corre el lint la CLI al fusionar, y el agente solo tras un conflicto — «1» (2026-12-28), a «Quién corre el lint»
- La orden sale del mismo campo «Lint», marcada con `{files}` — «1» (2026-12-28), a «De dónde sale la orden»

## Intent

`sdd capability merge` mira la forma del delta, no las reglas de escritura del proyecto. Una línea larga pasa la prueba en la copia y el cierre, y sale por primera vez en la gate, que hay que repetir entera: 7 min en la 0149 y 8 min en la 0150. En la 0149 el agente vio la línea y la dio por buena. Éxito: la línea sale al fusionar, en la copia y en el cierre, y tras un conflicto, antes del commit. Fracaso: que la fusión deje `capabilities/` a medias, o que corra una orden que no es la de docs.

## Scope

- Entra: `sdd capability merge` y sus tests; la línea «Lint» de `operations-template.md`; el requisito nuevo de `capability-merge`.
- Entra, si el RED lo exhibe: la frase de `merge-recipe.md` que manda pasar el lint a los `.md` resueltos, con su escenario en la batería y el `MODIFIED` de `archive` (decisión 14).
- No entra: arreglar las líneas solas; `sdd capability check` y `sdd merge --sync`; el lint sobre `spec.md`, `walkthrough.md` u otros documentos; la migración (decisión 15).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| El campo «Lint»: su nombre no cambia, su hueco gana la orden de docs y ahora lo lee la CLI | `skills/sdd-templates/templates/operations-template.md:19` · `.docs/sdd/capabilities/onboarding.md:132` y `:179` · `.docs/sdd/capabilities/migration-v3.md:125`, `:127` y `:131` · `skills/sdd-init/SKILL.md:50` · `skills/sdd-upgrade/references/migrations/v3.0.0.md:41`, `:181` y `:212` · `skills/sdd-feedback/SKILL.md:19` · `skills/sdd-verify/SKILL.md:49` · `cli/test/kit/operations-gate-fields.test.ts:4` · `tests/batteries/sdd-init/battery.md:31` · `tests/batteries/sdd-upgrade/battery.md:26` · `tests/batteries/sdd-upgrade/subject.mjs:96` · `.docs/sdd/steering/operations.md:23` · `ROADMAP.md:12` | la plantilla, al Scope; los demás se quedan igual: nombran el campo o le ponen un valor que sigue valiendo (`lint-staged`, `ninguno`) |
| La cabecera de la receta: «What the CLI does isn't repeated here» | `skills/sdd-archive/references/merge-recipe.md:3` | Scope: no es una regla, dice quién la usa |

- Qué sale o adelgaza (Art. I): la cabecera de `merge-recipe.md`, que cuenta quién la usa y qué no repite. Es lo que paga las palabras nuevas.
- Filas que implementa: 0475 → la fila de `.docs/sdd/steering/debt.md` («Una capacidad fusionada no pasa el lint de docs del proyecto, y lo dice por primera vez la gate entera»), que el cierre salda

## Approach

- A — fusionar en su sitio, pasar el lint y restaurar si falla. El lint ve cada fichero en su ruta, con las reglas que el proyecto tenga por carpeta. Coste: si el proceso se corta entre medias, `capabilities/` queda fusionada sin revisar; git lo enseña.
- B — escribir lo fusionado en una carpeta temporal, pasar el lint allí y copiarlo si pasa. Nunca deja nada a medias. Coste: fallan las reglas por carpeta y los enlaces relativos, y daría rojos falsos.
- C — un verbo nuevo, `sdd docs lint <ficheros>`, que las skills llaman en los tres sitios. Coste: vuelve a depender de que el agente se acuerde, lo que el dev-lead descartó.
- Elegido: A — es el único que lintea lo mismo que verá la gate.

Partes que fija:

1. Un módulo `cli/src/capabilities/lint.ts`: lee «Lint» de `.docs/sdd/steering/operations.md`, buscándolo hacia arriba desde el artefacto, y lanza la orden con `launchSpec`. Las rutas van con `/`, porque `markdownlint-cli2` toma `\` como escape.
2. `mergeDelta` guarda los bytes de antes de cada fichero del delta, escribe y borra lo que toque, pasa el lint y, si falla o lanza un error, los restaura; una capacidad nueva se borra.
3. Medido con `markdownlint-cli2` 0.18.1 y `markdownlint-cli` 0.45.0: desde la raíz del proyecto señalan la línea de un fichero de fuera, con el tope del proyecto.

## Dónde se prueba

- La fusión con lint: `cli/test/capability/merge.test.ts` y un `lint.test.ts` al lado, con un proyecto temporal y un lint de 120 columnas en Node. Son de la suite `cli:test`, como los tests de hook que ya lanzan un proceso: línea larga en la copia y en el sitio, capacidad nueva, capacidad retirada, fichero con CRLF, delta que solo retira, ya fusionada, línea vieja, una orden de código con `{files}` delante de la de docs, sin orden de docs, ``docs: `ninguno` ``, `ninguno`, sin campo, orden que no existe, orden encadenada.
- La plantilla lleva una orden que la CLI sabe leer: un test sobre `operations-template.md`, en `lint.test.ts`.
- El conflicto a mano: escenario nuevo `m9` de `tests/batteries/sdd-archive/battery.md`, sobre `reservas-docs-join` con un lint de docs declarado y un tope que la línea juntada pasa. Falla si el lint no corre antes del commit del merge, o si el fichero de ese commit tiene una línea por encima del tope.
- Smoke: `markdownlint-cli2 --no-globs` de verdad en un proyecto temporal, en la copia y en el cierre.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `capability-merge`

#### ADDED — La fusión pasa el lint de docs del proyecto

- GIVEN un proyecto cuyo §Testing de `.docs/sdd/steering/operations.md` dice ``- **Lint**: `lint-staged` · docs: `npx markdownlint-cli2 {files}` ``, con tope de 120 columnas, y una spec con un `ADDED — Cancelar una reserva` en `bookings` que lleva una línea de 121 columnas
- WHEN se ejecuta `sdd capability merge --path <carpeta> --artifact <spec.md>`, con la `.docs/sdd` del proyecto o con una copia fuera del repo
- THEN corre `npx markdownlint-cli2 <ruta de bookings.md>` desde la raíz del proyecto donde vive la spec, sale con 1 y deja cada fichero de `capabilities/` con los mismos bytes: una capacidad nueva no queda creada, y una de «Retiradas» sigue ahí
- AND escribe `spec.md: el lint de docs rechaza la fusión y no se escribe nada: arregla la línea en el delta; si ya estaba en la capacidad, con un MODIFIED`, la salida del lint y, por cada `bookings.md:<n>` que esta nombra, `bookings.md:<n>: <texto de la línea>`
- AND con la línea en 120, fusiona, escribe las líneas de cambios y, detrás, `lint de docs: en verde (bookings.md)`, y sale con 0
- AND el lint recibe todas las capacidades del delta que siguen existiendo, también una que ya estaba fusionada y no cambia, y ninguna otra; si el delta solo retira capacidades, no corre ni escribe nada de lint
- AND solo corre la orden de `docs:`: con ``- **Lint**: `eslint --fix {files}` · docs: `npx markdownlint-cli2 {files}` ``, `eslint` no corre
- AND con «Lint» `lint-staged`, o `eslint --fix {files}` sin `docs:`, fusiona, sale con 0 y escribe `aviso: «Lint» no tiene una orden «docs:» con {files}: las capacidades se fusionan sin pasar el lint de docs`; con `ninguno`, con ``docs: `ninguno` ``, sin el campo o sin `operations.md`, fusiona sin aviso
- AND si la orden no está en el `PATH`, escribe `no se encuentra 'npx' en el PATH` en lugar de la salida del lint, sale con 1 y no escribe; con una orden que encadena (`npx markdownlint-cli2 {files} && npx cspell {files}`), lo mismo con `encadena comandos con '&&'`

#### Reglas de la capacidad — capability-merge

- **Dónde viven los datos**: la orden del lint de docs, en «Lint» de §Testing de `.docs/sdd/steering/operations.md`, detrás de `docs:` y con `{files}` donde van los ficheros; el delta, en `spec.md` o `patch.md`.
- **Idioma de los nombres**: mensajes en castellano; `docs:` y `{files}`, literales.
- **Límites**: el lint de docs no tiene tope de tiempo y corre sin shell; sobre una copia vale la configuración de la raíz del proyecto, no una propia de la carpeta de las capacidades.
- **Avisos**: `lint de docs: en verde (<ficheros>)` · `aviso: «Lint» no tiene una orden «docs:» con {files}: las capacidades se fusionan sin pasar el lint de docs` · errores que no dejan escribir: `<artefacto>: el lint de docs rechaza la fusión y no se escribe nada: …`, `no se encuentra '<orden>' en el PATH` y `encadena comandos con '<operador>'`.
- **Regla ante conflicto**: con el lint de docs en rojo no se escribe nada, aunque la línea ya estuviera en la capacidad.

### Capacidad: `archive`

#### MODIFIED — Un conflicto de la base solo en docs que junta dos añadidos lo resuelve el agente

- GIVEN `sdd merge --sync`, en una llamada propia cuya salida se lee antes de cualquier gate o push, que da `base: conflicto en .docs/sdd/roadmap.md.`, donde la rama pone el prefijo `**[Feature 0235, 2026-10-28: parcial — …]**` a una fila de deuda cuyo «Destino» la base cambió de `**Esperar 2.º ticket**` a `**Actuar → 0236**`
- WHEN el cierre lee el conflicto, en cualquier perfil
- THEN deja la fila con el prefijo de la rama y el «Destino» de la base, commitea el merge de sincronización con el hook, repite el gate y sigue el cierre
- AND antes de ese commit, si «Lint» de `operations.md` tiene una orden `docs:`, la corre sobre los `.md` que ha resuelto y arregla lo que señala en las líneas que ha juntado: una de 137 columnas con tope de 120 sale ahí, y no en el gate; una línea que el merge no ha juntado no se toca ni para el commit
- AND el cuerpo del commit y el mensaje final llevan `Conflicto de la base resuelto por el agente: .docs/sdd/roadmap.md — el prefijo de cierre de la rama y el «Destino» de la base en la fila «…»`
- AND lo mismo con una frase que la base añade al final de una línea de `.docs/sdd/steering/operations.md` que la rama reescribe, si no dice lo contrario que la línea de la rama: queda la línea de la rama más la frase de la base
- AND lo mismo fuera de `.docs/`, en cualquier `*.md`: dos adiciones en la línea `**Escribe**` de una migración quedan juntas, y dos filas contiguas de una tabla que toca cada lado quedan con el cambio de cada uno
- AND si los dos lados reescriben la misma frase de forma distinta, si en un trozo ponen dos «Destino» distintos (`**Actuar → 0240**` y `**Descartada**`), si la frase de la base dice lo contrario que la línea de la rama, o ante la duda, no resuelve nada, en cualquier perfil: el cierre queda «No terminado» para una persona; un fichero que no es Markdown (`src/slots.js`) sigue «Un conflicto de código de la base lo resuelve el agente en `delegate` y `unattended`»

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,5h
- Estimación de implementación: 1,2h
- Base de la estimación: un módulo pequeño y un cambio en `mergeDelta`, unos doce tests rápidos, una frase de receta con su RED y GREEN. La fila daba ~2 h en total
- Confianza: media

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-archive/references/merge-recipe.md` (total de `sdd-archive`) | 8250 / 8251 | 1 | sin cambio: −5 palabras, con la cabecera en «What steps 6 and 7 of `sdd-archive` do with each output.» y la frase nueva |
| `skills/sdd-templates/templates/operations-template.md` (total de `sdd-templates`) | 17849 / 18010 | 161 | sin cambio: +5 palabras; las dos skills juntas, 0, medido con el texto propuesto |

## Previsión de coste

`m9` no existe todavía y el comando no puede preverlo: el precio es el de `m1`, su mismo molde y petición. Lo que se lanza es `m9`; en el GREEN, además `m3` de control. La línea «Lint» de la plantilla no se mide con sujetos: es un hueco que rellena la init, no un paso que un agente pueda saltarse, y si queda sin `{files}` lo dice el aviso de la CLI.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="m1" N=1` → `suma: 1 sujetos · coste previsto: 0.43 $` | 0,43 |
| GREEN, con `m3` de control | `SCENARIOS="m1 m3" N=1` → `suma: 2 sujetos · coste previsto: 0.95 $` | 0,95 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="m1" N=3` → `suma: 3 sujetos · coste previsto: 1.30 $` | 1,30 |
| Controles tras el último REFACTOR | `SCENARIOS="m1" N=1` → `suma: 1 sujetos · coste previsto: 0.43 $` | 0,43 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="m1" N=1` → `suma: 1 sujetos · coste previsto: 0.43 $` | 0,43 |
| Suma | 8 sujetos, ~5 min cada uno, ~40 min si se gasta todo | 3,54 |

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-28 | aprobada (opción «Apruebo») |
