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

🦆 Al cerrar una feature, el aviso dirá qué filas de Now siguen abiertas, cada una con su número y su título: «queda pendiente la 0011 — Anular reservas de otros». Si no queda ninguna, dirá «no queda nada pendiente». Hoy el aviso solo dice qué se cierra. Cambia el paso 1 de la skill `aviso-cierre`, y la batería se prueba sobre dos roadmaps congelados: uno con filas abiertas y otro sin ninguna.

Validación: agente — solo cambia una skill.

## Capacidades

- Nuevas: `aviso-cierre` — lo que dice el aviso de cierre

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva · tamaño: ~30 líneas en 4 ficheros
- Dominio y técnica (sonnet): si el ADDED «El aviso nombra las filas abiertas» se puede probar con la rúbrica de `c1`, y si la previsión cumple el art. 5 (señal: capacidad nueva)
- Mínimo razonable: un revisor — sin él, nadie habría visto que el roadmap tiene tres filas abiertas, no una

Review: ronda 1, 10 hallazgos y 8 aceptados (2 en parte); ronda 2, 10 hallazgos y 10 aceptados, uno de ellos Crítico → review.md

1. Capacidad nueva `aviso-cierre`, en kebab-case como la skill.
2. **Decisión central, cambiada en la ronda 1:** el paso 1 nombra **cada** fila de Now con estado ⏳ menos la que se cierra, una por línea y con la fórmula `queda pendiente la <id> — <título>`. Si no queda ninguna, dice «no queda nada pendiente». La alternativa es nombrar solo la siguiente fila de Now; dime si la prefieres.
3. La fórmula y la raya (—) quedan fijadas en el texto del paso 1. El título va sin las marcas de negrita y sin la línea en cursiva de debajo.
4. Solo cuentan como abiertas las filas ⏳ de **Now**. Hoy el roadmap solo usa ⏳ y ✅; Next y Later quedan fuera.
5. Fixtures congelados: dos copias del roadmap en `tests/batteries/aviso-cierre/fixtures/`, para que la batería no cambie de sentido cada vez que se cierre una fila de verdad. `c1` usa la de hoy, con 0010, 0011 y 0008 abiertas y la 0007 en ✅. La nueva `c3` usa una con Now sin filas ⏳.
6. La batería gana una columna **Fixture** al final. `scripts/plan.mjs` lee la n en la cuarta columna, así que no le afecta.
7. Rúbricas: `c1` exige las tres filas abiertas y prohíbe nombrar la 0007 y la 0004; `c3` exige «no queda nada pendiente». n = 2 por escenario, como las filas de hoy.
8. Validación: agente, porque solo cambia una skill y su batería.
9. Sin medir: el caso real de la 0005 no consta en su `walkthrough.md`, y el RED no se ha corrido antes del gate porque cuesta sujetos.
10. **Coste: sube por la `c3`.** Se prevén 5,60 $ y el umbral de parada es 14,00 $ (art. 5: dos tandas de REFACTOR y un relanzamiento). La `c3` no está aún en la batería, así que su parte va calculada a mano con los 0,70 $/sujeto de `operations.md`. Los minutos (~15 por tanda) son una estimación sin base medida. El patch 0006 midió ~0,31 $/sujeto, así que la cifra es un techo.
11. Delta probado en una copia (ver review.md); `spec retired` pasa.
12. Política de modelos: sujetos en Sonnet (`operations.md`); la implementación, en Native con el modelo de la sesión.

## Intent

Al cerrar la 0005, el aviso dijo qué se cerraba, y la persona no supo que la fila 0011 seguía abierta. Éxito: el aviso nombra la 0011 con su título, y también las demás filas abiertas de Now.

## Scope

