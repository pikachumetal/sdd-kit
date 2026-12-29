# Review de spec — 0035

## Ronda 1

- **Aceptado** — Crítico: la ruta libre ejecuta cualquier `src/app.js` ajeno → la regla solo acepta `node src/app.js` relativo; el límite que queda va en la decisión 3.
- **Rechazado** — Crítico: `cancelar` y `anular` sin preguntar; limitar a `libres` o por rol → el Intent pide que las órdenes de las salas no pregunten y el programa no tiene roles. Sí se declara (decisión 4, README, escenario).
- **Rechazado** — Importante: probar la regla en el asistente antes de aprobar → el repo no dice cuál es; queda `sin medir` en la decisión 5 y en la validación manual.
- **Aceptado** — Importante: el requisito pasa con solo escribir «Permiso» → `test/permiso.test.js` ejecuta la regla leída del README.
- **Aceptado** — Importante: rutas de Windows y completas → admite `src\app.js`; las completas preguntan y se dice.
- **Aceptado** — Importante: argumentos con comillas u otros signos preguntan → declarado en la decisión 3 y en «Límites»; escenario con los cuatro subcomandos.
- **Aceptado** — Importante: falta «Reglas de la capacidad» → añadida con las cinco.
- **Rechazado** — Importante: `PRODUCT.md` contradice el rol de conserjería → cambiar el producto queda fuera; se pregunta en la decisión 6.
- **Aceptado** — Menor: faltan instalación y límites en el README → añadidos al Scope y al escenario.

## Ronda 2

- **Aceptado** — Importante: el límite de la otra carpeta no llegaba al README → AND, «Avisos» y decisión 2 sin prometer la carpeta.
- **Aceptado** — Importante: la prueba no miraba el texto ni el pegado → comprueba avisos y dónde se pega.
- **Aceptado** — Importante: faltaban negativos de encadenado → añadidos al escenario.
- **Aceptado** — Importante: la validación manual solo probaba un caso positivo → añade `libres; echo x` y que sin ello no se publica.
- **Aceptado** — Importante: la batería ejecutaba un borrador que nunca estuvo en el producto → filas y mención fuera.
- **Aceptado** — Importante: fila del README sin criterio → la prueba nueva; quitada la salida `Sur`.
- **Aceptado** — Importante: las órdenes futuras entran sin decidirlo → declarado en la decisión 4, el README y «Avisos».
- **Aceptado** — Menor: `src\app.js` en un shell POSIX es otro fichero → quitado de la regla (cambia lo aceptado en la ronda 1: ahora pregunta).
- **Aceptado** — Menor: otros caracteres también preguntan → decisión 3, «Límites» y README.
