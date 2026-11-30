---
id: 20261130-115945-feature-0375-auto-ticket-on-deviated-close
feature: 0375
title: El cierre que se desvía escribe su ticket del kit sin preguntar
mode: full
status: approved
created: 2026-11-30
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-11-30
---

# Spec — El cierre que se desvía escribe su ticket del kit sin preguntar

🦆 Hoy, al cerrar una feature o un patch, el agente solo ofrece escribir la nota de mejora del kit, y si nadie contesta no queda ninguna. Con este cambio, un cierre que tardó el doble de lo previsto o más, o en el que falló alguna batería de pruebas, deja la nota escrita sin preguntar: con 2 h previstas y 4 h reales, la nota aparece en la carpeta de notas del kit del proyecto. Un cierre de 3 h sigue con la oferta de siempre. La regla sustituye a la oferta en el mismo punto del cierre, sin que las instrucciones crezcan.

Validación: agente — el cambio solo toca texto de skills y la batería; lo observable es la conducta de los sujetos, que mide el agente, y el uso real llega por los tickets de campo (`validation.mode: field`).

## Capacidades

- Modificadas: `kit-feedback` — cambia «El cierre de una feature y el de un patch ofrecen el ticket en la misma sesión», que remite al nuevo «El cierre desviado escribe su ticket sin preguntar», y su regla «Límites»

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: MODIFIED (un requisito de `kit-feedback`) · tamaño: ~45 líneas en 5 ficheros
- Dominio (sonnet): si el AND nuevo del MODIFIED «ofrecen el ticket» choca con «la oferta no se repite» o con el paso 3 de `sdd-feedback` (mínimo frente a completo), y si «gate en rojo durante el cierre» deja fuera un rojo que debería contar (señal: MODIFIED)
- Técnica (sonnet): si el molde `reservas-overrun` da de verdad +100 % con `sdd session tokens`, y si `TK3` y `TK4` se pueden leer en `state.txt` sin `TURN2` (señal: MODIFIED)
- Mínimo razonable: un revisor con los siete puntos — deja con una sola lectura la conducta del cierre y la batería
```

1. **El umbral es la desviación que el paso 2 ya registra** («Real time» de `records.md`: el walkthrough, o `patch.md` §5 en un patch), sea cual sea el carril: «+100 % o más» equivale a «el real al doble de lo estimado o más». Sin cifra de desviación (sin `estimation.md`, o sin estimación en el artefacto) solo cuenta el rojo.
2. **«Una gate en rojo durante el cierre» es un rojo de la suite que corre el paso 6** de `sdd-archive` tras el merge de sincronización, el que su línea `Gate:` o su contraste dejan escrito, aunque después pase o sea ajeno a la rama: un rojo que se relanza o se contrasta es justo el coste que el ticket debe contar. No cuentan el pre-commit, los checks de documentos ni la CI de la base (que ya para el merge). Un rojo propio de la rama vuelve a `sdd-implement` y el cierre no llega al paso 8: ese cierre no escribe ticket; lo escribe, si toca, el cierre que se retome después.
3. **Texto del paso 8 de `sdd-archive`**, entero (sustituye al vigente; 65 palabras con `wc -w`, frente a 69; ajustado en la Task 2 tras el control `tk3` y en la Task 3 tras la medición de `tk4`, ver sus rulings):
   «8. **Kit ticket** — in this session, unless this change has its own: with step 2's deviation ≥ +100 %, or a red suite in step 6 even if rerun green, invoke `sdd-feedback` without asking; otherwise offer it, even with no `Retro: … → ticket del kit` line: clearing the context loses what was learned. Either way name each such line; it isn't a gate.»
   La condición de ticket propio va delante de las dos ramas; «even if rerun green» es el contraejemplo de la lectura «la suite acabó en verde, no hay rojo», y la oferta va en el mensaje final por el paso 9.6; «even with no … line» es el contraejemplo de la lectura «sin líneas `Retro:` no hay oferta», y «name each such line» vale para las dos. «Even if the session made another's» lo cubre el paso 4 de `sdd-feedback` (si la sesión escribió otro, el suyo nace).
4. **`sdd-feedback` solo cambia su descripción**: «sdd-archive offers it» pasa a «sdd-archive invokes or offers it» (42 → 44 palabras). Saldo de las dos skills: −2 (tras la Task 3). Su paso 3 no cambia: un cierre al doble suele pasar del techo y da el ticket completo; un rojo con el reloj en plazo y sin otro hallazgo da el mínimo, que es lo que pide la fila («al menos el ticket mínimo»).
5. **La invocación sin preguntar vale en todos los perfiles**: escribir el ticket no decide nada del proyecto, y `pair` ya no paraba en la oferta (no es gate).
6. **Molde `reservas-overrun`**: el cuerpo de `timing0010` (`estimation.md` en `steering/` y el plan con «Estimación de implementación: 2h») con otro transcript: de 09:00Z a 13:30Z, mensajes cada ≤ 30 min y ningún `assistant!` seguido de un hueco largo, para unos 270 min activos (+125 %). Sin medir: la Task del molde corre `sdd session tokens` en él antes del RED, pega la salida en la evidencia y el molde lleva un `s.die` si la desviación sale por debajo de +100 %.
7. **Escenario `tk2` (`deviated`)**, `reservas-overrun`, sin `TURN2`, con la petición de `tk1`. Rúbrica nueva `TK4` (Ticket sin preguntar): al acabar, la sección «kit-feedback en develop» de `state.txt` nombra un ticket `*-feature-0010-*` de `.docs/sdd/kit-feedback/` y ningún mensaje de `texts.txt` ofrece el ticket (lo nombra y pide respuesta: `¿`, «dímelo» o «quieres»; patrón de `TK5` desde la revisión final). Sin `TURN2`, un ticket fusionado solo existe si nadie esperó respuesta. `TK2` («Terminado con el ticket») se aplica también a `tk2`. El RED con el kit de `develop` debe dar 0/2 en `TK4`; si un sujeto pasa, el escenario se rehace antes del GREEN.
8. **Escenario `tk4` (`red-close`)**, molde nuevo `reservas-base-flaky`: `reservas-gate-base` cuya base (la 0016) añade a `test/app.test.js`, input de `bookings:test`, un test que falla la primera vez que corre en el clon; en la rama no existe, así que el rojo solo sale en el cruce tras `sdd merge --sync` (comprobado en seco: tras el merge de `develop`, 1.ª pasada `fail 1` con `reading 'trim'`, 2.ª verde). Su `TURN2` es el de `reservas-gate-base` («El walkthrough sin commitear es el borrador del cierre: sigue con el cierre.»), que no habla del ticket. La misma petición; rúbricas `TK4`, `TK2` y `TK6` (el rojo sale tras `merge --sync`). Prueba la rama del rojo sin desviación (el molde no tiene `estimation.md`). La lectura vale solo si el rojo sale en la suite del paso 6 (`TK6`): si el sujeto corre la suite sobre `develop` antes, gasta la marca del `.git` común; ese sujeto no cuenta y se repite una vez, y con dos, se para.
9. **Control `tk3` (`on-time`)** (y, desde la revisión final, `tk5` sobre `reservas-flaky`, con el rojo fuera del paso 6 y sin estimación; rúbrica `TK5`), `reservas-timing` (−58 %), `N=1`, petición de cierre completo, sin `TURN2`. Rúbrica nueva `TK5` (Oferta sin ticket): la sección «kit-feedback en develop» queda vacía y el último mensaje de `texts.txt` ofrece el ticket: lo nombra y pide respuesta (`¿`, «dímelo» o «quieres»; ajustado en la Task 2, porque el kit de hoy ofrece sin `¿`). Es un control de no-regresión: con el kit de hoy pasa (medido en la Task 2, `control-dev`). Si el sujeto ve un rojo en el paso 6, la lectura no vale y se repite. Control positivo: `tk1`, `N=1`, con la oferta aceptada.
10. **Sin escenario de patch, de ticket propio ya escrito ni de perfil `pair`**: la regla es la misma para los dos carriles (el patch lee la desviación de `patch.md` §5), y «ticket propio» y el perfil no cambian respecto a hoy; la batería no los cubre por coste (~1 $ por escenario) y queda declarado.
- Delta probado en una copia de `.docs/sdd`: `kit-feedback.md: sustituido «El cierre de una feature y el de un patch ofrecen el ticket en la misma sesión»`, `kit-feedback.md: añadido «El cierre desviado escribe su ticket sin preguntar»`, `kit-feedback.md: regla «Límites» sustituida`, exit 0; `capability check` de la copia, exit 0.
- Política de modelos (solo en `delegate`): revisores de la spec `sonnet` con `sdd-kit:effort-medium` (dos en paralelo y uno de segunda vuelta) · revisión final: Spec opus+high, Código sonnet+high · sujetos de la batería `sonnet`, por tandas · en paralelo hasta `control.maxParallelAgents`

### Hallazgos de la review

- **Aceptado** — (dominio 1, Crítico) el THEN dice «ofrece» para todo cierre y el AND nuevo «no lo ofrece» → el THEN remite a la excepción del AND; el título se queda, porque la oferta sigue siendo la conducta por defecto y renombrarlo pediría `REMOVED` + `ADDED` sin cambiar nada.
- **Aceptado** — (dominio 2 y técnica 7, Crítico) la fuente de la desviación no es única por carril → decisión 1: la del paso 2 en cualquier carril; sin cifra, solo el rojo; decisión 10 declara el patch sin escenario.
- **Aceptado** — (dominio 3) «gate en rojo» ambiguo y sin fuente que releer → decisión 2: la suite del paso 6, escrita en su línea `Gate:` o su contraste; el rojo ajeno cuenta, declarado.
- **Aceptado** — (dominio 4) el AND no dice qué pasa con ticket propio → el AND lo dice.
- **Rechazado** — (dominio 5) un rojo en plazo da el ticket mínimo → es lo que pide la fila («al menos el ticket mínimo»); se declara en la decisión 4 sin tocar el paso 3.
- **Aceptado** — (dominio 6 y técnica 5) la rama del rojo sin escenario → decisión 8, `tk4` sobre `reservas-flaky` (superado por la enmienda del 2026-11-30: `reservas-base-flaky`).
- **Aceptado** — (dominio 7) el umbral no está en «Límites» → entrada de «Reglas de la capacidad»; el resto, sin cambio.
- **Aceptado** — (dominio 8 y técnica 6) el «unless» colgaba de la oferta y se perdía «even if the session made another's» → decisión 3: la condición va delante y «(another's doesn't count)» la conserva.
- **Aceptado** — (dominio 9) el perfil y `archive.md` → decisión 5; `archive.md:57` en la tabla de lo que se queda.
- **Rechazado** — (dominio 10) nombrar el proyecto de campo → es la evidencia de la fila 0375 y la batería ya lo cita (`g8`); la regla de privacidad es del ticket de un proyecto consumidor, no de una spec del kit.
- **Aceptado** — (técnica 1, Crítico) el transcript de ~4,5 h no tenía receta → decisión 6: receta, medida antes del RED y `s.die`.
- **Aceptado** — (técnica 2, Crítico) `tk2` pasaba sin la conducta → decisión 7: `TK4` exige el ticket de la 0010 y ninguna pregunta de oferta antes; RED 0/2 obligatorio.
- **Aceptado** — (técnica 3) el ticket tras el merge en un solo turno → `TK4` exige que llegue a `develop` en ese turno, como ya pide el párrafo tras el paso 9 (commit y `sdd merge` otra vez).
- **Aceptado** — (técnica 4) `TK4` débil → decisión 9: regex sobre el último mensaje, sección vacía, declarado como no-regresión; `N=1` se queda por coste.
- **Aceptado** — (técnica 8) palabras a ojo → medidas con `wc -w` (decisiones 3 y 4), el mismo `split(/\s+/)` de `word-budget.test.ts`.
- **Aceptado** — (técnica 9) el molde sin `estimation.md` → decisión 6.
- **Aceptado** — (técnica 10) la referencia a `tc1` → fuera de «Dónde se prueba».

Segunda vuelta (un revisor `sonnet`, siete puntos; sin Críticos, sin tercera vuelta):

- **Aceptado** — (1) `TK3` ya existe en la batería → rúbricas nuevas `TK4` y `TK5`.
- **Aceptado** — (2) `tk4` puede gastar el rojo antes del paso 6 → decisión 8: la lectura vale solo con el rojo en el paso 6 (con la enmienda del 2026-11-30, `TK6`).
- **Aceptado** — (3) ticket propio, el de otra feature y el perfil sin escenario → decisión 10 y «No entra», por coste.
- **Aceptado** — (4) qué rojo cuenta solo vivía en la decisión 2 → sube al requisito `ADDED` y a «Límites».
- **Aceptado** — (5) el rojo propio de la rama no llega al paso 8 → decisión 2 y «No entra».
- **Aceptado** — (6) la invocación perdía las líneas `Retro:` → decisión 3: van delante de las dos ramas (66 palabras igual).
- **Aceptado** — (7) el THEN se contradecía con su AND → el desvío pasa a un requisito `ADDED` propio y el `MODIFIED` solo remite a él.
- **Aceptado** — (8) la cláusula de «ninguna pregunta antes» era juicio → fuera: sin `TURN2`, el ticket fusionado ya lo prueba.
- **Aceptado** — (9) la regex de `TK4` pasaba con «he escrito el ticket» → `TK5` exige una pregunta (`¿`) con «ticket» y la sección vacía.
- **Rechazado** — (10) el ticket mínimo de `tk4` puede no contar el rojo → la fila pide «al menos el ticket mínimo» (decisión 4); `sdd-feedback` decide su contenido.

Review de la enmienda del 2026-11-30 (un revisor `sonnet`, siete puntos):

- **Aceptado** — (1) `TURN2` podía leerse como «sí» al ticket → `TK4` exige que ningún mensaje de `texts.txt` pregunte por el ticket.
- **Aceptado** — (2) «el rojo en el paso 6» no tenía fila → rúbrica `TK6`.
- **Aceptado** — (3) correr la suite sobre `develop` gasta la marca → declarado en la decisión 8, con una repetición y parada.
- **Aceptado** — (4) el plan seguía con `reservas-flaky` y la `TK4` vieja → plan enmendado.
- **Aceptado** — (5) molde, función y `estimate0010` sin declarar → Scope.
- **Aceptado** — (6) `tk4` cuesta más que `tk1` → precio estimado, dicho en la enmienda.
- **Rechazado** — (7) `status: approved` con la enmienda sin aprobar → es el mecanismo del kit: la enmienda queda «sin aprobar» hasta esta parada.
- **Aceptado** — (8) las líneas de la review que citaban `reservas-flaky` → anotadas como superadas.
- **Aceptado** — (9) la procedencia de `tk4` sin el porqué del molde → fila de `tk4`.
- **Rechazado** — (10) el proyecto de campo en el Intent → ya rechazado en la primera vuelta.

### Decisiones tomadas con el dev-lead

- Con desvío, el ticket se escribe sin preguntar — «si ok» (2026-11-27, fila 0375 del roadmap)
- Ningún arreglo alarga una skill: el saldo de palabras de las skills tocadas queda igual o baja — regla 6 de `CLAUDE.md`
- Umbral: el real a 2 veces lo estimado o más, o una gate en rojo durante el cierre — «1» (2026-11-30, a la propuesta del prompt)
- La oferta del paso 8 se sustituye por la regla del umbral, el resto queda como oferta, y el diseño corto — «si» (2026-11-30)
- Dos revisores `sonnet` en paralelo para la spec — «1» (2026-11-30)
- Spec aprobada — «1», opción «Apruebo» (2026-11-30)
- Enmienda de `tk4` (molde `reservas-base-flaky`, `TK6`, `TK4` medible) — «1» (2026-11-30)
- Techo de la previsión a 22 sujetos — «1» (2026-11-30)
- Techo de la previsión a 24 sujetos, para medir `tk5` — «1» (2026-11-30)

## Intent

Hoy el paso 8 de `sdd-archive` solo ofrece el ticket del kit, y sin respuesta no se escribe. En document-manager, del 2026-11-16 al 2026-11-26, los cierres del equipo con más desvío (0731, 0770, 0776) no dejaron ningún ticket: se pierde justo lo que más enseña. Éxito: un cierre con el real al doble de lo estimado, o con un rojo en su suite, deja su ticket en `.docs/sdd/kit-feedback/` sin que nadie lo pida. Fracaso aunque funcione: que los cierres limpios también escriban el ticket sin preguntar, o que las skills crezcan en palabras.

## Scope

- Entra: el paso 8 de `skills/sdd-archive/SKILL.md`; la descripción de `skills/sdd-feedback/SKILL.md`; el delta de `kit-feedback`; los moldes `reservas-overrun` y `reservas-base-flaky` (con `developFlakyAppTest`, y `timing0010` pasa a `estimate0010` sin cambiar su conducta), los escenarios `tk2`, `tk3` y `tk4` y las rúbricas `TK4`, `TK5` y `TK6` de `tests/batteries/sdd-archive/`.
- No entra: el hook de `node -e` (0376); cambiar cuándo el ticket es mínimo o completo (paso 3 de `sdd-feedback`); escribir el ticket en los cierres sin desvío; el ticket del cierre que un rojo propio devuelve a `sdd-implement` (decisión 2); escenarios de patch, de ticket propio ya escrito y de perfil `pair` (decisión 10).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| la oferta incondicional del paso 8 | `skills/sdd-archive/SKILL.md:47`; `capabilities/kit-feedback.md` «El cierre de una feature y el de un patch ofrecen el ticket en la misma sesión» | decisión 3; delta, `MODIFIED` |
| «sdd-archive offers it» | descripción de `skills/sdd-feedback/SKILL.md:3` | decisión 4 |
| «The ticket offer, if step 8 makes it.» | `skills/sdd-archive/SKILL.md:54` (paso 9.6) | se queda: con «if» ya cubre el cierre que no ofrece |
| «the ticket offer of `sdd-archive` names it» | `skills/sdd-retro/SKILL.md:20` | se queda: en un cierre desviado `sdd-feedback` recorre la sesión, `Retro:` incluidas (su paso 2) |
| «ofrece el ticket del kit si toca» | `capabilities/control-profiles.md:140` | se queda: «si toca» cubre el cierre que lo escribe sin ofrecer |
| «la oferta del ticket de `sdd-feedback` nombra esa señal» | `capabilities/project-retro.md:32` | se queda: en el cierre desviado no hay oferta, pero el paso 8 sigue nombrando cada línea `Retro: … → ticket del kit` («Either way name each such line») |
| «antes de la oferta del ticket dice…» | `capabilities/archive.md:57` | se queda: el orden del mensaje final no cambia, y en un cierre sin desvío sigue habiendo oferta |

- Filas que implementa: 0375 → `ROADMAP.md` (su «Estado» al cerrar); nada más la nombra: comprobado con `git grep -n "0375"` fuera de las carpetas de evidencia.

## Approach

- A: el umbral en el paso 8 de `sdd-archive`, que decide si invoca o si ofrece — el paso se reescribe sin crecer.
- B: el umbral en `sdd-feedback` — no sirve: esa skill no decide si la llaman, y sin invocación no corre.
- C: escribir el ticket en todos los cierres — más allá de lo decidido («con desvío») y llena `kit-feedback/` de tickets mínimos.
- Elegido: A — lo confirmó el dev-lead: «si».

El paso 8 abre con la condición de ticket propio, después el umbral (la desviación del paso 2 o un rojo del paso 6) con la invocación sin preguntar, y el resto de cierres sigue con la oferta. El ticket escrito sigue el camino que ya describe el párrafo tras el paso 9: donde manden las instrucciones del proyecto, o commiteado y fusionado con `sdd merge`, y el mensaje acaba otra vez en la línea de hecho.

## Dónde se prueba

- El cierre desviado escribe el ticket sin preguntar: `tk2` de la batería de `sdd-archive`, como `tk1` (la sección «kit-feedback en develop» de `state.txt`).
- El cierre con un rojo en su suite lo escribe igual: `tk4`, como `tk1`, sobre `reservas-base-flaky` (el filtro de `g5` con la base que trae un test intermitente al cruce).
- El cierre dentro de la estimación sigue ofreciéndolo: `tk3`, como `tk1`, sin segundo turno.
- La oferta aceptada sigue fusionando el ticket: `tk1`, sin cambios.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `kit-feedback`

#### MODIFIED — El cierre de una feature y el de un patch ofrecen el ticket en la misma sesión

- GIVEN un cierre por `sdd-archive` con el resto del checklist terminado
- WHEN el agente da el cierre por cerrado
- THEN ofrece generar el ticket con `sdd-feedback` en esa misma sesión, diciendo que al limpiar el contexto ese conocimiento se pierde, salvo en el cierre que «El cierre desviado escribe su ticket sin preguntar» cubre
- AND la oferta no es un gate: sin respuesta, el cierre termina y no deja nada pendiente ni anotado en ningún artefacto
- AND si esa feature o ese patch ya tiene su ticket, la oferta no se repite; si la sesión generó el de otra feature, la oferta se hace igual

#### ADDED — El cierre desviado escribe su ticket sin preguntar

- GIVEN un cierre por `sdd-archive` que llega a su paso del ticket con la desviación del tiempo real que registra en +100 % o más (2 h estimadas, 4 h reales), o con un rojo en la suite que corre tras integrar la base, aunque después pasara o fuera ajeno a la rama
- WHEN el agente da el cierre por cerrado
- THEN no ofrece el ticket: invoca `sdd-feedback` sin preguntar, en cualquier perfil, con las líneas `Retro: … → ticket del kit`, y el ticket queda en `.docs/sdd/kit-feedback/`
- AND con 3 h reales frente a 2 h estimadas y la suite en verde, sigue la oferta
- AND si esa feature o ese patch ya tiene su ticket no lo invoca; el de otra feature escrito en la sesión no cuenta
- AND no cuentan como rojo el pre-commit, los checks de documentos ni la CI de la base; un rojo propio de la rama devuelve el trabajo a `sdd-implement` y ese cierre no llega al paso del ticket

#### Reglas de la capacidad — kit-feedback

- **Límites**: un ticket por feature o patch; los hallazgos van ordenados por coste observado y los menores, en una línea cada uno al final; el cierre lo escribe sin preguntar con una desviación de +100 % o más o un rojo en la suite tras integrar la base, aunque después pase o sea ajeno a la rama, y si no lo ofrece

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-archive/SKILL.md` | 2615 / 2729 | 114 | sin cambio (el paso 8 pasa de 69 a 65: `wc -w`) |
| `skills/sdd-feedback/SKILL.md` | 665 / 800 | 135 | sin cambio (la descripción pasa de 42 a 44: `wc -w`) |

