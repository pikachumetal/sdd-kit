---
id: 20261228-102121-feature-0474-separate-process-wait-time
feature: 0474
title: La espera a un proceso en segundo plano sale aparte y no cuenta como esfuerzo
mode: lite
status: approved
created: 2026-12-28
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-28
---

# Spec — La espera a un proceso en segundo plano sale aparte del esfuerzo real

🦆 El cierre deja de contar como trabajo las horas en que la sesión solo espera a que acabe un proceso. Si el agente cierra el turno a las 17:00 con una suite en marcha y el aviso llega a las 08:00, esas 15 h salen en la misma línea como «sin 15,00 h de espera a procesos (1 espera)», y la desviación ya no las ve. Si lo que está en marcha es un subagente, el tiempo sigue siendo trabajo, porque hace la tarea que se estimó. Los cierres ya escritos se quedan como están.

Validación: agente — es una herramienta del kit sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `estimation` — la espera a un proceso en segundo plano se mide aparte y no suma en el esfuerzo real ni en los tiempos de trabajo por fase

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: contrato público (`--json` y `timing.json` ganan claves), MODIFIED y REMOVED (seis requisitos de `estimation`) · tamaño: ~120 líneas en 12 ficheros
- Siete puntos (sonnet): si «La espera a un proceso en segundo plano sale aparte» distingue bien al subagente cuando corre a la vez que un comando, y si las fases siguen sumando el reloj con `processSeconds` (señal: MODIFIED + contrato público)
- Mínimo razonable: el mismo
```

Review: 15 hallazgos en dos rondas, 15 aceptados → `review.md`

1. Enfoque: A (un tipo de tramo nuevo, junto a los de espera y hueco), frente a B (contarlo como hueco sin actividad) y C (restarlo solo al imprimir), ver Approach.
2. Un aviso es de un subagente si su `<summary>` empieza por `Agent "`. Cualquier otro cuenta como proceso, también el de una sesión cortada, porque ahí nadie trabajaba. El resumen acertó en los 971 avisos de subagente con identificador de los transcripts medidos; ninguno era de un workflow, que contaría como proceso.
3. Si llega el aviso de un proceso mientras un subagente en segundo plano sigue en marcha, esa espera es trabajo. Está en marcha desde su llamada (`Agent`, o el `SendMessage` que lo reanuda) hasta el primer aviso `Agent "` con su `<tool-use-id>`; sin ese aviso en el transcript (en primer plano, o muerto con la sesión) no cuenta como en marcha.
4. Con el turno cerrado se aparta toda la espera, sin tope. Con el turno abierto (el usuario interrumpió al agente), solo si pasa de 60 min, el mismo límite que ya usa el hueco sin actividad: por debajo no se distingue de una respuesta larga.
5. El tramo va detrás de la espera al dev-lead y antes del hueco: `, sin 15,00 h de espera a procesos (1 espera)`; con varias, `(<n> esperas)`. Sin ninguna, la línea es la de hoy.
6. «Esperas y huecos» lista también estas esperas, en orden de hora y con la marca `(proceso)`: `17:00Z 900 min (proceso)`.
7. `--json` gana `processMinutes` y `processWaits`; `timing.json` gana `processSeconds` en cada fase y en `totals`. Son claves añadidas, así que `version` sigue en 1. Los `timing.json` de antes no la llevan y se leen igual.
8. El log no gana columna: sus horas por fase y su % de ceremonia salen de agente + ejecución, y dejan de incluir esta espera en los cierres nuevos.
9. Un comando en primer plano sigue contando como trabajo, por largo que sea: el prompt habla solo de segundo plano.
10. Se tocan `phases.ts`, `timing.ts`, `measure.ts` y `timing-file.ts`, que el alcance del prompt no nombraba: sin ellos, las fases no sumarían el reloj.
11. De las cinco reglas de la capacidad cambian «Límites» y «Regla ante conflicto»; dónde viven los datos, idioma de los nombres y avisos siguen igual.
12. Las dos plantillas no se miden con sujetos: solo cambia el ejemplo de la línea, y la orden que sigue el agente («tal cual») es la misma.
- Delta probado en una copia: un requisito quitado, uno añadido y cinco sustituidos, sin rechazos.
- Política de modelos (solo en `delegate`): revisores de la spec, los que diga la propuesta de review · revisión final según `sdd-verify` · sin otros despachos en paralelo

