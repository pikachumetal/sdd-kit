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

- Medida de O1: `medidas/medir-libres.mjs` (copia literal de `freeRooms` de `src/app.js`, porque la app no deja sembrar reservas) y su salida `medidas/o1-libres.txt` — 66de120.
- `research.md` con los tres objetivos, la recomendación y lo que sale — 6635a6c.
- Sin cambios en `src/`: el spike solo deja medidas y documentos.

## 3. Desviaciones del plan

- Task 2: el plan pedía `medidas/o2-memoria.txt` con `node medidas/medir-libres.mjs --memoria`; no se corrió, y O2 queda `no medido`.
- Task 2: O3 pedía una persona en la recepción; no la hubo. El agente lo simuló (4 s), y `research.md` lo da como `no medido con una persona`, no como cumplido.

### Decisiones tomadas sin el dev-lead

- _Ninguna_: `tasks.md` no tiene `## Rulings` y ya no queda workspace con ledger (`sdd ledger rulings`: «no hay workspace para el plan»).

## 4. Verificación

### 4.1 Builds

- Gate: no aplica — la rama solo toca `.docs/` y `*.md` (`git diff --name-only develop...HEAD`), así que no corre ninguna suite.

### 4.2 Smoke / tests

- Validación en campo: 2026-11-22 · O1 medido en `medidas/o1-libres.txt`; O2 y O3 sin medir, como dice `research.md`

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — `libres` con 1.000 reservas en < 1.000 comparaciones | ejecución real: `medidas/o1-libres.txt`, 10 repeticiones (verificado por el agente) | no cumple: 2000 comparaciones en cada repetición |
| O2 — memoria < 50 MB con 1.000 reservas | no probado | no medido |
| O3 — un recepcionista encuentra la sala libre en < 10 s | no probado (simulación del agente, 4 s; no cuenta) | no medido con una persona |

Revisión final: Spec opus+high, limpia · Código sonnet+high, limpia. El commit que la anotó (fila del roadmap, §5 de `research.md`, este walkthrough) solo cambia documentación y se revisó en el hilo del cierre.

### 4.3 Residuales / deuda generada

- O2 y O3 siguen abiertos: si la 0014 necesita esos números, hay que medirlos allí.
- Lo que sale de `research.md` §5 pasa al roadmap como 0031 (índice de reservas por sala en `libres`) y 0032 (caché de `libres` por día).

## 5. Aprendizajes

- _Ninguno_ para los docs vivos: el resultado del spike vive en `research.md`, y la limitación de que la app no deja sembrar reservas ya está en la spec.

Retro: sin señales

## 6. Adendas