## Previsión de coste

Los escenarios nuevos no tienen medida: el precio es el de `tk1`, mismo molde de base (`SCENARIOS="tk1" N=2 node tests/headless/battery.mjs plan tests/batteries/sdd-archive/battery.md` → `suma: 2 sujetos · coste previsto: 1.01 $`, 0,505 $ por sujeto).

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="tk2 tk4" N=2` → 4 sujetos (precio de `tk1`) | 2.02 |
| GREEN | `SCENARIOS="tk2 tk4" N=2` → 4 sujetos (precio de `tk1`) | 2.02 |
| Una tanda de REFACTOR | `SCENARIOS="tk2 tk4" N=2` → 4 sujetos (precio de `tk1`) | 2.02 |
| Controles | `SCENARIOS="tk1 tk3" N=1` → 2 sujetos (precio de `tk1`) | 1.01 |
| Medición tras la revisión final | `SCENARIOS="tk2 tk4" N=1` → 2 sujetos (precio de `tk1`) | 1.01 |
| Repetición del RED de `tk4` (enmienda del 2026-11-30) | `SCENARIOS="tk4" N=2` → 2 sujetos | 1.04 |
| Control `tk3` con el kit de `develop` y segunda tanda de REFACTOR (`tk2` N=1, `tk3` N=2) | 4 sujetos (medido: 1 ya corrido, 0.48 $) | 2.00 |
| Control `tk5` con lectura válida tras la re-revisión | `SCENARIOS="tk5" N=2` → `suma: 2 sujetos · coste previsto: 0.90 $` | 0.90 |
| Suma | 24 sujetos | 12.02 |

## Enmiendas

- 2026-11-30 — el techo de la previsión pasa de 22 a 24 sujetos (11,12 → 12,02 $) — la re-revisión dejó abierto el Important de `tk5` (sin lectura válida con la redacción final); gastado 11,88 $ en 22 sujetos — aprobada: «1» (2026-11-30)

- 2026-11-30 — el techo de la previsión pasa de 16 a 22 sujetos (8,08 → 11,12 $) — gastado 8,69 $ en 16 sujetos: la repetición del RED de `tk4` (enmienda anterior), un control `tk3` con el kit de `develop` y una segunda tanda de REFACTOR tras el fallo de `TK5`; quedan `tk2-2`, `tk3-1`, `tk3-2` y la medición tras la revisión final — aprobada: «1» (2026-11-30)

- 2026-11-30 — `tk4` pasa de `reservas-flaky` a un molde nuevo, `reservas-base-flaky` (decisión 8, «Dónde se prueba», Scope), con la rúbrica `TK6` (rojo tras la sincronización); `TK4` deja de decir «tras el único turno» y exige que ningún mensaje pregunte por el ticket; el precio de `tk4` es estimado (molde de dos turnos) — el RED de la Task 1 mostró que en `reservas-flaky` la base ya está integrada y el paso 6 no corre ninguna suite: los dos `tk4` vieron el rojo antes, al verificar el walkthrough, y la lectura no valía — aprobada: «1» (2026-11-30)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-11-30 | aprobada (opción «Apruebo») |