### Decisiones tomadas con el dev-lead

- Se aparta toda espera a un proceso, sin tope; la espera a un subagente sigue siendo trabajo — «1» (2026-12-28)
- Los registros ya cerrados no se recalculan; solo cambian los cierres nuevos — «1» (2026-12-28)

## Intent

Hoy, un hueco que acaba en el aviso de una tarea en segundo plano cuenta entero como trabajo. La 1311 dio 19,09 h por una feature de unas 4 h, porque la noche acabó en un aviso; la 1009 sumó sus tandas de medida, de 25 a 60 min cada una. La desviación sale falsa (+855 %, +137 %), ensucia la calibración y obliga a escribir un ticket. Éxito: un turno cerrado a las 17:00 con un proceso en marcha y su aviso a las 08:00 da un «Esfuerzo real» sin esas 15 h, y la línea las nombra aparte. Fracaso: que una feature hecha con subagentes pierda el tiempo en que ellos trabajan, o que unas horas desaparezcan de la cifra sin que la línea lo diga.

## Scope

- Entra: el tramo nuevo en el reloj de la sesión; la línea «Esfuerzo real», «Esperas y huecos», `--json` y `timing.json`; sus tests; el literal de la línea en las plantillas de walkthrough y de patch; el párrafo «Qué cuenta el «Real»» de `steering/estimation.md`; los requisitos de `estimation`.
- No entra: `sdd session tokens` lanzado desde otra ruta (fila propia en `debt.md`); las sesiones contadas dos veces (ticket de la feature 1055, §1); recalcular cierres; los comandos en primer plano; los cuatro días sin actividad de la 0991, cuya causa no está comprobada.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| requisito «La espera a una tarea en segundo plano es trabajo» | `.docs/sdd/capabilities/estimation.md:206` · `.docs/sdd/steering/debt.md:37` · `ROADMAP.md:8` | delta, `REMOVED`; lo sustituye el `ADDED`; la fila de deuda se borra al cerrar y la del roadmap la cierra `sdd-archive` |
| «un hueco que acaba en una notificación de tarea es trabajo también con el turno abierto» | `.docs/sdd/capabilities/estimation.md:219` (requisito) | delta, `MODIFIED` |
| «con esfuerzo real 2,45 h» | `.docs/sdd/capabilities/estimation.md:213` (requisito) | delta, `MODIFIED` |
| la línea del esfuerzo real, que gana un tramo opcional | `cli/src/session/format.ts:71` · `skills/sdd-templates/templates/walkthrough-template.md:27` · `skills/sdd-templates/templates/patch-template.md:79` | Scope: cambian los tres |
| «agente + ejecución + espera + hueco» | `.docs/sdd/capabilities/estimation.md:231` (requisito) · `cli/src/session/timing.ts` · `cli/test/session/timing.test.ts:77` | delta, `MODIFIED`, y Scope |
| qué horas no cuenta el esfuerzo real | `.docs/sdd/steering/estimation.md:21` | Scope: se añade la espera a procesos |

- Qué sale o adelgaza (Art. I): sale el requisito «La espera a una tarea en segundo plano es trabajo». Las dos plantillas ganan un tramo opcional con sus propios corchetes, porque es un literal de la salida; se compensa quitando palabras de la misma línea.
- Filas que implementa: 0474 → `ROADMAP.md` y la fila de `.docs/sdd/steering/debt.md` («`sdd session tokens` cuenta como trabajo las horas en que la sesión solo espera a un proceso en segundo plano»), que se borra al cerrar.

## Approach

- A — un tipo de tramo nuevo en `clock.ts`, `processSpans`, que recorren los mismos consumidores que ya tratan la espera y el hueco. Cuesta tocar seis ficheros de `cli/src`, con pocas líneas en cada uno.
- B — meter estas esperas en los huecos sin actividad. Casi no cuesta código, pero la línea diría «sin actividad» de una suite que estaba corriendo, y no las nombraría aparte, que es lo que se pide.
- C — restarlas solo al imprimir la línea. `timing.json` seguiría contándolas como ejecución, así que agente + ejecución dejaría de dar el esfuerzo real y la desviación por fase seguiría falsa.
- Elegido: A — es el único que las nombra aparte y mantiene cuadradas las fases con la línea.

