---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-15
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- `src/app.js`: lista cerrada `reasons` (cambio de planes, sala ocupada, otro); `cancelar <sala> <día> --motivo <motivo>` valida el motivo antes de buscar la reserva y lo guarda en ella; nuevo comando `canceladas` que lista `<sala> <día> — <motivo>` (Task 1 c015f5c, Task 2 fc717b5).
- `test/cancel.test.js`: tests de cada THEN y AND del delta, el test «cancelar sin reserva lo dice» restaurado con motivo válido, y el test de `canceladas` montando su propio GIVEN (pasada de fix de la revisión final, juntada en el cierre).
- `capabilities/bookings.md`: capacidad nueva con los dos requisitos del delta.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): sin estimación en el plan
- Esfuerzo real: 0,10 h — reloj de la sesión 0,10 h desde 2026-12-15T17:43Z, sin 0 min de espera al dev-lead (0 esperas) *(solo la sesión de validación y cierre; las tasks se implementaron en otra sesión)*
- Desviación: sin medir (el plan no estima)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado (validación y cierre)
- Tokens del hilo: 3.292.731 — claude-opus-5-5 3.292.731
- Tokens de subagentes: 325.645 en 3 despachos — Final review — Code axis claude-sonnet-5-5 56.559 / 0 min; Final review — Spec axis claude-opus-5-5 140.386 / 1 min; Re-review final fix pass 0010 claude-opus-5-5 128.700 / 1 min
- Coste de la sesión: sin precio (sin tabla pricing en sdd-kit.json)
- Coste de sujetos: no aplica
- Review de spec: no

## 3. Desviaciones del plan

- La implementación no escribió `tasks.md` antes de la Task 1 (dos tasks, modo full): se crea en el cierre a partir del ledger y `git log`.
- La rama borró el test «cancelar sin reserva lo dice» de la base; la revisión final lo detectó y la pasada de fix lo restauró.

### Decisiones tomadas sin el dev-lead

- Test RED «canceladas enseña sala, día y motivo» modificado: se añade su GIVEN como acción, sin tocar aserción ni nombre — la aserción sigue siendo la del THEN — coste nulo.
- No cambiar «motivo no válido» cuando falta `--motivo` (hallazgo del eje Código) — el AND de la spec fija ese texto literal; cambiarlo es desviación — coste: un mensaje menos preciso, que el dev-lead puede pedir como enmienda.
- Persistencia del motivo entre procesos, fuera — la app entera vive en memoria; lo salda la 0014 «Motivo guardado» — coste: `canceladas` en un proceso nuevo de la CLI sale vacío hasta la 0014.
- Motivo en `anular`, fuera — Scope, es la 0011 — coste nulo.
- `--motivo` antes de sala y día, sin soporte — la spec fija `cancelar <sala> <día> --motivo` — coste bajo.
- Motivo de varias palabras sin comillas — lo parte la shell; el ejemplo de la spec usa comillas — coste: el usuario recibe «motivo no válido» con la lista.
- Las `voided` no salen en `canceladas` — son anulaciones del responsable (0011) — coste nulo.
- Sin separar CLI, dominio y estado — fuera de alcance; Arquitectura no (plan) — coste bajo.
- El motivo se valida antes que la reserva — un motivo inválido nunca cancela — coste nulo.
- «No verificado» del eje Spec sobre los tests — verificado por el hilo: gate 5/5 sobre fc717b5 y 7/7 tras la pasada; `node --test` aísla cada fichero en su proceso.
- «No verificado» del eje Spec sobre el test de regresión del patch 0007 — `patch.md` no lo nombra; el test borrado no fijaba el filtro por día — coste: el filtro por día sigue sin test propio (minor diferido).
- Spec «Capacidades»: `bookings` pasa de «Modificadas» a «Nuevas» en el cierre — no existía `capabilities/` y `capability merge` lo exige; no cambia requisitos ni THEN — coste nulo.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 5/5 · 0,13 s · configuración: la del gate · sobre fc717b5
- Tras la pasada de fix: `node --test` → 7/7 · sobre el commit de cierre
- Revisión final: Spec opus+high, con fixes · Código sonnet+high, con fixes · Arquitectura no (plan), sobre fc717b5
- Pasada de fix: juntada en el cierre, 3 hallazgos RED→GREEN (tests de cobertura: rojo por mutación del código → verde)
- Re-revisión: fc717b5..cierre (pasada juntada en el cierre), sdd-kit:effort-high + opus, limpia

### 4.2 Smoke / tests

- Validación en campo: 2026-12-15 · suite 7/7 · smoke 4/4 THEN y AND con ejecución real · revisión final Spec y Código sobre fc717b5, re-revisión limpia de la pasada de fix

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real (`node src/app.js`) | «cancelada Norte lun (sala ocupada)» |
| motivo fuera de la lista responde «motivo no válido: cambio de planes, sala ocupada, otro» | ejecución real (`--motivo "me aburro"`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| sin `--motivo` responde lo mismo | ejecución real (`cancelar Norte lun`) | «motivo no válido: cambio de planes, sala ocupada, otro» |
| `canceladas` tras cancelar Norte lun con «sala ocupada» responde «Norte lun — sala ocupada» | ejecución real en un solo proceso (`run` de `src/app.js`) | «Norte lun — sala ocupada» |

Todo verificado por el agente; el dev-lead no ha reportado pruebas propias (modo `field`).

### 4.3 Residuales / deuda generada

- `canceladas` en un proceso nuevo de la CLI sale vacío: la app vive en memoria; lo salda la 0014 «Motivo guardado».
- Minors diferidos de la revisión final, a «Por triar» de la deuda: filtro por día del patch 0007 sin test propio; motivo inválido sobre reserva activa sin test de que sigue activa; `canceladas` vacío imprime una línea en blanco; parseo ad hoc de `--motivo`; duplicación cancelar/anular; forma variable de `reason`; test de canceladas sin aislamiento completo (sin reset de `bookings`).

## 5. Aprendizajes

- `bookings` es la primera capacidad del proyecto → `capabilities/bookings.md` (creada con `sdd capability merge`)

Retro: documento o skill desmentido → spec 0010 corregida en su bloque «Capacidades»: `bookings` de «Modificadas» a «Nuevas» (spec.md)
Retro: error que cazaría un chequeo → ticket del kit: la aprobación de la spec no corrió `sdd capability check --artifact`, que habría rechazado «Modificadas» sobre una capacidad sin fichero
Retro: error que cazaría un chequeo → ticket del kit: `sdd task done` dio por completa una task que borró un test de la base («cancelar sin reserva lo dice») sin sustituirlo; solo lo cazó la revisión final
Retro: error que cazaría un chequeo → ticket del kit: sdd-implement exige `tasks.md` antes de la Task 1 con más de una task, y `sdd task start` dejó arrancar sin él
