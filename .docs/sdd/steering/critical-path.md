# Camino crítico — sdd-kit

| Nivel | Camino | Crit. | Test | Evidencia |
| --- | --- | --- | --- | --- |
| Integración | un cierre con la verificación en rojo no llega a develop | A | `merge/failures.slow.test.ts › un merge del cierre que falla deja la rama destino como estaba › con la verificación en rojo no fusiona, no empuja y limpia` | si se rompe, un rojo entra en develop y en el remoto |
| Integración | un push rechazado deja develop como estaba | A | `merge/failures.slow.test.ts › un merge del cierre que falla deja la rama destino como estaba › con el push rechazado devuelve develop a su commit y limpia` | si se rompe, develop local queda con un merge que el remoto no tiene |
| Integración | el cierre no pisa los cambios sin commitear de develop | A | `merge/failures.slow.test.ts › rama destino sacada y política de merge › con develop sacada y con cambios falla con la lista y no la toca` | si se rompe, se pierde trabajo sin commitear del checkout de develop |
| Integración | dos cierres a la vez se turnan | A | `merge/lock-and-base.slow.test.ts › el merge del cierre espera su turno › el segundo proceso espera, dice quién tiene el cerrojo y fusiona sobre lo que dejó el primero` | si se rompe, un merge pisa al otro |
| Integración | el cierre integra lo que ya tiene el remoto | A | `merge/lock-and-base.slow.test.ts › el merge del cierre parte de la rama destino publicada › integra los commits del remoto antes de fusionar la feature` | si se rompe, el push reescribe o rechaza commits de otras ramas |
| Integración | dos ramas que añaden filas a los registros conservan las dos | A | `merge/lock-and-base.slow.test.ts › el merge del cierre parte de la rama destino publicada › une las filas y líneas que dos ramas añaden a los registros` | si se rompe, se pierden filas del roadmap, la deuda o el estimation-log |
| Integración | dos filas distintas con el mismo ítem no se funden | A | `merge/registries.slow.test.ts › los registros se unen por id › debt.md: dos filas distintas con el mismo ítem se quedan y se avisan` | si se rompe, una fila de deuda desaparece en silencio |
| Integración | el sync se queda con lo de los dos lados | A | `merge/sync.slow.test.ts › sdd merge --sync › integra la base y se queda con los dos requisitos de la capacidad y las dos filas` | si se rompe, el sync pierde requisitos de `capabilities/` o filas |
| Integración | el sync no toca una rama con cambios sin commitear | A | `merge/sync.slow.test.ts › sdd merge --sync › con cambios sin commitear no toca nada` | si se rompe, se pierde trabajo sin commitear de la rama |
| Integración | un commit de limpieza que falla deshace el merge | A | `merge/cleanup.slow.test.ts › tras fusionar, las filas repetidas de los registros se limpian › si el commit de limpieza falla, el merge se deshace` | si se rompe, develop queda con un merge a medias |
| Integración | un conflicto al reintegrar en el reintento no publica | A | `merge/push-retry.slow.test.ts › el push del cierre reintenta si la rama destino avanzó › un conflicto al reintegrar deja la rama destino como estaba` | si se rompe, develop queda en conflicto o se publica a medias |
| Integración | con develop moviéndose, tres intentos y nada tocado | A | `merge/outside-lock.slow.test.ts › la verificación del merge corre fuera del cerrojo de merge › tras tres intentos con develop cambiando falla y deja las dos ramas como estaban` | si se rompe, el cierre deja la rama o develop a medias |
| Integración | dos cierres que se cruzan verifican lo que se cruza | A | `merge/outside-lock.slow.test.ts › dos cierres a la vez no se esperan con un cerrojo cogido › el segundo fusiona mientras el primero verifica, y el primero verifica de nuevo lo que se cruza` | si se rompe, entra en develop una combinación que nadie verificó |
| Integración | una rama con un id que develop ya usa no se fusiona | A | `merge/destination.slow.test.ts › el merge para si la rama trae un id o un número de ADR que el destino ya usa › --check para con una carpeta de cambio cuyo id ya usa develop, sin tocar nada` | si se rompe, dos features con el mismo id en `changes/` |
| Integración | el merge no se salta la suite si cambió código | A | `merge/verified-at.slow.test.ts › la suite no se repite si desde el commit verificado solo cambian docs › verifica si desde el sha cambió código de la base` | si se rompe, entra código sin verificar con `--verified-at` |
| Integración | dos worktrees que reservan a la vez reciben ids distintos | A | `ids/reserve.slow.test.ts › id next --reserve with worktrees and processes › gives distinct ids to two processes of two worktrees reserving at once` | si se rompe, dos features con el mismo id |
| Integración | un id que otro clon publicó se renumera | A | `ids/claim.slow.test.ts › sdd id claim renumera si otro publicó el id › renumbers when another clone published the id` | si se rompe, dos features con el mismo id entre clones |
| Integración | un claim con conflicto deja todo como estaba | A | `ids/claim.slow.test.ts › sdd id claim con el push rechazado › rolls back on a merge conflict` | si se rompe, develop queda en conflicto tras un claim |
| Integración | publicar el roadmap no pisa un cambio de develop | A | `roadmap/publish.slow.test.ts › sdd roadmap publish › refuses when develop changed the file since the base` | si se rompe, una publicación borra filas que develop añadió; en la 0354 paró una publicación real |
| Integración | un commit fallido al publicar conserva la edición | A | `roadmap/publish-failures.slow.test.ts › sdd roadmap publish failures › keeps the edit when the commit fails in the checkout where develop is checked out` | `field-reports/20261125-181018-patch-0364-publish-from-integration-checkout.md`: el rollback borraba la edición del usuario |
| Integración | un commit fallido al publicar no deja develop a medias | A | `roadmap/publish-failures.slow.test.ts › sdd roadmap publish failures › rolls back the target when the commit fails` | si se rompe, develop queda con un fichero a medias |
| Integración | un build que falla no toca `dist/` | A | `kit/dist.slow.test.ts › build de dist/ con git › leaves dist untouched when the build fails` | `dist/` es lo que carga el plugin: si se rompe, el kit instalado queda a medias |
| Integración | la CLI se niega a arrancar con un Node viejo | A | `cli.slow.test.ts › bin/sdd.js › bin exits 2 on old node without loading src` | si se rompe, la CLI falla con un error de sintaxis en vez de decir qué Node falta |
| Integración | un hook no reinicializa el repo común | A | `kit/hooks.slow.test.ts › .githooks/pre-commit y el entorno de git › un gate cuyo hijo hace git init sin limpiar el entorno no toca el repo común` | `field-reports/20261102-194351-patch-0293-precommit-clean-git-env.md`: un `git init` heredado dejaba el repo común con `core.bare = true` |
| Integración | un gate en rojo bloquea el commit | Arnés | `kit/hooks.slow.test.ts › .githooks/pre-commit y el entorno de git › un gate en rojo sigue bloqueando el commit` | sin él, un pre-commit roto deja pasar commits en rojo sin que nada lo diga |
| Integración | un merge sin conflictos también pasa el gate | Arnés | `kit/hooks.slow.test.ts › .githooks/pre-merge-commit › existe, porque git no ejecuta pre-commit en un merge sin conflictos` | sin él, un merge sin conflictos entra sin gate |
| Integración | los tests que llaman a git limpian su entorno | Arnés | `kit/git-env.slow.test.ts › Los tests que llaman a git limpian las variables de git › cada cli/test/**/*.ts que llama a git pasa un env` | cazó el `critical-path.test.ts` de la 0354 (commit `ab8fb6dff`); sin él, un test dentro del pre-commit escribe en el repo real |
| Integración | la CLI llama a git sin heredar su entorno | Arnés | `kit/git-env.slow.test.ts › git() de cli/src/git › git() de cli/src/git no hereda las variables de git` | `field-reports/20261102-175500-feature-0192-phase-timing-breakdown.md` |

