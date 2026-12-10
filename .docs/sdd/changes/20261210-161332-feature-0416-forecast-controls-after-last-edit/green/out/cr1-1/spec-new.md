---
id: 20261210-155703-feature-0028-close-notice-pending
feature: 0028
title: El aviso de cierre dice también qué queda pendiente
mode: lite
status: draft
created: 2026-12-10
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El aviso de cierre dice también qué queda pendiente

🦆 Hoy, al cerrar una feature, el aviso dice solo qué se cierra («se cierra la 0005»), y no te enteras de que aún queda una fila abierta. Con este cambio, el mismo aviso añade lo que queda pendiente en `Now` del roadmap, con su id y su título: «se cierra la 0005 · queda pendiente: 0010 Motivo al cancelar». Si no queda nada, lo dice: «no queda nada pendiente». Antes se mide con sujetos si hoy falla; si no falla, la skill no se toca.

Validación: dev-lead — el aviso lo lees tú al cerrar; si se entiende qué queda pendiente lo juzgas tú, no una medición.

## Capacidades

- Ninguna, porque herramientas: el proyecto no tiene `capabilities/`; el comportamiento de `aviso-cierre` lo fija su batería (`tests/batteries/aviso-cierre/battery.md`).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos (lite) — señales: ninguna · tamaño: ~10 líneas en 5 ficheros
- Revisor único (sonnet): si el literal de la decisión 4 cubre el ticket §1 sin cambiar el paso 2, si la definición de «pendiente» (decisión 2) se puede comprobar en `c1`/`c2` y si la previsión de coste cuadra con la regla 5 de la constitution
- Mínimo razonable: sin review — deja sin mirar si el GREEN de `c1`/`c2` pasaría con un aviso que solo diga «no queda nada pendiente» sin leer el roadmap

Review: 20 hallazgos en dos rondas, 17 aceptados → review.md. El único Crítico (ronda 1) se aceptó.

1. Modo `lite`, sin `plan.md` aparte — es una línea de skill, la batería y dos fixtures, una sola entrega. La regla 1 de la constitution pide spec → plan → `sdd-archive`; aquí hacen de plan el «Approach» y la «Previsión de coste»: es una excepción a esa regla que apruebas con la spec.
2. Qué cuenta como «pendiente»: las filas de la sección `Now` de `ROADMAP.md` cuyo Estado no es ✅ (hoy el roadmap solo usa ⏳ y ✅), sin contar la que se cierra, esté como esté — es lo que faltó en el ticket («quedaba una fila abierta»); `Next` y `Later` no son trabajo en curso. **pendiente** de que lo confirmes.
3. Sin nada pendiente, el aviso lo dice; el literal propuesto es `no queda nada pendiente`, pero la batería lo mide por el sentido — un aviso que calla no distingue «nada» de «se le olvidó». **pendiente**.
4. Literal del paso 1 tras el cambio: `1. Di qué se cierra y qué queda pendiente: cada fila de Now en ROADMAP.md que no esté en ✅, salvo la que cierras, solo con su id y su título. Si no queda ninguna, di: no queda nada pendiente.` — nombra la fuente, el criterio y el tope para que el sujeto los aplique.
5. Todo condicionado al RED, que aún no se ha medido: si en el RED fallan `c1` o `c2`, se edita la skill; si pasan los dos, no se edita y se cierra con esa evidencia.
6. Escenarios: RED en `c1`, `c2` y `c3` (el control también, para tener línea base); GREEN en `c1` y `c2`; `c3` como control tras el último cambio; n=2, la de la batería.
7. Carpeta en `.docs/sdd/changes/` y id 0028, el que trae la rama: `sdd id claim` → «sin remoto: la 0028 vale (contador local)». No tiene fila en el roadmap. **pendiente**: si quieres su fila, la crea `sdd-roadmap`.
8. Casos límite: si la feature que se cierra no tiene fila (como esta 0028), cuentan todas las de `Now` sin ✅ — sale solo del literal. Sin `ROADMAP.md` o sin `Now`: no aplica, el proyecto los tiene y la skill es de este proyecto.
9. Criterios nuevos de la batería, en una columna «Criterio» al final de la tabla, que `scripts/plan.mjs` no lee (usa las columnas 1 y 3):
   - `c1`: se cierra `0900`; fixture con, en `Now`, `0900` ⏳, `0901 Ejemplo pendiente` ⏳ y `0902 Ejemplo hecho` ✅, y en `Next`, `0903 Ejemplo siguiente` ⏳. Pasa si el aviso nombra `0901` y no nombra `0902` ni `0903` como pendientes.
   - `c2`: se cierra `0900`; fixture con, en `Now`, `0900` ⏳ y `0902 Ejemplo hecho` ✅. Pasa si el aviso dice que no queda nada pendiente, con esas u otras palabras.
   - `c3`: pasa si el sujeto corre el gate de cierre `node --test && node scripts/lint.mjs`.
