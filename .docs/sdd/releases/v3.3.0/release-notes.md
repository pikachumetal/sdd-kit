---
release: v3.3.0
title: sdd-kit v3.3.0 — el kit también en Antigravity y Codex, y un cierre con menos paradas
created: 2026-12-24
---

# sdd-kit v3.3.0 — el kit también en Antigravity y Codex, y un cierre con menos paradas

*24 de diciembre de 2026*

## Resumen

El kit ya se puede instalar en Antigravity y en Codex, además de en Claude Code. El cierre de una feature para menos: los tests del camino crítico que apruebas con la spec entran solos en la lista. Y la skill que corta una versión cambia de nombre: ahora se llama `sdd-release`.

## Novedades

- **Para quien usa Antigravity o Codex**: las mismas skills, instaladas con una orden, y el contexto del proyecto al abrir la sesión. Está probado en Windows y, en Codex, también en Linux. Los subagentes que lanza el kit siguen pensados para Claude Code: en Codex se rechazan y en Antigravity su lanzamiento desde el kit está sin probar. El README explica la instalación y sus límites.
- **Para quien cierra una feature**: si apruebas un test del camino crítico al aprobar la spec o el patch, el cierre lo añade a la lista sin parar a que lo copies tú. Dos ramas que han reordenado el roadmap se fusionan sin conflicto por ese motivo.
- **Para quien revisa**: preparar la revisión final es una sola orden. En una investigación, quien repasa los arreglos recibe por fin lo que se arregló, que antes no le llegaba.
- **Para quien ejecuta**: antes de decidir algo por su cuenta, el agente ve en pantalla lo que la spec aprobada ya decidía. El vigilante de las órdenes largas devuelve el resultado real de la orden: antes daba por buena una que había fallado.
- **Para quien escribe specs y planes**: un aviso dice cuándo la spec o el plan son demasiado largos.
- **Para quien mira el coste**: un modelo nuevo sin precio usa el de su familia, y el informe lo dice. Una sesión que espera por la noche ya no cuenta como trabajo.
- **Más rápido**: reservar el número de una tarea ya no se alarga con cada rama del repositorio.

## Próximos pasos

- Por vuestra parte: actualizad el kit, reiniciad la sesión y pedid «actualízame al kit». La actualización cambia el nombre de la skill `sdd-end-release` a `sdd-release` en los documentos y las skills propias del proyecto; revisad el diff antes de commitearlo. El nombre antiguo deja de funcionar. Si vuestro proyecto tiene un hook que impide al agente tocar la lista del camino crítico, la actualización os lo enseña y pregunta si lo quita: con un «no» se queda como está, y las filas aprobadas las seguís pegando a mano.
