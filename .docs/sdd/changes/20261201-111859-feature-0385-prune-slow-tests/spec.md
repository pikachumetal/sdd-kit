---
id: 20261201-111859-feature-0385-prune-slow-tests
feature: 0385
title: Podar los tests lentos que no están en el camino crítico
mode: lite
status: approved
created: 2026-12-01
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-01
---

# Spec — Podar los tests lentos que no están en el camino crítico

🦆 Hoy cada cierre del kit avisa de 551 pruebas lentas que están en la base y no en la lista del camino crítico, y la batería lenta tarda 628 s. Tras esta poda quedan unas 66 pruebas lentas: las 28 de la lista y 38 más que se proponen como filas nuevas, porque protegen trabajo sin guardar, `main` y `develop`, la privacidad o el propio arnés. Las otras 522 se borran, con los ficheros y ayudas que solo usaban ellas. El aviso de `ya-en-base:` desaparece, y esta spec lleva el tiempo de las dos suites antes y después.

Validación: dev-lead — solo para revisar las filas propuestas y pegarlas en `critical-path.md`, que solo edita una persona (plantilla de `critical-path.md`; decisión 13 de la 0354). Lo demás se cierra con la verificación del agente, registrada como «Validación en campo» (`validation.mode: field`).

## Capacidades

