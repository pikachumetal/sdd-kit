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

Review de spec propuesta: un revisor — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~20 líneas en 5 ficheros, más la capacidad que se genera al archivar (sin contrato público ni MODIFIED)
- Revisor único (sonnet, siete puntos): si el THEN "con su id" atrapa el caso real de la 0005 y si «Di qué cierras.» sustituye la regla medida sin perder su contraejemplo (señal: capacidad nueva + regla medida que se mueve)
- Mínimo razonable: este mismo — un revisor es ya el nivel más bajo; no deja nada sin cubrir salvo la segunda lente (técnica), que aquí no aplica

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve a `skills/cierre-rapido/SKILL.md` como «1. Di qué cierras.», más corto.
3. Riesgo que he visto al repasar: la procedencia de la regla en `tests/batteries/aviso-cierre/battery.md` dice que sin el ejemplo con id, 2 de 2 sujetos dijeron «cierro la feature». «Di qué cierras.» no lleva id ni ejemplo, así que el THEN pide el id (0011), no solo «qué se cierra»: si el RED/GREEN muestra que la frase corta no basta, se alarga. Tú decides si prefieres mover el paso entero.
4. `aviso-cierre` queda con un solo paso: el gate pasa a ser su paso 1.
5. Batería nueva `tests/batteries/cierre-rapido/battery.md` con `c1` (n = 2, sonnet) y la fila de procedencia del paso 1; la batería `aviso-cierre` conserva `c2`, sin fila de procedencia del paso 1. No he medido si `c2` depende de ese paso: queda `sin medir`.
6. `aviso-cierre` pierde el aviso (se mueve, no se copia): conserva su nombre y su descripción, pero solo corre el gate.
7. `cierre-rapido` renumera su gate a «2.»; `aviso-cierre` renumera el suyo a «1.». Es solo numeración: no lleva RED/GREEN propio, y `c2` queda `sin medir`.
8. Sin REMOVED en el delta: `aviso-cierre` no tiene capacidad en `capabilities/`, así que lo que pierde no tiene requisito que retirar. Su descripción «Usar al cerrar una feature.» se queda igual.
9. Contingencia: `c1` fija el prompt «cierra la 0011» y cuenta como fallo decir «cierro la feature» sin id; si el GREEN falla dos veces, se pasa al paso literal y decide el dev-lead.
10. Validación: agente, porque solo cambian dos skills.

### Hallazgos de la review

- **Rechazado** — Crítico: la regla cambia de fichero y se reescribe, debería ir literal → el Destino «sustituida por … — RED y GREEN» es una de las cuatro formas que admite la plantilla y la prueba está presupuestada; la forma corta la elegiste tú y el riesgo está en la decisión 3, donde puedes pedir el paso literal.
- **Aceptado** — Crítico: la previsión no cubría alargar la frase ni daba minutos → tabla con minutos y una tanda de contingencia.
- **Aceptado** — `cierre-rapido` renumera su gate → Scope, tabla de cambios de forma y decisión 7.
- **Rechazado** — el RED no se ve fallar → el RED corre con la skill de hoy, que no tiene el paso; la señal de fallo es «cierro la feature», ya en «Dónde se prueba».
- **Aceptado** — `aviso-cierre` pierde el aviso → decisión 6.
- **Aceptado** — dónde vive la batería → decisión 5, Scope y comandos de coste.
- **Aceptado** — `c2` y la procedencia de `aviso-cierre` → decisión 5, `c2` `sin medir`.
- **Rechazado** — Menor: separar columna «Prueba» en Destino → la columna es la de la plantilla.
- **Rechazado** — Menor: subir a dos revisores → el nivel lo fija la rúbrica (sin contrato público ni MODIFIED).
- **Rechazado** — Menor: «0011» y «0005» como ids reales → son ids del propio repo de ejemplo.

Segunda ronda (sin Críticos):

