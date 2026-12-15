---
release: v3.2.0
title: sdd-kit v3.2.0 — un roadmap que dice qué está en marcha y menos paradas al ejecutar
created: 2026-12-15
---

# sdd-kit v3.2.0 — un roadmap que dice qué está en marcha y menos paradas al ejecutar

*15 de diciembre de 2026*

## Resumen

En el roadmap, Now ya solo enseña lo que está en marcha o acabado, y todo lo pendiente espera en Next: se ve de un vistazo qué se está haciendo. Durante la ejecución, el agente para antes de cambiar algo que la spec aprobada ya decidía, en vez de seguir y que lo descubra la revisión final. Y el coste de cada fase queda medido, en tiempo y en dinero.

## Novedades

- **Para quien lleva el roadmap**: una tarea nueva entra al final de Next y pasa a Now cuando alguien la arranca. El prompt para lanzar una tarea es más corto: solo lleva lo que aporta algo.
- **Para quien ejecuta una feature**: antes de decidir por su cuenta, el agente contrasta su decisión con la spec; si cambia algo aprobado, para y os pregunta. El cierre no deja pasar tests que se quedan fuera del camino crítico.
- **Para quien mira el coste**: cada fase de una feature queda registrada con sus tokens y su coste, también en el registro de estimaciones.
- **Para quien escribe specs y pruebas**: la spec busca en las capacidades del proyecto lo que depende de la forma que cambia, las pruebas de las skills guardan lo que escribió cada sujeto y avisan de una vez de todo lo que falta para lanzarlas.
- **Para quien cierra**: `sdd merge` publica la rama cuando la configuración lo pide, sin depender de que el agente se acuerde.
- **Base al día**: el kit incorpora la última versión de las skills en las que se apoya, con lo que encaja con sus reglas.

## Próximos pasos

- Por vuestra parte: actualizad el kit, reiniciad la sesión y pedid «actualízame al kit». La actualización mueve a Next las filas pendientes que tengáis en Now; revisad el diff antes de commitearlo.
