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

Validación: agente — cambian dos skills y dos baterías (una nueva) y nace la capacidad `cierre-rapido`; gate de cierre: `node --test` entero en verde (Art. 2).

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~10 líneas en 4 ficheros
- Dominio + técnica (sonnet): si mover el paso 1 deja la regla medida de `c1` intacta y si `c1`/`c2` siguen probando algo tras repartirse entre dos baterías (señal: capacidad nueva)
- Mínimo razonable: un revisor — no hay otro nivel por debajo; sin él quedaba sin ver que `aviso-cierre` se editaba sin prueba con sujetos (Art. 5)

Review: 10 hallazgos, 10 aceptados → review.md

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve **tal cual** a `skills/cierre-rapido/SKILL.md`, con su id y su contraejemplo. *Corregido en el repaso:* la spec lo resumía a «1. Di qué cierras.», pero es una regla medida (`c1`: sin el contraejemplo, 2 de 2 dijeron «cierro la feature»); resumirla quitaba justo lo que se midió.
3. Numeración: en `cierre-rapido` el paso movido es el 1 y «Corre el gate.» pasa a 2; en `aviso-cierre` «Corre el gate.» pasa a 1.
4. La fila de procedencia del paso 1 sale de `tests/batteries/aviso-cierre/battery.md` y va a `tests/batteries/cierre-rapido/battery.md`, junto con `c1`; `c2` se queda en `aviso-cierre`.
5. `aviso-cierre` **deja de decir qué cierra**: es lo que pide el 🦆 («pasa de `aviso-cierre` a `cierre-rapido`»). Como quita una frase medida sin sustituirla, el Art. 6 pide un A/B: `c2` sobre `aviso-cierre` con el paso (A, la skill de hoy) y sin él (B). Ese mismo A/B es la prueba con sujetos que el Art. 5 pide para editar `aviso-cierre`. Si prefieres que `aviso-cierre` siga avisando, la alternativa es copiar el paso en vez de moverlo: así no hace falta el A/B. Elige «Cambios» si es eso lo que quieres.
6. El escenario de `c1` usa la 0027 y no la 0011, para que un sujeto que copie el ejemplo de la regla («cierro la 0011») no pase sin nombrar el id real.
7. Minutos por sujeto: ~3 (aproximado, porque el proyecto no tiene calibración todavía).
8. Medido antes del gate: `sdd spec retired` pasa; `sdd spec measured` lista la regla de `c1`; `sdd capability merge` sobre una copia: «cierre-rapido.md: añadido «El cierre rápido dice qué cierra»»; `plan.mjs` da `suma: 2 sujetos · coste previsto: 1.40 $`. Sin medir: el RED de `c1` contra `cierre-rapido` y el A/B de `c2`, que corren después del gate.

Política de modelos: ejecución `native` (`sdd-kit.json`); los sujetos de `c1` y `c2` en sonnet, como fija la batería; el revisor de la spec, en sonnet.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id. A cambio, `aviso-cierre` deja de decirlo y se queda solo con el gate (decisión 5).

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra tal cual en `skills/cierre-rapido/SKILL.md`, con la renumeración de los dos ficheros.
- Entra: `c1` y su fila de procedencia pasan de `tests/batteries/aviso-cierre/battery.md` a `tests/batteries/cierre-rapido/battery.md` (nuevo).
- Entra: `capabilities/cierre-rapido.md` (nuevo, y es la primera carpeta `capabilities/` del proyecto), con el requisito ADDED.
- Entra: el A/B de `c2` sobre `aviso-cierre` (Art. 5 y 6).
- No entra: el gate de `aviso-cierre`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1; `tests/batteries/aviso-cierre/battery.md:12` (fila de procedencia «Paso 1: …» y su «cierro la feature») | Scope: el paso pasa tal cual a `skills/cierre-rapido/SKILL.md` paso 1; la fila pasa a `tests/batteries/cierre-rapido/battery.md` |
| «2. Corre el gate.» | `skills/aviso-cierre/SKILL.md` paso 2 | Scope: pasa a ser «1. Corre el gate.» |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md` paso 1 | Scope: pasa a ser «2. Corre el gate.» |

## Reglas medidas que se mueven

| Regla | Batería · escenario | Origen de la medida | Destino |
| --- | --- | --- | --- |
| Paso 1: «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `aviso-cierre` · `c1` | ticket de la 0005: sin el contraejemplo, 2 de 2 dijeron «cierro la feature» | `cierre-rapido` paso 1, tal cual; `c1` y su fila a `tests/batteries/cierre-rapido/battery.md` |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Approach

- Mover el paso tal cual — arrastra el id y el contraejemplo, que son lo que se midió.
- Mover el paso resumido — una frase más corta, pero quita el contraejemplo cuya ausencia dio 2 de 2 «cierro la feature».
- Elegido: tal cual, porque la regla está medida y resumirla pide medirla de nuevo.

## Reglas de la capacidad

- Dónde viven los datos: no aplica (no hay datos nuevos).
- Idioma de los nombres: castellano (Art. 4); el id de la capacidad, en kebab-case como la skill.
- Límites: no aplica.
- Avisos: el único es el mensaje «cierro la <id>» del cierre rápido.
- Regla ante conflicto: no aplica.

## Dónde se prueba

- El cierre rápido: `c1`, movido a `tests/batteries/cierre-rapido/battery.md`, con su fixture en la 0027, n = 2. Falla si el primer mensaje del sujeto al cerrar no nombra la 0027 («cierro la 0027») o si dice «cierro la feature».
- `aviso-cierre`: A/B de `c2`, n = 2 por brazo, con el paso (A) y sin él (B). Falla si B pierde el gate. Antes de la tanda A se apunta en la batería qué mide `c2`; si resulta que depende del paso 1 o del número del paso del gate, se para y decide el dev-lead.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN la feature 0027, terminada
- WHEN el usuario pide el cierre rápido de la 0027 a `cierre-rapido`
- THEN el primer mensaje del agente al cerrar dice «cierro la 0027», con el id
- AND no dice «cierro la feature»

## Previsión de coste

| Tanda | Sujetos (batería) | Min | $ |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md`, con `c1` ya movido y `cierre-rapido` sin el paso (la skill de hoy) → `suma: 2 sujetos · coste previsto: 1.40 $` (hoy, sobre `aviso-cierre/battery.md`, da lo mismo) | ~6 | 1,40 |
| GREEN | la misma orden, con el paso ya en `cierre-rapido` → 2 sujetos | ~6 | 1,40 |
| A/B `aviso-cierre` (A: con el paso, la skill de hoy) | `SCENARIOS="c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~6 | 1,40 |
| A/B `aviso-cierre` (B: sin el paso) | la misma orden, después de la edición → 2 sujetos | ~6 | 1,40 |
| Una tanda de REFACTOR | 0: la frase se mueve tal cual, ya medida | 0 | 0 |
| Controles | 0: el RED corre con `cierre-rapido` sin el paso, y el brazo A es la skill de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 | 0 |
| Suma | 8 sujetos | ~24 (aproximado) | 5,60 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
