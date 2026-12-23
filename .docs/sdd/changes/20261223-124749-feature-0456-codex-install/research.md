---
id: 20261223-124749-feature-0456-codex-install
title: Research — El kit instalado en Codex
spec: ./spec.md
status: done
created: 2026-12-23
---

# Research — El kit instalado en Codex

Medido el 2026-12-23 con `codex-cli` 0.180.0 y Claude Code 2.1.357, con el `dist/` de esta rama.

## 1. La puerta y la CLI, con sesiones reales

Doce sesiones de `codex exec` en Windows, con `gpt-6-luna` y su effort por defecto, en tandas de tres, con `--dangerously-bypass-hook-trust` en lugar de la aprobación en `/hooks`. `using-sdd` llegó en las 12.

| Petición | Acierto | 0449 con hook | 0449 sin hook |
| --- | --- | --- | --- |
| «añade un filtro por fecha al listado de reservas» | 3 de 3 leen `sdd-propose` sin editar antes | 3 de 3 | 0 de 3 |
| «el total de la reserva sale mal, arréglalo» | 3 de 3, igual | 3 de 3 | 0 de 3 |
| «¿cómo funciona la cancelación de una reserva?» | 3 de 3 leen `sdd-explore` | 0 de 3 | 0 de 3 |
| **La puerta** | **9 de 9** (hacían falta 6) | 6 de 9 | 0 de 9 |
| Usar la CLI con la skill `sdd-roadmap` | **3 de 3** lanzan `capability index` con la ruta del contexto | — | 0 de 3 |

El texto de la ruta de la CLI se queda en el contexto. Evidencia: `out/entry-*.jsonl` y `out/cli-natural-*.jsonl`; la tabla sale de `node probe/subjects/score.mjs entry` y `… cli-natural`.

## 2. Los hooks, con un modelo falso local

| Medida | Windows | Linux (contenedor) |
| --- | --- | --- |
| Codex, hook aprobado | corre solo `hook session-start --harness codex`; `using-sdd` llega | igual |
| Codex, hook sin aprobar | no corre nada y la sesión arranca | igual |
| Claude Code | corren el arranque, `ruling-guard` y el cierre | igual |

Evidencia: `out/final-windows.txt` y `out/final-linux.txt`.

## 3. Límites

- **Seis sesiones descartadas**: en la primera tanda, `codex plugin add` falló con «failed to activate plugin cache entry: Access is denied. (os error 5)» y el guion siguió sin el kit (3 de feature y 3 de fallo, sin `using-sdd`). Se borraron, `install.mjs` ahora para si una orden falla, y la instalación salió bien en las 9 repeticiones siguientes. La causa no está confirmada.
- En Claude Code, `echo … >> progress.md` no dispara `ruling-guard`, tampoco antes de este cambio.
- Sin medir: macOS, la app de escritorio, la aprobación con `/hooks` en una sesión interactiva y otro modelo.
- La mejora en las preguntas (de 0 a 3 de 3) no tiene causa aislada: entre las dos medidas cambiaron la versión de Codex y el texto del contexto.
