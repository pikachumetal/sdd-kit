---
release: v3.1.0
title: sdd-kit v3.1.0 — un roadmap ordenado y una revisión final más barata
created: 2026-12-10
---

# sdd-kit v3.1.0 — un roadmap ordenado y una revisión final más barata

*10 de diciembre de 2026*

## Resumen

El roadmap se ordena solo: cada tarea vive en la sección de su estado, y lo acabado ya no se queda olvidado en Next, fuera de la release. La revisión final arranca en una sesión nueva, que cuesta menos que seguir en la de la implementación. Y varios pasos del cierre que fallaban por carga de la máquina, o por cómo se leía una salida, dejan de parar el trabajo.

## Novedades

- **Para quien lleva el roadmap**: lo empezado, lo diferido y lo acabado va en Now, lo pausado al final de Later y en Next solo lo pendiente. `sdd roadmap sort` coloca y ordena las filas, también agrupadas por persona, y la comprobación del roadmap avisa si alguna está fuera de su sitio. Publicar el roadmap parte de lo último del remoto y dice si lo subió o no.
- **Para quien cierra una feature**: la revisión final corre en una sesión nueva y más barata, con su gate, su pasada de arreglos y su re-revisión. Los hallazgos de la revisión van al walkthrough y no a la spec.
- **Para quien revisa una spec**: la spec y el plan que os llegan son más cortos. Si la spec mueve reglas de una skill que tiene pruebas, una orden lista las que toca, y cada una sale en la spec con su fila o su descarte.
- **Para quien trabaja con el agente solo**: si integrar la base trae un conflicto de código, el agente lo resuelve, otro lo revisa y se pasa la gate entera, sin pararos. Tras una compactación del contexto, la regla de qué hacer viaja con el registro del plan, donde el agente la vuelve a leer.
- **Para quien ve fallar el cierre**: la gate deja de salir roja por la carga de otras ramas corriendo a la vez. `sdd merge` reintenta cuando otro proceso tiene git ocupado, y si no puede, enseña la salida entera. El cierre aplica la lista del camino crítico antes de su commit, y no después.

## Próximos pasos

- Por vuestra parte: actualizad el kit, reiniciad la sesión y pedid «actualízame al kit». La actualización coloca las filas de vuestro `ROADMAP.md` en la sección de su estado y las ordena; revisad el diff antes de commitearlo.