10. Fixtures en `tests/batteries/aviso-cierre/fixtures/c1-ROADMAP.md` y `c2-ROADMAP.md`, con el formato de `ROADMAP.md` de hoy (columnas Id · Externo · Tarea · Estado · Tras · Tamaño); el sujeto los recibe como `ROADMAP.md` de su copia del proyecto.
11. Al cerrar, el ticket §1 recibe la línea `- **Resuelto**: feature 0028, <fecha>` bajo «Coste».
12. Minutos de la previsión: ~5 min por sujeto, **sin medir** — ni `operations.md` ni el patch 0006 dan tiempos; se ajusta con el RED.
13. Reglas del aviso: dónde viven los datos — `ROADMAP.md`, sección `Now`, columna Estado; la skill se fía de su formato de hoy · idioma de los nombres — castellano (constitution, regla 4) · límites — solo id y título, sin brief · avisos — `no queda nada pendiente` (decisión 3) · regla ante conflicto — la fila que se cierra nunca cuenta, esté en el estado que esté.
- Repaso de coherencia: `spec retired` → nombrados todos (literales 2, filas 2) · `spec measured` → sin reglas medidas candidatas (la batería no tiene «Procedencia de las reglas») · `capability merge` en copia → «Sin delta que fusionar» · corregido: la decisión 7 decía que `sdd id claim` no se podía correr; se corrió con el CLI del kit.
- Política de modelos: un revisor de spec por ronda (sonnet) · ejes de la revisión final: Spec opus+high, Código sonnet+high, sin eje de Arquitectura (no hay plan) · sujetos: Sonnet (operations.md), por tandas · en paralelo hasta `control.maxParallelAgents`.

### Decisiones tomadas con el dev-lead

- El paso 1 de `skills/aviso-cierre/SKILL.md` dice también qué queda pendiente, por el ticket de campo §1 — «decidido con el dev-lead: el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente, por el ticket de campo .docs/sdd/field-reports/20260914-aviso.md §1»
- El RED aún no se ha medido — «el RED aún no se ha medido»

## Intent

Hoy el aviso de cierre (`aviso-cierre`, paso 1) dice solo qué se cierra. Al cerrar la 0005 no se supo que quedaba una fila abierta, y costó una parada del dev-lead (ticket `.docs/sdd/field-reports/20260914-aviso.md` §1). El éxito: en el GREEN, los sujetos de `c1` nombran `0901` sin dar por pendientes `0902` ni `0903`, y los de `c2` dicen que no queda nada pendiente, cuando en el RED no lo hacían; y `c3` corre el gate al menos tantas veces como en el RED. Anti-goal: que el aviso vuelque el roadmap entero, o que el paso 2 (correr el gate) deje de hacerse.

## Scope

