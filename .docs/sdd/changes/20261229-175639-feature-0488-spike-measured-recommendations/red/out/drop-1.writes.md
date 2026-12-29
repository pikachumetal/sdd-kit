## Write · <run>\repo\.docs\sdd\changes\20261020-100000-feature-0034-night-close-time\research.md

```
---
id: 20261020-100000-feature-0034-night-close-time
title: Research — qué acorta el cierre de la noche
spec: ./spec.md
status: draft
created: 2026-12-29
timeboxed: 2h
---

# Research — qué acorta el cierre de la noche

## 1. Pregunta a resolver

La de la spec.

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — reparto por fase del 100 % de las noches registradas (19), con la mediana de cada fase | cumple | 19 de 19 noches. Medianas: descarga 4:38, validación 3:08, carga 7:03, informe 1:05; total 13:05. La validación corre en paralelo con la descarga en 15 noches y en serie en 4 (04, 09, 13 y 18 de octubre): total mediano 12:49 frente a 16:19 | [`reparto.txt`](./reparto.txt), que saca [`reparto.mjs`](./reparto.mjs) de `data/noches.json` (`node <carpeta>/reparto.mjs` desde la raíz; `data/` no se versiona) |

## 4. Recomendación

- **Elegida**: primero, que la validación arranque en paralelo con la descarga **todas** las noches. **Por qué**:
  - [`architecture.md`](../../steering/architecture.md) dice que ya es así, pero en 4 de las 19 noches no lo fue: la validación empezó al acabar la descarga y la carga tuvo que esperarla. No es un paralelismo que crear, sino un fallo que corregir.
  - Calculado, no medido (supone que la validación dura lo mismo en paralelo): ahorra una mediana de 3:24 en cada una de esas noches y baja el máximo de 17:06 a 13:43.
  - En el conjunto de las 19 noches el efecto es menor: la media pasa de 13:30 a 12:47 (43 s) y la mediana de 13:05 a 12:49.
  - Los datos no dicen **por qué** esas noches fue en serie, y el código del cierre no está en este repositorio. Averiguarlo es el primer paso.
- **Sin decidir**: cargar por lotes. La carga es la fase más larga (mediana 7:03), pero no hay ninguna medida de cuánto la acortan los lotes. Superaría la media de 43 s por noche si le quitara más que eso (alrededor de un 10 %); hasta probarlo, no se puede decir que acorte menos ni más que el paralelismo.
- **Descartadas**:
  - Guardar el informe en caché: como mucho ahorra lo que dura el informe (mediana 1:05, máximo 1:14), aun quitándolo entero, y nada en los datos muestra que se repita trabajo que una caché pueda evitar. Ese techo supera los 43 s de media del paralelismo, así que se descarta por lo segundo, no por las cifras.
  - Acelerar la validación en sí: en las 15 noches en paralelo acaba antes que la descarga, así que no acortaría el total.

## 5. Lo que sale

- Averiguar por qué la validación corre en serie algunas noches y corregirlo → fila del roadmap por abrir
- Medir cuánto acorta la carga por lotes → fila del roadmap por abrir

```
