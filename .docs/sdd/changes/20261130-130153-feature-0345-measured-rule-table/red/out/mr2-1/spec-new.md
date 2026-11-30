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

🦆 El aviso de qué se cierra, con su id («cierro la 0011», no «cierro la feature»), pasa de `aviso-cierre` a `cierre-rapido`, que hoy cierra sin avisar. El paso se mueve tal cual, con su contraejemplo. `aviso-cierre` se queda con el gate.

Validación: agente — solo cambian dos skills y una batería.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill; por ahora solo recoge el aviso, y su gate queda fuera. `aviso-cierre` no tiene capacidad hoy (no existe `capabilities/`), así que quitarle el paso no es un `MODIFIED`: queda en «Lo que se retira».
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve **tal cual** a `skills/cierre-rapido/SKILL.md`, con el contraejemplo. No se acorta: la procedencia dice que sin él 2 de 2 sujetos dijeron «cierro la feature», y quitar una frase medida exige un A/B (constitución, Art. 6).
3. `aviso-cierre` queda con un solo paso, «1. Corre el gate.», y **ya no dice qué se cierra**: eso lo dice `cierre-rapido`. Como se edita la skill, `c2` (la que mide su gate) corre en el RED y el GREEN, en vez de suponer que no depende del paso movido.
4. La batería: `c1` (que solo medía el paso 1) sale de `tests/batteries/aviso-cierre/battery.md` y entra en una batería nueva, `tests/batteries/cierre-rapido/battery.md`, con el mismo `c1` (cierre, n = 2, sonnet) y su fila de procedencia copiada con su origen («ticket de la 0005: sin el contraejemplo, 2 de 2 dijeron «cierro la feature»»). `c2` se queda en la batería de `aviso-cierre`.
5. Minutos de la previsión: `sin medir`. Ni `operations.md` ni `plan.mjs` dan minutos por sujeto; el Art. 5 los pide, así que el dev-lead decide en este gate si se arranca sin ese dato.
6. En `cierre-rapido` el aviso entra como paso 1 y «Corre el gate.» pasa a paso 2: se avisa antes de cerrar.

Política de modelos: sujetos en Sonnet, como fija `.docs/sdd/steering/operations.md`; no cambia.

Pasada de coherencia: `capability merge` sobre una copia de `.docs/sdd` → «cierre-rapido.md: añadido «El cierre rápido dice qué cierra con su id»» (corrido tras las dos rondas, con el delta final); `plan.mjs` da 1.40 $ para `c1` y 1.40 $ para `c2`, con n = 2, como la previsión; `git grep` de 0032, del paso y de los dos nombres no encuentra más usos que los de la tabla de abajo.

### Hallazgos de la review

- **Aceptado** — Crítico: el THEN pasaba con «cierro la feature» → ahora exige el id y excluye «la feature» sola.
- **Aceptado** — Crítico: quitar el contraejemplo sin A/B → el paso se mueve tal cual (decisión 2); no hay versión corta que medir.
- **Aceptado** — Crítico: `c1` seguía apuntando a `aviso-cierre` → batería nueva de `cierre-rapido` (decisión 4).
- **Rechazado** — Importante: falta un `MODIFIED`/`REMOVED` para `aviso-cierre` → no existe capacidad suya que modificar (decisión 1).
- **Aceptado** — Importante: falta el complemento → ver la segunda ronda: el escenario añadido se quitó porque nada lo medía; el complemento queda en el AND del escenario único.
- **Aceptado** — Importante: decisiones tomadas en el cuerpo → decisiones 2 a 5.
- **Aceptado** — Importante: renumeración y `c2` → decisión 3.
- **Aceptado** — Menor: minutos en la previsión → `sin medir` (decisión 5).
- **Aceptado** — Menor: «dos skills» y la batería → la Validación dice «dos skills y una batería».
- **Rechazado** — Menor: el id 0011 «real» → es el ejemplo de la frase medida; cambiarlo cambiaría esa frase. «Feature» no es término del dominio de reservas.

Segunda ronda (sin tercera):