- Ninguna, porque herramientas: se borran tests de este repo; ni el plugin ni `capabilities/` cambian.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos (lite) — señales: ninguna de la rúbrica · tamaño: ~5.000 líneas borradas en 55 ficheros de cli/test/ y ~40 en tres documentos
- Dominio y técnica (sonnet): si cada fila propuesta de la decisión 2 cumple el criterio de la decisión 1 y se lee con `dataRows` de `tests/critical-path/check.ts`, y si el Scope cubre helpers y referencias de la decisión 6 (señal: ninguna; lite)
- Mínimo razonable: sin review — deja sin mirar si alguna fila rompe el lector de la lista, lo que haría fallar el check con `fila-sin-test:`
```

1. Criterio de «se queda»: un test se queda y entra en la lista si, al romperse, se pierde trabajo o datos, `main`/`develop` o el remoto quedan rotos o sin verificar, se filtran datos privados o el arnés deja de cazar rojos sin avisar, y ningún test de la lista lo caza ya. Uno por comportamiento. Todo lo demás (formatos, mensajes, bordes, comodidades) se borra.
2. Filas propuestas para `critical-path.md` (columnas de la plantilla; las pega el dev-lead, decisión 1 de «con el dev-lead»):

| Nivel | Camino | Crit. | Test | Evidencia |
| --- | --- | --- | --- | --- |
| Integración | un hotfix cuya vuelta choca deshace `main` y la etiqueta | A | `merge/hotfix.slow.test.ts › un hotfix cuya vuelta falla se deshace entero › una vuelta con conflicto deshace main y la etiqueta` | si se rompe, `main` queda con un hotfix y una etiqueta publicables que `develop` no tiene |
| Integración | un hotfix con la vuelta en rojo no deja nada | A | `merge/hotfix.slow.test.ts › un hotfix cuya vuelta falla se deshace entero › con la verificación de la vuelta en rojo deshace main y la etiqueta y dice la base` | si se rompe, un rojo entra en `main` |
| Integración | a `main` solo llegan hotfix y release | A | `merge/hotfix.slow.test.ts › a la rama estable solo llegan ramas hotfix y release › a main solo llegan hotfix y release` | si se rompe, una feature entra en la rama estable sin release |
| Integración | el cierre no pisa los cambios sin commitear de la rama | A | `merge/outside-lock.slow.test.ts › la verificación del merge corre fuera del cerrojo de merge › con cambios sin commitear en la rama sale con 1 sin tocar nada` | si se rompe, se pierde trabajo sin commitear de la rama |
| Integración | el cierre no borra una carpeta `merge-` con contenido | A | `merge/failures.slow.test.ts › rama destino sacada y política de merge › con una carpeta merge- con contenido falla con destino sacado: y no la toca` | si se rompe, se borra una carpeta con trabajo |
| Integración | el merge real vuelve a mirar la numeración dentro del cerrojo | A | `merge/failures.slow.test.ts › el merge del cierre vuelve a comprobar la numeración dentro del cerrojo › sin --verify, con una ADR cuyo número ya usa develop, no fusiona y deja develop como estaba` | la fila de `--check` no cubre el merge: si se rompe, dos ADR con el mismo número en `develop` |
| Integración | un conflicto al integrar deja `develop` en la base integrada | A | `merge/lock-and-base.slow.test.ts › el merge del cierre parte de la rama destino publicada › con otro conflicto falla con la lista de ficheros y deja develop en la base integrada` | si se rompe, `develop` queda con un merge a medias |
| Integración | mergiraf no da por resuelto un fichero con marcas | A | `merge/mergiraf.slow.test.ts › mergiraf sin el programa › una salida con marcas no cuenta como resuelta aunque mergiraf salga con 0` | si se rompe, marcas de conflicto entran en `develop` |
| Integración | lo resuelto por mergiraf se verifica siempre | A | `merge/mergiraf.slow.test.ts › mergiraf solo sobre código › con un fichero resuelto por mergiraf, --verified-at no omite --verify` | si se rompe, entra en `develop` código fusionado que nadie verificó |
| Integración | `--verified-at` de otra rama no se salta la suite | A | `merge/verified-at.slow.test.ts › la suite no se repite si desde el commit verificado solo cambian docs › verifica si el sha es de otra rama` | si se rompe, entra código sin verificar con un sha ajeno |
| Integración | el sync no pisa un merge a medias | A | `merge/sync.slow.test.ts › sdd merge --sync › con otro merge a medias no toca nada` | si se rompe, se pierde la resolución a medias de un merge |
| Integración | el sync no pisa un cambio solo en el índice | A | `merge/sync.slow.test.ts › sdd merge --sync › con un cambio solo en el índice no toca nada` | la fila del sync usa un cambio sin añadir: si se rompe, se pierde lo que estaba en el índice |
| Integración | un claim no toca un `develop` con cambios | A | `ids/claim.slow.test.ts › sdd id claim publica la reserva › refuses a dirty develop worktree` | si se rompe, se pierde trabajo sin commitear del checkout de `develop` |
| Integración | renumerar no avanza una rama con cambios | A | `ids/claim.slow.test.ts › sdd id claim renumera si otro publicó el id › does not fast-forward a dirty branch` | si se rompe, se pierde trabajo sin commitear de la rama |
| Integración | publicar el roadmap deja en paz lo demás del checkout | A | `roadmap/publish.slow.test.ts › sdd roadmap publish › publishes from the checkout where develop is checked out, leaving other changes alone` | si se rompe, el commit de la publicación se lleva o borra cambios ajenos |
| Integración | la evidencia no lleva rutas de usuario | A | `kit/subject-output-privacy.slow.test.ts › La evidencia de los sujetos no lleva el home de la máquina › ningún fichero de specs/ o changes/ (red, green o refactor) tiene una ruta de usuario` | si se rompe, el home de una máquina se publica en el repo (decisión 4) |
| Integración | la evidencia no lleva el nombre de git | A | `kit/subject-output-privacy.slow.test.ts › La evidencia de los sujetos no lleva el home de la máquina › ni el user.name de git de esta máquina (ticket del patch 0080 §2)` | ticket del patch 0080 §2: si se rompe, el nombre de la persona se publica en la evidencia |
| Integración | la evidencia no lleva el email de git | A | `kit/subject-output-privacy.slow.test.ts › La evidencia de los sujetos no lleva el home de la máquina › ni el user.email de git de esta máquina` | si se rompe, un email se publica en el repo |
| Integración | el lanzador para antes de escribir el email de la cuenta | A | `kit/subject-output-privacy.slow.test.ts › El lanzador de sujetos oculta el home y el usuario › extract.mjs falla con el email de la cuenta de ~/.claude.json, sin escribir la salida ni el valor` | si se rompe, el email de la cuenta llega a la salida del sujeto |
| Integración | el guard para un heredoc que escribe código | B | `kit/heredoc-guard.slow.test.ts › heredoc-guard.mjs › deniega un heredoc hacia x.mjs y nombra Write` | `operations.md`: escapes rotos en la 0220, la 0227 y la 0374 |
| Integración | el guard para un `node -e` que escribe con escapes | B | `kit/heredoc-guard.slow.test.ts › heredoc-guard.mjs › deniega un node -e que escribe con escapes y remite a Edit o a un .mjs del scratchpad` | patch 0376, tras la 0220, la 0227 y la 0374 |
| Integración | el guard está registrado | Arnés | `kit/heredoc-guard.slow.test.ts › .claude/settings.json › registra el hook como PreToolUse de Bash, con node` | sin registro, el guard no corre y nada lo dice |
| Integración | git lanza los hooks en Node | Arnés | `kit/hooks.slow.test.ts › hooks de git en Node › git lanza un hook cuya primera línea es #!/usr/bin/env node` | si se rompe, el pre-commit no corre y los commits en rojo pasan |
| Integración | la sesión avisa si los hooks de git no están activos | Arnés | `kit/kit-session-source.slow.test.ts › Hook SessionStart: hooks de git › sin core.hooksPath avisa aunque la sesión salga del script, y sale con 0` | ticket del patch 0167 §1: sin `core.hooksPath` el pre-commit no corre |
| Integración | el detector de tests sin `env` caza la llamada | Arnés | `kit/git-env.slow.test.ts › Los tests que llaman a git limpian las variables de git › señala un test con %s sin env` | sin él, la fila de `git-env` pasa aunque el detector no vea nada |
| Integración | un sujeto no mata los procesos de Node de la máquina | A | `kit/deny-kill.slow.test.ts › deny-kill.mjs › deniega %s` | si se rompe, un sujeto mata las sesiones y servidores del dev |
| Integración | el workspace no pisa su `.gitignore` | A | `tasks/repo.slow.test.ts › El workspace no pisa su .gitignore › keeps an existing .temp/sdd/.gitignore` | si se rompe, se pierde un `.gitignore` escrito a mano |
| Integración | el workspace no entra en un `git add -A` | A | `tasks/workspace.slow.test.ts › sdd workspace (test-sdd-workspace.sh) › creates a self-ignoring .gitignore and keeps the workspace out of git add -A` | si se rompe, briefs y diffs temporales se commitean |
| Integración | la migración v3.0.1 no rompe un `.md` que no es UTF-8 | A | `kit/migration-v3-0-1.slow.test.ts › migración v3.0.1: los dos comandos de v3.0.1.md › deja intacto un .md que no es UTF-8` | si se rompe, un proyecto que migra pierde el contenido de ese fichero |
| Integración | el hook SessionStart del repo está registrado | Arnés | `kit/kit-session-source.slow.test.ts › .claude/settings.json › registra un hook SessionStart que ejecuta kit-session-source.mjs con node` | sin registro, el aviso de `core.hooksPath` no sale y nada lo dice |
| Integración | git ejecuta el `pre-merge-commit` | Arnés | `kit/hooks.slow.test.ts › .githooks/pre-merge-commit › es ejecutable en git` | sin el bit de ejecución, en Linux y macOS un merge sin conflictos entra sin gate |
| Integración | el escaneo de privacidad mira las salidas de los sujetos | Arnés | `kit/subject-output-privacy.slow.test.ts › La evidencia de los sujetos no lleva el home de la máquina › revisa también las salidas de las baterías, de las pasadas de fix y de las campañas` | sin él, las filas de privacidad de la evidencia pasan sin mirar nada |
| Integración | el `user.name` se lee bien aunque lleve tildes | Arnés | `kit/subject-output-privacy.slow.test.ts › La evidencia de los sujetos no lleva el home de la máquina › lee el user.name de git en UTF-8 aunque la consola no lo sea (ticket de la feature 0099 §1)` | ticket de la feature 0099 §1: un nombre mal leído hace pasar en vacío la fila del `user.name` |
| Integración | `run('git', …)` no hereda el entorno de git | Arnés | `kit/git-env.slow.test.ts › git() de cli/src/git › run() sin env no hereda las variables de git: run('git', …) cumple la regla por su default` | el detector de `git-env` no mira `run()`: si se rompe, un test dentro del pre-commit escribe en el repo real |
| Integración | publicar el roadmap no pisa un `develop` con cambios | A | `roadmap/publish.slow.test.ts › sdd roadmap publish › refuses a dirty target` | si se rompe, la publicación pisa una edición sin commitear del checkout de `develop` |
| Integración | la migración v3.0.1 no borra un fichero ignorado | A | `kit/migration-v3-0-1.slow.test.ts › migración v3.0.1: los dos comandos de v3.0.1.md › con un fichero ignorado en specs/ no mueve nada y lo nombra` | si se rompe, se borra un fichero que git no puede recuperar |
| Integración | la evidencia no lleva el usuario de la máquina | A | `kit/subject-output-privacy.slow.test.ts › La evidencia de los sujetos no lleva el home de la máquina › ni el usuario de esta máquina suelto (ls -l)` | si se rompe, el usuario del sistema se publica en el repo |
| Integración | una carpeta movida de `specs/` a `changes/` conserva su release | A | `estimation/releases.slow.test.ts › sdd estimation log: release por el tag en git › a folder moved from specs/ to changes/ after a tag keeps its release` | la Confirmación de la ADR 0036 lo pide: si se rompe, el estimation-log atribuye el cierre a otra release |

   Las 38 filas, contrastadas con `vitest list` pasando `readListIds` sobre esta spec, casan todas (las 29 primeras, antes de la revisión final: 28, y la de rutas de usuario tras la decisión 4).
