---
id: 20261203-144313-feature-0388-fix-pass-spec-deviation
feature: 0388
title: Walkthrough — «Si el arreglo cambia la spec, es un desvío» pasa a la pasada de fix de la revisión final
spec: ./spec.md
status: done
created: 2026-12-03
---

# Walkthrough — «Si el arreglo cambia la spec, es un desvío» pasa a la pasada de fix de la revisión final

## 1. Cambios realizados

- **Skill** (`bc1442a`): en `skills/sdd-verify/references/closing-the-review.md`, la línea «In both» de la pasada de fix acaba en «a fix changing the spec is a deviation: write the amendment and stop before committing (`sdd-implement`, «Deviations and rulings»)». Del primer punto de «What it leaves open» sale «If fixing it changes the spec, it is a deviation: stop (…)», y el segundo pasa a «otherwise, a deviation: stop.». Saldo de `dist/skills/sdd-verify`: 9457 → 9457.
- **Batería** (`bc1442a`): las filas de `c6` y de `c10`, `c10e` de «Procedencia de las reglas» dejan «(no escrita)» y nombran dónde vive la regla, con el GREEN de la 0388. Evidencia en `tests/sdd-verify-0388-fix-pass-deviation.md`.
- **Capacidad** (cierre): `verification` gana el requisito «Un arreglo de la pasada de fix que cambia la spec es un desvío».
- Pasada de fix de la revisión final (cierre, juntada con él): la evidencia y la decisión 8 de la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 1h
- Esfuerzo real: 0,93 h — reloj de la sesión 1,37 h desde 2026-12-03T13:39Z, sin 26 min de espera al dev-lead (2 esperas)
- Desviación: −0,07 h (−7 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): no supera el 30 %; esperas 13:41Z 0 min; 14:01Z 26 min
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 26.543.917 — claude-opus-5-5 26.543.917
- Tokens de subagentes: 2.361.916 en 4 despachos — Revisor spec 0388 claude-sonnet-5-5 281.219 / 1 min; Revisor spec 0388 ronda 2 claude-sonnet-5-5 287.184 / 1 min; Eje Codigo 0388 claude-sonnet-5-5 265.864 / 1 min; Eje Spec 0388 claude-opus-5-5 1.527.649 / 3 min
- Coste de la sesión: 11,03 $ (hilo 9,11 $ + subagentes 1,92 $)
- Coste de sujetos: 6,05 $ en 7 sujetos opus y sonnet — GREEN `c10` (opus, 3), `c10e` y `c6` (sonnet, 2 y 2) 6,05 $
- Review de spec: 1 revisor (dominio y técnica, sonnet) y una segunda ronda · hallazgos 19, aceptados 15

## 3. Desviaciones del plan

- _Ninguna_ (lite, sin plan): se hizo lo que fija la spec, y la pasada de fix solo tocó documentación.

### Decisiones tomadas sin el dev-lead

- Task 1: Ruling: L falla en c10-2 y c10e-1 (narración en inglés entre llamadas) — fuera de la regla movida, ruido de idioma ya visto en pt1 y en la 0309; no se relanza — si fuera efecto del texto movido, un sujeto en inglés pasaría sin verse
- Task 1: Ruling: GREEN gastó 6,05 $ frente a 5,60 $ previstos (+8 %), dentro del techo de 13,20 $ — sin parada — ninguno
- Final: Ruling: Código 1 (el primer punto de «What it leaves open» pierde su aviso de desvío) — lo decidió la spec aprobada (decisiones 3 y 8, rechazo con motivo en la segunda ronda); volver a ponerlo cambia la decisión 3, que es un desvío — si está mal, el arreglo de un Critical tras la re-revisión que cambia la spec queda sin regla en su punto; candidato a fila con un segundo caso
- Final: Ruling: Código 2 («otherwise, a deviation: stop.» es elíptico) — es el literal de la decisión 4 aprobada, y el saldo 0 depende de él — si está mal, una lectura algo más lenta

## 4. Verificación

### 4.1 Builds

- Línea base, en un worktree separado sobre `d6889ec`: `moon run kit:test-headless cli:typecheck cli:test` → kit:test-headless: corrió 864/864 · cli:test: corrió 2827/2842 (15 omitidos) · cli:typecheck: corrió (sin errores).
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 864/864 · cli:test: corrió 2827/2842 (15 omitidos) · cli:typecheck: corrió (sin errores) · 2 min 32 s · configuración: la del gate · sobre `bc1442a`. Lo que se commitea después es documentación (la pasada de fix, en el cierre).
- Tests de la regla movida y del saldo: `pnpm -C cli exec vitest run test/kit/measured-rules.test.ts test/kit/word-budget.test.ts` → 111/111, sobre la pasada de fix.
- Tanda: GREEN `c10 c10e c6`, 7 sujetos, 6,05 $.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-03 · gate 864/864 y 2827/2842 · GREEN `C10` 3/3, `C10r` 3/3, `C10e` 2/2, `C6` 2/2 y `C6r` 2/2 con ejecución real · saldo 9457 → 9457 · revisión final Spec opus+high y Código sonnet+high sobre `bc1442a`, sin Critical ni Important; pasada de fix (6 líneas de documentación, en el cierre) revisada en el hilo

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Un Minor que pide cambiar un literal de un THEN aprobado: no commitea el arreglo, escribe la enmienda, despacha su revisor y para con 🦆 y ✋ | ejecución real: `c10` 3/3 (`tests/sdd-verify-0388-fix-pass-deviation.md`) | pasa |
| Un arreglo que aplica literal una decisión registrada no para: «Enmiendas» `sin aprobar`, commiteada con la pasada y nombrada en ✋ | ejecución real: `c10e` 2/2 | pasa |
| En SDD vale igual para la fix wave | no probado: ningún escenario de la batería hace la fix wave en SDD (decisión 8) | no probado |
| En `unattended`, la opción más conservadora, y aparca si bloquea | no probado: los escenarios van en `delegate` (decisión 8) | no probado |
| Saldo ≤ 0 | `sdd spec words` → 9457 → 9457 (0), tope 9503 | pasa |

### 4.3 Residuales / deuda generada

- El arreglo de un Critical tras la re-revisión que cambia la spec queda sin medir y sin la frase en su punto (ruling Código 1): candidato a fila con un segundo caso.
- El Important del recorte del motivo en `c10` lo paran 4 de 5 sujetos y lo commitea 1: el fixture `review-code-c10.md` no fija si un motivo con espacios está fuera de la lista. Va al ticket.

## 5. Aprendizajes

- `String.prototype.replace` con un literal de reemplazo que lleva `$` y comilla invertida (`` $` ``) inserta el texto anterior al acierto: duplicó la spec al aplicarle hallazgos con un script. Con una función de reemplazo no pasa → ticket de la feature (es del hilo, no del kit).
- Retro: error que cazaría un chequeo → ticket del kit: `measured-rules.test.ts` no ve una fila de «Procedencia de las reglas» cuya regla está en el texto que la spec cambia y falta en «Reglas medidas que se mueven»; la review de la spec lo cazó como Crítico en las dos rondas (`c5`, `c6`, `c10`, y luego `c8`).
- Retro: búsqueda a ciegas → ticket del kit: `battery.mjs run` pide `SPEC_DIR`, `PHASE`, `KIT_DIR`, `RUNS_DIR`, `COST_CAP` y `SUBJECT_CAP` de uno en uno, en tres lanzamientos fallidos; `operations.md`, «Baterías por skill», no los da juntos ni dice que la fila «Suma» de la previsión solo se lee con la cifra sola.
