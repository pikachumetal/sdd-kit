# Review de la spec — 0339

## Ronda 1

- **Aceptado** — Dominio · Importante · «solo Releases cerradas lleva prosa» borra la línea «en preparación» que el validador admite → tercera regla del Approach
- **Aceptado** — Dominio · Importante · «Límites» sigue hablando de la plantilla de cada roadmap → «Límites», en las reglas del delta
- **Aceptado** — Dominio · Importante · los cierres se quedan sin fuente del formato → comprobado: `sdd-archive` cierra en `debt.md` sin prefijo y `sdd-roadmap` para en la 2.x; dicho en la decisión 2
- **Aceptado** — Dominio · Menor · «no necesita otro fichero» promete de más → «el paso no manda leer ninguna plantilla»
- **Aceptado** — Dominio · Menor · títulos y mensajes siguen diciendo «plantilla» → decisión 10 y cuarta regla del Approach
- **Aceptado** — Dominio · Menor · el Scope no lista `skills-3x-paths.test.ts` ni la batería → añadidos a «Entra»
- **Aceptado** — Técnica · Crítico · `rs1` puede salir verde sin la forma, y el Art. I pide que el baseline falle → `rs1` puntúa el primer `check` tras escribir; decisión 6: el bloque sustituye una lectura que ya existía, con su test rojo antes
- **Aceptado** — Técnica · Importante · `rs1` no se puede construir con lo escrito → molde, kit, petición y cuatro criterios en el Approach
- **Aceptado** — Técnica · Importante · un bloque sin «Release» pasa el validador → el test compara además secciones y cabeceras exactas
- **Aceptado** — Técnica · Importante · el paso 1 sigue diciendo «the template» → cuarta regla del Approach; el título en castellano se conserva porque lo cita `roadmap`
- **Aceptado** — Técnica · Importante · `### v…` acabaría de relleno en un proyecto sin releases → segunda regla del Approach
- **Aceptado** — Técnica · Importante · quien escriba una fila 2.x no sabe de dónde sacar la cabecera → ese caso ya no pasa: sale del requisito (decisión 11)
- **Aceptado** — Técnica · Importante · la previsión no da minutos → añadidos
- **Aceptado** — Técnica · Menor · falta decir por qué `sdd-templates` no lleva humo → decisión 12

## Ronda 2

- **Aceptado** — Importante · el sujeto puede sacar las cabeceras del código de la CLI y pasar RS1-1 → RS1-4 anula ese run
- **Aceptado** — Importante · `dist/` lleva la plantilla y no estaba en el Scope → añadido a «Entra», a la decisión 8 y a la búsqueda final
- **Aceptado** — Menor · el bloque irá sangrado dentro de la lista → el test quita la sangría
- **Aceptado** — Menor · la receta deja sacar «Arreglos» entera y RS1-3 saldría rojo por otra causa → la petición dice que es la tabla de patches
