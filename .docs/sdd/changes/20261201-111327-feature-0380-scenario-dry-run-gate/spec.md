---
id: 20261201-111327-feature-0380-scenario-dry-run-gate
feature: 0380
title: battery.mjs run no lanza sujetos de un escenario sin su pasada en seco con el molde actual
mode: full
profile: delegate
status: approved
created: 2026-12-01
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-01
---

# Spec — battery.mjs run no lanza sujetos de un escenario sin su pasada en seco con el molde actual

🦆 Hoy, quien prepara un RED puede lanzar sujetos de pago sin haber comprobado antes el molde: la «Comprobación previa de cada escenario» es una lista en `operations.md` que nadie ejecuta, y en la 0374 y la 0375 eso costó 1,20 $ de RED que no medía nada. Con este cambio, `battery.mjs run` se niega a lanzar: «sin pasada en seco del molde actual: r7 — lánzala con DRY_RUN=1, el mismo RUNS_DIR y la misma PHASE», con código 4 y ningún sujeto. Tras `DRY_RUN=1 battery.mjs run` sin `molde roto`, queda una marca por escenario con la huella de su molde y la salida de sus comandos de `s.leave`, y la tanda real lanza. Un escenario nuevo, además, tiene que declarar qué comprueba (un `s.leave` o una fila `mold:`); si no, la pasada en seco no deja marca y lo dice. Si se toca `subject.mjs`, una fixture de la batería o la petición o el molde de la fila, la marca deja de valer y hay que repetir la pasada en seco, que es gratis y tarda segundos.

Validación: agente — el cambio es del lanzador de sujetos del propio repo; lo observable es el código de salida y lo que lanza, que miden los tests, y el uso real llega por los tickets de campo (`validation.mode: field`).

## Capacidades

