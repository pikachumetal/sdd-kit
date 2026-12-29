---
id: 20261229-105207-feature-0482-upstream-news-review
feature: 0482
title: Walkthrough — Spike: qué traen de nuevo las fuentes del kit y qué nos sirve
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — Spike: qué traen de nuevo las fuentes del kit y qué nos sirve

## 1. Cambios realizados

- `coverage.mjs` y `out/` (Tasks 1 y 2, `ce19463ec` y `ebcca1df3`): sacan de cada fuente, por su tag, las 554 entradas del rango y comprueban que cada una acaba en una fila de la research.
- `research.md` (Tasks 1 a 3, hasta `a2b3379c7`): una fila por función nueva con su veredicto, tres propuestas y la respuesta a la 0382.
- `detector.mjs` (Task 2): mide dos versiones del detector de impeccable contra una pantalla que tarda en pintar. La 4.13.22 la da por limpia; la 4.13.15 encuentra dos fallos.
- `literal-keys.mjs` (Task 3): cruza lo que las capacidades nombran con lo que existe en el código. Encontró un requisito de una orden retirada.
- `ROADMAP.md`: filas 0483, 0484 y 0485, y el enfoque en la 0382.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 0,6h
- Esfuerzo real: 0,84 h — reloj de la sesión 0,89 h desde 2026-12-29T10:48Z, sin 3 min de espera al dev-lead (2 esperas)
- Desviación: +0,24 h (+40 %)
- Causa de la desviación: el tiempo real incluye la spec, el plan, la revisión final y su re-revisión, estimados aparte en 0,9 h; el reparto, sin medir
- Compactación: sí, en la Task 1 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 15.453.314 — claude-opus-5-6 15.453.314
- Tokens de subagentes: 3.744.391 en 2 despachos — Re-revisión 0482 claude-opus-5-6 1.068.102 / 4 min; Revisión final 0482 eje Spec claude-opus-5-6 2.676.289 / 12 min
- Coste de la sesión: 12,63 $ (hilo 9,66 $ + subagentes 2,97 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- Se añadieron tres scripts que el plan no nombra: `detector.mjs`, `skill-words.mjs` y `literal-keys.mjs`.
- La revisión final salió solo con el eje Spec, y sin gate de cierre.

### Decisiones tomadas sin el dev-lead

- Sin `sdd-worktrees` ni `sdd-tdd` al empezar — el worktree ya tenía dependencias y un spike lleva evidencia en vez de tests — faltaría una línea base separada.
- `detector.mjs` y `skill-words.mjs` — un cambio del detector podía dar por limpia una pantalla rota, y solo se sabe midiéndolo — dos scripts de más.
- Seguir en Native tras la compactación, aunque la CLI pedía pasar a subagentes — la Task 2 ya estaba commiteada, quedaba una sola task y un spike es siempre Native — la Task 3 se escribió con un contexto compactado; la revisó un agente nuevo.
- `literal-keys.mjs` — sin probarlo aquí, el enfoque para la 0382 era una opinión — un script de más.
- Solo eje Spec y sin gate — es lo que fija `sdd-validate` para un spike que no toca nada fuera de su carpeta — los scripts quedan sin revisor de código.

## 4. Verificación

### 4.1 Builds

Gate: no corre: la rama solo toca `.docs/` y `ROADMAP.md`.

### 4.2 Smoke / tests

- Validación por el agente: 2026-12-29 · `node coverage.mjs check` → `sin clasificar: 0`, `propuestas: 3`, `rutas rotas: 0`; con tres propuestas rotas añadidas a propósito sale con 1. Revisión final del eje Spec sobre `a2b3379c7` (3 Important y 5 Minor, corregidos) y re-revisión sin nada grave abierto.

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — cobertura | ejecución real | 554 de 554 entradas con fila |
| O2 — propuestas | ejecución real | 3, cada una con su ticket o su fila y su fichero en el tag |
| O3 — la 0382 | ejecución real | sí: comparar claves exactas; 4 de 7 avisos ciertos en órdenes y opciones |

De lo que el revisor dejó sin verificar: las opciones nuevas de Spec Kit se buscaron después en los diffs de todo el rango, y el issue #2033 y la medida del detector los comprobó el hilo. Las entradas de impeccable descartadas en bloque se leyeron solo por su título, y la research lo dice.

### 4.3 Residuales / deuda generada

- 0483, 0484 y 0485, en Next.
- `--cdp` con un diálogo abierto: no probado; está en el brief de la 0483.

## 5. Aprendizajes

- El detector de impeccable, desde la 4.13.19, puede dar por limpia una pantalla que aún no ha pintado → 0483 (`ROADMAP.md`)

Retro: documento o skill desmentido → ticket del kit: `sdd task done` manda pasar a subagentes tras compactar también en un spike, que `sdd-plan-writing` fija siempre en Native, y cuenta como pendiente una task ya commiteada
Retro: documento o skill desmentido → ticket del kit: el plan de un spike nombra el eje Código y el gate, y `sdd-validate` solo corre el eje Spec (segundo caso, tras la 0398)

## 6. Adendas
