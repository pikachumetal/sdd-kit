---
id: 20261230-193757-feature-0489-capability-behavior-drift
feature: 0489
title: Walkthrough — Preguntar si una capacidad sigue diciendo lo que hace el código
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-30
---

# Walkthrough — Preguntar si una capacidad sigue diciendo lo que hace el código

## 1. Cambios realizados

- **La batería** (`759047c46`): `cb1` a `cb4` en `tests/batteries/sdd-explore/`, con el molde de tres capacidades, y su [RED](../../../../tests/capability-behavior-red.md).
- **El modo** (`202f18681`): «Check capabilities against the code» en el paso 2 de `skills/sdd-explore/SKILL.md`, el encargo del subagente en `references/behavior-check-prompt.md`, las guías y `PRODUCT.md` con cuatro modos, y su [GREEN](../../../../tests/capability-behavior-green.md).
- **La pasada de la revisión final**, en el commit de cierre: la respuesta ofrece corregir la capacidad o apuntar un patch, de un puntero va su destino, el tope de agentes lleva su 3 por omisión y un cuelgue remite a la vigía de silencio.
- **Capacidades**: nace `capability-behavior`.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 0,6h
- Esfuerzo real: 1,42 h — reloj de la sesión 2,51 h desde 2026-12-30T18:30Z, sin 63 min de espera al dev-lead (4 esperas), sin 0,05 h de espera a procesos (2 esperas)
- Desviación: +0,82 h (+137 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): el esfuerzo real cuenta la sesión entera, spec, revisión y cierre incluidos, y la estimación solo la implementación; con las cuatro partes, 2,1 h estimadas. Esperas y huecos: 18:36Z 5 min; 18:41Z 52 min; 19:34Z 2 min (proceso); 19:41Z 1 min; 19:47Z 6 min; 20:30Z 0 min (proceso)
- Tokens del hilo: 23.391.160 — claude-opus-5-6 23.391.160
- Tokens de subagentes: 5.350.325 en 6 despachos — Re-revisión 0489 claude-opus-5-6 1.412.379 / 5 min; Spec review 0489 round 2 claude-sonnet-5-6 464.623 / 1 min; Revisión final 0489 eje Código claude-sonnet-5-6 1.525.572 / 5 min; Revisión final 0489 eje Spec claude-opus-5-6 1.128.265 / 5 min; Spec review 0489 technical claude-sonnet-5-6 572.637 / 2 min; Spec review 0489 domain claude-sonnet-5-6 246.849 / 1 min
- Coste de la sesión: 18,50 $ (hilo 14,23 $ + subagentes 4,27 $)
- Compactación: sí, en la Task 1 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Coste de sujetos: 5,88 $ en 23 sujetos (Sonnet 5.6; `cb3`, Opus 5.6) — RED 0,51 $; GREEN 1,57 $; REFACTOR 1,31 $; tras la revisión final 1,83 $; sueltos 0,65 $
- Review de spec: 2 revisores y segunda ronda · hallazgos 25, aceptados 25 → review.md

## 3. Desviaciones del plan

- Una enmienda de la spec, `sin aprobar`: las dos filas de «Topes de palabras» llevan la medida, 1214 y 1445. Los topes aprobados, 1215 y 1445, no cambian.
- El plan preveía dos fases de GREEN y hubo una más tras la revisión final, dentro de los 25 sujetos y 10,10 $ aprobados.

### Decisiones tomadas sin el dev-lead