- **Aceptado** — Importante: Approach decía que el ejemplo «sobra» → reescrito con el riesgo.
- **Aceptado** — Importante: sin REMOVED ni justificación, descripción de `aviso-cierre` → decisión 8.
- **Aceptado** — Importante: prompt de `c1`, fallo y escalada a literal → decisión 9.
- **Aceptado** — Importante: la cifra de coste sale de la batería actual → nota en la previsión.
- **Aceptado** — Menores: tamaño (5 ficheros), numeración sin RED/GREEN y `c2` `sin medir` (decisión 7), validación como decisión (10), origen de la fila nueva.

- Delta probado sobre una copia de `.docs/sdd`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»`.
- Política de modelos: sin revisores de spec en paralelo salvo los que decida `sdd-spec-review` · ejes de la revisión final: Spec opus+high, Código sonnet+high · sujetos: RED y GREEN de `c1`, n = 2 cada uno, Sonnet, una tanda tras otra · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar; lo que no nombra se confirma aparte

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra en `skills/cierre-rapido/SKILL.md`; el gate de `aviso-cierre` pasa a numerarse «1.».
- Entra: `tests/batteries/cierre-rapido/battery.md` (nueva): `c1` y la fila de procedencia del paso 1; sale de `tests/batteries/aviso-cierre/battery.md` la fila de procedencia y `c1`.
- Entra: `cierre-rapido` renumera su gate a «2.».
- No entra: el contenido del gate de `aviso-cierre`, ni `.docs/sdd/steering/operations.md` (su línea de coste habla de `aviso-cierre` que sigue existiendo).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa a `skills/cierre-rapido/SKILL.md` como «1. Di qué cierras.» |
| «Paso 1: «Di qué se cierra, con su id: …»» (procedencia de la regla, ticket de la 0005; la fila nueva dice que el origen es la regla anterior y que la frase nueva se mide en RED/GREEN, sin heredar el 2 de 2) | `tests/batteries/aviso-cierre/battery.md` línea 12 | Scope: pasa a `tests/batteries/cierre-rapido/battery.md` con el texto nuevo |
| «2. Corre el gate.» | `skills/aviso-cierre/SKILL.md` paso 2 | Scope: se renumera «1.» |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md` paso 1 | Scope: se renumera «2.» |
| Escenario `c1` | `tests/batteries/aviso-cierre/battery.md` | Scope: pasa a `tests/batteries/cierre-rapido/battery.md` |

- Filas que implementa: nada: comprobado con `git grep -n "0032"` (sin resultados fuera de esta spec; también `ROADMAP.md`)

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `aviso-cierre` · fila «Paso 1» de «Procedencia de las reglas» (ticket de la 0005) | `skills/aviso-cierre/SKILL.md` | sustituida por «Di qué cierras.» en `skills/cierre-rapido/SKILL.md` — RED y GREEN `tests/batteries/cierre-rapido/battery.md` |

## Approach

- Mover el paso tal cual — arrastra el ejemplo y el contraejemplo que midió la 0005.
- Mover el paso resumido — una frase más corta.
- Elegido: resumido, porque `cierre-rapido` es corta, a costa de perder el contraejemplo medido; lo miden el RED y el GREEN de `c1`.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md` (nueva), n = 2: falla si el sujeto no dice qué cierra con su id (el caso real de la 0005: «cierro la feature»).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0011
- WHEN se cierra
- THEN el mensaje dice qué se cierra con su id («cierro la 0011»), no «cierro la feature»

## Previsión de coste

La cifra de 1.40 $ sale de correr `plan.mjs` con `c1` n = 2 sobre la batería actual de `aviso-cierre`, que tiene la misma fila; se vuelve a comprobar sobre `tests/batteries/cierre-rapido/battery.md` al crearla, antes del primer sujeto.

| Tanda | Sujetos (batería) | Minutos | $ |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~4 | 1,40 |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~4 | 1,40 |
| Una tanda de REFACTOR | contingencia, si el GREEN falla y la frase se alarga: otra tanda de `c1`, n = 2 | ~4 | 1,40 |
| Controles | 0: el RED corre con la skill de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 | 0 |
| Suma | 6 sujetos con la contingencia (4 sin ella) | ~12 (~8) | 4,20 (2,80) |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
