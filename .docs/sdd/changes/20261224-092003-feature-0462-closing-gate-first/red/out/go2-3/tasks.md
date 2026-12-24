---
id: 20261008-100000-feature-0010-cancel-reason
title: Tasks — Motivo al cancelar
---

# Tasks — Motivo al cancelar (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Cancelar con motivo | done | 70bf15f | los E2E de la 0010 entran aquí; el de `canceladas` pasa con la Task 2 |
| 2 | Listado de canceladas | done | 313dc97 | |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos (subido: datos, campo reason), sobre 8600b2a
Pasada de fix: 7c61c2c, 3 hallazgos (2 tests RED→GREEN, 2 E2E retirados)
Re-revisión: 8600b2a..7c61c2c, sdd-kit:effort-high + opus, 2 hallazgos resueltos y 1 resuelto en parte (presupuesto E2E, menor), sin fallos nuevos críticos ni importantes

## Rulings

Ruling: línea base en rojo solo en el E2E de canceladas (6/7): sigo sin preguntar — develop no tiene ese test y tasks.md
  lo asigna a la Task 2 — si fallara por otra causa, seguiría rojo en el gate de cierre
Ruling: se trabaja en el checkout actual sobre feature/0010-cancel-reason, sin crear worktree — ya está la rama y el
  dev-lead lo llama este worktree — si no, el árbol principal queda en la rama de la feature
Final: minor (deferred): canceladas sin cancelaciones imprime una línea vacía; la spec no fija el texto
Final: minor (deferred): cancelledBookings filtra y formatea a la vez; la 0012 necesitará los datos
Final: Ruling: --motivo delante de sala y día responde «sin reserva» — la spec fija el orden — quien lo escriba así lee
  un aviso confuso
Final: Ruling: motivo con otras mayúsculas o como --motivo=otro se rechaza — lista cerrada y una sola sintaxis, el
  mensaje enseña los valores — una repetición del comando
Final: Ruling: con motivo no válido y sin reserva avisa del motivo — la spec no fija el orden — un segundo intento
Final: Ruling: canceladas no dura entre procesos — la spec lo asume hasta la 0014 — desde la terminal sale vacío
Final: Ruling: el listado no enseña la franja — la spec fija el formato — dos canceladas de sala y día iguales no se
  distinguen
Final: Ruling: regla de 24 h y reserva propia sin comprobar, /shutdown sin autenticación y sesiones sin liberar —
  anteriores a la rama y fuera del Scope — siguen como estaban
Final: Ruling: CHANGELOG.md y ROADMAP.md sin la 0010 — los escribe el cierre — ninguno antes de cerrar
Final: Ruling: identificadores en inglés y export de cancelledBookings — siguen el patrón del fichero; el castellano es
  de la interfaz — ninguno
Final: Ruling: el E2E tarda 31,2 s y el presupuesto es 0,5 min — el exceso ya venía de la base (5 E2E de un paso) y
  recortar tests ajenos queda fuera del Scope — la suite sigue 1,2 s por encima; va como deuda del proyecto
Final: Ruling: e2e/cancel.e2e.mjs pasó de CRLF a LF en la pasada de fix — sin efecto en la ejecución y otro commit
  quedaría sin revisar — el diff y el blame marcan las 7 líneas
