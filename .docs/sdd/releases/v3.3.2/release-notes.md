---
release: v3.3.2
title: sdd-kit v3.3.2 — documentación al día y pantallas revisadas como se ven
created: 2026-12-29
---

# sdd-kit v3.3.2 — documentación al día y pantallas revisadas como se ven

*29 de diciembre de 2026*

## Resumen

Una versión pequeña con dos mejoras. Al cerrar un trabajo, el kit detecta si la documentación sigue describiendo algo que se ha quitado del código. Y la revisión automática de pantallas mira la página ya abierta y con sus datos, no una recién cargada.

## Novedades

- **Para quien cierra una feature**: si el trabajo quitó una orden, una opción o un fichero que la documentación del comportamiento todavía nombra, el agente lo ve antes de fusionar y corrige el documento. Si lo que falta es algo que nadie pidió quitar, para y lo dice.
- **Para quien hace interfaz**: la revisión automática de pantallas también ve los diálogos abiertos y los datos que tardan en llegar. Antes, una pantalla lenta podía salir limpia con sus fallos dentro.

## Problemas conocidos

- La revisión de pantallas con la página abierta necesita el paquete `playwright` en el proyecto. No se ha probado todavía en una aplicación que pida iniciar sesión.

## Próximos pasos

- Por vuestra parte: actualizad el kit, reiniciad la sesión y pedid «actualízame al kit». Si el proyecto revisa sus pantallas con impeccable a partir de una dirección, la actualización os propone la orden nueva y espera vuestra respuesta. Con un «no», todo sigue como hasta ahora.
