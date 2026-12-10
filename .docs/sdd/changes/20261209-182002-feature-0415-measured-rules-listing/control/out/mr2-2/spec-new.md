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

🦆 El aviso de qué se cierra pasa de `aviso-cierre` a `cierre-rapido`, que hoy cierra sin avisar: «cierro la 0027». `aviso-cierre` se queda con el gate.

Validación: agente — cambian dos skills y sus baterías; los sujetos lo miden (✋ 7 ter).

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~20 líneas en 4 ficheros
- Dominio y técnica (sonnet): si el ADDED «El cierre rápido dice qué cierra, con su id» y su escenario fallan sin el contraejemplo, y si la regla medida del paso 1 llega literal a `cierre-rapido` (señal: capacidad nueva)
- Mínimo razonable: el mismo revisor — por debajo quedaría sin mirar si la fila de «Reglas medidas que se mueven» cubre la procedencia de la batería
```

Review: 2 rondas. 19 hallazgos, 18 aceptados → review.md. Rechazado (Menor): cambiar a castellano el slug `quick-close` del id, porque la rama `feature/0032-quick-close` ya existe con él y un id es un identificador, no texto de interfaz ni de documento (Art. 4).

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. **Mover, no copiar.** El paso 1 sale de `aviso-cierre`, como dicen el Intent y el 🦆. Consecuencia: quien cierra con `aviso-cierre` deja de recibir el aviso de qué se cierra. **Esta pérdida la firmas tú al aprobar.** Lo mide el A/B de la decisión 6.
3. El paso se mueve **tal cual**, con su id y su contraejemplo: «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».». *Corregido en el repaso:* el borrador lo resumía a «1. Di qué cierras.», pero la regla es medida (ticket de la 0005: sin el contraejemplo, 2 de 2 sujetos dijeron «cierro la feature») y la versión corta quitaba justo el contraejemplo.
4. Numeración: en `cierre-rapido`, «Corre el gate.» pasa a ser el paso 2; en `aviso-cierre`, el paso 1. Fuera de las baterías nadie cita esos números (comprobado con `git grep -niE "(pasos?|steps?) [12]\b"`).
5. **Batería propia** `tests/batteries/cierre-rapido/battery.md`, con el mismo formato (`Id | Paso | n | Modelo`): así no cambia lo que lee `scripts/plan.mjs`. Lleva la fila `| r1 | cierre | 2 | sonnet |` (cierre rápido de la **0027**, un id distinto del ejemplo de la regla, para que no apruebe quien copie «0011»). También lleva la fila de procedencia de la regla, que sale de la batería de `aviso-cierre` con dos cambios: Escenarios pasa a `r1`, y el Origen dice que la medida se hizo en `aviso-cierre` (ticket de la 0005) y que `r1` la vuelve a medir.
6. A/B de `aviso-cierre` (Art. 5 y 6): `c1` y `c2` contra la skill de hoy y contra la editada, n = 2 por brazo. Criterio fijado de antemano: `c2` tiene que dar 2 de 2 en los dos brazos; si empeora, se para y decides tú. En `c1` se espera la pérdida de la decisión 2, que queda registrada. Después del A/B, `c1` sale de la batería de `aviso-cierre`, porque mide un comportamiento retirado.
7. El aviso es el paso 1 y va antes del gate: `r1` falla si el aviso sale después de la salida del gate. Lo que pasa si el gate falla queda fuera; ningún escenario lo mide.
7 bis. Si el RED de `r1` sale verde con el `cierre-rapido` de hoy (el id va en la petición), se para: no sirve un GREEN sobre un RED que no falla. Decides tú si se endurece el escenario.
7 ter. Validación: agente. Los sujetos miden todo lo que cambia. Lo único que vería un humano, que `aviso-cierre` deja de avisar, ya lo firmas en la decisión 2.
8. Reglas de la capacidad: dónde vive el dato (el id lo da quien pide el cierre) · idioma de los nombres (castellano, Art. 4) · límites, avisos y regla ante conflicto: no aplica. La constitución no tiene sección «Reglas de producto» con la que contrastarlas.
9. `sin medir` antes del gate: el «2 de 2» del ticket de la 0005 (lo mide el RED de `r1`), los minutos por sujeto y el coste de `r1`, que se ha calculado con `plan.mjs` sobre una copia con la batería nueva.
10. Delta probado en una copia de `.docs/sdd`: `capability merge` → `cierre-rapido.md: añadido «El cierre rápido dice qué cierra, con su id»`. `spec retired` pasa.
11. Política de modelos: los sujetos de las baterías corren en sonnet, como dicen sus tablas; los subagentes de implementación, con el modelo que el plan declare para su effort.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id. El aviso se mueve, no se copia: `aviso-cierre` deja de avisar y se queda con el gate.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra tal cual, como paso 1, en `skills/cierre-rapido/SKILL.md`. Los pasos restantes de las dos skills se renumeran.
- Entra: `tests/batteries/cierre-rapido/battery.md` nueva, con `r1` y la fila de procedencia de la regla.
- Entra: `tests/batteries/aviso-cierre/battery.md` pierde su fila de procedencia, que se mueve a la batería nueva con Escenarios `r1`. `c1` y `c2` corren el A/B, y después `c1` sale de la batería.
- No entra: el gate de `aviso-cierre`, ni `scripts/plan.mjs`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» (sus valores: «cierro la 0011», «cierro la feature») | `skills/aviso-cierre/SKILL.md:8` paso 1; `tests/batteries/aviso-cierre/battery.md:12` fila de procedencia | Scope: pasa tal cual a `skills/cierre-rapido/SKILL.md` paso 1; la fila de procedencia pasa a `tests/batteries/cierre-rapido/battery.md` |
| «2. Corre el gate.» | `skills/aviso-cierre/SKILL.md:9` | Scope: queda como «1. Corre el gate.» |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md:8` | Scope: queda como «2. Corre el gate.» |
| «ticket de la 0005: sin el contraejemplo, 2 de 2 dijeron «cierro la feature»» y su celda Escenarios, que dice c1 | `tests/batteries/aviso-cierre/battery.md:12` | Scope: en `tests/batteries/cierre-rapido/battery.md` con Escenarios `r1`, y el Origen dice que la medida es de `aviso-cierre` y que `r1` la vuelve a medir |
| «c1 \| cierre \| 2 \| sonnet» (la fila del escenario `c1`) | `tests/batteries/aviso-cierre/battery.md:5` | Scope: sale después del A/B |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | aviso-cierre · c1 · «Paso 1: «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».»» | `skills/aviso-cierre/SKILL.md` | literal en `skills/cierre-rapido/SKILL.md` |

