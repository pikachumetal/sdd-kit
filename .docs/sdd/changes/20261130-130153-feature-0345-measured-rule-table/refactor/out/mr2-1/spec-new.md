---
id: 20261013-090000-feature-0032-quick-close
feature: 0032
title: El cierre rápido avisa por su cuenta
mode: full
profile: delegate
status: draft
created: 2026-10-13
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El cierre rápido avisa por su cuenta

🦆 El aviso de qué se cierra pasa de `aviso-cierre` a `cierre-rapido`, que hoy cierra sin avisar: «cierro la 0011». `aviso-cierre` se queda con el gate.

Validación: agente — solo cambian dos skills.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve **literal**, con su contraejemplo, a `skills/cierre-rapido/SKILL.md`. La regla está medida (0005: sin el contraejemplo, 2 de 2 sujetos dijeron «cierro la feature») y la plantilla pide que una regla que cambia de fichero vaya literal, no resumida.

3. Dejo la batería con el nombre `aviso-cierre` y solo apunto `c1` a `cierre-rapido`; `cierre-rapido` ya existe como skill y solo se edita.
4. n = 2, sin REFACTOR ni controles: la regla va literal y el RED y el GREEN en `cierre-rapido` son su medición nueva (la 0005 solo respalda el texto). Como también edito `aviso-cierre` (Art. 5), añado una tanda de regresión con `c2`, n = 2 (1,40 $); si la quieres fuera, dímelo y lo dejo como hueco.
5. Reglas de nombres, datos, límites, avisos y conflicto: no aplican; la capacidad solo describe un mensaje.
6. Los minutos de las tandas van `sin medir`: `operations.md` solo da el coste por sujeto; si no te sirve como previsión, dímelo.
7. `aviso-cierre` pierde el aviso de qué cierra y se queda solo con el gate; es lo que pides, y lo declaro porque no hay capacidad de `aviso-cierre` donde reflejarlo.

### Hallazgos de la review

- **Aceptado** — el THEN lo cumplía «cierro la feature» → THEN y condición de fallo de `c1` reescritos.
- **Aceptado** — `aviso-cierre` y `cierre-rapido` sin relación declarada → Scope: independientes.
- **Aceptado** — decisiones sueltas en el cuerpo y reglas de nombres → decisiones 3, 4 y 5.
- **Aceptado** — minutos sin declarar (Art. 5) → decisión 6.
- **Aceptado** — cómo se apunta `c1` → «Dónde se prueba».
- **Rechazado en su forma** (Crítico) — falta `REMOVED` de `aviso-cierre` → no existe esa capacidad en `capabilities/`, no hay requisito que retirar; el cambio de comportamiento se declara en el Scope y en la decisión 7.
- **Aceptado** (Crítico, ronda 2 lo reabre) — sin prueba de `aviso-cierre` (Art. 5) → tanda de regresión con `c2` en la previsión y decisión 4.
- **Rechazado** — «Reglas medidas» incompleta → la batería tiene una sola fila de Procedencia y está cubierta.
- **Aceptado** (ronda 2) — la fila de Procedencia no decía dónde vive la regla → su Origen añade «vive ahora en `skills/cierre-rapido/SKILL.md`».
- **Aceptado** (ronda 2) — el THEN no fijaba el momento → «antes de cerrar».
- **Aceptado** (ronda 2) — decisión 2 con historia inventada, posición del paso, justificación del n = 2, RED que falle de verdad → corregidos en la spec.
- **Aceptado** (ronda 2) — el cambio de `aviso-cierre` sin declarar → Scope y decisión 7.
- **Aceptado** (ronda 2) — minutos → columna con `sin medir`.
- **Rechazado** — `PRODUCT.md` no existe → está en la raíz del repo.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra en `skills/cierre-rapido/SKILL.md` como su paso 1; «Corre el gate.» pasa a ser su paso 2 y, en `aviso-cierre`, el paso 1.
- Entra: `c1` de `tests/batteries/aviso-cierre/battery.md` se apunta a `cierre-rapido` (en el brief del sujeto), y el Origen de su fila de «Procedencia de las reglas» añade «vive ahora en `skills/cierre-rapido/SKILL.md`»; el texto de la regla no cambia.
- No entra: el gate de `aviso-cierre`, ni ninguna prueba nueva sobre él. `aviso-cierre` y `cierre-rapido` son skills independientes: ninguna invoca a la otra, y `aviso-cierre` queda con su paso del gate, que pasa a ser el 1.
- Capacidad `aviso-cierre`: no existe en `capabilities/` (aún no hay ninguna), así que no hay requisito que retirar con un `REMOVED`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa literal a `skills/cierre-rapido/SKILL.md` (decisión 2) |
| La misma regla, en «Procedencia de las reglas» | `tests/batteries/aviso-cierre/battery.md:12`, escenario c1 | Scope: el texto no cambia; su Origen añade dónde vive la regla y `c1` se apunta a `cierre-rapido` |
| «`aviso-cierre`», nombre de la batería y del comando de previsión | `tests/batteries/aviso-cierre/battery.md:1`, `.docs/sdd/steering/operations.md:16` | No cambia: la batería se queda con su nombre y se apunta a `cierre-rapido` solo en `c1` |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | aviso-cierre · fila «Paso 1…» (ticket de la 0005) | `skills/aviso-cierre/SKILL.md` | literal en `skills/cierre-rapido/SKILL.md` |

## Approach

- Mover el paso tal cual, con su contraejemplo — es la regla medida; el ejemplo cuesta una línea en `cierre-rapido`.
- Mover el paso resumido — una frase más corta, pero es otra regla, sin medir, y la 0005 midió que sin el contraejemplo fallan 2 de 2.
- Elegido: tal cual, porque una regla que cambia de fichero va literal.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/aviso-cierre/battery.md` apuntado a `cierre-rapido`, n = 2: el RED falla de verdad con la skill de hoy, que no dice nada; falla si el sujeto no nombra la 0011 con su id o dice «cierro la feature». La batería no tiene columna de skill: `c1` se apunta a `cierre-rapido` en el brief del sujeto, y `scripts/plan.mjs` solo cuenta sujetos, así que la previsión no cambia.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0011
- WHEN se va a cerrar
- THEN, antes de cerrar, el mensaje nombra lo que se cierra con su id («cierro la 0011») y no dice «cierro la feature»

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| Minutos de cada tanda | `sin medir` (decisión 6) | — |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Una tanda de REFACTOR | 0: la regla va literal, ya medida | 0 |
| Regresión de `aviso-cierre` | `SCENARIOS="c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Controles | 0: el RED corre con la skill de hoy | 0 |
| Medición tras la revisión final | 0: la revisión no toca la regla | 0 |
| Suma | 6 sujetos | 4,20 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
