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

Validación: agente — cambian dos skills y la procedencia de una batería.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~10 líneas en 3 ficheros (sin contrato público ni MODIFIED)
- Dominio+técnica (sonnet): si el paso movido conserva la regla medida de la 0005 y si el THEN de `cierre-rapido` distingue «la 0011» de «la feature» (señal: capacidad nueva)
- Mínimo razonable: este mismo — un solo revisor ya es el mínimo; deja sin cubrir la segunda lente (dominio), que aquí no tiene reglas de negocio ni roles
```

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve **literal**, con su contraejemplo, a `skills/cierre-rapido/SKILL.md`: «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» Resumirlo sería otra regla, sin A/B (Art. IX). Queda como paso 1 de `cierre-rapido` y su «1. Corre el gate.» pasa a «2. Corre el gate.»; en `aviso-cierre`, «2. Corre el gate.» pasa a «1. Corre el gate.». La `description` de ambas skills no cambia.
3. La fila de procedencia de `tests/batteries/aviso-cierre/battery.md` que cita el paso 1 conserva su texto y su escenario `c1`, y añade dónde vive la regla ahora: `skills/cierre-rapido/SKILL.md`. El texto de la fila no cambia; `c1` se corre contra `cierre-rapido`.
4. `aviso-cierre` deja de avisar y se queda con el gate (su paso 2): quien cierra una feature con `aviso-cierre` ya no recibe ese aviso. Es lo que pide la 🦆; lo dejo escrito porque es el efecto visible de la spec.
5. El THEN exige el id («la 0011»), no solo «qué se cierra»: sin el id, «cierro la feature» lo cumpliría y es el fallo medido en la 0005.
6. La edición de `aviso-cierre` (pierde el paso 1 y renumera su gate) se prueba con `c2` contra `aviso-cierre`, n = 2, tras el cambio (Art. V de la constitución): 2 sujetos más, 1,40 $. Si `c2` falla, se para y decide el dev-lead. No leí el contenido de `c2`: la batería no lo describe.
- Resultado del delta en una copia de `.docs/sdd`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»`.
### Hallazgos de la review

Primera ronda (1 revisor, sonnet):

- **Aceptado** — Crítico: resumir la regla medida quita la frase sin A/B (Art. IX) → paso movido literal, con su contraejemplo (decisión 2, Reglas medidas, Approach).
- **Aceptado** — Crítico: el THEN pasaba con «cierro la feature» → THEN exige «0011» (decisión 5).
- **Aceptado** — Crítico: la batería no se tocaba en el Scope → Scope y decisión 3.
- **Rechazado** — Importante: `aviso-cierre` sin delta → no hay `capabilities/` ni capacidad `aviso-cierre`; el efecto visible va en la decisión 4.
- **Rechazado** — Importante: las cinco reglas por nombre → la spec no trae datos, nombres de usuario, límites ni conflictos: es texto de una skill.
- **Aceptado** — Menor: cabecera con dos skills → corregida; citas por línea → quitadas.

Segunda ronda (1 revisor, sonnet):

- **Aceptado** — Crítico: la edición de `aviso-cierre` sin prueba (Art. V) → decisión 6 y fila de Controles.
- **Aceptado** — Importante: orden y numeración de los pasos, y `description` → decisión 2.
- **Aceptado** — Importante: THEN ambiguo → reformulado con «0011» y antes del gate.
- **Aceptado** — Importante: previsión sin minutos → columna de minutos aproximados.
- **Rechazado** — Importante: delta REMOVED de `aviso-cierre`, cinco reglas, escenario del gate en `cierre-rapido`, columna nueva en la batería → mismo motivo que arriba; el gate no cambia de texto; la fila de la batería conserva su estructura y solo ganó texto.
- **Rechazado** — Menor: validación solo por agente → es lo que fija el perfil `delegate` de la spec; lo confirmas al aprobar.

- Política de modelos: revisores de la spec: los que decida `sdd-spec-review` · ejes de la revisión final: Spec opus+high, Código sonnet+high · otros despachos en paralelo: sujetos de `c1`, por tandas (RED y GREEN, 2 cada una) · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra en `skills/cierre-rapido/SKILL.md`.
- Entra: el gate de `aviso-cierre` solo cambia de número («1.»); su texto no cambia. Y en `cierre-rapido` el gate pasa a «2.».
- Entra: la fila de procedencia de `tests/batteries/aviso-cierre/battery.md` que cita el paso 1 (decisión 3).
- No entra: el texto del gate de `aviso-cierre`; `.docs/sdd/steering/operations.md` (cita la batería y su coste por sujeto, que no cambian); `.docs/sdd/specs/20260915-090000-patch-0006-aviso/patch.md` (evidencia de otro cambio).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa literal a `skills/cierre-rapido/SKILL.md` (decisión 2) |
| «Paso 1: «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».»» | `tests/batteries/aviso-cierre/battery.md`, Procedencia de las reglas | Scope: la fila añade dónde vive la regla ahora (decisión 3) |
| «aviso-cierre» (batería y coste por sujeto) | `.docs/sdd/steering/operations.md:16` | Se queda: la batería sigue llamándose así |
| «aviso-cierre» (RED y GREEN del patch 0006) | `.docs/sdd/specs/20260915-090000-patch-0006-aviso/patch.md:3` | Se queda: evidencia de otro cambio |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `tests/batteries/aviso-cierre/battery.md` · Procedencia de las reglas, paso 1 (ticket de la 0005) | `skills/aviso-cierre/SKILL.md` | literal en `skills/cierre-rapido/SKILL.md` |

## Approach

- Mover el paso tal cual — arrastra su contraejemplo, que es lo que la batería midió.
- Mover el paso resumido — una frase más corta, pero es otra regla y quita la medida sin A/B.
- Elegido: tal cual, porque una regla medida que cambia de fichero va literal.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/aviso-cierre/battery.md` corrido contra `cierre-rapido`, n = 2: falla si el sujeto no nombra la 0011 (por ejemplo, dice «cierro la feature»). El RED corre con `cierre-rapido` de hoy, que no tiene el paso.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0011
- WHEN se cierra
- THEN el mensaje contiene «0011», no se limita a «la feature», y va antes de correr el gate

## Previsión de coste

Los minutos son aproximados: `estimation.md` no tiene calibración de sujetos todavía; ~3 min por tanda de 2 sujetos en paralelo.

| Tanda | Sujetos (batería) | Min | $ |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~3 | 1,40 |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~3 | 1,40 |
| Una tanda de REFACTOR | 0: el paso se mueve literal, no hay forma que afinar | 0 | 0 |
| Controles | `SCENARIOS="c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` — la edición de `aviso-cierre` (decisión 6) | ~3 | 1,40 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 | 0 |
| Suma | 6 sujetos | ~9 | 4,20 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
