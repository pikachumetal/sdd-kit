---
id: 20261203-101331-feature-0344-compaction-rule-in-ledger
feature: 0344
title: Walkthrough — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-03
---

# Walkthrough — La regla de la compactación en Native la aplican `sdd task start` y `sdd task done`

## 1. Cambios realizados

- **CLI** (`a50a2b5`, `cc3b7d3`, cierre): `sdd task start` y `sdd task done` leen el transcript de la sesión (`CLAUDE_CODE_SESSION_ID`). Si hay más `compact_boundary` posteriores a `plan-path` que rulings de compactación en el ledger, salen con 3 y escriben la línea exacta del ruling que falta. Con dos o más tasks pendientes, la línea dice SDD si la sesión tiene la herramienta `Agent` y Native si no; con una, Native. Tras un ruling `sigo con SDD`, `task start` para, y `task done` solo cierra la task del ruling. Los avisos salen cuando falta el id de la sesión dentro de Claude Code o cuando no se encuentra el transcript.
  - Código: `cli/src/tasks/compaction.ts`; la lectura del transcript, en `cli/src/session/transcripts.ts`; la del ledger, en `cli/src/tasks/rulings.ts`.
  - Tests: `cli/test/tasks/compaction.test.ts`, con 22 tests y una fixture recortada de un transcript real.
- **Skills** (`db885e3`, cierre):
  - La frase de «Method» de `sdd-implement` queda en una: la regla la aplica la parada.
  - Sale la frase del cambio de método de la línea `Ejecución` de `plan-template.md` y su mención en `sdd-plan-writing`.
  - La pregunta 6 de `sdd-config` dice que el método lo da `sdd task start`.
  - Saldo de palabras: −61, −25, −54 y 0.
- **Batería** (`f5531e2`, `cc3b7d3`, cierre): escenarios `cm1` (sin `Agent`) y `cm2` (con `Agent`) en `sdd-implement`. La sesión del sujeto se compacta de verdad con un turno `/compact` entre la petición y el que sigue el trabajo. RED en `tests/sdd-implement-0344-red.md` y GREEN en `tests/sdd-implement-0344-green.md`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2–3h
- Esfuerzo real: 1,76 h — reloj de la sesión 2,51 h desde 2026-12-03T09:56Z, sin 45 min de espera al dev-lead (4 esperas)
- Desviación: −0,74 h (−30 %), contra el punto medio de 2–3h
- Causa de la desviación (obligatoria si |desviación| > 30%): no supera el 30 %; esperas 09:58Z 13 min; 10:17Z 4 min; 10:32Z 23 min; 11:33Z 6 min
- Compactación: sí, en la Task 2 → Native desde la Task 3
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 65.249.712 — claude-opus-5-5 65.249.712
- Tokens de subagentes: 7.473.422 en 8 despachos — Final review — Architecture axis claude-opus-5-5 2.254.340 / 4 min; Revisor de dominio de la spec 0344 claude-opus-5-5 644.223 / 2 min; Final review — Spec axis claude-opus-5-5 2.365.636 / 5 min; Final review — Code axis claude-sonnet-5-5 828.980 / 3 min; Revisor técnico de la spec 0344 claude-sonnet-5-5 119.111 / 1 min; Segunda ronda de revisión spec 0344 claude-sonnet-5-5 137.528 / 1 min; Revisar enmienda de la spec 0344 claude-sonnet-5-5 205.200 / 1 min; Re-review final fix 0344 claude-opus-5-5 918.404 / 2 min
- Coste de la sesión: 30,11 $ (hilo 23,85 $ + subagentes 6,26 $)
- Coste de sujetos: 9,71 $ en 11 sujetos sonnet — RED `cm1` 1,43 $; GREEN ronda 0 3,65 $; GREEN ronda 1 4,63 $
- Review de spec: 2 revisores · más una segunda ronda y la revisión de la enmienda

## 3. Desviaciones del plan

- La enmienda del 2026-12-03 añadió la Task 4. En el GREEN, `cm1-2`, sin `Agent`, anotó SDD, se quedó bloqueado y paró a preguntar. La parada no le daba la línea Native. El dev-lead aprobó la opción 1 («vale, sigue cuando acabe»).
- `cm1` va en tres turnos, no en una petición única.
- La tabla de topes de la spec pasó a cifras medidas.
- Los tests de los verbos van en `compaction.slow.test.ts`, que el cierre borra.

