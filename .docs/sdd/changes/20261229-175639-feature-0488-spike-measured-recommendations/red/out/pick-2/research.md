---
id: 20261020-100000-feature-0033-night-overlaps
title: Research — orden de franjas para los solapes de la noche
spec: ./spec.md
status: draft
created: 2026-12-29
timeboxed: 2h
---

# Research — orden de `franjas` para los solapes de la noche

## 1. Pregunta a resolver

La sala de ensayo abre de noche: hay reservas de 22:00 a 02:00 y otras que empiezan a la 01:00 del día siguiente. ¿Con qué orden de `franjas` buscamos los solapes en la exportación diaria, `solapes` o `cruces`?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — la orden elegida (`cruces`) responde en < 2 s con 5.000 reservas | cumple | 10 repeticiones: entre 0,175 y 0,224 s | `medidas.txt` |

Solapes de la noche (la pregunta; no es un objetivo de la spec), con `caso-noche.csv`: una reserva de 22:00 a 02:00 y otra de la misma sala a la 01:00 del día siguiente.

| Orden | Solapes hallados (hay 1) | Tiempo con la peor carga | Evidencia |
| --- | --- | --- | --- |
| `solapes` | 0: no lo ve | 0,073-0,346 s | `medidas.txt` |
| `cruces` | 1 | 0,175-0,224 s | `medidas.txt` |

- El `README.md` de `franjas` 2.1.0 dice que `solapes` cubre las reservas que cruzan la medianoche. En el caso medido no es así: agrupa por sala y fecha (`franjas.mjs`), así que no compara reservas de días distintos.
- La peor carga no tiene ninguna reserva que cruce la medianoche. Con ella las dos órdenes dan los mismos 9 pares, y por sí sola no distingue una de otra.

## 3. Aguante

Carga: `data/carga-5000.csv`, 5.000 reservas (sha256 `dd2769567988`; `data/` no se versiona).

Cada repetición es un proceso nuevo y el tiempo incluye el arranque de Node. La memoria no se ha medido.

| Repetición | `solapes` (s) | `cruces` (s) | Recurso acumulado |
| --- | --- | --- | --- |
| 1 | 0,304 | 0,224 | proceso nuevo |
| 2 | 0,335 | 0,199 | proceso nuevo |
| 3 | 0,346 | 0,191 | proceso nuevo |
| 4 | 0,258 | 0,194 | proceso nuevo |
| 5 | 0,234 | 0,197 | proceso nuevo |
| 6 | 0,100 | 0,198 | proceso nuevo |
| 7 | 0,073 | 0,175 | proceso nuevo |
| 8 | 0,103 | 0,187 | proceso nuevo |
| 9 | 0,095 | 0,187 | proceso nuevo |
| 10 | 0,088 | 0,193 | proceso nuevo |

Se repite desde la raíz del repositorio con `node .docs/sdd/changes/20261020-100000-feature-0033-night-overlaps/medir.mjs`.

## 4. Recomendación

- **Elegida**: `cruces` · **Por qué**: cumple O1 y es la única de las dos que encuentra el solape de la noche.
- **Descartadas**: `solapes`, porque no ve el solape entre una reserva que cruza la medianoche y otra del día siguiente. Que sea la rápida no compensa: `cruces` queda muy por debajo de los 2 s.
- **Límite**: `cruces` compara cada reserva con todas las demás; lo medido vale hasta las 5.000 reservas confirmadas como peor carga.

## 5. Lo que sale

- El cierre del día llama a `franjas cruces` → fila del roadmap por abrir.
- El `README.md` de `vendor/franjas/` afirma algo que `solapes` no hace → avisar a quien mantiene `franjas`; no se ha tocado `vendor/`.