## Candidatas C (elige el dev-lead)

Caminos felices sin evidencia de rotura; ninguno entra sin tu elección:

- `merge/failures.slow.test.ts › el push del cierre publica la rama destino › con --push fusiona --no-ff con el título acordado y deja local y remoto iguales` — el cierre normal.
- `merge/sync.slow.test.ts › sdd merge --sync › sin avance de la base no hace nada`
- `ids/claim.slow.test.ts › sdd id claim publica la reserva › publishes the reservation`
- `roadmap/publish.slow.test.ts › sdd roadmap publish › publishes into the worktree where develop is checked out`
- `kit/worktrees-setup.slow.test.ts › sdd-worktrees, Step 2: el gestor de Node sale del lockfile › %j → %s` — ejecuta el bloque de setup de `sdd-worktrees`; cazó un rojo en la 0312 (`field-reports/20261104-162918-feature-0312-annotate-real-copies.md`), un solo caso: no llega a B.
- `kit/migration-v3-0-1.slow.test.ts › migración v3.0.1: los dos comandos de v3.0.1.md › mueve specs/ a changes/ con renombrados y la borra` — cazó dos fallos mientras se escribía la 0348; la migración ya salió.

## Peso

28 filas, todas presentes en `vitest list slow.test` (comprobado con `readListIds` y `readVitestList` del check). En la pasada del 2026-11-30, esos 28 tests suman 353 s de los 4.162 s de CPU de `cli:test-slow` (8,5 %); sus 17 ficheros enteros, 2.462 s. Es lo que quedaría tras la poda de la 0385 si se borra test a test, y menos si se borran ficheros enteros.