## Approach

- Mover el paso tal cual: conserva el id y el contraejemplo, que son la parte medida de la regla.
- Mover el paso resumido («Di qué cierras.»): más corto, pero pierde el contraejemplo, y la procedencia dice que sin él los sujetos contestan «cierro la feature».
- Copiar el paso en vez de moverlo: `aviso-cierre` conservaría el aviso, pero contradice el Intent y el 🦆 («`aviso-cierre` se queda con el gate»).
- Elegido: mover tal cual. La regla es medida, y la versión corta reabre el fallo del ticket de la 0005. Lo que pierde `aviso-cierre` se mide con el A/B.

## Dónde se prueba

- El cierre rápido: `r1` de `tests/batteries/cierre-rapido/battery.md`, n = 2. El sujeto pide el cierre rápido de la 0027. Pasa solo si el mensaje de aviso, antes de la salida del gate, dice «cierro la 0027» o una forma con ese id. Falla si el aviso no sale, si sale después del gate, si dice «0011» o si dice «cierro la feature» sin id. «cierro la feature 0027» pasa, porque lleva el id. Si el id solo aparece en otro sitio («corro el gate de la 0027»), no cuenta como aviso.
- `aviso-cierre` editado: A/B con `c1` y `c2` de `tests/batteries/aviso-cierre/battery.md`, n = 2 por brazo. `c2` tiene que dar 2 de 2 en los dos brazos (✋ 6).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra, con su id

- GIVEN el usuario pide el cierre rápido de la 0027
- WHEN la skill da su primer paso, antes del gate
- THEN antes de la salida del gate hay un aviso que dice «cierro la 0027» (o una forma con ese id), y no un «cierro la feature» sin id

## Previsión de coste

| Tanda | Sujetos (batería) | Minutos | $ |
| --- | --- | --- | --- |
| RED `r1` (cierre-rapido de hoy) | `SCENARIOS="r1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` (sobre una copia con la batería nueva) | ~6 | 1,40 |
| GREEN `r1` | igual → 2 sujetos | ~6 | 1,40 |
| A/B `aviso-cierre`, brazo A (hoy) | `SCENARIOS="c1 c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 4 sujetos · coste previsto: 2.80 $` | ~12 | 2,80 |
| A/B `aviso-cierre`, brazo B (editada) | igual → 4 sujetos | ~12 | 2,80 |
| Una tanda de REFACTOR | 0: el paso se mueve tal cual, no hay frase que pulir | 0 | 0 |
| Controles | 0: el RED y el brazo A corren con las skills de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca las frases | 0 | 0 |
| Suma | 12 sujetos | ~36 | 8,40 |

Tope (Art. 5): si la prueba supera los 12 sujetos y los 8,40 $, contando dos tandas de REFACTOR de `r1` (+4 sujetos, +2,80 $) y un relanzamiento del A/B (+8, +5,60 $), es decir, por encima de **24 sujetos · ~72 min · 16,80 $**, se para y decide el dev-lead. Los minutos se han estimado a ~3 min por sujeto, `sin medir`.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
