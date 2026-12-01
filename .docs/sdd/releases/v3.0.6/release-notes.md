---
release: v3.0.6
title: sdd-kit v3.0.6 — comprobaciones que antes eran de memoria
created: 2026-12-01
---

# sdd-kit v3.0.6 — comprobaciones que antes eran de memoria

*1 de diciembre de 2026*

## Resumen

Varias cosas que el agente tenía que recordar hacer a mano pasan a comprobarse con una orden: lo que una spec dice que retira, cuánto crece cada documento que toca y lo que crecen los documentos del proyecto de una versión a otra. Trae además un informe de tiempos por persona y fase, y que el cierre que se desvía mucho escriba solo su ticket de mejora.

## Novedades

- **Para quien revisa una spec**: si la spec cambia el nombre de algo o lo retira, el agente busca cada nombre en todo el repositorio y avisa de los ficheros que la tabla de la spec no nombra. Si la spec promete que un documento no crece, una orden lo mide contra la rama base en vez de contarlo a mano.
- **Para quien mira tiempos**: `sdd estimation report` da el tiempo de un proyecto por persona, por fase y por versión del kit.
- **Para quien cierra una release**: la retro de cada versión trae una tabla con lo que ha crecido o encogido cada documento de anclaje desde la versión anterior.
- **Para quien cierra una feature o un patch**: si el cierre se ha desviado mucho de lo estimado, o una suite salió roja tras integrar la base, el agente escribe el ticket de mejora del kit sin preguntar. El cierre de un spike escribe en el roadmap las filas que propone su investigación.
- **Para quien crea un proyecto desde una plantilla**: una copia de plantilla sin inicializar entra por la inicialización y no por la actualización, y al acabar se os dice qué ficheros escribió fuera de `.docs/`.
- **Para quien trabaja con varias ramas a la vez**: después de una gate de cierre verde, integrar una base que solo trae un manifiesto ya no repite la gate entera.
- **Para quien tiene reglas de longitud de línea en Markdown**: las líneas que pegan `sdd session tokens` y `sdd ledger rulings` en el walkthrough ya pasan la regla MD013.

## Próximos pasos

- Por vuestra parte: actualizad el kit, reiniciad la sesión y pedid «actualízame al kit»; no cambia nada en vuestro proyecto salvo la versión.