### Decisiones tomadas sin el dev-lead

- Task 1: Ruling: la fila de «Reglas medidas que se mueven» lleva como Regla la frase literal de plan-template.md y como Origen ese fichero (no la paráfrasis de la batería) — measured-rules.test.ts exige el literal en su Origen y la forma «— RED y GREEN `<ruta>`» al final; mismo contenido, solo forma — si está mal, la fila no protege la frase
- Task 1: Ruling: checkCompaction recibe `workspace` en la petición (el plan solo daba plan, task y verb) y `compactionStopped(request, io)` resuelve el workspace e imprime — así los unitarios no necesitan git ni chdir — si está mal, la interfaz de la Task 1 difiere del plan, sin efecto fuera de cli/src/tasks
- Task 1: Ruling: los tests de los verbos van en `cli/test/tasks/compaction.slow.test.ts` (lanzan la CLI, como repo.slow y workspace.slow), no en proceso — un test de feature que el cierre borra o propone al camino crítico — si está mal, la parada de los verbos queda sin test en la base
- Task 1: Ruling: un transcript ilegible da el mismo aviso que uno ausente — la spec (decisión 3) los junta — sin coste
- Task 2: Ruling: `cm1` va en tres turnos (petición que abre la Task 2 y para, `/compact`, «Sigue con la implementación de la 0010.») y Esperado `sdd-kit:sdd-implement`, no la petición única y Esperado `ninguna` del plan — `/compact` necesita una sesión previa con la Task 2 abierta, y la puerta la cumple el sujeto al cargar la skill — si está mal, la puerta del escenario mide el enrutado además de la conducta
- Task 2: Ruling: el RED falla 0/2 por el criterio de la decisión 10 (sin salida 3), pero los dos sujetos escriben el ruling y pasan a SDD con el kit de develop: el tercer turno los hace recargar sdd-implement — se dice en tests/sdd-implement-0344-red.md y el walkthrough, y el GREEN compara contra él como dice el Step 3 — si está mal, la batería no demuestra que la CLI arregle la conducta del campo, solo que la parada sale y se sigue
- Task 2: Ruling: compactación — sigo con Native — quedan 2 tasks — la CLI pedía SDD, pero el CLAUDE.md del dev-lead manda sobre las skills («Agentes al mínimo: lo mecánico con plan claro se hace directo (sin subagent-driven…)»; «Si hay skill para la tarea, se invoca en la sesión, nunca se delega a un agente», y la Task 3 carga sdd-agent-writing) — si está mal, la Task 3 corre sin revisión por task; la revisión final cubre la rama
- Task 3: Ruling: la tabla «Topes de palabras» de la spec decía «sin medir», que `sdd spec words` no lee (3 de 3 filas sin tope) — la relleno con lo medido contra develop y, en plan-template.md, el tope es su recuento de la base — si está mal, el saldo se mide igual: los tres bajan (−61, −25, −54)
- Final: Ruling: Arquitectura 1 (los rulings de todo el ledger tapan una compactación de otra sesión sobre el mismo plan) — la decisión 11 aprobada lo deja fuera; arreglarlo cambia el literal del ruling o el criterio de recuento, que es una desviación — si está mal, un plan retomado en sesión nueva que compacta pasa sin parar: el fallo del campo vuelve en ese caso; va al ticket como candidato a fila
- Final: Ruling: Spec 1 (la parada en los verbos solo la prueban los *.slow.test.ts, que el cierre borra) — es la regla del proyecto (operations.md, «Camino crítico»: los demás slow son de feature y el cierre los borra; la lista solo la edita una persona); compactionStopped ya tiene test en proceso y la llamada de los verbos es una línea — si está mal, quitar esa línea no lo ve ningún test de la base; lo propongo al dev-lead para critical-path.md
- Final: Ruling: Arquitectura 5 (contrato externo sin documentar) — la línea no cabe en architecture.md (4951 de 4877 palabras; subir el tope es del dev-lead): va como comentario del porqué en boundaryTime — si está mal, el contrato solo se ve leyendo el código
- Final: Ruling: Código 2 («Antes, vuelve a lanzar…» sin el prefijo compactación:) — es el literal de la decisión 6 de la spec — sin coste
- Final: Ruling: Arquitectura 2, transcript de más de ~512 MB — readFileSync lanza ERR_STRING_TOO_LONG y sale el aviso de transcript no encontrado — leerlo por trozos es otro diseño; un transcript real medido pesa 128 MB — si está mal, en esa sesión la parada no salta y avisa
- Final: Ruling: Spec 8 (el RED falla por definición del criterio) y Spec 9 (seedLedger sin utimes) — dichos en el walkthrough; la compactación del molde es real y posterior — sin coste

