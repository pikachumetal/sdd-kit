---
release: v3.2.1
title: sdd-kit v3.2.1 — la validación vuelve a durar lo que dura la gate
created: 2026-12-15
---

# sdd-kit v3.2.1 — la validación vuelve a durar lo que dura la gate

*15 de diciembre de 2026*

## Resumen

Desde la 3.1.0, al acabar las tasks el agente abría una segunda sesión aparte para la revisión final. Esa sesión volvía a hacer desde cero la gate, el guion y la revisión, y costaba unos 25 $ y unos 65 min de mediana por feature, además del hilo. Esta versión lo corrige: la validación vuelve a la misma sesión.

## Novedades

- **Para quien valida una feature**: la gate corre una vez, en segundo plano. Mientras corre, el agente lanza la revisión final sobre el diff de la rama y recorre el guion de pruebas. La validación te llega cuando la gate y la revisión han acabado, sin una segunda sesión de por medio.
- **Retirado**: el verbo `sdd review session` y su sesión `claude -p`.

## Próximos pasos

- Por vuestra parte: actualizad el kit y reiniciad la sesión. No hace falta migrar nada.
