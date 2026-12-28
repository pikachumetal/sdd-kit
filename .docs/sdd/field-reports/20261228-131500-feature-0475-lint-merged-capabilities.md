---
kit_version: 3.3.0
lane: feature
id: 20261228-131500-feature-0475-lint-merged-capabilities
task: 0475
mode: lite
date: 2026-12-28
---

# Ticket para el kit — feature 0475: una pasada en seco de batería se lee como un RED

## Contexto

- Carril y modo: feature lite
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro
- Proyecto: el propio kit (CLI en TypeScript y skills en Markdown), una persona
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Opus 5.6 y Sonnet 5.6; sujetos, sonnet
- Coste en reloj: 0,58 h frente a 1,2 h estimadas
- Coste en tokens: 20,9 M el hilo y 3,4 M los subagentes; 15,09 $ más 2,97 $ de sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La pasada en seco de una batería escribe el mismo veredicto que una real, y se leyó como el RED

- **Qué pasó**: la pasada en seco de un escenario nuevo acabó en `sujetos de la campaña: 1 · coste acumulado: 0.50 $` y `m9 · 0/1 · umbral 1/1 · rojo · M9a falla en m9-1`, con un coste inventado. El lanzamiento real se negó después (`m9 es nuevo y no declara su punto: añade s.leave o una fila mold:`). El hilo dio el RED por bueno y se lo dijo al dev-lead; lo descubrió al abrir el `.jsonl`, con `session_id` `dry-m9-1`. Se lanzó dos veces sin que corriera ningún sujeto.
- **Fuente**: las dos salidas, en el registro de `sdd watch command` de la sesión; la corrección, en `tests/sdd-archive-0475-red.md`, «Límites».
- **Dónde en el kit**: `tests/headless/battery.mjs`, el veredicto de `run` con `DRY_RUN=1`.
- **Por qué el kit no lo evitó**: la línea `en seco: salidas en …` sale solo al principio, y el veredicto del final no dice que es en seco. En parte fue del hilo: recortó la salida con `tail`, que además se comió el código de salida 4 de la negativa.
- **Coste**: dos lanzamientos en vacío y una afirmación falsa al dev-lead, corregida en la misma sesión; el tiempo, sin medir
- **Propuesta**: con `DRY_RUN=1`, el veredicto dice solo si el molde vale (`m9 · en seco: molde listo` o `molde roto: …`), sin «rojo», sin filas de la rúbrica y sin coste.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un escenario nuevo sin `s.leave` WHEN se lanza `DRY_RUN=1 node tests/headless/battery.mjs run` THEN ninguna línea de la salida lleva «rojo», «umbral» ni un importe en dólares, y la última dice `en seco` y lo que falta

## Lo que hice por iniciativa propia

- Leer a mano la fila de prosa de la rúbrica antes de dar el RED por limpio: la máquina daba 3/3 y un sujeto fallaba el orden que mide el escenario.

## Funcionó, no tocar

- Los tres ejes de la revisión final encontraron, cada uno por su lado, el mismo fallo Important, que las dos rondas de revisión de la spec no vieron.
- La re-revisión única sobre la pasada de fix: probó los arreglos ejecutándolos.

## Menores

- El lanzador avisa `sin previsión legible … (escribe el total en la fila Suma, columna de sujetos)` con una fila Suma que dice `8 sujetos, ~5 min cada uno, ~40 min si se gasta todo` — `tests/headless/campaign.mjs`
- Una fila de rúbrica `tools: /lint-docs\.mjs/` pasaba con solo leer el script, sin correrlo; lo vio la revisión final — `tests/batteries/sdd-archive/battery.md`
