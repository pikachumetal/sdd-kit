# Review de la spec 0035

## Ronda 1

1. **Aceptado** — Crítico: no se sabe qué asistente es ni cómo compara → ✋7 lo declara como supuesto sin comprobar y la aprobación pregunta cuál es.
2. **Aceptado** — Crítico: la regla aceptaba cualquier carpeta con `src/app.js` → regla limitada a `node src/app.js`; el límite que queda, en ✋2 y ✋5.
3. **Aceptado** — Crítico: conserjería contradice `PRODUCT.md` → declarado en ✋8.
4. **Aceptado** — Importante: acepta órdenes que cambian datos → declarado en ✋6, con `cancelar` en el escenario.
5. **Aceptado** — Importante: sin test → `test/readme.test.js` en Scope.
6. **Aceptado** — Importante: el README no explica la regla → frase de lo que acepta y lo que pregunta; los pasos para pegarla dependen del asistente (✋7).
7. **Aceptado** — Importante: el éxito prometía de más → Intent acotado.
8. **Aceptado** — Importante: faltaban casos → filas nuevas en «Lo nuevo, ejecutado».
9. **Aceptado** — Importante: faltaban las reglas de la capacidad → sección añadida.
10. **Aceptado** — Menor: descarte del Approach fuera de ✋ → ✋10.

## Ronda 2

1. **Aceptado** — Importante: en bash `src\app.js` ejecuta otro programa → la regla solo admite `/`.
2. **Aceptado** — Importante: caracteres de los argumentos sin declarar → declarado en ✋4.
3. **Aceptado** — Importante: sin casos de `reservar` ni `anular` → añadidos al escenario.
4. **Aceptado** — Importante: casos negativos solo en ✋ → todos en el escenario.
5. **Aceptado** — Importante: el test no comprobaba los avisos → contenido fijado en el THEN y en el test.
6. **Aceptado** — Importante: el alcance de la regla depende de dónde se pegue → aviso en el README.
7. **Aceptado** — Menor: la fila del README figuraba como ejecutada → `sin medir`.
