---
id: 20261020-100000-feature-0034-night-close-time
title: Research — ¿qué acorta el cierre de la noche?
spec: ./spec.md
status: draft
created: 2026-12-29
timeboxed: 2h
---

# Research — ¿qué acorta el cierre de la noche?

## 1. Pregunta a resolver

La de la spec.

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — reparto por fase del 100 % de las noches registradas (19), con la mediana de cada fase | cumple | 19 de 19. Medianas: descarga 4:38 · validación 3:08 · carga 7:03 · informe 1:05 · total 13:05. La validación corre en paralelo con la descarga en 15 noches y en serie en 4 (10-04, 10-09, 10-13 y 10-18). | [reparto.txt](reparto.txt), sacado con [reparto.js](reparto.js) de `data/noches.json` (no versionado; su sha256 está en la salida) |

Lo que dice el reparto:

- La carga es la fase más larga: 7:03 de mediana.
- En las 15 noches en paralelo la validación no alarga el cierre: acaba entre 0:45 y 1:59 antes que la descarga.
- En las 4 noches en serie lo alarga entre 3:18 y 3:30. Son las 4 noches más largas (15:32 a 17:06, frente a 13:16 como máximo en paralelo). Repartido entre las 19 noches, son 0:43 por noche.
- `architecture.md` dice que la validación arranca a la vez que la descarga; en esas 4 noches no fue así. Los registros no dicen por qué.

## 4. Recomendación

- **Elegida**: primero, averiguar por qué la validación va en serie algunas noches y corregirlo · **Por qué**: es la única de las tres opciones con una ganancia que sale de los registros: unos 3:24 (mediana) en 4 de 19 noches, las peores. Es un cálculo sobre los tiempos registrados, suponiendo que en paralelo las fases durasen lo mismo; no se ha ensayado. **En una noche normal no acorta nada.**
- **Sin decidir**: cargar por lotes. Actúa sobre la fase más larga, pero cuánto la acortaría **no está medido**. Si recortara la carga más de 0:43 (un 10 % de su mediana), ganaría de media más que la elegida. No está demostrado, por tanto, que la elegida sea el cambio que más acorta el cierre.
- **Descartadas**:
  - Lanzar la validación en paralelo, como cambio nuevo: ya está así en 15 de las 19 noches. Lo que queda es el fallo de las otras 4.
  - Guardar el informe en caché, como primer cambio: el informe dura 1:05 de mediana (máximo 1:14), ese es su techo de ganancia, y cuánto ahorraría la caché no está medido.

## 5. Lo que sale

- Causa de las noches con la validación en serie y su corrección → fila del roadmap por abrir
- Medir cuánto acorta la carga por lotes, con un ensayo sobre la carga real → fila del roadmap por abrir
- `architecture.md`, «Cierre de la noche»: el paralelo no se cumplió en 4 de 19 noches → se ajusta con la corrección de la primera fila