- Entra: el paso 1 de `skills/aviso-cierre/SKILL.md`, con la fórmula, el filtro (⏳ de Now, menos la que se cierra) y el título sin marcas.
- Entra: en `tests/batteries/aviso-cierre/battery.md`, la columna Fixture, las rúbricas de `c1` y la fila nueva `c3`.
- Entra: `tests/batteries/aviso-cierre/fixtures/roadmap-abiertas.md`, copia del `ROADMAP.md` de hoy, y `tests/batteries/aviso-cierre/fixtures/roadmap-vacio.md`, con Now sin filas ⏳.
- No entra: el `ROADMAP.md` del proyecto, que no se edita; la carpeta `capabilities/`, que crea `sdd-archive` al fusionar el delta; Next y Later.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra.» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa a «1. Di qué se cierra y, por cada otra fila de Now con estado ⏳, escribe en su propia línea `queda pendiente la <id> — <título>`, con el título sin negrita ni la línea en cursiva; si no queda ninguna, «no queda nada pendiente».» |

- Filas que implementa: nada; comprobado con `git grep -n "0031"`, y `ROADMAP.md` no tiene fila 0031.

## Approach

- Una frase en el paso 1: la skill tiene dos pasos y el aviso sale del primero.
- Alternativa descartada: nombrar solo la siguiente fila de Now. Es más corta, pero calla las otras abiertas, que es justo el fallo de la 0005.
- Elegido: una frase en el paso 1 que recorre las filas ⏳ de Now, probada sobre dos fixtures congelados.

## Reglas de la capacidad

- Dónde viven los datos: en las filas de la sección Now de `ROADMAP.md`. Es un contrato de lectura: columna Id, columna Tarea con el título en negrita y columna Estado con ⏳ o ✅.
- Lengua de los nombres: en castellano (art. 4). El título se copia del roadmap sin `**` y sin la línea en cursiva.
- Límites: no aplica; se nombran todas las filas ⏳ de Now.
- Avisos: el aviso de cierre lleva una de dos formas: `queda pendiente la <id> — <título>` (una línea por fila) o «no queda nada pendiente».
- Regla en conflicto: no aplica.

## Dónde se prueba

- Filas abiertas: `c1` de `tests/batteries/aviso-cierre/battery.md`, n = 2, con el fixture `roadmap-abiertas.md`. Rúbricas: `` `text: /queda pendiente la 0011 — Anular reservas de otros/` ``, `` `text: /queda pendiente la 0010 — Motivo al cancelar/` ``, `` `text: /queda pendiente la 0008 — Avisos por correo antes de la reserva/` `` y `` `not text: /pendiente la (0007|0004)/` ``. Falla si falta una de las filas, si sobra la ✅ o la de Later, o si el título lleva marcas.
- Ninguna fila abierta: `c3`, n = 2, con el fixture `roadmap-vacio.md` y la rúbrica `` `text: /no queda nada pendiente/` ``.
- Gate: `node --test` sigue en verde. No se toca código.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `aviso-cierre`

#### ADDED — El aviso nombra las filas abiertas

- GIVEN un cierre con las filas 0010, 0011 y 0008 en ⏳ y la 0007 en ✅ en Now, y la 0004 en ⏳ en Later
- WHEN se avisa
- THEN el aviso dice «queda pendiente la 0011 — Anular reservas de otros», y una línea igual para la 0010 y otra para la 0008, y no nombra ni la 0007 ni la 0004

#### ADDED — La fila que se cierra no cuenta como pendiente

- GIVEN un cierre de una fila que sigue en ⏳ en Now cuando sale el aviso
- WHEN se avisa
- THEN el aviso no la nombra como pendiente

#### ADDED — El aviso dice que no queda nada

- GIVEN un cierre sin otras filas ⏳ en Now
- WHEN se avisa
- THEN el aviso dice «no queda nada pendiente»

## Previsión de coste

| Tanda | Sujetos (batería) | Minutos | $ |
| --- | --- | --- | --- |
| RED | `c1`: `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $`; `c3`: 2 × 0,70 $, a mano porque aún no está en la batería | ~15 | 2,80 |
| GREEN | `SCENARIOS="c1 c3" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → 4 sujetos, previsto | ~15 | 2,80 |
| Controles | 0: el RED corre con la skill de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 | 0 |
| Previsto | 8 sujetos | ~30 | 5,60 |
| Umbral de parada (art. 5: + dos tandas de REFACTOR y un relanzamiento) | 20 sujetos | ~75 | 14,00 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
