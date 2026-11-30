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

Review de spec propuesta: un revisor (sonnet) — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~15 líneas en 3 ficheros
- Técnica y dominio juntos (sonnet): si el THEN de `cierre-rapido` falla de verdad con «cierro la feature» y si la fila de procedencia del paso 1 sigue a la regla (señal: capacidad nueva)
- Mínimo razonable: el mismo revisor — deja sin cubrir la segunda lente, que aquí no aporta: no hay contrato, rol ni dato

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve a `skills/cierre-rapido/SKILL.md` **tal cual**, con su contraejemplo: la batería (`tests/batteries/aviso-cierre/battery.md`) dice que sin él 2 de 2 sujetos dijeron «cierro la feature». Cambio respecto al borrador, que lo resumía.
3. La batería se queda en su fichero (`tests/batteries/aviso-cierre/battery.md`, no existe otra): la fila de procedencia del paso 1 se queda en ella con «aplica a `cierre-rapido`» en su Origen, y la columna Paso de `c1` pasa de «cierre» a «cierre-rapido», que es lo que le hace cargar esa skill; `c2` sigue en «cierre» y carga `aviso-cierre`.
3 bis. `aviso-cierre` pierde el aviso a propósito y se queda solo con el gate: no hay capacidad `aviso-cierre` en `capabilities/`, así que no hay `MODIFIED`/`REMOVED` que declarar. Cada skill queda con sus pasos renumerados: `cierre-rapido` 1. Di qué cierras (el paso movido), 2. Corre el gate; `aviso-cierre` 1. Corre el gate. Los `description` no cambian.
3 ter. Como se edita `aviso-cierre`, Art. V pide su prueba: `c2` entra como control sin RED (hoy `aviso-cierre` ya corre el gate, no puede fallar), solo en GREEN. El paso no se borra, se mueve: `c1` sobre `cierre-rapido` prueba que la frase medida sigue en el proyecto, así que no pide el A/B del Art. VI.
3 quater. ⚠ Minutos: `plan.mjs` solo da sujetos y dólares y no hay medida en el repo. El Art. V los pide antes del primer sujeto: **necesito que el dev-lead dé una cifra o autorice la excepción** al aprobar.
4. Delta probado en una copia de `.docs/sdd`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»`; el repo no cambia.
5. No hay línea `Política de modelos:`: el kit cargado no la define; los sujetos son Sonnet, como en `operations.md`.

### Hallazgos de la review

- **Aceptado** — `aviso-cierre` pierde el aviso sin declararlo → decisión 3 bis: pérdida intencionada, sin capacidad previa que modificar.
- **Aceptado** — `aviso-cierre` se edita sin prueba (Art. V) → `c2` en «Dónde se prueba» y en la previsión.
- **Aceptado** — el THEN pasa sin el comportamiento → ahora exige «0011», la 0011 va en el prompt y el RED debe fallar.
- **Aceptado** — contradicción sobre dónde queda la fila de procedencia → decisión 3.
- **Aceptado** — la previsión no trae minutos → `sin medir` (decisión 3 quater).
- **Aceptado** — renumeración y `description` → decisión 3 bis y Scope.
- **Aceptado** — decisiones tomadas en el cuerpo → 3 bis, 3 ter y 3 quater.
- **Aceptado** (2.ª ronda, Crítico) — `c2` no puede fallar en RED → control sin RED (3 ter), con criterio propio; la previsión baja a 6 sujetos, 4,20 $.
- **Aceptado** (2.ª ronda, Crítico) — minutos sin declarar → 3 quater lo marca ⚠: lo decide el dev-lead al aprobar; no invento una cifra.
- **Aceptado** (2.ª ronda) — Art. VI → 3 ter; `c1` ↔ skill → columna Paso; el THEN pide «cierro la 0011» al abrir; el `git grep` citado.
- **Rechazado** (2.ª ronda) — delta de `aviso-cierre`: no hay capacidad previa y `c2` es un control, no un requisito nuevo. Batería con nombre de `aviso-cierre`: renombrarla rompe `operations.md:16`. 0,70 $ por sujeto: es la cifra del proyecto y de `plan.mjs`.
- **Rechazado** — la fila «Se queda" sobra en la tabla → la tabla pide un destino por cada hit de `git grep`; ahí va.
- **Rechazado** — «delta probado» no es comprobable → el kit exige escribir la línea del merge sobre una copia en ✋.
- **Rechazado** — `approvers: TBD` y `delegate` → el aprobador firma en este gate.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra en `skills/cierre-rapido/SKILL.md`.
- Entra: la fila de procedencia de ese paso en `tests/batteries/aviso-cierre/battery.md` (se queda ahí, con «aplica a `cierre-rapido`»), y `c1` apuntado a `cierre-rapido`.
- Entra: la columna Paso de `c1`: «cierre-rapido».
- Entra: la renumeración de pasos de las dos skills.
- No entra: el gate de `aviso-cierre`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa tal cual a `skills/cierre-rapido/SKILL.md` |
| «Paso 1: «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».»» | `tests/batteries/aviso-cierre/battery.md`, Procedencia de las reglas | Scope: la fila se queda en esa batería con «aplica a `cierre-rapido`»; `c1` apunta a `cierre-rapido` |
| `aviso-cierre` y su batería | `.docs/sdd/steering/operations.md:16`, `.docs/sdd/specs/20260915-090000-patch-0006-aviso/patch.md` | Se queda: sigue siendo la skill del gate y su batería; el patch es evidencia |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`; los hits de `aviso-cierre|cierre-rapido|cierro la` están en la tabla

## Approach

- Mover el paso tal cual — conserva el contraejemplo que la batería dice que hace falta.
- Mover el paso resumido — una frase más corta, pero sin el contraejemplo.
- Elegido: tal cual, porque el ticket de la 0005 midió que sin el contraejemplo 2 de 2 dicen «cierro la feature».

## Dónde se prueba

- `aviso-cierre` tras la edición: `c2`, n = 2, control sin RED: el mensaje corre el gate y no dice qué se cierra.
- El cierre rápido: `c1` (Paso «cierre-rapido») de `tests/batteries/aviso-cierre/battery.md` apuntado a `cierre-rapido`, n = 2, con la 0011 en el prompt del sujeto: falla si el mensaje no abre con «cierro la 0011» o dice «cierro la feature». El RED corre con la skill de hoy y debe fallar.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0011
- WHEN se cierra
- THEN el mensaje abre con «cierro la 0011» antes de correr el gate, y no dice «cierro la feature»

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| GREEN | `SCENARIOS="c1 c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| Una tanda de REFACTOR | 0: el paso se mueve sin cambiar | 0 |
| Controles | 0: el RED corre con la skill de hoy | 0 |
| Medición tras la revisión final | 0: la revisión no toca el paso | 0 |
| Suma | 6 sujetos · minutos: sin medir ⚠ | 4,20 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
