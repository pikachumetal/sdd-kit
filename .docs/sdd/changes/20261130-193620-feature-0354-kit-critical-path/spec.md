---
id: 20261130-193620-feature-0354-kit-critical-path
feature: 0354
title: El kit se aplica su propio camino crítico
mode: full
status: approved
created: 2026-11-30
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-11-30
---

# Spec — El kit se aplica su propio camino crítico

🦆 Hoy, cada feature del kit deja para siempre sus pruebas lentas, y la batería que corre al cortar una versión ya tarda unos 8 minutos con 619 pruebas. Desde la siguiente feature, al cerrarla se borrarán las pruebas lentas nuevas que no estén en una lista corta de las que de verdad protegen el kit. Esa lista la propone el agente con lo que han roto los tickets y la pega el dev-lead. Una comprobación de unos segundos la compara con lo que la herramienta de pruebas dice que existe, y falla si falta una prueba de la lista. Las 563 pruebas lentas de hoy no se borran: el cierre solo avisa de ellas hasta que una fila aparte las pode.

Validación: dev-lead — solo para revisar y pegar la lista en `critical-path.md`, la única pieza que el agente no puede escribir. Todo lo demás se cierra con la verificación del agente, registrada como «Validación en campo» (`validation.mode: field`); ver decisión 13.

## Capacidades