3. Se borran los 513 tests restantes de los 551 `ya-en-base:`. Un fichero sin tests que se queden se borra entero. Sus helpers y fixtures salen si un listado mecánico de los `.ts` no test de `cli/test/` sin ningún importador los da (script del scratchpad; su salida va al walkthrough). Los 522 ids borrados quedan en `pruned-tests.md` de esta carpeta, para auditarlos.
4. El título del test de rutas de usuario cambia de `(red|green|refactor)` a `(red, green o refactor)`: el lector de la lista corta las celdas por `|` (`dataRows` de `tests/critical-path/check.ts`), y con el título de hoy la fila no se puede escribir. Con el título cambiado, el check lo da `fuera:` (salida 1) hasta que su fila esté en la lista: el dev-lead pega las filas en la rama antes del primer push, porque la CI de la rama corre `kit:critical-path`. Hasta entonces, la comprobación va con las filas pegadas sin commitear en `critical-path.md` y se quitan con un Edit inverso.
5. `kit/manifests.slow.test.ts`: `vitest list` no lista sus tres `claude plugin validate` (medido: `MISS` al contrastar), solo `ejecutable de claude`, que se borra. El bloque `claude plugin validate` se queda tal cual, invisible para el check, y no se propone fila. `architecture.md:110` lo nombra y sigue cierto.
6. Referencias a ficheros borrados fuera de evidencia, tickets, ADR y `CHANGELOG.md` (historia, no se tocan):
   - `operations.md:12`: sale la frase «Lo hace `withPath` de `cli/test/merge/intersection.slow.test.ts`.»: `withPath` solo vive en ese fichero (`git grep withPath -- cli/test`), y la regla de `MSYSTEM` se queda.
   - `operations.md:19`: «los que ya estaban los poda la 0385» pasa a «los que ya estaban los podó la 0385».
   - `debt.md:66` (`merge/histogram.slow.test.ts` rojo con git viejo): queda sin objeto al borrar el test; la fila se quita en esta rama.
   - El resto: `git grep` de cada fichero y título borrado en `.docs/` (sin `changes/` ni `field-reports/`), `tests/`, `README.md` y `CLAUDE.md`. Una fila de `debt.md` cuyo objeto es el propio test se quita; una que cita un test como ejemplo de un fallo sigue siendo cierta sobre el fallo y se queda.
   - `tests/batteries/sdd-propose/battery.md:284` cita `worktrees-setup.slow.test.ts` como el RED del patch 0253: es evidencia de un hecho pasado y se queda.