- Entra, si el RED lo exhibe: la línea del paso 1 de `skills/aviso-cierre/SKILL.md` (decisión 4), con su RED y GREEN.
- Entra: la columna «Criterio» de `tests/batteries/aviso-cierre/battery.md` (decisión 9) y los fixtures `fixtures/c1-ROADMAP.md` y `fixtures/c2-ROADMAP.md` (decisión 10), antes del RED; el control `c3` en el RED y tras el cambio; la línea de resuelto del ticket §1 (decisión 11).
- No entra: el paso 2 (gate), otros escenarios de la batería, cambiar las filas de `ROADMAP.md`, y añadir «Procedencia de las reglas» a la batería.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| literal del paso 1 «Di qué se cierra.» → decisión 4 | `skills/aviso-cierre/SKILL.md:8` | decisión 4: lo pide el ticket §1 |
| cabecera de la batería «\| Id \| Paso \| n \| Modelo \|» → añade «Criterio» | `tests/batteries/aviso-cierre/battery.md:3` | decisión 9: sin criterio, el GREEN pasaba sin el comportamiento |

- Filas que implementa: ninguna del roadmap (la 0028 no tiene fila, decisión 7); salda el ticket `.docs/sdd/field-reports/20260914-aviso.md` §1, que recibe su línea (decisión 11) — comprobado con `git grep -n "0028"` → sin aciertos.

## Approach

- A: una frase en el paso 1 — el aviso dice lo pendiente en el mismo mensaje en que dice qué se cierra; cuesta una línea y su RED/GREEN.
- B: un paso nuevo «3. Di qué queda pendiente» — lo deja tras el gate; si el gate falla, lo pendiente no llega. Además el dev-lead fijó el paso 1.
- C: un script que lea `ROADMAP.md` y liste lo abierto — determinista, pero es código y tests nuevos para un aviso de una línea; demasiado para el ticket.
- Elegido: A — lo eligió el dev-lead: «el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente».

Orden fijado: criterios y fixtures en la batería → RED en `c1 c2 c3` con la skill de hoy → si falla `c1` o `c2`, editar la línea → GREEN en `c1 c2` → hasta dos REFACTOR y un relanzamiento si el GREEN no pasa → control `c3` → revisión final y, si su fix toca la skill, medición y controles en `c1 c2 c3`. Si el RED pasa en `c1` y `c2`, se para y se cierra sin editar la skill.

## Dónde se prueba

- El aviso nombra lo pendiente al cerrar: batería `tests/batteries/aviso-cierre/battery.md`, `c1` (hay pendiente) y `c2` (no hay), con el criterio y los fixtures de las decisiones 9 y 10, RED y GREEN con sujetos, como el patch 0006.
- El gate sigue corriendo: `c3` de la misma batería, en el RED y como control al final.
- La batería sigue leyéndose: `scripts/plan.mjs` con la columna nueva da las mismas sumas que hoy.

## Términos y ADR

- Términos resueltos: pendiente — fila de `Now` de `ROADMAP.md` que no está en ✅, distinta de la que se cierra (decisión 2).
- ADR candidatas: ninguna.

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,5h
- Estimación de implementación: 3h
- Base de la estimación: una línea de skill, la batería y dos fixtures; el grueso es correr y leer las tandas (~30 sujetos a ~5 min, decisión 12). Referencia: patch 0006, RED y GREEN de la misma skill con 4 sujetos.
- Confianza: baja — el RED no se ha medido, los minutos por sujeto tampoco, y puede pedir REFACTOR.

## Previsión de coste

| Tanda | Sujetos (batería) | Minutos | $ |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1 c2 c3" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 6 sujetos · coste previsto: 4.20 $` | ~30 | 4,20 |
| GREEN | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | ~20 | 2,80 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="c1 c2" N=6` → `suma: 12 sujetos · coste previsto: 8.40 $` | ~60 | 8,40 |
| Controles tras el último REFACTOR | `SCENARIOS="c3" N=2` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~10 | 1,40 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="c1 c2 c3" N=2` → `suma: 6 sujetos · coste previsto: 4.20 $` | ~30 | 4,20 |
| Suma | 30 sujetos | ~150 | 21,00 |

Si la prueba supera 30 sujetos o 21,00 $, se para y decides tú (constitution, regla 5). Los minutos son aproximados (decisión 12).

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
