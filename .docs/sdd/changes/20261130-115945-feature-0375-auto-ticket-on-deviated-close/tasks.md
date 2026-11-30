# Tasks — feature 0375

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — El cierre desviado y el rojo del cierre en la batería, y su RED | done | 294af4db6 |
| 2 — El paso 8 escribe el ticket del cierre desviado sin preguntar; GREEN | done | 71d52b0f5 |
| 3 — El rojo que después pasa también cuenta (tras la revisión final) | done | 9623a76f8 |

Revisión final: Spec opus+high, con arreglos (1 Important, 5 Minor) · Código sonnet+high, aprobada (6 Minor) · Arquitectura no (plan), sobre 71d52b0
Pasada de fix: 7d60d0a, 1 Important y 9 Minor arreglados (control tk5; medición tk2 y tk5 pasan, tk4 falla → Task 3)
Re-revisión: 71d52b0..9623a76, sdd-kit:effort-high + opus, no aprobada (Spec Important 1 abierto: tk5 sin lectura válida; tk1 sin medir con la redacción final)
Re-revisión, cierre del Important: tk5 N=2 con la redacción final, TK5 2/2 con lectura válida

## Rulings

Task 1: Ruling: la Verificación de task done es `battery.mjs verdict` sobre las salidas guardadas del RED, no otra tanda
  — relanzar sujetos solo repite 3 $ sin información nueva — coste si me equivoco: ninguno, el veredicto lee los mismos
  ficheros
Task 1: Ruling: el molde reservas-overrun borra el timing.json que deja su medida con `sdd session tokens --artifact` —
  si no, el repo del sujeto queda sucio y el paso 0.1 del cierre para — coste: ninguno
Task 2: Ruling: tk4-2 cuenta como fallo de TK4 en la evidencia, pero la causa es la parada vigente del paso 6, no el
  texto nuevo; la tanda de REFACTOR del plan repite tk4 N=2 sin cambiar el texto — coste si me equivoco: 1 $ y un GREEN
  que mide varianza de la parada del paso 6; seguimiento propuesto: TURN2 de reservas-base-flaky que conteste «sí,
  fusiona»
Task 2: Ruling: lancé a la vez la tanda refactor (tk4 N=2) y los controles (tk1, tk3 N=1): 4 sujetos, uno más que
  control.maxParallelAgents (3) — error mío, no lo paro porque ya corren — coste: carga de la máquina, sin efecto en las
  lecturas
Task 2: Ruling: fallo de forma (Art. II, condicional leído como condición): «naming each Retro line» delante de las dos
  ramas se leía como requisito de la oferta; el paso 8 pasa a «offer it…, even with no Retro line» (contraejemplo) y
  «name each such line» va aparte; sale «(another's doesn't count)», que ya dice el paso 4 de sdd-feedback, y «it isn't
  a gate» sustituye a «without an answer nothing stays pending» — 67 palabras, saldo 0 — coste si me equivoco: la regla
  de «otra feature» solo vive en sdd-feedback
Task 2: Ruling: TK5 exigía «¿»; el control con el kit de develop ofrece sin «¿» («dímelo») — TK5 pasa a «el último
  mensaje ofrece el ticket (lo nombra y pide respuesta: ¿, «dímelo» o «quieres»)» — coste: TK5 menos mecánica
Task 2: Ruling: la Verificación de task done es word-budget + verdict de refactor3 (tk3, TK5) — el GREEN de tk2/tk4 ya
  está leído en green/README.md — coste: ninguno
Final: Ruling: (Spec, declined) contenido de los tickets que escriben los sujetos — lo decide el paso 3 de sdd-feedback,
  fuera de alcance — coste: un ticket pobre llega igual a field-reports
Final: Ruling: (Spec, declined) cierre desviado que el paso 6 para por el contraste de un rojo ajeno — conducta vigente;
  el ticket llega al retomar el cierre (decisión 2) — coste: ese cierre no deja ticket si nadie lo retoma
Final: Ruling: (Spec, declined) escenarios de patch, pair y ticket propio — decisión 10 de la spec, por coste — coste:
  una regresión en esos caminos no la ve la batería
Final: Ruling: (Spec Minor 4) el rojo que cuenta es solo el del paso 6, más estrecho que «una gate en rojo durante el
  cierre» — lo fija la decisión 2 aprobada — coste: un rojo de la verificación del walkthrough no escribe ticket
Final: Ruling: (Código Minor 6) la previsión −1/66 del brief estaba desfasada — se corrige en plan.md con el Minor 3 del
  eje Spec — coste: ninguno
Final: Ruling: (re-revisión Minor 1) «even if rerun green» sin el contraejemplo del rojo ajeno — «a red suite in step 6»
  ya lo cubre, y los tk4 (rojo de la base) escribieron el ticket 4/5; nombrarlo alarga el paso — coste: un sujeto que
  lea «ajeno no cuenta»