- Ninguna, porque herramientas: `tests/headless/` es el lanzador de sujetos de este repo, no comportamiento del kit en un proyecto.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (el código de salida de `battery.mjs run` cambia para quien lo lanza sin pasada en seco) · tamaño: ~200 líneas en 6 ficheros (dos del lanzador, su `real-deps.mjs` por el `git`, dos de tests, un punto de operations.md)
- Dominio (sonnet): si el freno cierra de verdad los dos casos (0374: molde nuevo en subject.mjs; 0375: escenario nuevo sobre molde reutilizado) y qué deja pasar la huella de la decisión 2 (señal: contrato público)
- Técnica (sonnet): si la huella es estable entre seco y real (orden de ficheros, CRLF), si el freno alcanza --resume, si los tests actuales de runBattery (todos con DRY_RUN=1) siguen valiendo y si el punto (8) queda a saldo de palabras ≤ 0 (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin una lectura aparte si la huella deja pasar un molde cambiado (fixtures de fuera de la carpeta de la batería)
```

1. **La marca vive en `RUNS_DIR/dry/<PHASE>/checked/<id>.txt`** — es de la campaña, junto a las salidas en seco que `campaign.mjs:91` ya pone en `RUNS_DIR/dry/`, y no deja estado commiteado: un escenario de una batería vieja también pide su pasada en seco en cada campaña nueva. Va por fase porque `subject.mjs` de `sdd-agent-writing`, `sdd-propose` y `sdd-retro` leen `PHASE`: una pasada con `PHASE=red` no vale para `green`. La tanda real y `--resume` no escriben en `RUNS_DIR/dry/`, y las marcas no caducan dentro de la campaña: valen mientras la huella coincida.
2. **La huella** — sha256, calculado igual en seco y en real antes de lanzar, de: cada fichero de la carpeta de la batería salvo `battery.md` y los ocultos de la raíz de esa carpeta (nombre que empieza por `.` junto a `battery.md`; dentro de los moldes sí entran, porque versionan `.docs/` y `.claude/`), ordenados por ruta relativa con `/`, con su ruta y su contenido de CRLF a LF; las celdas `Petición` y `Molde` de la fila del escenario; y sus filas `mold:` de la rúbrica. No entran `n`, `Umbral` ni `Modelo`, que no cambian lo que el sujeto ve. Límites, que no invalidan la marca: lo que el molde lea desde fuera de la carpeta de la batería (el `red/` de una spec, `KIT_DIR`) y un cambio en el propio lanzador (`lib.mjs`, `campaign.mjs`, `run.mjs`, `battery.mjs`).
3. **Cuándo se escribe la marca** — al acabar `DRY_RUN=1 battery.mjs run`, para cada escenario lanzado en esa tanda cuyos sujetos tienen todos `tools.txt` y ninguno `<etiqueta>.mold.txt`. Un `s.leave` que no sale con su código esperado (0 si no se dice) o sin su salida esperada ya es `molde roto` (`leftFailure`, `lib.mjs:547`): no deja marca. Con `SCENARIOS` o `STEPS` solo se marcan los lanzados; con `--resume`, los que acaban completos con la huella actual (cada etiqueta guarda la huella con la que se lanzó). Una pasada en seco sin `--resume` borra antes las salidas en seco y la marca de los escenarios que lanza, para que repetirla tras tocar el molde no choque con «ya existe». En seco todo sale rojo (`operations.md`, punto 8): el veredicto no decide la marca.
4. **Contenido de la marca** — `huella: <sha256>` y, por etiqueta, cada comando de `s.leave` con su código y su salida, para leerlos antes del RED. Para eso `lib.mjs` guarda en seco esa salida en `<salida>/<etiqueta>.left.txt`, que hoy se descarta tras compararla (`lib.mjs:555`). Ningún lector de la carpeta de salida lo recoge: filtran por `.tools.txt`, `.state.txt`, `.texts.txt` o `.mold.txt` (`campaign.mjs:108`, `battery.mjs:214`, `battery.mjs:277`).
5. **El freno** — en `runBattery`, sin `DRY_RUN=1`, tras compilar `subject.mjs` y antes de `launchFilter`: si algún escenario seleccionado no tiene marca en su fase o su huella no coincide, sale con código 4 y el texto «sin pasada en seco del molde actual: <ids> — lánzala con DRY_RUN=1, el mismo RUNS_DIR y la misma PHASE», sin lanzar ningún sujeto. Código 4 porque 1 ya es un veredicto rojo, 2 un escenario desconocido y 3 sin evidencia; ningún task de moon ni el CI lanza `battery.mjs run`. Vale igual con `--resume`.
6. **Sin variable que lo salte** — la pasada en seco no cuesta nada y cualquier batería la admite (stream falso de `lib.mjs`). Copiar o escribir una marca a mano sí lo salta: es un límite, no una garantía.
7. **`run.mjs` y `campaign.mjs` a pelo no frenan** — el freno es de `battery.mjs run`, que es lo que nombra `operations.md` para lanzar una batería; una campaña suelta con `run.mjs` queda fuera.
8. **`skills/sdd-plan-writing/SKILL.md` no cambia** — el arreglo va al lanzador, no al plan (decisión del dev-lead, abajo).
9. **El punto (8) de «Comprobación previa de cada escenario»** (58 palabras, de «(8)» a «(0147 a 0365).») se reescribe en 58 o menos para decir que `battery.mjs run` lo exige, que un escenario nuevo declara su punto con `s.leave` o una fila `mold:` y que la marca guarda la salida de `s.leave`; los puntos (1) a (7) siguen siendo prosa. Las otras menciones del modo en seco de `operations.md` (líneas 142, 154, 231, 235) no dicen nada que el freno contradiga.
10. **La cabecera de `battery.mjs`** (comentario de uso) nombra el freno y el código 4 en la misma pasada.
11. **Repaso de coherencia** — `sdd spec retired`: «nombrados todos los aciertos (literales: 3, filas: 3)». Sin delta (Capacidades: ninguna), no hay `capability merge` que probar. Los recuentos citados se comprobaron con `grep -c`: `s.leave(` solo en `tests/batteries/sdd-archive/subject.mjs` (3) y `` `mold: `` solo en `tests/batteries/sdd-validate/battery.md` (2), de 17 baterías.
12. **Un escenario nuevo declara su punto** — es nuevo si en `battery.md` de `origin/develop` no hay una fila con su `Id` y su misma celda `Molde` (así un molde nuevo en un escenario viejo también cuenta). Su pasada en seco solo deja marca si declara una fila `mold:` o si alguna de sus etiquetas registró al menos un comando de `s.leave` (`lib.mjs` escribe en seco `.left.txt` siempre, vacío sin comandos). Si no, `DRY_RUN=1 battery.mjs run` lo escribe en su log, y el freno de la tanda real da otro texto, con el mismo código 4, para no mandar a repetir la pasada en seco en bucle: «r7 es nuevo y no declara su punto: añade s.leave o una fila mold:». Base: `battery.mjs` lee `git show origin/develop:<ruta de battery.md>` desde la raíz del repo, por un `git` inyectable en `deps`; es la ref local, sin `fetch`. Con la batería sin fichero en esa rama (batería nueva), todos sus escenarios son nuevos. Si la base no se puede leer (sin `origin/develop`, `git` que falla, batería fuera del repo), no aplica la regla de nuevos y lo avisa: «sin origin/develop: no compruebo escenarios nuevos»; así un clon sin esa ref no bloquea las 15 baterías que no declaran nada. Las celdas se comparan recortadas, como ya las lee `cells()` (`battery.mjs:38`). Límite: la regla exige declarar algo, no que sea el punto correcto; un escenario nuevo sobre un molde reutilizado hereda los `s.leave` de ese molde y cumple sin declarar nada propio (el caso de `tk4` de la 0375 solo se cierra si ese `s.leave` comprueba su punto).
- Política de modelos (solo en `delegate`): revisor de la spec sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin sujetos · en paralelo hasta `control.maxParallelAgents` (3)

### Hallazgos de la review

Primera ronda (dominio sonnet, técnica sonnet):

- **Aceptado** (Crítico, dominio 1) — el freno no habría parado la 0374: el molde nuevo no tenía `s.leave` ni fila `mold:` y su pasada en seco habría salido limpia; mi recomendación al dev-lead decía lo contrario → Intent corregido y decisión reabierta; el dev-lead eligió que un escenario nuevo declare su punto (decisión 12).
- **Rechazado** (Crítico, dominio 2) — la marca guarda la salida de `s.leave` y nadie la compara → `s.leave(cmd, { code, output })` ya compara código y salida en seco y da `molde roto` si no casan (`lib.mjs:547`); un rojo en el paso N se declara con `code: 1` y su salida. Declararlo lo exige ahora la decisión 12 para un escenario nuevo.
- **Rechazado** (Crítico, dominio 3) — la huella no cubre la base git del molde → el git del molde lo construye `subject.mjs` en cada sujeto (`s.initRepo`, `s.commit`), dentro de la huella; lo de fuera de la carpeta va a los límites de la decisión 2.
- **Aceptado** (dominio 4) — el lanzador no entra en la huella → declarado como límite en la decisión 2.
- **Aceptado** (dominio 5, técnica 3) — la fase: tres `subject.mjs` leen `PHASE` → marca por fase (decisión 1) y su test.
- **Aceptado** (dominio 6) — «imposible» con `run.mjs` libre → Intent rebajado a «por ese camino».
- **Aceptado** (dominio 7, técnica 4) — filtros y `--resume` en seco → decisión 3.
- **Aceptado** (dominio 8) — el código de `s.leave` → decisión 3: un código inesperado ya es `molde roto`.
- **Aceptado** (dominio 9) — una marca copiada a mano salta el freno → decisión 6 lo nombra como límite.
- **Aceptado** (dominio 10) — dimensionar el hueco → la decisión 12 lo limita a escenarios nuevos.
- **Aceptado** (técnica 1, 2) — orden, CRLF y ficheros ajenos → decisión 2 fija orden por ruta con `/`, CRLF→LF, ocultos fuera y cálculo igual en ambos modos; test de estabilidad.
- **Aceptado** (técnica 5) — tests de `--resume` con marca válida y de otra fase → «Dónde se prueba». Rechazado el de `RUNS_DIR` distinto: es el mismo caso que «sin marca».
- **Aceptado** (técnica 6) — código 1 colisiona con el veredicto rojo → código 4; sin llamantes en moon ni CI (`grep`).
- **Aceptado** (técnica 7) — `.left.txt` en la carpeta de salida → decisión 4 cita sus lectores, ninguno lo recoge; decisión 1, `RUNS_DIR/dry/` sobrevive a la tanda real.
- **Aceptado** (técnica 8) — decisiones en el cuerpo → `n`/`Umbral`/`Modelo` y la vida de las marcas, en las decisiones 1 y 2.
- **Aceptado** (técnica 9) — saldo del punto (8) → 71 palabras medidas, el nuevo en 71 o menos; las otras menciones del modo en seco, revisadas en la decisión 9.
- **Aceptado** (técnica 10) — tests que enumeran ficheros → en «Dónde se prueba», a revisar en el plan.

Segunda ronda (sonnet, siete puntos):

- **Aceptado en parte** (Crítico 1) — un escenario nuevo sobre un molde reutilizado hereda su `s.leave` y cumple sin declarar nada propio → escrito como límite en la decisión 12. Rechazado exigir que el `s.leave` sea «del escenario»: `s.leave` vive en el molde de `subject.mjs` y el lanzador no distingue de quién es.
- **Aceptado** (Crítico 2) — sin `origin/develop` todo sería nuevo y bloquearía 15 baterías → si la base no se lee, la regla no aplica y avisa (decisión 12); test.
- **Aceptado** (3) — 🦆 con código 1 y sin «la misma PHASE» → alineado; término «pasada en seco» con la regla de nuevos.
- **Aceptado** (4) — bucle «repite la pasada en seco» en un escenario nuevo sin declarar → texto propio en el freno (decisión 12).
- **Aceptado** (5) — el juguete de punta a punta vive en el worktree y fuera de `origin/develop` → su `subject.mjs` declara un `s.leave`.
- **Aceptado** (6) — «`.left.txt` no vacío» con varias etiquetas → basta alguna; `.left.txt` se escribe siempre en seco.
- **Aceptado** (7) — la lectura de git, fuera del Scope → `battery.mjs` y `real-deps.mjs` en «Entra», tamaño ~200 líneas en 6 ficheros, y el punto (8) nombra la regla.
- **Aceptado** (8) — formato de celdas y ref sin `fetch` → celdas recortadas como `cells()`, y dicho que es la ref local.
- **Aceptado** (9) — tests de filtros, `--resume` en seco y `s.leave` fallido → «Dónde se prueba»; el código de la pasada en seco no cambia (su veredicto).
- **Aceptado** (10) — que otra pasada en seco no borre las marcas → test; `campaign.mjs` solo borra carpetas de sujeto (`removeFinished`) y sus marcas de vivo.

### Decisiones tomadas con el dev-lead

- El freno va en `battery.mjs run`, antes de lanzar, con la huella de las entradas del molde (carpeta de la batería salvo `battery.md`, la fila y sus filas `mold:`), frente a frenar en `lib.mjs launch` con el molde montado — «1» (2026-12-01)
- Cuenta como pasada en seco la que acaba sin `molde roto`, también la de un escenario sin `s.leave` ni filas `mold:`; obligar a declarar el punto medido queda fuera, porque bloquearía 15 de 17 baterías — «1» (2026-12-01). Reabierta tras la review (hallazgo dominio 1), porque la recomendación decía que cerraba la 0374 y no la cierra: un escenario nuevo (sin fila con su `Id` y su `Molde` en `origin/develop`) tiene que declarar al menos un `s.leave` o una fila `mold:` para dejar marca; los de la base, no — «1» (2026-12-01)

## Intent

Hoy, «Comprobación previa de cada escenario» de `operations.md` es una lista que depende de que alguien la lea antes de lanzar. En la 0374 y la 0375 la regla existía y no se corrió `DRY_RUN=1`: 0,16 $ y un relanzamiento en una, 1,04 $ de RED nulo, una enmienda y una parada del dev-lead en la otra. Se quiere que `battery.mjs run` no lance sujetos de un escenario que no ha pasado en seco con su molde actual: que olvidarlo no sea posible por ese camino (`run.mjs` a pelo queda fuera, decisión 7). La pasada en seco solo comprueba lo que el escenario declara (`s.leave`, filas `mold:`): sin declaraciones, comprueba que el molde se monta, no el punto medido; por eso un escenario nuevo tiene que declarar su punto (decisión 12). Éxito: con un escenario nuevo sin pasada en seco, `battery.mjs run` sale con código distinto de 0 sin lanzar sujetos, y tras `DRY_RUN=1` lanza. Antiobjetivo: un freno que se salta con una variable, o que obliga a reescribir las baterías existentes.

## Scope

- Entra: `tests/headless/battery.mjs` (huella, marca tras la pasada en seco, freno en `run`, lectura de la base con `git show` y la regla de escenarios nuevos, cabecera); `tests/headless/real-deps.mjs` (el `git` de `deps`); `tests/headless/lib.mjs` (guardar en seco la salida de `s.leave`); sus tests en `cli/test/kit/headless/battery.test.ts` y `lib.test.ts`; el punto (8) de «Comprobación previa de cada escenario» en `.docs/sdd/steering/operations.md`.
- No entra: `skills/sdd-plan-writing/SKILL.md` (decisión 8); exigir `s.leave` o filas `mold:` a los escenarios que ya están en `origin/develop` (decisión del dev-lead); `run.mjs` y `campaign.mjs` (decisión 7); el falso negativo de la fila TP con la ruta en una variable (ticket de la 0379 §1); los puntos (1) a (7) de la comprobación previa.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| punto (8) de la comprobación previa, de pregunta que se lee a requisito del lanzador: «la suite del molde sale verde salvo sus RED» | `.docs/sdd/steering/operations.md:160` | decisión 9 |
| la salida de los comandos que deja el molde, en seco, de descartada a guardada en `.left.txt` | `tests/headless/lib.mjs:547-563` y su cabecera, `lib.mjs:14` | decisión 4 |
| el uso de `run` en la cabecera, de lanzar siempre a frenar sin marca: «lanza la batería, entera, por tramos» | `tests/headless/battery.mjs:6` | decisiones 5 y 10 |

- Filas que implementa: 0380 → `ROADMAP.md:22` (fila de Now) y `.docs/sdd/steering/debt.md:84` (fila «Lista» que salda); las retira el cierre.

## Approach

- Frenar en `battery.mjs run` con la huella de las entradas del molde — una función pura de hash sobre ficheros y celdas, se prueba con el `MemoryFs` de los tests; frena antes de montar nada. Cuesta: tocar `subject.mjs` invalida todos los escenarios de su batería, y no ve fixtures de fuera de la carpeta.
- Frenar en `lib.mjs launch` con la huella del molde montado — mide el molde real, pero el árbol lleva rutas absolutas y la versión del kit, que cambian entre seco y real, y arranca n `subject.mjs` que fallan uno a uno.
- Un Step en seco en el plan (`sdd-plan-writing`) — otra línea de skill que se salta igual que la de `operations.md`; alarga una skill (regla 6 de `CLAUDE.md`).
- Elegido: frenar en `battery.mjs run` — lo eligió el dev-lead: «1».

`DRY_RUN=1 battery.mjs run` lanza como hoy y, tras el veredicto, escribe la marca de cada escenario limpio. `battery.mjs run` sin `DRY_RUN` calcula la huella de cada escenario seleccionado, la compara con su marca y frena antes de lanzar si falta o no coincide.

## Dónde se prueba

- Freno sin marca: `runBattery` sin `DRY_RUN`, en `cli/test/kit/headless/battery.test.ts`, como los tests de `describe('runBattery')` con `MemoryFs` y `fakeDeps`: rechaza con código 4, nombra los ids y `launched` vacío.
- Marca tras la pasada en seco: `runBattery` con `DRY_RUN=1` escribe `RUNS_DIR/dry/<PHASE>/checked/<id>.txt` con la huella y la salida de `.left.txt`; con un `<etiqueta>.mold.txt`, o con un sujeto sin `tools.txt`, no la escribe. Mismo fichero de test.
- Lanza tras la pasada en seco y vuelve a frenar al cambiar `subject.mjs`, un fichero de la batería o la celda `Molde`; no frena al cambiar `n`; frena con marca solo de otra fase: mismo fichero de test.
- Huella estable: el mismo contenido con CRLF y con LF, y en otro orden de `fs.list`, da la misma huella; un fichero oculto no la cambia. Mismo fichero de test.
- Escenario nuevo sin `s.leave` ni fila `mold:`: su pasada en seco no deja marca y el freno da el texto de «no declara su punto»; con una fila `mold:`, o con una etiqueta de `.left.txt` no vacío y otra vacía, sí deja; un escenario de la base sin declaraciones deja marca; con la batería ausente de la base, sus escenarios son nuevos; con `git` que falla, no aplica la regla y avisa. Con un `git` falso en `deps`, mismo fichero de test.
- Filtros y fallos en seco: con `SCENARIOS` solo se marcan los lanzados; un `--resume` en seco marca los que acaban completos; un `s.leave` con código inesperado (`.mold.txt`) no deja marca; una marca sobrevive a otra pasada en seco de otro escenario. Mismo fichero de test.
- `--resume`: sin marca, frena; con marca válida, lanza. En `describe('run --resume')`.
- Los tests actuales de `runBattery` van con `DRY_RUN=1` (`env()` de `battery.test.ts:460`): siguen por la rama de seco; los que enumeran ficheros de `MemoryFs` se revisan en el plan.
- `lib.mjs` guarda en seco la salida de `s.leave`: en `cli/test/kit/headless/lib.test.ts`, como los tests de `DRY_RUN: '1'` existentes.
- Criterio de hecho de punta a punta: una batería de juguete en el scratchpad (dentro del worktree y ausente de `origin/develop`: sus escenarios son nuevos, así que su `subject.mjs` declara un `s.leave`), `node tests/headless/battery.mjs run` sin `DRY_RUN` sale ≠ 0 sin lanzar, y tras `DRY_RUN=1` lanza (con `CLAUDE_BIN` falso).

## Términos y ADR

- Términos resueltos: pasada en seco — `DRY_RUN=1 battery.mjs run` que acaba sin `molde roto` y, en un escenario nuevo, con su punto declarado (decisión 12); huella del molde — el sha256 de la decisión 2.
- ADR candidatas: ninguna.

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `.docs/sdd/steering/operations.md` | 20907 / 20927 | 20 | sin cambio: el punto (8) se reescribe a saldo ≤ 0 (`text.split(/\s+/)` del test → 20907) |

## Enmiendas

- 2026-12-01 — decisión 3: una pasada en seco sin `--resume` borra antes las salidas en seco y la marca de los escenarios que lanza, y con `--resume` solo marca si cada etiqueta lleva la huella actual — revisión final (los dos ejes): repetir la pasada en seco tras cambiar el molde, el camino que pide el propio freno, chocaba con «ya existe», y `--resume` en seco firmaba salidas del molde viejo — pasada de fix, tras la Task 2 — aprobada: «1»

- 2026-12-01 — decisión 9: el punto (8) medía 58 palabras, no 71 (la medida contó el resto de la línea); se reescribe en 58 o menos y el fichero queda en 20907, como en `develop` — revisión final, eje Spec — aplica literal la tabla «Topes de palabras» aprobada (saldo ≤ 0) — aprobada: «1»

- 2026-12-01 — decisión 2: la huella salta solo los ocultos de la raíz de la carpeta de la batería, no los de dentro de los moldes — `git ls-files tests/batteries` da 92 rutas con punto, todas dentro de moldes (`mold-reservas/.docs/…`, `mold-skill/.claude/…`): saltarlas dejaba la huella ciega a cambios reales del molde; el `.DS_Store` junto a `battery.md` sigue fuera — Task 2 — aprobada: «1»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-01 | aprobada (opción «Apruebo») |