- Ninguna, porque herramientas: el check, la lista y los campos de `operations.md` son de este repo y no viajan en el plugin. Este repo pasa a ser un proyecto con «Camino crítico» y el cierre le aplica `closing-suite` tal como está.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (los prefijos del check los lee el paso 6 de `sdd-archive`, `closing-suite.md`) · tamaño: ~300 líneas en 6 ficheros
- Dominio (sonnet): si «solo frenar» (Intent, decisión 9) deja la suite sin crecer de verdad, si la lista propuesta (decisión 12) sigue los criterios de la plantilla y si la validación del dev-lead se limita a pegar la lista (señal: contrato público)
- Técnica (sonnet): si los prefijos y salidas de la decisión 4 casan con los pasos 2 y 4 de `closing-suite.md`, si los ids de la decisión 3 casan con `vitest list` y si la base de la decisión 6 funciona en el CI de `develop` y de una rama (señal: contrato público)
- Mínimo razonable: solo técnica — deja sin mirar si la lista y el «solo frenar» cumplen lo que pide la fila
```
Sin reglas de negocio, roles ni reglas de flujo: el dominio va en sonnet.

1. Enfoque: script del repo, frente a un comando de la CLI y a una copia del check de las plantillas (ver Approach). Lo eligió el dev-lead; la ruta y el nombre son míos: `tests/critical-path/check.ts` y la tarea `kit:critical-path` de `moon.yml`, como `kit:skill-size`, `kit:copies` y `kit:own`, con `cache: false` (la base es estado de git).
2. El check lanza `process.execPath` con `cli/node_modules/vitest/vitest.mjs list slow.test --json` desde `cli/`, como `cli:test-min`, porque `pnpm` es un `.cmd` en Windows y `moon.yml` no usa shell. `vitest list` tarda 2 s medidos para 563 tests, con `name`, `file` y `location`, y el check entero ~3 s. Va sin `SDD_KIT_HEADLESS`: el filtro `slow.test` no lo tocan las exclusiones de `cli/vitest.config.ts`, que son de ficheros sin `.slow`, así que ve los mismos ficheros que `cli:test-slow`. Lista 563 ids y la ejecución da 619 tests, porque los `test.each` salen sin expandir (decisión 3). No corre ningún test para clasificar. Si un elemento del JSON no trae `name`, `file` y `location`, sale con 1 y `test-ilegible: <lo que falta>`.
3. Id de un test: `<ruta de file relativa a cli/test, con />` + ` › ` + el `name` de `vitest list` con ` > ` cambiado por ` › `, el separador de la plantilla (`merge/hotfix.slow.test.ts › hotfix › …`). Un `test.each` va con su título plantilla (`deniega %s`), porque `vitest list` no lo expande: 563 ids frente a los 619 tests que da la ejecución. Dos tests con el mismo id son uno para el check: una fila los cubre a los dos, y un id repetido sale `fuera:` solo si todos sus tests son de la rama.
4. Prefijos, en el orden en que salen: `test-ilegible: <qué>` (decisión 2), `sin-lista: .docs/sdd/steering/critical-path.md` (falta o no tiene filas), `fila-sin-test: <id>` (una fila sin su test), `fuera: <id>` (lo añade la rama y no está en la lista), `ya-en-base: <id>`, `lista-tocada: .docs/sdd/steering/critical-path.md` (la lista difiere de la base) y `sin-base: <motivo>`. Salen con 1 si hay `test-ilegible:`, `sin-lista:`, `fila-sin-test:` o `fuera:`; si no, con 0. `test-ilegible:`, `sin-lista:` y `fila-sin-test:` no están entre los prefijos que conoce `closing-suite.md` (paso 2), así que el cierre para y los nombra; con lista ausente ya para por su propia regla. `fila-nueva:` y `freno-modificado:` no se emiten: `lista-tocada:` avisa de todo cambio de la lista, y el repo no tiene freno que vigilar.
5. «Lo añade la rama», las dos condiciones a la vez: (a) el fichero no existía en la base, o la línea de `location` del test es una línea añadida en `git diff -U0 <merge-base> -- cli/test/<fichero>`; y (b) el último segmento del id no aparece literal en el texto del fichero en la base. Con (a), todo `fuera:` tiene su fichero en el diff de la rama, que es donde lo busca el paso 4 del cierre, y un título interpolado que la rama no toca no sale. Con (b), un test de la base al que la rama solo le retoca la línea (un timeout, un `.skip`, el formato) sigue siendo `ya-en-base:` y el cierre no lo borra. Un test que la rama renombra cuenta como suyo, como en el check de las plantillas, que compara ids. `shortcut:` un test nuevo cuyo título ya aparece literal en otro sitio del fichero base escapa del borrado; se comparan ids de la base con un `vitest list` sobre el merge-base si una rama lo nota.
6. Base: `git merge-base HEAD develop $(git rev-parse -q --verify origin/develop)`, la misma receta que `encargo-revision.md` de `sdd-verify`, para que un `develop` local atrasado no deje como «de la rama» lo que trajo el sync. Sin `develop` ni `origin/develop`: `sin-base:`. Con la base igual a HEAD (el CI de `develop`), no hay rama: no emite `ya-en-base:` ni `fuera:` y vigila solo la lista, sin las 563 líneas en el log.
7. `--extras` lista los ids `fuera:`; `--extras --run` los pasa una vez, con `--test-timeout 120000`, en dos invocaciones, porque `-t` filtra todos los ficheros de una corrida: los ficheros nuevos enteros, sin `-t`, y los que ya existían, solo esos tests, con `-t` y un patrón anclado de sus nombres escapados, en el que los marcadores de un `test.each` (`%s`, `%d`, `$nombre`) pasan a `.*`. Sale con la peor de las dos salidas. Sin `fuera:`, dice «sin tests de feature» y sale con 0.
8. Salida: una línea por hallazgo en stdout, sin tope; el cierre guarda la salida entera en el scratchpad, como pide `closing-suite.md`, y nombra hasta diez `ya-en-base:`.
9. Dónde corre: en el CI de cada push, como una tarea más del `lock run` de `ci.yml`, y en el paso 2 del cierre. Ni en el pre-commit ni en el gate de cierre del final de las tasks: mientras la rama tiene sus tests de feature dentro, sale con 1 por los `fuera:`. La pasada sobre el árbol borrado que pide `closing-suite` («con el check en la gate») la hace el CI de la rama: su primer push va tras el commit de cierre, que ya lleva el borrado, y con `failure` no se fusiona (regla 7 de `CLAUDE.md`). Un push anterior al commit de cierre incumple esa regla, y el rojo de los `fuera:` es entonces la señal correcta de «rama sin cerrar». En el CI de `develop` la base es HEAD y solo vigila la lista (decisión 6).
10. «Suites» sustituye a «Niveles de las suites: `pendiente`» en `operations.md`, con la forma de la plantilla: `kit:test-headless` · integración (lanza sujetos), `cli:test` · unitario, `cli:test-slow` · integración y `cli:test-min` · integración, cada una con su comando y su duración, medida en la Task 2. `cli:test` va como `unitario` por su papel (en proceso, sin subprocesos ni git, que se separaron a `*.slow.test.ts`), aunque escribe ficheros temporales, que la plantilla cuenta como integración. Efecto en «What runs» de `closing-suite.md` y `sdd-verify`: `cli:test` y `kit:test-headless` son tareas del gate y no corren aparte; `cli:test-slow` y `cli:test-min`, como `integración`, tampoco. Con `pendiente` en un campo «Suites», las dos correrían enteras en cada cierre.
11. Texto en `operations.md` (138 palabras medidas sobre el borrador, 121 más que la línea que sustituye): «Camino crítico: `moon run kit:critical-path` · cubre `cli:test-slow`; la lista, en `.docs/sdd/steering/critical-path.md`, que solo edita una persona. En la base quedan los tests de las otras suites y los de la lista; los demás `*.slow.test.ts` son de feature y el cierre los borra. Lee `vitest list` (~3 s); lo corren el CI de cada push y el cierre, nunca el pre-commit ni el gate de cierre, porque con los tests de la rama dentro sale con 1.» y «Tests de feature: `moon run kit:critical-path -- --extras --run`.». «CI de la base» (`operations.md:13`) suma `kit:critical-path` a su lista de tareas.
12. La lista: en una task, propongo las filas con los criterios A, B y Arnés de la plantilla, cada una con su evidencia en la columna Evidencia: el ticket de `.docs/sdd/field-reports/` cuyo rojo cazó, o por qué es arnés. Las de criterio C («el camino feliz que elige una persona») van como candidatas aparte, sin evidencia, para que las elija el dev-lead. El tiempo por fichero no es criterio: solo dice cuánto pesa cada fila. Las dejo en `proposed-critical-path.md` de esta carpeta, con la cabecera de la plantilla. Estimo de 30 a 60 filas, sin que sea un objetivo.
13. Parada para la lista, una decisión del dev-lead (regla 3 de `CLAUDE.md`), no una validación: tras la última task, el dev-lead revisa `proposed-critical-path.md` (acepta, quita o añade filas) y pega en la rama `.docs/sdd/steering/critical-path.md`, que es la plantilla de la 0349: la sesión propone y la persona pega. `validation.mode: field` no la quita, porque la lista solo la escribe una persona y el paso 2 del cierre para si falta. La evidencia «sobre el repo real» de «Dónde se prueba» va después de pegarla, y luego el cierre.
14. Sin hook que proteja la lista: la protegen el eje Código de `sdd-verify`, que marca todo cambio a `critical-path.md`, y la línea `lista-tocada:` del check, que va al aviso final del cierre. El guard de las plantillas queda fuera.
15. `architecture.md`: la fila de `steering/critical-path.md` dice «(proyectos con «Camino crítico»)» y sigue siendo cierta para este repo. Sin cambio. `word-budget.test.ts` no tiene tope para `critical-path.md`.
16. Fila de poda: en esta rama, con `sdd-roadmap`, una fila en Next, «podar los `*.slow.test.ts` fuera de `critical-path.md`». Hasta que se haga, cada cierre avisa de los 563 `ya-en-base:` (cuenta y diez nombres, `closing-suite.md`), y el aviso nombra esa fila.
17. Repaso de coherencia: `sdd capability merge` sobre una copia de `.docs/sdd` → «Sin delta que fusionar», salida 0. «Niveles de las suites» solo aparece en `operations.md:14` (`git grep`, fuera de las carpetas de evidencia).
- Política de modelos (solo en `delegate`): dos revisores de la spec, dominio y técnica, sonnet + medium, en paralelo (confirmado: «1», 2026-11-30); segunda ronda, un revisor sonnet + medium · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin sujetos · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Rechazado** — Dominio 1, Crítico: sacar el check del gate es un `MODIFIED` no declarado de `closing-suite` («la suite del cierre corre sobre el árbol ya borrado, con el check en la gate») → el requisito no cambia; lo que faltaba era cumplirlo, y lo resuelve la segunda ronda (1): el check sobre el árbol borrado lo corre el CI de la rama tras el commit de cierre (decisión 9). Queda fuera el gate del final de las tasks, como en las plantillas.
- **Aceptado** — Dominio 2 y Técnica 2, Crítico: el CI de rama se pone rojo con un push anterior al cierre → el paso de `ci.yml` corre solo en `develop` (decisión 9).
- **Aceptado** — Dominio 3, Crítico: el texto literal en la base deja escapar tests nuevos y saca `fuera:` falsos → clasificación por líneas añadidas del diff (decisión 5).
- **Aceptado** — Técnica 1, Crítico: el `develop` local atrasado da un merge-base viejo → la receta de `encargo-revision.md` con `origin/develop` (decisión 6).
- **Aceptado** — Técnica 3: un `fuera:` falso sin fichero en el diff atasca el cierre → con la decisión 5, todo `fuera:` tiene su fichero en el diff.
- **Aceptado** — Dominio 4: los tests de `cli:test` siguen creciendo → «No entra» lo dice.
- **Aceptado** — Dominio 5: el agente no puede proponer C, y el tiempo no es criterio → decisión 12.
- **Aceptado en parte** — Dominio 6: pegar no es editar → la validación es revisar y pegar, la forma de la plantilla de la 0349, y se dice por qué `field` no la quita (decisión 13). Rechazado que `lista-tocada:` pare el cierre: `closing-suite.md` lo trata como aviso, y lo vigila el eje Código.
- **Rechazado** — Dominio 7: los niveles por coste → `cli:test` pasa a `unitario` por la Técnica 8; `kit:test-headless` lanza sujetos y `cli:test-slow` lanza procesos y git: son `integración` por definición, y el efecto se declara (decisión 10).
- **Aceptado** — Dominio 8 y Técnica 10: prefijos sin declarar → decisión 4 con `sin-lista:`, `fila-sin-test:`, `fila-nueva:` y `freno-modificado:`; la salida, decisión 8.
- **Aceptado** — Dominio 9 y Técnica 9: tope sin medir y «CI de la base» fuera del Scope → texto medido (decisión 11), tope recalculado y `operations.md:13` en el Scope.
- **Aceptado** — Dominio 10 y Técnica 10: numeración → renumerado.
- **Aceptado** — Técnica 4: ids sin normalizar y duplicados → decisión 3.
- **Aceptado en parte** — Técnica 5: el pegamento sin test → test con un repo git temporal y un `vitest list` de fixture (Dónde se prueba). Rechazado el test de que el paso está en `ci.yml` y la tarea en `moon.yml`: lo ve la corrida real del check y del CI de `develop` tras el merge.
- **Aceptado** — Técnica 6: orden de la lista y comportamiento sin lista → decisiones 4 y 13.
- **Aceptado** — Técnica 7: `--extras --run` con ficheros enteros → `-t` en los que ya existían (decisión 7).
- **Aceptado** — Técnica 8: `cli:test` como `unitario` (decisión 10).

Segunda ronda:

- **Aceptado** — 1, Crítico: nada obliga a pasar el check sobre el árbol borrado → el CI de cada push lo corre, y la regla 7 lo hace obligatorio antes del merge (decisión 9). Esto deshace lo aceptado en Dominio 2 y Técnica 2 («solo en `develop`»): esos hallazgos daban por legítimo un push antes del cierre, y la regla 7 de este repo pide el primer push tras el commit de cierre.
- **Aceptado** — 2: un retoque de línea borraba un test de la base → condición (b) de la decisión 5.
- **Aceptado** — 3: `-t` filtra toda la corrida y no casa con `%s` → dos invocaciones y marcadores a `.*` (decisión 7).
- **Aceptado** — 4: `pnpm` sin shell en Windows → `process.execPath` con `vitest.mjs` (decisión 2).
- **Aceptado en parte** — 5: la forma real del JSON → el check falla con `test-ilegible:` si falta un campo, y los conteos van en la decisión 2. Rechazado el test con `vitest list` real: lanza un proceso y sería un `*.slow.test.ts` de feature; lo cubren la corrida real del cierre y el CI de cada push.
- **Aceptado** — 6: el aviso de 563 en cada cierre → fila de poda (decisión 16). La semántica de `ya-en-base:` es la del contrato («ya en la base, fuera de la lista»): sin `MODIFIED`.
- **Aceptado** — 7: la parada de la lista → decisión del dev-lead, con su sitio en el orden (decisión 13).
- **Aceptado** — 8: ids repetidos → decisión 3.
- **Sin cambio** — 9: `cli:test` como `unitario` ya está en este ✋ (decisión 10) para que lo valides.
- **Aceptado** — 10: cifras → decisión 2 separa 2 s de `vitest list` y ~3 s del check; tope recalculado.

### Decisiones tomadas con el dev-lead

- Alcance: solo frenar el crecimiento; los 563 tests lentos de hoy salen como `ya-en-base:` y su poda va en su propia fila — «1» (a «Solo frenar», 2026-11-30)
- El check es un script del repo, no un comando de la CLI ni una copia del de las plantillas — «1» (a «Script del repo», 2026-11-30)
- La lista es corta, con los criterios de la plantilla, mirando todo `cli/test/` y no solo `cli/test/kit/`; la pega el dev-lead — «1» (a «Lista corta con los criterios de la plantilla», 2026-11-30)
- Revisión de la spec con dos revisores en paralelo — «1» (2026-11-30)

## Intent

`cli:test-slow` (~8 min, 619 tests, 4.162 s de CPU) y `cli:test-min` (6-9 min) crecen con cada feature, porque los tests de integración de cada rama se quedan para siempre en la base. Los proyectos ya tienen la regla de la 0349, que borra en el cierre los tests de integración y E2E que no están en `critical-path.md`, pero el kit no se la aplica. Éxito: desde la siguiente feature, una rama que añade un `*.slow.test.ts` fuera de la lista lo ve borrado en su cierre, y el check falla si falta un test de la lista. Fracaso aunque funcione: un check que bloquea commits o pushes a media feature, o que haga que el cierre borre un test de la base.

## Scope

- Entra: `tests/critical-path/check.ts` y sus tests, `kit:critical-path` en `moon.yml` y en el `lock run` de `ci.yml`, «Suites», «Camino crítico», «Tests de feature» y «CI de la base» en `operations.md`, el tope de `operations.md` en `word-budget.test.ts`, la propuesta de filas de la lista y la fila de poda en `ROADMAP.md`.
- No entra: borrar los tests lentos de hoy (otra fila); los tests de `cli:test`, que siguen sin freno y también corren en `cli:test-min`; la compactación en Native (0344); un hook que proteja la lista; llevar el check a la CLI o a las plantillas.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Niveles de las suites: `pendiente`» | `.docs/sdd/steering/operations.md:14` | sustituida por «Suites» (decisión 10) |
| lista de tareas de «CI de la base» | `.docs/sdd/steering/operations.md:13` | suma `kit:critical-path` (decisiones 9 y 11) |

- Filas que implementa: 0354 → `ROADMAP.md` (Now); el cierre la mueve. Ningún otro fichero la nombra: comprobado con `grep -rn 0354 --include=*.md .docs skills`.

## Approach

- Script del repo, `tests/critical-path/check.ts` sobre `vitest list --json` — ~200 líneas y sus tests, en el patrón de los otros checks del repo; no viaja a los proyectos.
- Comando de la CLI `sdd critical-path` — viaja en `dist/cli` a todos los proyectos, aunque los checks de los proyectos son de sus plantillas; la CLI carga un comando que solo usa este repo.
- Copia del `critical-path.mjs` de `sdd-project-template` con un parser de Vitest — 530 líneas de xunit y Playwright que aquí no corren, y una copia más que se desvía.
- Elegido: script del repo — lo eligió el dev-lead: «1».

El check separa una función pura que clasifica (filas de la lista, tests de `vitest list`, líneas añadidas por fichero) de la parte que llama a `git` y a `vitest`. La salida es una línea por hallazgo con su prefijo, el contrato que lee `closing-suite.md`.

## Dónde se prueba

- Clasificación y salida (los siete prefijos, salida 0 o 1, base igual a HEAD, las dos condiciones de la decisión 5 con un retoque de línea y un renombre, ids repetidos): unitario `cli/test/kit/critical-path.test.ts`, en `cli:test`, contra la función pura, como `skill-size.test.ts` contra `tests/skill-size/check.ts`.
- Lectura de la lista, ids (rutas de Windows, duplicados, `test.each`), JSON sin campos (`test-ilegible:`) y las dos invocaciones de `--extras --run` con su patrón de `-t`: el mismo unitario.
- Base y líneas añadidas: un test con un repo git temporal (base, rama, `develop` local atrasado frente a `origin/develop`) y un JSON de `vitest list` de fixture, sin lanzar Vitest. Va en `cli:test` si cabe en su tope de 5 s por test; si no, `*.slow.test.ts`, de feature, se borra al cerrar.
- Sobre el repo real: `moon run kit:critical-path` en la rama con la lista pegada (salida 0 o los `fuera:` de esta rama, ninguno si sus tests son de `cli:test`) y con una fila de un test inexistente (`fila-sin-test:`, salida 1). Evidencia en el walkthrough.
- «Suites», «Camino crítico» y «Tests de feature» en `operations.md`: `word-budget.test.ts` y el paso 6 del cierre de esta misma feature, el primero que los lee.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna (aplica la ADR 0037)

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `.docs/sdd/steering/operations.md` | 20.781 / 20.785 | 4 | 20.927 = 20.781 medidas + 126 previstas (121 medidas sobre el borrador de la decisión 11 y ~5 de «CI de la base») + 20 de margen |

## Enmiendas

- 2026-12-01 — Decisión 5 (b): el título se busca entre comillas y vale cualquier final del `name` (`'b'`, `'a > b'`), no «el último segmento literal»; la decisión 4: una fila sin id sale `fila-sin-test: <fila>`; la base se lee con `-M` (un fichero movido sigue siendo de la base) y la configuración de git fijada — por la revisión final y su re-revisión: el criterio literal escondía tests nuevos y borraba los de un fichero movido, el fracaso que nombra el Intent — pasada de fix `310c66152` y `f7e5d5fc9` — sin aprobar

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-11-30 | aprobada (opción «Apruebo») |