7. Medida: `moon run cli:test-slow --force` y `moon run cli:test-min --force`, una detrás de otra en esta máquina, antes y después. Antes: `cli:test-slow` 628 s (56 ficheros, 635 tests ejecutados, en verde); `cli:test-min` 651 s (153 ficheros, 3.376 tests, 1 rojo: `merge/cleanup.slow.test.ts › limpieza en un --sync sin commits propios › con fast-forward…`, un `git push` del fixture que falla con «nonexistent object»; el test se borra en esta poda). Después: lo rellena el walkthrough, con la misma orden. Una sola medida por lado: la diferencia vale si supera el ruido entre corridas, que el walkthrough dice.
8. Repaso de coherencia: `sdd spec retired` → «nombrados todos los aciertos (literales: 4, filas: 4)», salida 0; `sdd capability merge` sobre una copia de `.docs/sdd` → «Sin delta que fusionar», salida 0. La cuenta «ningún `ya-en-base:`» queda `sin medir` hasta borrar: el check solo la da con un commit propio en la rama.
9. La rama `feature/0385-prune-slow-tests` y la carpeta `feature-` se quedan aunque la fila decía patch: el dev-lead eligió lite.

- Política de modelos (solo en `delegate`): un revisor de la spec, sonnet + medium · ejes de la revisión final: Spec opus+high, Código sonnet+high, sin Arquitectura · sin sujetos · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Rechazado** — Crítico: los ids con `%s` no casan porque `vitest list` expandiría el nombre → medido: `vitest list` da `deny-kill.mjs > deniega %s` sin expandir (lo expandido es lo que casa con `-t`, `namePattern`), y las dos filas salen `OK` al contrastar.
- **Aceptado** — ninguna comprobación contrasta las filas con `vitest list` → hecho ahora, nota bajo la tabla de la decisión 2; la fila de `manifests` salió `MISS` y se quita (decisión 5).
- **Aceptado** — el check no lee una copia de la lista → decisión 4: filas pegadas sin commitear y Edit inverso.
- **Aceptado** — el título cambiado da `fuera:` hasta pegar las filas → decisión 4: el dev-lead pega antes del primer push.
- **Aceptado** — el cambio de título no estaba en el Scope → añadido.
- **Aceptado** — faltan referencias (`operations.md:19`, filas de `debt.md`) → decisión 6.
- **Aceptado** — los helpers muertos se decidían a ojo → listado mecánico de la decisión 3.
- **Aceptado** — los 522 ids borrados no quedaban registrados → `pruned-tests.md` (decisión 3).
- **Aceptado** — no había sitio para el «después» ni aviso de ruido → decisión 7.
- **Aceptado** — evidencia incompleta en la fila del nombre de git y B sin justificar en el registro del guard → evidencia completa; el registro pasa a Arnés; las dos de B citan las tres roturas de `operations.md`.