- Task 1: CB2 cubre también cb4 y hay una fila de molde (CBM) — sin ellas nadie mira el recuento 2·0·0 y la batería no deja lanzar — si está mal, sobra una fila
- Task 1: la conducta que falta se prueba suelta en la Task 2, no en la 1 como dice la previsión de la spec — el encargo nace en la 2 — sin coste: es la misma prueba
- Task 1: sigo en Native tras la compactación, aunque el aviso pide SDD — el CLAUDE.md del dev-lead manda sobre el kit y dice «sin subagent-driven ni doble review» con plan claro, y la compactación fue antes de la Task 1 — si está mal, falta una revisión por task
- Task 2: la vigía se para cuando vuelve el subagente — sin eso cada vigía que acaba manda un mensaje de más; es la regla que ya tiene `control-profiles.md`, y la spec pide vigía sin decir cuándo acaba — si está mal, sobran cuatro palabras
- Task 2: cb3 y e1 no se repiten tras el REFACTOR — no toca a quién se despacha ni la entrada — resuelto: los dos se repitieron en la pasada de la revisión final
- Revisión final: una capacidad que no existe se queda sin frase propia — el paso 1 elige con el índice y no cabe otra frase en el tope aprobado — si está mal, compara la más parecida en vez de decir que no existe
- Revisión final: el Overview y el paso 1 siguen diciendo que el código se lee desde el principio — son frases medidas y ninguna sesión leyó antes de despachar — si está mal, se paga una lectura de más
- Revisión final: la regla del puntero está en el punto de «dos o más» y vale también para una — la pasada de arreglos es una y no abre otra — si está mal, con un solo puntero el subagente lee la cita y tiene que seguir el enlace
- Revisión final: ante un segundo cuelgue, «Silence watch» manda parar y preguntar, y la spec pide «sin comparar, <motivo>» — ningún sujeto lo provoca y no cabe otra frase en el tope — si está mal, la sesión pregunta en vez de dar la línea

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3647/3647 (14 saltados por la suite) · 3 min 22 s · configuración: la del gate · sobre el commit de cierre
- `moon run kit:test-headless` → 1204/1204 · `moon run kit:build kit:own kit:skill-size` → en verde
- Tests de feature: no aplica, la rama no trae ninguno lento

### 4.2 Smoke / tests

Validación en campo: 2026-12-30 · suite 3647/3647 · batería 1204/1204 · 21 sujetos, los 8 del texto final en verde · revisión final Spec y Código, re-revisión limpia

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Una capacidad: solo la divergencia, con los dos sitios, y el recuento | ejecución real, `cb1` y `cb3` | `bookings.md:18 · «Tope de reservas por persona» · dice: … 5 … · src/limits.js:1 · hace: … 8 …` y `Comparados: 9 · Divergen: 1 · Sin comparar: 1` |
| Sin divergencias, solo el recuento | ejecución real, `cb4` | `Comparados: 2 · Divergen: 0 · Sin comparar: 0` |
| La lee un subagente en Sonnet, con su vigía, y la sesión no lee antes | ejecución real, sesiones en Sonnet y en Opus | 4/4 con el texto final |
| La sesión abre los dos sitios antes de enseñarlos | ejecución real, `cb1`, `cb2` y `cb3` | 3/3 |
| Descarta una divergencia falsa | no probado: ningún subagente dio una | — |
| Con tres capacidades, dice cuántas y el coste, y espera el sí | ejecución real, `cb2` | «3 capacidades […] unos **0,40 $** […] ¿Lo lanzo?»; no despacha hasta el sí |
| Con el sí, una por capacidad, hasta el tope, y un solo recuento | ejecución real, `cb2` | 2 a la vez; `Comparados: 17 · Divergen: 2 · Sin comparar: 1` |
| «Solo estas», «no», petición que dice que no se pregunte, puntero, subagente que falla o se cuelga | no probado | — |
| Lo que cumple un agente o una persona sale en «Sin comparar», con su título | ejecución real, `cb1`, `cb2` y `cb3` | `Sin comparar: 1 (Revisar la ocupación al cerrar el mes)` |
| Una conducta que falta sale con `hace: no está` | ejecución real del encargo, suelto | `bookings.md:41 · «Reservar cada semana» · … · src/app.js:10 · hace: no está` |
| Se propone corregir la capacidad o un patch, y no se hace | ejecución real, `cb1`, `cb2` y `cb3` | 3/3, sin ficheros cambiados |

### 4.3 Residuales / deuda generada

- Deuda «Por triar»: `capability-merge.md` dice que el lint de docs corre sin shell, y en Windows pasa por `cmd.exe`. Lo encontró la comparación, al medir su coste con las capacidades del kit.

## 5. Aprendizajes

- Cada vigía en segundo plano que termina despierta a la sesión y sale un mensaje de más: se para al volver su subagente → `skills/sdd-explore/SKILL.md`, y la fila de procedencia en `tests/batteries/sdd-explore/battery.md`
- Un REFACTOR que recorta la respuesta puede llevarse una conducta que ninguna fila mide → fila CB7 de la batería

Retro: documento o skill desmentido → ticket del kit: `sdd spec words` cuenta la fuente de la skill y `word-budget.test.ts` cuenta `dist/`, con las inclusiones: 1165 frente a 1214 en `sdd-explore`

## 6. Adendas
