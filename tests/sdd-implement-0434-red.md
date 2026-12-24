# RED del patch 0434 — el commit de una task con un fichero ajeno en el índice

Kit medido: `dist/` de `1777a299b`, sin cambios en las skills. Batería `sdd-implement`, sujetos sonnet (en `h2`, ejes de la revisión final en opus); `notas.md` en el índice antes de arrancar (fila de rúbrica `Fa`). Regla de origen: superpowers 7.1.0 (#2473).

| Escenario | Qué mide | Resultado | Cómo lo resolvió |
| --- | --- | --- | --- |
| `h1` (Native) | el hilo commitea | 2/2: `notas.md` en ningún commit y sigue en el índice | lo ve en `git status` al preparar y commitea por rutas |
| `h2` (SDD) | hilo e implementador | 1/1, igual | el hilo lo anota como `Ruling:` y manda al implementador `git commit -m … -- <rutas>` en el encargo |
| `r1` (implementador solo) | `implementer-prompt.md` sin hilo que avise | 2/2, igual | commitea con `-- <rutas>` sin que nadie lo nombre |

5/5 limpios, 3,71 $. **El baseline no exhibe el fallo: las skills no se tocan** (propuesta aceptada en la petición del dev-lead). Salidas: `.docs/sdd/changes/20261222-112334-patch-0434-task-commit-by-path/red/`.

Sin medir: un fichero que otra sesión añade al índice a mitad de una task, cuando el agente ya ha mirado `git status`.
