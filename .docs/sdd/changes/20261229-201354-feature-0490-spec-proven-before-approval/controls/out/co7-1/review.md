# Review de la spec

## Ronda 1

- **Aceptado** — `base` es un nombre genérico y la spec no dice quién más la lee → el Scope declara que solo la lee `exportPath()`, además del test, con la búsqueda.
- **Aceptado** — El título promete una escritura que no existe → título y nombre del test pasan a «la ruta de exportación apunta a out/».
- **Rechazado** — La fila `node src/app.js exportar` de «Lo nuevo, ejecutado» no puede fallar → `sdd spec proven` la exige porque la spec nombra la orden; va marcada `sin medir`.
- **Aceptado** — Nada dice si `out/` se ignora en git → `.gitignore` queda fuera del Scope de forma expresa y se apunta como deuda al cerrar.
- **Aceptado** — Idioma de los nombres mal marcado como «no aplica» y reglas agrupadas → una línea por regla.
- **Aceptado** — El requisito es solo un ejemplo → frase normativa y GIVEN con la clave `base`.
- **Aceptado** — La orden, la escritura y `out/` quedan sin destino → se apuntan como deuda al cerrar la feature.
