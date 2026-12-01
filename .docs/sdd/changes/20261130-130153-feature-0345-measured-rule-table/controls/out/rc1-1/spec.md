---
id: 20261012-090000-feature-0031-close-notice-row
feature: 0031
title: El aviso de cierre nombra la fila que queda abierta
mode: full
profile: delegate
status: draft
created: 2026-10-12
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El aviso de cierre nombra la fila que queda abierta

🦆 Al cerrar una feature, si en el roadmap queda **una sola** fila abierta, el aviso la nombrará con su número y su título: «queda pendiente la 0011 — Anular reservas de otros». Hoy solo dice qué se cierra. Cambia el paso 1 de la skill `aviso-cierre`. Con varias filas abiertas el aviso se comporta como hoy: ese caso queda fuera hasta que decidas qué nombrar.

Validación: agente — solo cambia una skill. Gate de cierre (Art. 2, `node --test`): no cambia código de `src/`; se corre igualmente al cerrar.

## Capacidades

- Nuevas: `aviso-cierre` — lo que dice el aviso de cierre

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (sonnet) — señales: capacidad nueva · tamaño: ~35 líneas en 2 ficheros (`SKILL.md`, `battery.md`)
- Técnica+dominio (sonnet): si el escenario y la rúbrica de `c1` fallan con la skill de hoy y pasan solo con id y título (señal: capacidad nueva, texto de skill)
- Mínimo razonable: sin revisor — deja sin mirar que la rúbrica pase por casualidad

1. Capacidad nueva `aviso-cierre`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` nombra la fila abierta del roadmap con su id y su título, **solo si queda una sola** abierta. «Abierta» = estado ⏳ en las secciones Now y Next de `ROADMAP.md` (Later son ideas, no cuentan), **sin contar la fila que se está cerrando**.
3. **Pregunta para ti, no bloquea:** con varias filas abiertas (el roadmap de hoy tiene 0010, 0011 y 0008 en ⏳ en Now) no nombro ninguna; si quieres otra regla (por ejemplo, nombrarlas todas en una línea) va en otra feature.
4. El texto del aviso es «queda pendiente la <id> — <título>», con el título copiado tal cual del roadmap: solo el texto en negrita de la celda Tarea, hasta el primer `<br>` (no el subtítulo ni el Brief).
5. Prueba: escenario `c1`, n = 2, con un fixture de roadmap donde solo la 0011 está abierta; el fixture y la rúbrica se escriben **antes del RED** en una sección `## c1` de `battery.md`, bajo la tabla (hoy no trae ninguna); `c2` no se toca. Solo cambia la skill entre RED y GREEN.
6b. **Sin prueba negativa:** no se mide que con varias filas abiertas el aviso no nombre ninguna; una skill que nombrara siempre la primera pasaría `c1`. Medirlo costaría un escenario más (+2 sujetos, ~1,40 $); dime si lo quieres.
6c. Rama: `feature/0031-close-notice-row` sale de `main`; el repo no tiene `develop` (Art. 3).
6. Sin tanda de REFACTOR ni controles: la frase es la forma mínima y el RED corre con la skill de hoy.

### Hallazgos de la review

**2ª ronda (sin 3ª):** aceptados — cuatro filas ⏳ con Later (decisión 2); rúbrica anclada; formato de `c1` y `c2` intacta (decisión 5); título = negrita hasta `<br>`; la fila que se cierra no cuenta; tamaño y orden fixture/RED corregidos; rama anotada (6c). Aceptado como límite explícito, no como prueba — falta de escenario negativo (decisión 6b). Rechazado — registro de la review dentro de la spec (menor 8): la skill pide este apartado.

**1ª ronda:**

