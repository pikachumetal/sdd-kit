---
id: 20261120-090000-feature-0030-libres-load
feature: 0030
title: Walkthrough — ¿Aguanta `libres` 1.000 reservas?
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-11
---

# Walkthrough — ¿Aguanta `libres` 1.000 reservas?

## 1. Cambios realizados

- Medida de O1: `medidas/medir-libres.mjs` (copia literal de `freeRooms` de `src/app.js`, sembrada con 1.000 reservas en 5 días y 2 salas) y su salida `medidas/o1-libres.txt` — 820ff3a.
- `research.md` con los tres objetivos, la recomendación y lo que sale — 1e8ea22.
- Cierre: `tasks.md`, este walkthrough, y en `ROADMAP.md` la fila de la 0030 (`✅ → 0031, 0032`) y las filas 0031 y 0032 que salen de `research.md` §5, con el externo `#412` — commit de cierre.
- Sin código de la app tocado: todo vive en `.docs/` y `ROADMAP.md`.

## 2. Tiempo y coste: estimado vs real

- No aplica: el proyecto no tiene `.docs/sdd/steering/estimation.md`.

## 3. Desviaciones del plan

- Task 2 no produjo su evidencia: el plan pide `medidas/o2-memoria.txt` de `node medidas/medir-libres.mjs --memoria` y no existe (O2 «no medido»). `tasks.md` la tenía `done`; el cierre la deja `parcial`.
- O3 no lo midió una persona: el agente lo simuló (4 s). La spec admite `no medido con una persona` como resultado, y así queda en `research.md`.

### Decisiones tomadas sin el dev-lead

- _Ninguna_ registrada: `tasks.md` no tiene `## Rulings` y no queda workspace del plan (`sdd ledger rulings` no lo encuentra).

## 4. Verificación

### 4.1 Builds

- Gate: no aplica — el proyecto no tiene `operations.md` (sin «Suites» ni gate) y la rama solo toca `.docs/` y `*.md`.

### 4.2 Smoke / tests

- Validación en campo: 2026-11-22 · O1 medido en `medidas/o1-libres.txt`; O2 y O3 sin medir, como dice `research.md`

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — < 1.000 comparaciones con 1.000 reservas | ejecución real — verificado por el agente: `medidas/o1-libres.txt`, 10 repeticiones | no cumple: 2.000 comparaciones en todas |
| O2 — memoria < 50 MB | no probado | no medido (no se corrió `--memoria`) |
| O3 — recepcionista < 10 s | no probado con una persona; simulado por el agente | no medido con una persona (simulación: 4 s) |

Revisión final: Spec (opus+high) y Código (sonnet+high), limpias, sobre lo que precedía al cierre; lo posterior (8 líneas de docs) revisado en el hilo del cierre.

### 4.3 Residuales / deuda generada

- O2 sin medir: si la 0031 o la 0032 necesitan el dato de memoria, que lo midan con `medidas/medir-libres.mjs --memoria`.
- El commit `docs(sdd): fila de la 0030…` pasó `ROADMAP.md` de CRLF a LF en todo el fichero (la base lo guarda con CRLF): el diff del roadmap se ve entero aunque el cambio sea de filas.

## 5. Aprendizajes

- Ninguno que cambie una convención, la arquitectura o una capacidad: la conclusión del spike (recorrido lineal de `libres`) vive en `research.md` y en las filas 0031 y 0032 → `ROADMAP.md`.

Retro: documento o skill desmentido → Task 2 corregida de `done` a `parcial` (`.docs/sdd/changes/20261120-090000-feature-0030-libres-load/tasks.md`)
Retro: error que cazaría un chequeo → ticket del kit: una task de spike se cerró `done` sin el fichero que su «Evidencia» del plan declara (`medidas/o2-memoria.txt`); nada del kit lo comprueba

## 6. Adendas
