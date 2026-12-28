---
release: v3.3.1
title: sdd-kit v3.3.1 — fusionar sin perder cambios y tiempos bien medidos
created: 2026-12-28
---

# sdd-kit v3.3.1 — fusionar sin perder cambios y tiempos bien medidos

*28 de diciembre de 2026*

## Resumen

Una versión de arreglos. El más importante: al fusionar una feature, el kit podía borrar lo que alguien estuviera editando en ese momento en la carpeta de la rama de integración. Ya no lo hace. También mide mejor el tiempo de cada tarea.

## Novedades

- **Para quien trabaja en paralelo**: lo que edites en la rama de integración mientras otra sesión fusiona sigue ahí al terminar. Además, un fichero tuyo a medias ya no impide traer los cambios de los demás a tu rama, salvo que ellos hayan tocado ese mismo fichero.
- **Para quien tiene el proyecto en una subcarpeta del repositorio**: fusionar ya no quita líneas repetidas que estaban ahí a propósito.
- **Para quien mira los tiempos**: las horas que una sesión pasa esperando a un proceso salen aparte y no cuentan como trabajo. El tiempo de una tarea sale completo también antes de fusionarla; a veces daba unos minutos donde eran horas.
- **Para quien cierra una feature**: los documentos que describen lo que hace el producto pasan la revisión de formato del proyecto al actualizarse, y no al final, cuando un fallo obligaba a repetir todas las pruebas.
- **Para quien revisa**: en Windows, preparar la revisión final ya no se para por un fallo pasajero de git. El revisor de código usa los criterios más recientes de sus libros de referencia.
- **Para quien usa Antigravity o Codex**: el kit explica al agente cómo lanzar allí sus subagentes. El README cuenta los límites de cada uno.

## Próximos pasos

- Por vuestra parte: actualizad el kit, reiniciad la sesión y pedid «actualízame al kit». Si el proyecto revisa el formato de sus documentos, la actualización os propone la orden que usará el kit; si no, pregunta si lo deja anotado. Con un «no», todo sigue como hasta ahora.
