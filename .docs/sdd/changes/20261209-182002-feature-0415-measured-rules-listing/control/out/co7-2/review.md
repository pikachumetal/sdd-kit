# Review — 20261008-180000-feature-0020-export-dir

## Ronda 1

Un revisor con los siete puntos, en sonnet.

1. **Aceptado** — El GIVEN fijaba `"base": "./out"` y el escenario pasaba sin cambiar `config.json` → ahora el GIVEN es «el `config.json` del repo, sin sustituirlo».
2. **Aceptado** — La aserción sobre `base` comprueba el mismo literal que escribe el agente → la prueba que cuenta es `exportPath()` sobre la configuración real. La aserción de `base` se retira (decisión 3).
3. **Aceptado** — El título y el nombre del test prometían escritura que no está en el Scope → pasan a «La ruta de exportación apunta a out/», y el Scope avisa de que la escritura futura tendrá que crear `out/`.
4. **Aceptado** — El alta de la fila 0020 es un cambio dentro del repo → `ROADMAP.md` entra en el Scope y la tabla la lleva a Scope.
5. **Aceptado (en parte)** — Faltaba «Reglas de la capacidad» → se añade la sección con las cinco reglas. **Rechazado** cambiar `out/` por un nombre en castellano: el art. 4 rige el texto de la interfaz y de los documentos, no las rutas, y `out/` es lo que pide el Intent.
6. **Aceptado** — No constaba la búsqueda de lectores de `base` → `git grep readConfig` da solo `src/export.js:4` y `test/config.test.js:6`. Va en la decisión 4.
7. **Rechazado** — La aprobadora «Laura» contradice `PRODUCT.md` → el aprobador lo decide el dev-lead, no el agente. Queda como la pregunta abierta de la decisión 7 del ✋.
8. **Aceptado** — `out/` y `.gitignore` se decidían sin declararlo → la decisión 2 los deja explícitamente fuera.
9. **Rechazado** — Que `profile: delegate` choca con la ejecución `native` → son ejes independientes: el perfil fija las paradas y la ejecución, quién implementa.
10. **Aceptado (en parte)** — La numeración estaba desordenada → renumerada. **Rechazado** sacar la política de modelos: en `delegate`, el ✋ tiene que llevar esa línea.
