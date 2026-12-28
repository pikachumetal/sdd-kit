---
id: 20261228-102121-feature-0474-separate-process-wait-time
feature: 0474
title: Walkthrough — La espera a un proceso en segundo plano sale aparte y no cuenta como esfuerzo
spec: ./spec.md
status: done
created: 2026-12-28
---

# Walkthrough — La espera a un proceso en segundo plano sale aparte del esfuerzo real

## 1. Cambios realizados

- `cli/src/session/clock.ts`: tramo nuevo `processSpans`. Al leer un aviso decide si es de un subagente (sigue siendo trabajo) o de un proceso (se aparta), y sabe qué subagentes siguen en marcha (`64eef996f`).
- `cli/src/session/format.ts` y `measure.ts`: el tramo `sin <h> h de espera a procesos (<n> esperas)`, la marca `(proceso)` en «Esperas y huecos», y `processMinutes` y `processWaits` en `--json` (`64eef996f`).
- `cli/src/session/phases.ts`, `timing.ts` y `cli/src/estimation/timing-file.ts`: `processSeconds` por fase y en `totals` de `timing.json` (`64eef996f`).
- `skills/sdd-templates/templates/walkthrough-template.md` y `patch-template.md`, el ejemplo de la línea; `steering/estimation.md`, qué horas no cuenta el «Real» (`64eef996f`).
- Arreglos de la revisión final, en el commit de cierre: el reloj lee también el aviso de un subagente que llega con el turno abierto, que Claude Code guarda como adjunto encolado y no como mensaje; un comentario sin cita de la feature y dos aserciones de `timing.test.ts`.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,75h
- Esfuerzo real: 0,49 h — reloj de la sesión 0,61 h desde 2026-12-28T10:15Z, sin 7 min de espera al dev-lead (3 esperas)
- Desviación: -0,26 h (-35%)
- Causa de la desviación: `Esperas y huecos`: 10:17Z 3 min; 10:20Z 1 min; 10:26Z 4 min (ya descontados del real). El resto, sin medir.
- Compactación: sí, tras la Task 1, durante la revisión final → Native
- Modelo del hilo: claude-opus-5-6, effort no registrado
- Tokens del hilo: 13.949.424 — claude-opus-5-6 13.949.424
- Tokens de subagentes: 4.770.284 en 6 despachos — Review spec 0474 siete puntos claude-sonnet-5-6 217.796 / 1 min; Revisión final 0474 eje Arquitectura claude-opus-5-6 1.104.967 / 3 min; Re-revisión 0474 claude-opus-5-6 573.058 / 2 min; Revisión final 0474 eje Spec claude-opus-5-6 1.025.321 / 4 min; Segunda ronda spec 0474 claude-sonnet-5-6 228.093 / 1 min; Revisión final 0474 eje Código claude-sonnet-5-6 1.621.049 / 4 min
- Coste de la sesión: 12,82 $ (hilo 8,52 $ + subagentes 4,30 $)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor (los siete puntos), dos rondas · hallazgos 15, aceptados 15 → review.md

## 3. Desviaciones del plan

- _Ninguna_

### Decisiones tomadas sin el dev-lead