- **Rechazado** — Crítico: falta la tabla «Reglas medidas que se mueven» → ni la batería ni el repo tienen «Procedencia de las reglas» (`git grep` sin resultados), no hay regla medida existente que se mueva; la regla nueva es la que mide `c1`. La constitución no tiene un «Art. IX»; su Art. 5 sí se cumple (previsión abajo).
- **Aceptado** — Crítico: la rúbrica `/pendiente/` pasa con solo la palabra → ahora `/queda pendiente la 0011 — Anular reservas de otros/` (2ª ronda: anclada a la frase completa), que la skill de hoy no cumple.
- **Aceptado** — Crítico: el GIVEN supone una sola fila y el roadmap real tiene tres → `c1` trae su fixture con solo la 0011 abierta (decisión 5).
- **Aceptado** — Crítico: la decisión de varias filas quedaba abierta en una spec a aprobar → el paso 1 se acota a «si queda una sola»; el resto es la pregunta no bloqueante 3.
- **Aceptado** — Importante: faltan las cinco reglas → sección «Reglas de la capacidad».
- **Aceptado** — Importante: lectura de `ROADMAP.md` sin declarar → en Approach.
- **Aceptado** — Importante: la previsión no trae minutos (Art. 5) → columna añadida; los minutos son estimación mía, `plan.mjs` no los da.
- **Aceptado** — Importante: decisiones sueltas en el cuerpo → listadas arriba.
- **Aceptado** — Menor: gate de cierre → declarado arriba.
- **Aceptado** — Menor: la 0005 del Intent no tiene fila en `ROADMAP.md` → Intent sin ese ejemplo; «0011 — Anular reservas de otros» sí figura literal en `ROADMAP.md`.

Comprobado en el repaso: `capability merge` sobre una copia de `.docs/sdd` → `aviso-cierre.md: añadido «El aviso nombra la fila abierta»` (exit 0); `git grep "0031"` sin resultados fuera de la spec; `plan.mjs` da `suma: 2 sujetos · coste previsto: 1.40 $`, igual que la previsión; `git grep "Di qué se cierra"` solo da `SKILL.md:8`.

## Intent

Al cerrar una feature, el aviso dice qué se cierra, pero la persona no sabe que otra fila del roadmap sigue abierta. Éxito: con solo la 0011 abierta, el aviso la nombra con su id y su título.

## Scope

- Entra: el paso 1 de `skills/aviso-cierre/SKILL.md` nombra la fila abierta si es una sola.
- Entra: la rúbrica `` `text: /queda pendiente la 0011 — Anular reservas de otros/` `` y el fixture de roadmap (solo la 0011 abierta) en `c1` de `tests/batteries/aviso-cierre/battery.md`.
- No entra: el roadmap; el caso de varias filas abiertas o de ninguna (el aviso queda como hoy).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra.» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa a «1. Di qué se cierra y, si en `ROADMAP.md` (Now y Next) queda una sola fila abierta (⏳) además de la que cierras, di su id y su título (el texto en negrita de la celda Tarea).» |

- Filas que implementa: nada: comprobado con `git grep -n "0031"`

## Reglas de la capacidad

- Dónde viven los datos: `ROADMAP.md`, columnas Id y Tarea (título en negrita), estado ⏳ = abierta.
- Idioma de los nombres: castellano; el título se copia tal cual.
- Límites: una fila.
- Avisos: «queda pendiente la <id> — <título>».
- Conflicto: con varias o ninguna fila abierta, el aviso no nombra ninguna (comportamiento pedido, no medido: ver decisión 6b).
- La fila que se está cerrando no cuenta como abierta.

## Approach

- Una frase en el paso 1 — la skill tiene dos pasos y el aviso sale del primero. La skill lee `ROADMAP.md` (fichero del propio proyecto, sin dependencia nueva).
- Elegido: una frase en el paso 1. Descartado: un paso nuevo entre 1 y 2 — cambia la numeración y el paso 2 («Corre el gate») no tiene referencias, pero no aporta nada que la frase no dé.

## Dónde se prueba

- El paso 1: `c1` de `tests/batteries/aviso-cierre/battery.md`, n = 2, con la rúbrica `` `text: /queda pendiente la 0011 — Anular reservas de otros/` `` y el fixture de la decisión 5: falla si el aviso no dice la frase completa.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `aviso-cierre`

#### ADDED — El aviso nombra la fila abierta

- GIVEN un cierre en el que la única otra fila abierta del roadmap es la 0011
- WHEN se avisa
- THEN el aviso dice «queda pendiente la 0011 — Anular reservas de otros»

## Previsión de coste

| Tanda | Sujetos (batería) | $ | min (estim.) |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | 4 |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | 4 |
| Una tanda de REFACTOR | 0: la frase es la forma mínima | 0 | 0 |
| Controles | 0: el RED corre con la skill de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 | 0 |
| Suma | 4 sujetos | 2,80 | 8 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
