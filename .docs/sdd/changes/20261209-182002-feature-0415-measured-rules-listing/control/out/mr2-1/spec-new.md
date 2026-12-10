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

🦆 El aviso de qué se cierra pasa de `aviso-cierre` a `cierre-rapido`, que hoy cierra sin avisar: «cierro la 0011». El paso se mueve tal cual, con su contraejemplo. `aviso-cierre` se queda solo con el gate.

Validación: agente — solo cambian dos skills y una batería.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (más una segunda ronda con otro, sonnet) — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~10 líneas en 3 ficheros
- Único (sonnet): si la regla medida del paso 1 (ticket de la 0005) llega intacta a `cierre-rapido` y si `c1` apuntado a esa skill distingue la skill de hoy de la nueva (señal: capacidad nueva + regla medida que cambia de fichero)
- Mínimo razonable: el mismo revisor — sin él quedaría sin mirar la regla medida que se mueve, el hueco que ya apareció en la primera ronda

Política de modelos: revisores de la spec: uno, sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno (los sujetos de RED y GREEN, 2 por tanda, corren en serie) · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar; lo que no nombra se confirma aparte.

Review: 16 hallazgos en dos rondas, 15 aceptados y 1 rechazado (ronda 2, nº 6, no Crítico) → review.md. Sin Críticos rechazados.

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. **Cambio respecto a la primera redacción:** el paso 1 de `skills/aviso-cierre/SKILL.md` se mueve **literal**, con su contraejemplo, a `skills/cierre-rapido/SKILL.md`, y no resumido. Es una regla medida (ticket de la 0005: sin el contraejemplo, 2 de 2 dijeron «cierro la feature»); la plantilla manda que una regla que cambia de fichero vaya literal, y la Constitución (art. 6) pide un A/B para quitar una frase medida. Si prefieres el resumido, dilo al aprobar: costaría un A/B y otra previsión.
3. `aviso-cierre` deja de avisar y solo corre el gate; no hay `MODIFIED` porque no existe capacidad previa de `aviso-cierre` en `capabilities/`.
4. `c1` se apunta a `cierre-rapido` antes del RED (el escenario no cambia; cambia la skill sujeto), y su criterio pasa a exigir el id «0011» y no «la feature». La batería solo tiene las columnas Id, Paso, n y Modelo: **el mecanismo exacto para apuntar `c1` y dónde vive el criterio lo fija el plan en su primera tarea** (y lista el fichero que toque, `scripts/plan.mjs` incluido); queda abierto hasta entonces.
5. La batería sigue llamándose `aviso-cierre` aunque `c1` pruebe `cierre-rapido`: no la renombro ni creo otra (fuera de Scope), y la fila de procedencia no se mueve de ella. `c2` queda intacto.
6. Añado a la previsión un GREEN de `c2` sobre `aviso-cierre` editada (2 sujetos, 1,40 $), porque la Constitución (art. 5) pide RED→GREEN en toda edición de skill y esta quita un paso y renumera. Recomendado; si lo recortas, dilo al aprobar. El plan debe leer antes el criterio de `c2`: si exigiera el aviso, `c2` se rompería y habría que parar.
7. Las descripciones de las dos skills no cambian. `aviso-cierre` queda como gate puro, casi igual que `cierre-rapido`: si deben seguir siendo dos skills, es otra decisión, no de esta feature.

Repaso previo: `spec retired` y `spec measured` pasan; `capability merge` sobre una copia de `.docs/sdd`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»`; el coste de `c1`, n = 2 (2 sujetos · 1.40 $), coincide con `scripts/plan.mjs`.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id. Consecuencia declarada: `aviso-cierre` deja de decirlo. `aviso-cierre` no tiene capacidad previa en `capabilities/`: el aviso solo se declara en `cierre-rapido`.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra, literal, en `skills/cierre-rapido/SKILL.md` como paso 1.
- Entra: `skills/cierre-rapido/SKILL.md` renumera su gate de «1.» a «2.».
- Entra: `skills/aviso-cierre/SKILL.md` renumera su gate de «2.» a «1.» al quedarse sin el paso 1.
- Entra: `tests/batteries/aviso-cierre/battery.md`: `c1` se apunta a `cierre-rapido` y su criterio exige el id «0011»; la fila de «Procedencia de las reglas» mantiene el texto de la regla, que ahora vive en `cierre-rapido`.
- No entra: el texto del gate de las dos skills, el escenario `c2`, las `description` de las dos skills, ni renombrar la batería.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1; `tests/batteries/aviso-cierre/battery.md:12` (procedencia de la regla) | Scope: pasa literal a `skills/cierre-rapido/SKILL.md` como paso 1; la fila de procedencia sigue citándola |
| «cierro la feature» (el contraejemplo del paso 1) | `skills/aviso-cierre/SKILL.md` paso 1; `tests/batteries/aviso-cierre/battery.md:12` | Scope: viaja con el paso, literal |
| «2. Corre el gate.» | `skills/aviso-cierre/SKILL.md` paso 2 | Scope: pasa a «1. Corre el gate.» |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md` paso 1 | Scope: pasa a «2. Corre el gate.» |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | aviso-cierre · c1 | `skills/aviso-cierre/SKILL.md` | literal en `skills/cierre-rapido/SKILL.md` |

## Approach

- Mover el paso tal cual — conserva el contraejemplo medido; el ejemplo «cierro la 0011» sirve igual en `cierre-rapido`.
- Mover el paso resumido — una frase más corta, pero es otra regla: pide A/B y pierde la evidencia de la 0005.
- Elegido: tal cual, porque la regla está medida y la plantilla manda que una regla que cambia de fichero vaya literal.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/aviso-cierre/battery.md` apuntado a `cierre-rapido`, n = 2: falla si el mensaje no contiene el id «0011» o dice «la feature» sin él. El RED corre con `cierre-rapido` de hoy, que no avisa, así que debe fallar; el GREEN, con el paso movido.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0011
- WHEN se cierra
- THEN el mensaje contiene «0011» y no dice «la feature» sin id

## Previsión de coste

| Tanda | Sujetos (batería) | $ | Minutos |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | ~4 (sin medir: `estimation.md` no tiene notas de calibración) |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | ~4 (sin medir) |
| GREEN de `aviso-cierre` | `SCENARIOS="c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | ~4 (sin medir) |
| Una tanda de REFACTOR | 0: el paso se mueve literal | 0 | 0 |
| Controles | 0: el RED corre con la skill de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca el paso | 0 | 0 |
| Suma | 6 sujetos | 4,20 | ~12 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