### Decisiones tomadas con el dev-lead

- Carril lite en vez de patch, y las altas a la lista las ve el dev-lead en la aprobación — «1» (2026-12-01).
- El criterio de «se queda» de la decisión 1 — «si» (2026-12-01).
- Solo frenar en la 0354 y podar aparte — fila 0385 (2026-11-30).

## Intent

Cada cierre del kit avisa hoy de 551 `ya-en-base:` (`moon run kit:critical-path`), y `cli:test-slow` tarda 628 s con 635 tests porque los tests lentos de cada feature se quedaron en la base. La regla de la 0349 dice que en la base solo quedan los del camino crítico; la 0354 frenó el crecimiento y deja la poda a esta fila. Éxito: `kit:critical-path` no lista ningún `ya-en-base:`, las dos suites bajan en verde y la spec trae su tiempo antes y después. Fracaso aunque funcione: borrar un test que protegía trabajo, datos, la privacidad o el arnés sin proponerlo como fila, o dejar helpers y fixtures muertos.

## Scope

- Entra: los `*.slow.test.ts` de `cli/test/`; sus helpers y fixtures que queden sin uso; el título de un test (decisión 4); las filas propuestas para `critical-path.md`; `pruned-tests.md`; las referencias de la decisión 6.
- No entra: pasar tests lentos a la suite rápida; los tests de `cli:test` y `kit:test-headless`; cambiar `tests/critical-path/check.ts`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| 513 tests lentos y los ficheros que quedan vacíos | `cli/test/**/*.slow.test.ts` | decisión 3 |
| `merge/intersection.slow.test.ts` | `operations.md:12` | decisión 6 |
| `merge/histogram.slow.test.ts` | `debt.md:66` | decisión 6 |
| `kit/worktrees-setup.slow.test.ts` | `tests/batteries/sdd-propose/battery.md:284` | decisión 6, se queda como evidencia |
| `estimation/releases.slow.test.ts` | ADR 0036 | se queda: las ADR son inmutables |