Partes que fija: al leer un aviso, `clock.ts` decide entre subagente y proceso; el del subagente sigue abriendo un tramo de ejecución, como hoy, y el del proceso abre uno de `processSpans`. `clockOf` y el reparto por fase restan ese tramo igual que el hueco.

## Dónde se prueba

- Qué espera se aparta (proceso, subagente, los dos a la vez, turno abierto, compactación, sesión cortada) y la línea impresa: `cli/test/session/clock.test.ts`, junto a los casos de hoy.
- `--json` y «Esperas y huecos»: `cli/test/session/clock.test.ts` y el fichero donde hoy se prueba esa línea.
- Reparto por fase: unitario en `cli/test/session/phases.test.ts`.
- `timing.json` dentro del margen y agente + ejecución igual al esfuerzo real: `cli/test/session/timing.test.ts`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `estimation`

#### REMOVED — La espera a una tarea en segundo plano es trabajo

- Motivo: contaba como trabajo las noches y las tandas que corren solas. Lo sustituye «La espera a un proceso en segundo plano sale aparte».

#### ADDED — La espera a un proceso en segundo plano sale aparte

- GIVEN un transcript de la rama donde el agente trabaja desde las 16:00 del 2026-10-21, cierra el turno a las 17:00 con un comando en segundo plano en marcha, su aviso (`<task-notification>` con `<summary>Background command "suite" completed (exit code 0)</summary>`) llega a las 08:00 del 2026-10-22 y el agente trabaja hasta cerrar a las 09:00
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- THEN la cuarta línea es `- Esfuerzo real: 2,00 h — reloj de la sesión 17,00 h desde 2026-10-21T16:00Z, sin 0 min de espera al dev-lead (0 esperas), sin 15,00 h de espera a procesos (1 espera)`
- AND `--json` lleva `processMinutes: 900, processWaits: 1`
- AND con el turno cerrado no hay tope: GIVEN la sesión empieza a las 09:50, el agente cierra el turno a las 10:00, el aviso de un comando llega a las 10:18 y el agente cierra a las 10:30, THEN la línea es `- Esfuerzo real: 0,37 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, sin 0 min de espera al dev-lead (0 esperas), sin 0,30 h de espera a procesos (1 espera)`
- AND la espera a un subagente es trabajo: GIVEN esa misma sesión, pero con el `<summary>` del aviso empezando por `Agent "`, THEN la línea es `- Esfuerzo real: 0,67 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, sin 0 min de espera al dev-lead (0 esperas)`
- AND un aviso cuyo `<summary>` no empieza por `Agent "`, o que no lo lleva, es de un proceso; también el de una sesión cortada (`2 background agents didn't finish before the previous session ended`)
- AND si el aviso de un proceso llega con un subagente en segundo plano todavía en marcha, la espera es trabajo: GIVEN un subagente lanzado a las 09:50 que avisa a las 10:40, un turno cerrado a las 10:00 y el aviso de un comando a las 10:20, THEN no hay espera a procesos
- AND un subagente que ya avisó no retiene la espera: GIVEN uno lanzado a las 09:50 que avisa a las 10:05, un turno cerrado a las 10:10 y el aviso de un comando a las 10:40, THEN la línea lleva `sin 0,50 h de espera a procesos (1 espera)`
- AND un subagente reanudado vuelve a estar en marcha: GIVEN uno que ya avisó, reanudado con `SendMessage` a las 10:08, que avisa a las 11:00, un turno cerrado a las 10:10 y el aviso de un comando a las 10:40, THEN no hay espera a procesos
- AND un subagente sin aviso propio en el transcript, en primer plano o muerto con la sesión, no está en marcha: GIVEN uno lanzado a las 16:50 que nunca avisa, un turno cerrado a las 17:00 y el aviso de un comando a las 08:00 del día siguiente, THEN la línea lleva `sin 15,00 h de espera a procesos (1 espera)`
- AND con el turno abierto solo se aparta si pasa de 60 min: GIVEN el usuario interrumpe al agente a las 10:01 y el aviso de un comando llega a las 10:40, THEN no hay espera a procesos
- AND si el usuario escribe antes del aviso, ese hueco es espera al dev-lead: GIVEN la sesión empieza a las 09:50, el agente cierra a las 10:00, el usuario escribe a las 10:12, el agente cierra a las 10:15, el aviso de un comando llega a las 10:18 y el agente cierra a las 10:30, THEN la línea es `- Esfuerzo real: 0,42 h — reloj de la sesión 0,67 h desde 2026-10-14T09:50Z, sin 12 min de espera al dev-lead (1 espera), sin 0,05 h de espera a procesos (1 espera)`
- AND varias esperas se suman: GIVEN la sesión empieza a las 09:50, el agente cierra a las 10:00, avisa un comando a las 10:18, el agente cierra a las 10:20, avisa otro a las 10:40 y el agente cierra a las 10:45, THEN la línea es `- Esfuerzo real: 0,28 h — reloj de la sesión 0,92 h desde 2026-10-14T09:50Z, sin 0 min de espera al dev-lead (0 esperas), sin 0,63 h de espera a procesos (2 esperas)`
- AND con esperas a procesos y huecos sin actividad, la línea nombra primero las esperas a procesos
- AND sin esperas a procesos, la línea es la de siempre
- AND `sdd estimation log` lee la línea del primer escenario como real 2 en un walkthrough y en §5 de un `patch.md`, y no 15

