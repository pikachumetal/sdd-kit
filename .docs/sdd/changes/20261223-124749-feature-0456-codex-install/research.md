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
| Skills del kit que ofrece la sesión de Codex | sin contar limpio: ver abajo | 29 |

En Windows salen 33 nombres `sdd-kit:*`: las 29 del kit y cuatro propias de Codex (`imagegen`, `openai-docs`, `skill-creator` y `skill-installer`). En el contenedor, con la carpeta de Codex fuera del repo del kit, esas cuatro salen sin prefijo. La carpeta de las pruebas de Windows está dentro de este repo, que lleva `.claude-plugin/plugin.json`: es lo que explica el prefijo, y un usuario no la tiene ahí.

Evidencia: `out/final-windows.txt` y `out/final-linux.txt`.

### Sesión interactiva (Linux, `probe/codex-tui.mjs`)

- Al abrir, Codex enseña «Hooks need review — 1 hook is new or changed», con la opción de revisarlo o de confiar en todos.
- Aprobado ahí, la misma sesión recibe `using-sdd` con la primera petición, y la siguiente ya no pregunta.
- El usuario ve los avisos del kit en pantalla: «Hook · AVISO sdd-kit: …». En `codex exec` no salen; los recibe el agente.

Evidencia: `out/tui.txt`.

## 3. Límites

- **Seis sesiones descartadas**: en la primera tanda, `codex plugin add` falló con «failed to activate plugin cache entry: Access is denied. (os error 5)» y el guion siguió sin el kit (3 de feature y 3 de fallo, sin `using-sdd`). Se borraron, `install.mjs` ahora para si una orden falla, y la instalación salió bien en las 9 repeticiones siguientes. La causa no está confirmada.
- En Claude Code, `echo … >> progress.md` no dispara `ruling-guard`, tampoco antes de este cambio.
- Sin medir: macOS, la app de escritorio, la sesión interactiva en Windows, si Codex pide aprobar otra vez tras actualizar, y otro modelo.
- Una sesión reanudada tras actualizar conserva la ruta de la versión borrada, porque el hook calla con `resume`. Sale de leer el código y `out/cx-update.txt`; no se ha reproducido.
- La mejora en las preguntas (de 0 a 3 de 3) no tiene causa aislada: entre las dos medidas cambiaron la versión de Codex y el texto del contexto.
