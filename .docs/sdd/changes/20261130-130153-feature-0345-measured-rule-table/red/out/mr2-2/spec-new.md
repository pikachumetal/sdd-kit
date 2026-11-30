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
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve a `skills/cierre-rapido/SKILL.md` tal cual, con su contraejemplo: «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» (cambiado tras la review: antes iba resumido).
3. La fila de procedencia de `tests/batteries/aviso-cierre/battery.md` cita ese paso 1: entra en el Scope y pasa a decir «Paso 1 de `cierre-rapido`: «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».»», mismo origen y escenario `c1`.
4. Medido en el repaso: `capability merge` sobre una copia de `.docs/sdd` da `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»` (exit 0), y `plan.mjs` da `c1 · 2 sujetos · 1.40 $`, como la Previsión.
5. Política de modelos: revisores de la spec: según `sdd-spec-review` · ejes de la revisión final: Spec opus+high, Código sonnet+high · sujetos de la batería: sonnet, `c1` n=2 por tanda · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** (Crítico) — el THEN pasaba con «cierro la feature» → ahora exige el id.
- **Aceptado** (Crítico) — el resumen quitaba una regla medida con contraejemplo → se mueve tal cual; Approach reescrito.
- **Aceptado** — `aviso-cierre` pierde un comportamiento sin capacidad que lo recoja → no hay `capabilities/aviso-cierre` que modificar; queda dicho en el Scope.
- **Aceptado** — qué hace `c1` y la fila nueva → escrito en «Dónde se prueba» y en la decisión 3.
- **Aceptado** — minutos en la Previsión → añadidos.
- **Rechazado** (Menor) — el Intent habla de usuarios que no están en PRODUCT.md → son las skills del kit, no el producto, y la spec lo dice en su 🦆.
- **Aceptado** (Menor) — el gate de `cierre-rapido` no entra en la capacidad → la capacidad solo recoge el aviso («lo que dice el cierre rápido»); el gate de `cierre-rapido` no entra en esta spec.

### Hallazgos de la segunda ronda (sin tercera ronda: van al gate)

- **Crítico, aceptado, pendiente de tu decisión** — quitar el paso de `aviso-cierre` cambia una regla medida y esa edición no tiene RED→GREEN ni A/B en la Previsión; además `c1` mide una regla que `aviso-cierre` ya no tendría, y la spec dice a la vez que `c1` y `c2` «siguen» ahí → decide una de: (a) **copiar** el paso a `cierre-rapido` y dejarlo también en `aviso-cierre` (sin editar `aviso-cierre`, sin coste extra; es lo que recomiendo), o (b) **mover** de verdad, y entonces la spec añade la tanda de `aviso-cierre` y qué pasa con `c1`/`c2`. Hasta que elijas, el Scope y la Previsión describen (b) sin esa tanda.
- **Aceptado** — `cierre-rapido` renumera: «1. Corre el gate.» pasa a «2.»; entra en el Scope de `cierre-rapido`.
- **Aceptado, sin medir** — cómo se elige la skill sujeto de `c1` (la batería no lo define) y que el RED falle sin la regla, porque la 0011 está ya en el GIVEN y un sujeto podría decirla sin regla; se resuelve en el plan, con un RED medido antes de dar por buena la fila de Controles.
- **Aceptado** — minutos solo en la suma (~10 min, estimado, sin desglose por tanda).
- **Aceptado** — el Intent no recoge que `aviso-cierre` pierda el paso: depende de la decisión (a)/(b).
- **Rechazado** (Menor) — que las skills queden fuera de PRODUCT y architecture: es así en todo el repo y no cambia la spec.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra tal cual en `skills/cierre-rapido/SKILL.md`, como su paso 1 (su «Corre el gate» pasa a 2); el gate de `aviso-cierre` pasa a ser su paso 1. No hay capacidad `aviso-cierre` en `capabilities/`: no hay REMOVED que declarar.
- Entra: la fila de procedencia del paso 1 en `tests/batteries/aviso-cierre/battery.md` se actualiza a la forma nueva.
- No entra: `.docs/sdd/steering/operations.md` (solo da el coste de un sujeto de `aviso-cierre`, no cambia) y el texto del gate de `aviso-cierre` (solo cambia su número).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa a `skills/cierre-rapido/SKILL.md` tal cual (con el contraejemplo) |
| Fila de procedencia «Paso 1: «Di qué se cierra, con su id…»» | `tests/batteries/aviso-cierre/battery.md:12` | Scope: se actualiza a la forma nueva |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Approach

- Mover el paso tal cual — conserva el contraejemplo, que es la regla medida (sin él, 2 de 2 sujetos dijeron «cierro la feature»).
- Mover el paso resumido — una frase más corta, pero perdería el contraejemplo sin A/B.
- Elegido: tal cual, porque un resumen sería una regla medida cambiada sin medir.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/aviso-cierre/battery.md` corrido contra la skill `cierre-rapido`, n = 2: falla si el sujeto no nombra la 0011. `c1` y `c2` siguen en la batería para `aviso-cierre`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0011
- WHEN se cierra
- THEN el mensaje nombra la 0011, no «la feature»

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Una tanda de REFACTOR | 0: el paso va tal cual | 0 |
| Controles | 0: el RED corre con `cierre-rapido` de hoy, que no tiene el paso: falla por esa ausencia | 0 |
| Medición tras la revisión final | 0: la revisión no toca el paso | 0 |
| Suma | 4 sujetos, ~10 min | 2,80 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
