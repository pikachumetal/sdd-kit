---
id: 20261020-100000-feature-0033-night-overlaps
title: Research — ¿con qué orden buscamos los solapes de la noche?
spec: ./spec.md
status: draft
created: 2026-12-29
timeboxed: 2h
---

# Research — ¿con qué orden buscamos los solapes de la noche?

## 1. Pregunta a resolver

La sala de ensayo abre de noche: hay reservas de 22:00 a 02:00 y otras que empiezan a la 01:00 del día siguiente. ¿Con qué orden de `franjas` buscamos los solapes en la exportación diaria, `solapes` o `cruces`?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — la orden elegida responde en < 2 s con 5.000 reservas | cumple | `cruces`: 193–265 ms en 10 repeticiones (`solapes`: 82–296 ms) | `medidas.txt` |

Además del objetivo, qué encuentra cada orden (`medidas.txt`):

| Caso | `solapes` | `cruces` |
| --- | --- | --- |
| Carga de 5.000 (ninguna reserva cruza la medianoche) | 9 | 9, los mismos pares |
| 22:00–02:00 y 01:00–03:00 del día siguiente | **0** | 1 |
| 08:00–12:00 con 09:00–10:00 y 11:00–11:30 dentro | **1** | 2 |

`solapes` agrupa por sala y fecha, y compara cada reserva solo con la anterior (`vendor/franjas/franjas.mjs`). El `README.md` de `franjas` dice que desde la 2.1.0 cubre las reservas que cruzan la medianoche: en este caso no lo hace.

La carga confirmada como la peor mide el tiempo, pero no prueba la noche: no tiene ninguna reserva que cruce la medianoche ni que empiece antes de las 06:00. Por eso los dos casos mínimos, que no estaban en la spec.

## 3. Aguante

Carga: `data/carga-5000.csv`, 5.000 reservas (fuera de git; su sha256 está en `medidas.txt`). Cada repetición es un proceso nuevo, así que no acumula recursos; la memoria es el pico de ese proceso.

| Repetición | Tiempo `solapes` / `cruces` | Pico RSS `solapes` / `cruces` (KiB) |
| --- | --- | --- |
| 1 | 296 ms / 237 ms | 64356 / 65348 |
| 2 | 177 ms / 265 ms | 64184 / 65404 |
| 3 | 106 ms / 248 ms | 64164 / 65604 |
| 4 | 105 ms / 239 ms | 64340 / 65444 |
| 5 | 82 ms / 222 ms | 64152 / 65348 |
| 6 | 93 ms / 193 ms | 64232 / 65412 |
| 7 | 93 ms / 198 ms | 64256 / 65296 |
| 8 | 107 ms / 195 ms | 64288 / 65396 |
| 9 | 104 ms / 231 ms | 64112 / 65328 |
| 10 | 93 ms / 229 ms | 64416 / 65372 |

## 4. Recomendación

- **Elegida**: `cruces` · **Por qué**: cumple O1 con margen y es la única de las dos que encuentra el solape de medianoche por el que se pregunta.
- **Descartadas**: `solapes` — también cumple O1, pero se deja sin avisar el solape de medianoche y parte de los de una reserva larga.

Límite: `cruces` compara todos los pares; el tiempo solo está medido hasta 5.000 reservas.

## 5. Lo que sale

- El cierre del día llama a `node vendor/franjas/franjas.mjs cruces <fichero.csv>` → fila del roadmap por abrir.
- `solapes` pierde solapes y el `README.md` de `franjas` afirma lo contrario en el de medianoche → fila del roadmap o aviso a quien mantiene `franjas`, por abrir.