- El test del transcript real de la 0271 pasa de 1,40 a 0,65 h de agente + ejecución, y comprueba que con la espera a procesos siguen siendo 1,40 — sus 14 avisos perdieron el resumen al anonimizarlos, y la spec cuenta como proceso un aviso sin resumen — si está mal, ese fixture deja de vigilar los subagentes, que cubre `clock.test.ts`.
- Ese fixture sigue sin los resúmenes, aunque la revisión pidió reponerlos — el transcript original no está en este PC, y repartirlos a ojo sería inventar el dato — el único transcript real de los tests no distingue subagente de proceso.
- El ejemplo de la línea en las dos plantillas va sin las palabras «esperas» y «huecos» — así el tramo nuevo no alarga la skill, y la orden es pegar la salida tal cual — un agente podría recortar los recuentos, que nada lee.
- El eje Arquitectura de la revisión final sale, aunque es una lite — `timing.json` y `--json`, que leen otros módulos, ganan claves — si está mal, un revisor de más.
- El aviso «Agent … is waiting on its own background work» cuenta como fin del subagente — la spec fija el primer aviso, y son 8 casos en este PC — unos minutos de más en la espera a procesos.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base 64eef996f` → cli:typecheck: corrió sin errores · cli:test: corrió 3309/3324 (15 saltados por la suite) · 1 min 9 s · configuración: la del gate · sobre el commit de cierre. Antes, con `--base develop` sobre `64eef996f`: cli:typecheck sin errores y cli:test 3307/3322 (15 saltados).
- Tests de feature: `moon run kit:critical-path -- --extras --run` → sin tests de feature · borrados: ninguno

### 4.2 Smoke / tests

- Validación en campo: 2026-12-28 · cli:test 3309 en verde · 16 recorridos con la CLI construida, sobre transcripts sintéticos escritos en disco · revisión final Spec (opus), Código (sonnet) y Arquitectura (opus) sobre `64eef996f`: 0 críticos, un importante común a los tres ejes y otro de Código y Arquitectura, arreglados; segunda revisión de los arreglos, limpia

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Turno cerrado a las 17:00 y aviso a las 08:00 | ejecución real | `2,00 h — reloj de la sesión 17,00 h …, sin 15,00 h de espera a procesos (1 espera)` |
| `--json` lleva la espera | ejecución real | `processMinutes` 900, `processWaits` 1 |
| Con el turno cerrado no hay tope | ejecución real | 18 min apartados: `0,37 h` |
| La espera a un subagente es trabajo | ejecución real | `0,67 h`, sin tramo de procesos |
| Aviso sin resumen, y el de una sesión cortada | ejecución real | cuentan como proceso |
| Aviso de un comando con un subagente en marcha | ejecución real | sin espera a procesos |
| Subagente que ya avisó | ejecución real | `sin 0,50 h de espera a procesos (1 espera)` |
| Subagente que avisa con el turno abierto | suite | `clock.test.ts`, rojo antes del arreglo |
| Subagente reanudado con `SendMessage` | ejecución real | sin espera a procesos |
| Subagente que nunca avisa | ejecución real | `sin 15,00 h de espera a procesos (1 espera)` |
| Turno abierto, 39 min y 89 min | ejecución real | trabajo en el primero; `sin 1,48 h` en el segundo |
| El usuario escribe antes del aviso | ejecución real | `sin 12 min de espera al dev-lead (1 espera), sin 0,05 h de espera a procesos (1 espera)` |
| Varias esperas se suman | ejecución real | `sin 0,63 h de espera a procesos (2 esperas)` |
| Procesos antes que huecos | ejecución real | `…, sin 0,50 h de espera a procesos (1 espera), sin 2,00 h sin actividad (1 hueco)` |
| Sin esperas a procesos, la línea de siempre | ejecución real | la de este cierre, en §2 |
| `sdd estimation log` lee 2 h, no 15 | ejecución real | real 2 en un walkthrough y en un `patch.md` |
| La compactación no cierra la espera | ejecución real | `0,23 h`, `sin 2,22 h de espera a procesos (1 espera)` |
| `timing.json`: fase con la espera, dentro del margen | ejecución real | `processSeconds` 600, `execSeconds` 0, `agentSeconds` 1860, `withinMargin` true |
| «Esperas y huecos» con la marca | ejecución real | `17:00Z 900 min (proceso)` |
| Un `timing.json` sin `processSeconds` se lee igual | suite | `post-hoc.test.ts` |

### 4.3 Residuales / deuda generada

- Un hueco de más de 60 min con el turno abierto que acabe en un aviso encolado sale como «sin actividad». Ya pasaba antes, y ninguno de los 1.616 avisos encolados de este PC cae ahí: sin fila.
- `git worktree add` de `sdd review brief` falló dos veces con «unable to stat just-written file» y salió a la tercera: caso nuevo de la fila que ya hay en `debt.md`, al ticket del kit.

## 5. Aprendizajes

- Ninguno que cambie un documento.

Retro: sin señales