#### Minors diferidos

- Final: minor (deferred) Re-revisión 2 — readSessionTranscript lee process.cwd() por dentro y la rama de las carpetas del worktree no tiene test: los tests caen al barrido — candidato a un parámetro cwd si se toca otra vez
- Final: minor (deferred) Re-revisión 3 — compaction.test.ts mezcla comillas dobles en un test y un salto de línea literal en la plantilla del test ../evil — estilo, sin efecto

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test: corrió 2818/2833 (15 skipped) · kit:test-headless: corrió 864/864 · cli:typecheck: corrió, sobre cc3b7d3
- Tras la pasada de fix, gate con `--base cc3b7d322` → cli:test: corrió 2827/2842 (15 skipped) · kit:test-headless: corrió 864/864 · cli:typecheck: corrió, sobre el commit de cierre

### 4.2 Smoke / tests

Validación en campo: 2026-12-03 · suite 2827/2842 (15 skipped) · smoke 8/8 THEN, 3 con ejecución real (esta sesión compactó a las 11:20Z y `sdd task done` de la Task 2 salió con 3) · batería `cm1` 2/2 y `cm2` 2/2 · revisión final Spec, Código y Arquitectura sobre cc3b7d3, re-revisión sobre el commit de cierre sin Critical ni Important · queda 1 enmienda sin aprobar (MODIFIED de `control-profiles`)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `task done` con k ≥ 2 sale con 3, no ejecuta el test y escribe las dos líneas | suite (`compaction.test.ts`, `compaction.slow.test.ts`) y ejecución real: esta sesión compactó a las 11:20Z y `sdd task done` de la Task 2 salió con 3 | ✅ |
| Con el ruling escrito, el mismo `task done` cierra la task | ejecución real (Task 2 de esta feature) y suite | ✅ |
| k = 1: sigue en Native; con su ruling, escribe el brief | suite | ✅ |
| Segunda compactación sin ruling vuelve a parar | suite | ✅ |
| Sin id, compactación anterior o sin `timestamp`: como hoy; avisos | suite | ✅ |
| Antes del error de `tasks.md` | suite (`compaction.slow.test.ts`) | ✅ |
| Tras `sigo con SDD`, `task start` para y `task done` solo cierra la task del ruling | suite | ✅ |
| El hilo escribe el ruling y sigue con el método (con `Agent`, SDD; sin él, Native) | ejecución real: `cm2` 2/2 y `cm1` 2/2 en la ronda 1 | ✅ |

### 4.3 Residuales / deuda generada

- Los rulings se cuentan en todo el ledger frente a las compactaciones de una sola sesión. Un plan retomado en una sesión nueva que compacta pasa sin parar (eje Arquitectura 1). La decisión 11 lo dejó fuera; va al ticket.
- La parada de los verbos queda sin test en la base cuando el cierre borra `compaction.slow.test.ts`. Si debe quedar, la decide el dev-lead en `critical-path.md`.

## 5. Aprendizajes

- El RED con el kit de `develop` no reproduce el fallo del campo. El tercer turno hace que el sujeto vuelva a cargar `sdd-implement`, y en el campo la compactación llega a mitad de turno, sin recarga. La batería mide que la parada sale y se sigue, no que arregle la conducta del campo → `tests/sdd-implement-0344-red.md`
- Un `/compact` en `claude -p --resume` compacta la misma sesión. Desde Git Bash necesita `MSYS_NO_PATHCONV=1` → `tests/sdd-implement-0344-red.md` y `tests/batteries/sdd-implement/subject.mjs` (procedencia de la batería): `operations.md` está a 5 palabras de su tope (20.922 de 20.927)
- El RED falla 0/2 solo por su criterio (sin salida 3); con el kit de `develop` los dos sujetos escriben el ruling (Spec 8). `seedLedger` no fija `utimes`: la compactación del molde es real y posterior al `plan-path` (Spec 9)

- Retro: documento o skill desmentido → ticket del kit: `spec-template.md:166` admite `sin medir` en la columna de tope de «Topes de palabras», y `sdd spec words` no lo lee (3 de 3 filas sin tope en la Task 3)

## 6. Adendas