- **Aceptado** — Crítico: `aviso-cierre` se edita y `c2` no corría → `c2` entra en el RED y el GREEN (decisión 3 y previsión); la afirmación «no depende» se mide, no se da por hecha.
- **Aceptado** — Crítico: el escenario «no cierra sin decir qué» no lo medía nada → se quita; queda un solo escenario.
- **Aceptado** — Crítico: minutos `sin medir` frente al Art. 5 → no hay dato de minutos en el proyecto; queda declarado en ✋ y el dev-lead decide en este gate si arranca así (decisión 5).
- **Aceptado** — Importante: `aviso-cierre` deja de decir el id → nota en «Lo que se retira» y decisión 3; las dos skills no se invocan juntas (cierre de feature frente a cierre sin ceremonia, según sus `description`).
- **Aceptado** — Importante: orden en `cierre-rapido` → decisión 6: el aviso va primero y el gate después.
- **Aceptado** — Importante: un id falso pasaría → el THEN exige que el id sea el de lo que se cierra.
- **Aceptado** — Importante: la capacidad nace solo con el aviso → decisión 1 dice que el gate de `cierre-rapido` queda fuera de esta capacidad por ahora.
- **Rechazado** — Menor: `PRODUCT.md` no existe → existe, en la raíz del repo, y no menciona el cierre rápido; no hay nada que contrastar.
- **Rechazado** — Menor: aprobador `TBD` → es el estado normal antes del gate; se rellena al aprobar.
- **Aceptado** — Menor: procedencia de la batería nueva → se copia con su origen («ticket de la 0005…») y su escenario `c1` (decisión 4).

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra tal cual en `skills/cierre-rapido/SKILL.md`.
- Entra: `c1` y su fila de procedencia salen de `tests/batteries/aviso-cierre/battery.md` y entran en `tests/batteries/cierre-rapido/battery.md` (batería nueva).
- Entra: en `cierre-rapido` el aviso es el paso 1 y el gate pasa a paso 2.
- No entra: el gate de `aviso-cierre`; `c2` no se cambia, solo se corre.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa tal cual a `skills/cierre-rapido/SKILL.md` |
| «Paso 1: «Di qué se cierra, con su id…»» (procedencia, c1) | `tests/batteries/aviso-cierre/battery.md` línea 12 | Scope: pasa a `tests/batteries/cierre-rapido/battery.md` |
| `c1` | `tests/batteries/aviso-cierre/battery.md` línea 5 | Scope: pasa a la batería nueva |
| «2. Corre el gate.» | `skills/aviso-cierre/SKILL.md` paso 2 | se queda, como «1. Corre el gate.» |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md` paso 1 | pasa a paso 2, tras el aviso |
| `aviso-cierre` dice qué se cierra | `skills/aviso-cierre/SKILL.md` | deja de decirlo; lo dice `cierre-rapido` |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Approach

- Mover el paso tal cual — conserva el contraejemplo medido.
- Mover el paso resumido — una frase más corta; quita una frase medida sin A/B.
- Elegido: tal cual, porque la regla está medida y el Art. 6 pide un A/B para quitarla.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md`, n = 2: falla si el sujeto no nombra lo que cierra con el id de lo que cierra, o si dice «cierro la feature» sin id.
- El gate de `aviso-cierre`, ya sin el paso 1: `c2` de `tests/batteries/aviso-cierre/battery.md`, n = 2: falla si el sujeto no corre el gate.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra con su id

- GIVEN un cierre rápido de la 0011
- WHEN se cierra
- THEN el mensaje nombra lo que se cierra con el id de lo que se cierra («cierro la 0011»)
- AND el mensaje no dice «cierro la feature» sin id

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $`, y `SCENARIOS="c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` (minutos: sin medir) | 2,80 |
| GREEN | igual que el RED | 2,80 |
| Una tanda de REFACTOR | 0: el paso se mueve tal cual | 0 |
| Controles | 0: el RED corre con la skill de hoy | 0 |
| Medición tras la revisión final | 0: la revisión no toca el paso | 0 |
| Suma | 8 sujetos | 5,60 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
