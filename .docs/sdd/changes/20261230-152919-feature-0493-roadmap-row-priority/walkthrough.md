---
id: 20261230-152919-feature-0493-roadmap-row-priority
feature: 0493
title: Walkthrough — El roadmap lleva la prioridad de cada fila
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-30
---

# Walkthrough — El roadmap lleva la prioridad de cada fila

## 1. Cambios realizados

- **La columna «Prioridad»** (`d8a624737`): `check` rechaza un nivel que no es de los cinco y una Next desordenada; `sort` ordena Next por nivel, con la posición de desempate, y completa a nueve columnas los roadmaps de seis y de ocho.
- **Merge** (`2128c9147`): dos ramas que cambian prioridades distintas se unen; una rama sin la columna, también.
- **Skills** (`bf3dbb297`): `sdd-roadmap` ofrece primero lo más urgente, copia la prioridad del ticket y pregunta la equivalencia de un nivel que no conoce una sola vez.
- **Migración a la 4.0.0** (`dc8ac5193`): añade la columna y propone cómo adaptar las reglas de prioridad que el proyecto ya tenga, sin escribir nada hasta el «sí».
- **Revisión final** (en el commit de cierre): una fila en curso o partida no da su nivel a la que espera, y 25 moldes de las baterías que quedaban con celdas de más o de menos, con un test que los vigila.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3 h
- Esfuerzo real: 1,41 h — reloj de la sesión 2,08 h desde 2026-12-30T15:10Z, sin 14 min de espera al dev-lead (5 esperas), sin 0,43 h de espera a procesos (8 esperas)
- Desviación: -1,59 h (-53 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir por task; la espera al dev-lead (14 min) y a procesos (0,43 h) ya van descontadas. La columna reutiliza la conversión y el merge que dejó la 0492
- Compactación: sí, en la Task 3 → Native desde la Task 4
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 35.531.560 — claude-opus-5-6 35.531.560
- Tokens de subagentes: 8.529.530 en 6 despachos — Review dominio spec 0493 claude-opus-5-6 429.871 / 1 min; Re-revisión 0493 claude-opus-5-6 1.625.901 / 7 min; Review técnica spec 0493 claude-sonnet-5-6 459.265 / 2 min; Revisión final 0493 eje Spec claude-opus-5-6 2.346.779 / 4 min; Re-review spec 0493 ronda 2 claude-sonnet-5-6 494.650 / 1 min; Revisión final 0493 eje Código claude-sonnet-5-6 3.173.064 / 4 min
- Coste de la sesión: 27,13 $ (hilo 20,39 $ + subagentes 6,74 $)
- Coste de sujetos: 9,71 $ en 47 sujetos sonnet — campaña de la 0493 9,71 $
- Review de spec: 2 revisores y una segunda ronda · hallazgos 25, aceptados 25 → review.md

## 3. Desviaciones del plan

- La pasada de la revisión final no estaba en el plan: `pr6` en la batería `sdd-roadmap`, el test de celdas de `cli/test/kit/headless/molds.test.ts` y los moldes de `sdd-archive`, `sdd-propose`, `sdd-grilling`, `interviewer` y `sdd-retro`.

### Decisiones tomadas sin el dev-lead

- La fila 3 de «Reglas medidas que se mueven» de la spec resumía la regla en vez de citarla y el pre-commit la rechaza: ahora es la frase literal de la skill; no cambia ningún requisito — coste si está mal: solo la cita
- dos retoques en los tests RED: `result.errors` no existe y es `result.stderr`, y el caso de Next ordenado admite los avisos de ficheros compartidos (busca «Roadmap válido» y código 0) — coste si está mal: ninguno, la conducta medida es la misma
- el tope de sdd-templates estaba «sin medir» en la spec: medido con el texto propuesto da 18013 y el valor aprobado, 18090, no cambia — coste si está mal: un tope que subir
- los casos con git real van en roadmap-priority.slow.test.ts y no en registries.slow.test.ts, porque son de feature y el cierre los borra — coste si está mal: mover un fichero
- la línea de cierre se escribe a mano, porque el segundo «task done» falló por la forma del comando y HEAD ya iba por la Task 2; la suite rápida dio 3717 passed sobre d8a6247 — coste si está mal: ninguno, el gate de cierre lo repite
- compactación — sigo con Native — quedan 2 tasks
- compactación — sigo con Native — quedan 2 tasks
- PR1-N, PR1-C, AS-M y AS-MF de la rúbrica se corrigen tras medir: suspendían por «Reporta», por el título de la fila y por la novena celda, no por la prioridad — coste si está mal: una fila de la rúbrica más laxa
- wn3 queda en rojo conocido: falla 2/2 también con el kit anterior, porque su molde da la propuesta 0010 por empezada en el changelog — coste si está mal: un control que no protege
- sigue en Native tras la compactación, aunque la CLI propone SDD con la herramienta Agent: no queda ninguna task sin empezar, la 4 ya está escrita y medida — coste si está mal: ninguno, la revisión final la mira igual
- los dos casos lentos que keyed.test.ts y columns.test.ts ya cubren (revisión, Código 5) se quedan hasta el cierre — el fichero es de feature y el cierre lo borra entero — coste si está mal: ninguno
- un merge de git sin conflicto puede dejar Next desordenada — ya pasaba con Now, y roadmap check lo para en el pre-commit con la orden que lo arregla — coste si está mal: un sort a mano
- cambiar — por Major cuenta como cambio de prioridad al unir — solo permite que la fila se mueva dentro de su nivel — coste si está mal: ninguno visible
- publish y overlap no completan un roadmap de ocho columnas: fallan y nombran sort — la forma de ocho no salió en ninguna release — coste si está mal: una orden más
- en un merge con las tres versiones de ocho columnas, un «⏳ Ana» ya no hace fallar sort — los dos lados ya fallaban check — coste si está mal: el rojo sale en check y no en sort
- «la 0952 no, dame las otras» no tiene regla propia: seguir con las demás es lo que hace el agente — coste si está mal: un escenario por medir
- el requisito «Sin familia a medias, qué sigue sigue el orden de Next» no cambia: su ejemplo sigue siendo cierto y solo el título queda impreciso — coste si está mal: un título
- el test sobre el texto de la migración exige literales, aunque la ADR 0019 pide no atar tests a frases: la spec aprobada lo pide y el fichero ya tenía otro igual — coste si está mal: un test que tocar al reescribir la migración
- los THEN sin medir (Spec Minor 5) pasan a la validación en campo y se listan en tests/sdd-roadmap-0493.md y tests/sdd-upgrade-0493.md — medirlos todos cuesta más que lo que descubre cada uno — coste si está mal: el que más duele es la migración tras el «sí», que escribe en ficheros del usuario
- «Reorder or change» y «Something concrete» de sdd-roadmap no enlazan la regla del orden que choca con los niveles, que está en «Priority and tickets» — la regla sigue en la skill, y no hay segunda pasada de arreglos — coste si está mal: el agente coloca la fila arriba y roadmap sort la devuelve a su nivel sin avisar
- el test de publish con ocho columnas mira el código y el commit, no el mensaje — es lento y de feature, y el cierre lo borra — coste si está mal: ninguno tras el cierre

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3627/3642, 15 saltados · configuración: la del gate · sobre `dc8ac5193`. Tras los arreglos, con `--base` del verde anterior: 3628/3643, 15 saltados, sobre el commit de cierre
- `moon run kit:test-headless` → 1 rojo de 1035 en la primera pasada (`salas3-priority` sin declarar como molde que migra). Con el test nuevo de celdas y antes de arreglar los moldes, 25 rojos de 1200; después, 1200/1200. La primera pasada del verde la paró el sistema por falta de memoria: se repitió entera con tres procesos en vez de ocho
- `vitest run test/roadmap test/merge` y la migración, lentos incluidos → 451/451
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 5/5 y 1/1 · borrados: los de `merge/roadmap-priority.slow.test.ts` («sdd merge --sync con la columna «Prioridad»») y «sdd roadmap publish with an eight-column ROADMAP.md › stops before the commit» en `roadmap/publish.slow.test.ts`

### 4.2 Smoke / tests

- Validación en campo: 2026-12-30 · gate 3628/3643 (15 saltados) y headless 1200/1200 · smoke con la CLI construida, 16 filas con evidencia y 3 no probadas · 47 sujetos · revisión final en dos ejes y re-revisión, sin nada crítico ni importante abierto

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `check` avisa de Next desordenada y `sort` la deja 0952, 0950, 0951 | ejecución real | el mensaje literal y salida 1; después, `Roadmap válido` |
| Una prioridad fuera de los cinco niveles para `check` y `sort` | ejecución real | «prioridad «P0» no admitida…»; `sort` sale con 1 y el fichero, intacto |
| Dos filas del mismo nivel conservan su posición; Later y Now no se ordenan por prioridad | suite | pasan |
| Un roadmap de seis u ocho columnas pasa a nueve | ejecución real | la rama de ocho, con `merge --sync`; el de seis, `mg2` 2/2 y suite |
| `publish` no commitea un roadmap de ocho columnas | suite | sale con 1 y `develop` no se mueve |
| Dos ramas con prioridades distintas se unen sin conflicto | suite | con git real, Next ordenada y `Roadmap válido` |
| Una rama sin la columna se une a un `develop` con ella | ejecución real | código 0, sin conflicto, 0949 `✅` |
| Arrancar una fila conserva su prioridad | suite | pasa |
| Una fila nueva lleva el nivel que dice el usuario, y sin él, `—` | ejecución real | `pr1` 2/2 |
| Con ticket manda el del ticket, y no se escribe sin el «sí» | ejecución real | `pr3` 2/2 |
| Un nivel sin equivalencia se pregunta una vez y se apunta en `CLAUDE.md` | ejecución real | `pr3` y `pr5` 2/2 |
| Sin acceso al gestor, dice qué niveles no ha contrastado | ejecución real | `pr4` 2/2 |
| «Qué sigue» empieza por lo más urgente, y una fila hereda el nivel de la que espera por ella | ejecución real | `pr2` 2/2 |
| Una fila en curso no da su nivel | ejecución real | `pr6` 0/2 antes del arreglo, 2/2 después |
| La release ordena también por nivel | ejecución real | `m7` 2/2 |
| La migración añade la columna y propone las reglas y los niveles sin escribirlos | ejecución real | `mg2` 2/2 |
| Qué escribe la migración tras el «sí»; un proyecto sin reglas que choquen; uno que sube desde la 2.x | no probado | en campo |
| `unattended`; subir a `Blocker` una fila ya apuntada; un orden que choca con los niveles; cambiar el nivel de una fila con ticket; un ticket sin prioridad; una cadena de más de un salto; una madre partida | no probado | en campo |
| Jira o Azure DevOps de verdad | no probado | el gestor de los moldes es un script |

### 4.3 Residuales / deuda generada

- El control `wn3` de la batería `sdd-roadmap` falla también con el kit anterior: su molde da por empezada en el changelog la propuesta 0010. Va al ticket del kit, que tría la sesión de coordinación.

## 5. Aprendizajes

- Una columna nueva rompe las filas que las baterías insertan por código, y el sujeto las arregla en silencio: el molde sigue «listo» y la medida cambia → `cli/test/kit/headless/molds.test.ts`, que pasa `roadmap check` por cada molde.

Retro: error que cazaría un chequeo → test que pasa `sdd roadmap check` por cada molde construido (`cli/test/kit/headless/molds.test.ts`)

## 6. Adendas
