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

Validación: agente — cambian dos skills y sus baterías.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva · tamaño: ~15 líneas en 4 ficheros
- Dominio y técnica (sonnet): si mover el paso 1 quita de `aviso-cierre` una frase medida sin A/B, si `c1` mide el id o solo lo repite del prompt, y a qué batería va la fila de procedencia de `battery.md:12` (señal: capacidad nueva)
- Mínimo razonable: un revisor — no hay contrato público ni `MODIFIED` que pidan la segunda lente

Review: 8 hallazgos, 8 aceptados → review.md

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve **tal cual** a `skills/cierre-rapido/SKILL.md` como su paso 1, con el id y el contraejemplo: «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».». No se resume: `tests/batteries/aviso-cierre/battery.md:12` registra que sin el contraejemplo 2 de 2 sujetos dijeron «cierro la feature».
3. **`aviso-cierre` pierde el aviso**, como dice el 🦆: el cierre normal de una feature deja de decir qué cierra. Es quitar una frase medida sin sustituirla, así que lleva un A/B (Art. 6 / Art. IX) con `c1` y `c2` sobre `aviso-cierre` de hoy (A) y editada (B). La alternativa es copiar el paso a las dos skills: sin A/B y sin pérdida, pero `aviso-cierre` no se queda «solo con el gate». Si la prefieres, elige «Cambios».
4. Renumeración: en `cierre-rapido`, «1. Corre el gate.» pasa a «2. Corre el gate.»; en `aviso-cierre`, «2. Corre el gate.» pasa a «1. Corre el gate.». `c2` en el A/B comprueba que el gate sigue corriendo.
5. Batería propia: se crea `tests/batteries/cierre-rapido/battery.md` con `c1` (n = 2, sonnet) y la fila de procedencia de la regla, que sale de `tests/batteries/aviso-cierre/battery.md:12`. En la batería de `aviso-cierre` quedan `c1` y `c2` para el A/B.
6. Controles: ninguno aparte; el RED de `cierre-rapido` corre con la skill de hoy y el brazo A del A/B es la `aviso-cierre` de hoy.
7. Si la revisión final cambia la frase, se relanza el GREEN de `cierre-rapido` (2 sujetos, 1,40 $), dentro del margen de la previsión.

Política de modelos: los sujetos de las baterías, con sonnet (el que declaran); la implementación, en Native (`execution: native` de `sdd-kit.json`) con el modelo de la sesión.

Comprobaciones de la pasada de coherencia:

- `sdd spec retired`: pasa. `sdd spec measured`: lista la regla medida «Paso 1: «Di qué se cierra, con su id…»» (aviso-cierre · c1), que se mueve sin tocar su texto.
- Delta sobre una copia de `.docs/sdd`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»`.
- Filas que implementa: `git grep -n "0032"` no da nada.
- `sin medir`: el RED de `c1` contra el `cierre-rapido` de hoy y el brazo A del A/B corren en la Task 1, no antes del gate; los minutos por tanda son estimados.

### Decisiones que he tomado yo (pasada de coherencia)

- La versión resumida («1. Di qué cierras.») quitaba el id y el contraejemplo, justo lo que la 0005 midió como necesario; y el THEN («dice qué se cierra») no habría cazado «cierro la feature». Cambio el Approach a mover tal cual y el THEN a exigir el id.
- Añado al Scope y a «Lo que se retira o cambia de forma» la fila de `battery.md:12` y la renumeración de los pasos, que faltaban.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id. Precio aceptado: el cierre de `aviso-cierre` deja de decirlo, medido con A/B.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra tal cual como paso 1 de `skills/cierre-rapido/SKILL.md`; la renumeración de «Corre el gate.» en las dos skills; la batería nueva `tests/batteries/cierre-rapido/battery.md` con `c1` y la fila de procedencia que sale de `tests/batteries/aviso-cierre/battery.md:12`; el A/B de `aviso-cierre` con `c1` y `c2`.
- No entra: el gate de `aviso-cierre`; el texto de la regla, que no cambia.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md:8` paso 1; `tests/batteries/aviso-cierre/battery.md:12` | Scope: pasa tal cual a `skills/cierre-rapido/SKILL.md` como paso 1; la fila de procedencia pasa a `tests/batteries/cierre-rapido/battery.md`; en `aviso-cierre` se retira con A/B |
| «2. Corre el gate.» | `skills/aviso-cierre/SKILL.md:9` | Scope: pasa a «1. Corre el gate.» |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md:8` | Scope: pasa a «2. Corre el gate.» |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Approach

- Mover el paso tal cual — arrastra el id y el contraejemplo, que la 0005 midió como necesarios.
- Mover el paso resumido — una frase más corta, pero sin el contraejemplo vuelve el fallo medido (2 de 2 «cierro la feature»).
- Copiar el paso a las dos skills — sin pérdida en `aviso-cierre`, pero no es lo que pide el 🦆.
- Elegido: mover tal cual, porque la regla está medida y resumirla obligaría a medirla de nuevo; la pérdida en `aviso-cierre` se mide con A/B.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md`, n = 2: falla si la primera frase del cierre no lleva el id o si el sujeto dice «cierro la feature», aunque vaya junto al id.
- `aviso-cierre`: A/B con `c1` y `c2` de `tests/batteries/aviso-cierre/battery.md`, n = 2 por brazo: `c1` registra la pérdida del aviso; `c2` falla si el gate deja de correr tras la renumeración.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0011
- WHEN se cierra
- THEN la primera frase del mensaje dice qué se cierra con su id («cierro la 0011»), y el mensaje no dice «cierro la feature»

## Previsión de coste

| Tanda | Sujetos (batería) | Minutos (estimados) | $ |
| --- | --- | --- | --- |
| RED `cierre-rapido` | `c1`, n = 2, con la skill de hoy (misma tarifa que `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $`) | ~5 | 1,40 |
| GREEN `cierre-rapido` | `c1`, n = 2 | ~5 | 1,40 |
| A/B `aviso-cierre` — brazo A (hoy) | `SCENARIOS="c1 c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 4 sujetos · coste previsto: 2.80 $` | ~8 | 2,80 |
| A/B `aviso-cierre` — brazo B (editada) | el mismo comando → `suma: 4 sujetos · coste previsto: 2.80 $` | ~8 | 2,80 |
| Controles | 0: el RED y el brazo A corren con las skills de hoy | 0 | 0 |
| Medición tras la revisión final | 0 salvo que la revisión cambie la frase (decisión 7) | 0 | 0 |
| Suma prevista | 12 sujetos | ~26 | 8,40 |
| Margen: dos tandas de REFACTOR de `cierre-rapido` y un relanzamiento del brazo mayor | 4 + 4 sujetos | ~18 | 5,60 |
| Techo antes de parar (Art. 5) | 20 sujetos | ~44 | 14,00 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