- Filas que implementa: 0385 → `ROADMAP.md` (la fila, al cerrar, como manda `sdd-archive`).

## Approach

- A. Borrar todo lo que no está en la lista, sin altas — el cambio más corto, pero se pierden los únicos tests de rollbacks del hotfix, de la privacidad de la evidencia y de los guards.
- B. Revisar fichero a fichero con el criterio de la decisión 1 y proponer altas — más lectura, deja el camino crítico completo.
- C. Pasar a la suite rápida lo que no lanza procesos — reescribe tests; no es lo que pide la fila.
- Elegido: B — lo eligió el dev-lead: «1» y «si».

El borrado va por fichero: los ficheros sin altas se borran enteros; en los que tienen filas, se quitan los `it` sobrantes y lo que solo usaban ellos (imports, helpers locales, `describe` vacíos). Después, `git grep` de cada helper compartido de `cli/test/` para borrar el que nadie importa.

## Dónde se prueba

- Ningún `ya-en-base:`: `node tests/critical-path/check.ts` sobre la rama con un commit propio y las filas pegadas (decisión 4). Sale con 0 y sin `ya-en-base:`, `fuera:` ni `fila-sin-test:`.
- Lo que queda pasa: `moon run cli:test-slow --force` y `moon run cli:test-min --force` en verde, con su tiempo antes y después.
- Ningún import roto ni helper muerto: `moon run cli:typecheck` en verde y el listado mecánico de la decisión 3 vacío.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 1h
- Estimación de implementación: 2h
- Base de la estimación: 55 ficheros, la mayoría borrados enteros; los 21 con filas piden quitar `it` y helpers a mano. Mediana de infra/tooling 0,5 h (94 cierres); la 0354, 3 h. Las dos suites suman unos 20 min por medida.
- Confianza: media

## Enmiendas

- 2026-12-01 — Decisión 2: se recuperan 9 tests podados y entran 9 filas más (de 29 a 38), por la revisión final: 5 de arnés (registro del hook SessionStart, `pre-merge-commit` ejecutable, alcance del escaneo de la evidencia, lectura en UTF-8 del `user.name`, `run()` sin `env`), 3 de pérdida de datos o privacidad (`roadmap publish` con el destino sucio, migración con un fichero ignorado en `specs/`, usuario de la máquina suelto) y el de la Confirmación de la ADR 0036 (carpeta movida de `specs/` a `changes/`) — el criterio de la decisión 1 los pedía y la poda los quitó — aprobada: «1» (2026-12-01)

- 2026-12-01 — Scope: entra renombrar `testFiles` a `tsFilesUnder` en `kit/git-env.slow.test.ts`, el fichero de la fila de `git-env` que ya está en la lista — `vitest list` tomaba la llamada `testFiles(testDir)` de la línea 78 por un test llamado `testDir` y lo daba `ya-en-base:` (ya lo daba antes de esta rama: está en `pruned-tests.md`); sin el cambio, el criterio de hecho no se cumple. No cambia lo que comprueba el test — aprobada: «1» (2026-12-01)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-01 | aprobada (opción «Apruebo») |