#### MODIFIED — La compactación no cierra la espera de un turno

- REMOVED GIVEN un transcript de la rama donde el agente cierra el turno a las 07:33 esperando una tarea en segundo plano, Claude Code compacta la conversación a las 08:28 (una entrada `isCompactSummary`), la notificación de la tarea llega a las 09:46 y el agente trabaja hasta cerrar a las 10:00
- GIVEN un transcript de la rama donde el agente cierra el turno a las 07:33 esperando un comando en segundo plano, Claude Code compacta la conversación a las 08:28 (una entrada `isCompactSummary`), el aviso del comando llega a las 09:46 y el agente trabaja hasta cerrar a las 10:00
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- REMOVED THEN la línea dice `sin 0 min de espera al dev-lead (0 esperas)` y `reloj de la sesión 2,45 h`, con esfuerzo real 2,45 h
- THEN la línea dice `sin 0 min de espera al dev-lead (0 esperas), sin 2,22 h de espera a procesos (1 espera)` y `reloj de la sesión 2,45 h`, con esfuerzo real 0,23 h

#### MODIFIED — La sesión descuenta los huecos sin actividad

- GIVEN un transcript de la rama donde el agente trabaja de las 21:00 a las 21:03 del 2026-10-21, el usuario lo interrumpe a las 21:03 (`[Request interrupted by user]`), la siguiente entrada es el «No response requested.» del agente a las 06:48 del 2026-10-22 con `stop_reason` `stop_sequence`, el usuario escribe «sigue» a las 06:50 y el agente trabaja hasta cerrar a las 07:00
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- THEN la cuarta línea es `- Esfuerzo real: 0,22 h — reloj de la sesión 10,00 h desde 2026-10-21T21:00Z, sin 2 min de espera al dev-lead (1 espera), sin 9,75 h sin actividad (1 hueco)`
- AND `--json` lleva `idleMinutes: 585, idleGaps: 1`
- AND un hueco cuenta como sin actividad si pasa de 60 min entre dos entradas seguidas, con el turno del agente abierto y sin herramienta en curso: una llamada cuyo resultado llega después en el transcript
- AND un subagente en primer plano que tarda 90 min es una herramienta en curso: su hueco es trabajo
- REMOVED AND un hueco que acaba en una notificación de tarea es trabajo también con el turno abierto: GIVEN el usuario interrumpe al agente a las 10:01 y la notificación llega a las 11:30, THEN no hay hueco sin actividad
- AND un hueco de más de 60 min que acaba en el aviso de un proceso, con el turno abierto y sin herramienta en curso, es espera a un proceso: GIVEN el usuario interrumpe al agente a las 10:01 y el aviso llega a las 11:30, THEN no hay hueco sin actividad y la línea lleva `sin 1,48 h de espera a procesos (1 espera)`; si el aviso es de un subagente, o un subagente en segundo plano sigue en marcha, es trabajo
- AND un hueco dentro de una espera cuenta solo como espera
- AND sin huecos, la línea acaba en `(<n> esperas)`, como hoy

#### MODIFIED — La sesión mide el esfuerzo real sin las esperas al dev-lead

- GIVEN un worktree con un transcript que empieza a las 12:26 en `develop`, pasa a `feature/0181` a las 12:40 y termina a las 13:35, con un turno del agente que se cierra a las 12:40 y el usuario contesta a las 12:58, y una pregunta del agente a las 13:28 que el usuario contesta a las 13:30
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch feature/0181`
- THEN la cuarta línea es `- Esfuerzo real: 0,82 h — reloj de la sesión 1,15 h desde 2026-10-14T12:26Z, sin 20 min de espera al dev-lead (2 esperas)`
- REMOVED AND una espera va del cierre de turno del agente (una respuesta con `stop_reason` `end_turn` o `stop_sequence`) al siguiente mensaje tecleado, o de una llamada a `AskUserQuestion` a su resultado; un mensaje tecleado con el turno abierto no abre ni cierra una espera
- AND una espera va del cierre de turno del agente (una respuesta con `stop_reason` `end_turn` o `stop_sequence`) al siguiente mensaje tecleado, si antes no llega el aviso de una tarea en segundo plano, o de una llamada a `AskUserQuestion` a su resultado; un mensaje tecleado con el turno abierto no abre ni cierra una espera
- AND el resumen de una compactación (`isCompactSummary`), una entrada `isMeta` o una etiqueta del harness no es un mensaje tecleado: no abre ni cierra una espera
- AND con el turno ya cerrado, la respuesta sintética que escribe el harness al volver (`model` `<synthetic>`, «No response requested.») no lo cierra de nuevo: GIVEN el turno se cierra a las 19:00, la sintética llega a las 07:00 del día siguiente y el usuario escribe a las 07:30, THEN la espera va de las 19:00 a las 07:30
- AND con dos transcripts de la rama, el reloj suma los dos, el inicio es el del más antiguo y la línea dice `reloj de 2 sesiones`
- AND un transcript sin ninguna respuesta de la rama pedida no cuenta
- REMOVED AND `--json` lleva `real: { measured: true, hours: 0.82, clockHours: 1.15, start: "2026-10-14T12:26Z", waitMinutes: 20, waits: 2, idleMinutes: 0, idleGaps: 0 }`
- AND `--json` lleva `real: { measured: true, hours: 0.82, clockHours: 1.15, start: "2026-10-14T12:26Z", waitMinutes: 20, waits: 2, processMinutes: 0, processWaits: 0, idleMinutes: 0, idleGaps: 0 }`
- AND `sdd estimation log` lee esa línea como real 0,82 en un walkthrough y en §5 de un `patch.md`

#### MODIFIED — El cierre guarda el desglose por fase de la sesión

- GIVEN el transcript de una feature con `sdd-propose` a las 13:48, el commit de apertura a las 14:54, `sdd-implement` a las 14:54, `sdd task start` de la task 1 a las 14:57, `sdd-verify` a las 15:35 y `sdd-retro` a las 15:59
- WHEN se ejecuta `sdd session tokens --path <worktree> --branch <rama> --artifact <carpeta>`
- REMOVED THEN `<carpeta>/timing.json` lleva `version: 1` y las fases `apertura`, `implementacion`, `revision` y `cierre`, en ese orden, cada una con `agentSeconds`, `execSeconds`, `waitSeconds`, `idleSeconds` y `ceremony` (`true` salvo en `implementacion`)
- THEN `<carpeta>/timing.json` lleva `version: 1` y las fases `apertura`, `implementacion`, `revision` y `cierre`, en ese orden, cada una con `agentSeconds`, `execSeconds`, `waitSeconds`, `processSeconds`, `idleSeconds` y `ceremony` (`true` salvo en `implementacion`)
- AND `processSeconds` es la espera a procesos en segundo plano, que no suma en `execSeconds`; un `timing.json` escrito sin esa clave se lee igual
- AND GIVEN en `implementacion` (de 14:54 a 15:35) un turno cerrado a las 15:00 y el aviso de un comando a las 15:10, sin más paradas ni herramientas que tarden, THEN esa fase lleva `processSeconds: 600`, `execSeconds: 0`, `waitSeconds: 0` y `agentSeconds: 1860`
- AND `implementacion` lleva `tasks` con la task 1, `source: "events"`
- REMOVED AND `|agente + ejecución + espera + hueco − reloj|`, sumado en todas las fases, es de 60 s o menos, o del 1 % del reloj si es mayor, y `withinMargin` es `true`
- AND `|agente + ejecución + espera + espera a procesos + hueco − reloj|`, sumado en todas las fases, es de 60 s o menos, o del 1 % del reloj si es mayor, y `withinMargin` es `true`
- AND agente + ejecución de todas las fases da el `Esfuerzo real` de la cuarta línea, con la misma salida en las cuatro líneas que sin `--artifact` mientras el artefacto no lleve `Inicio:`
- AND fuera del margen, el fichero lleva `withinMargin: false`, la CLI avisa por stderr con las dos cifras y sale con 0
- AND sin `--artifact` no escribe ningún fichero
- AND regenerarlo sin cambios en los transcripts ni en la rama deja el fichero idéntico
- AND las claves del fichero van en inglés y los nombres de fase, sin tilde: es un contrato que leen otros verbos

#### MODIFIED — La causa de una desviación cita las esperas medidas

- GIVEN una feature con dos esperas en el transcript, de 45 min a las 14:59Z y de 12 min a las 15:40Z
- WHEN se ejecuta `sdd session tokens --branch <rama>`
- THEN imprime `- Esperas y huecos: 14:59Z 45 min; 15:40Z 12 min`, la última línea, también tras `Medición`
- AND una espera a un proceso sale en su orden de hora y con su marca: GIVEN esas dos esperas y un turno cerrado a las 17:00Z cuyo proceso avisa 900 min después, THEN la línea es `- Esperas y huecos: 14:59Z 45 min; 15:40Z 12 min; 17:00Z 900 min (proceso)`
- AND sin esperas ni huecos, con «no medido» o en `--json`, esa línea no sale
- AND con una desviación de más del ±30 %, `sdd-archive` escribe en «Causa de la desviación» esas horas y minutos, o «sin medir»

#### Reglas de la capacidad — estimation

- **Límites**: la ventana de una rama sin transcripts propios va de la primera entrada de su reflog hasta su último merge en `merge.into`, la creación de otra rama local sin transcripts propios o ahora, lo que llegue antes. Un hueco sin actividad pasa de 60 min, igual que la espera a un proceso con el turno abierto; con el turno cerrado, la espera a un proceso no tiene tope ni mínimo. Las fases suman el reloj con un margen de 60 s o del 1 % del reloj, lo que sea mayor. En el informe, un grupo con menos de 5 cierres lleva su mediana como orientativa. El coste del cierre cuenta hasta que arranca `sdd merge`: lo posterior (la verificación, el ticket, el aviso a `develop`) no entra. La enmienda de el último commit que crea `sdd merge` en el destino, con su hook, corre dentro del cerrojo de merge; la medida, fuera.
- **Regla ante conflicto**: con un documento en su ruta 3.0.0 y en la 2.x a la vez (`steering/estimation.md` y `estimation.md`, `CHANGELOG.md` y `<docs>/changelog.md`), manda la 3.0.0 y el verbo avisa por stderr del otro, también `estimation report` con `--release`. Las carpetas de artefactos (`changes/` y `specs/`) se leen las dos. Con el mismo `<carpeta>/<fichero>` en las dos, el autor es el del commit más antiguo de cualquiera de ellas. El `cost` que escribe `sdd merge` sustituye al del cierre; gana la medida más reciente, y relanzar `sdd merge` tras deshacer un merge vuelve a medir. «Idioma de los nombres» no cambia: ya dice claves de `timing.json` en inglés y fases sin tilde. Con dos filas de `pricing` de la misma familia y versión, presta la primera de la tabla. Si el aviso de un proceso llega con un subagente en segundo plano en marcha, manda el subagente: la espera es trabajo.

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,4h
- Estimación de implementación: 0,75h
- Base de la estimación: un tramo nuevo por el mismo camino que el hueco sin actividad (feature 0211), en seis ficheros con pocas líneas; la duda es el caso de subagente y proceso a la vez
- Confianza: alta

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-28 | aprobada (opción «1. Apruebo») |
