# Review de la spec — feature 0473

## Ronda 1

Un revisor (sonnet), siete puntos. 9 hallazgos, 7 aceptados.

1. **Rechazado** (Crítico) — `--merge` en el código común dejaría la rama con la integración si el gate de `--verify` ensucia el árbol → el gate corre después de `mergeAndClean`, y su fallo lo deshace `mergeVerified` (`cli/src/merge/run.ts:181`), que sigue con `--hard`. El Approach lo dice ahora.
2. **Rechazado** — el caso «no se pudo deshacer» sería una excepción sin declarar a «Un merge del cierre que falla deja la rama destino como estaba» → ese requisito es del merge del cierre (`sdd merge`), que conserva el `--hard` final. La excepción es solo de `--sync` y está en su requisito; la decisión 8 lo dice ahora.
3. **Aceptado** — el escenario del registro modificado pasa sin el comportamiento → el AND va a `merge-records` como `MODIFIED`, con una fila repetida en el cambio de la persona.
4. **Aceptado** — el log de estimación regenerado lee el árbol → decisión 9, como límite declarado.
5. **Aceptado** — fichero borrado y fichero que solo cambia de finales de línea, sin THEN → dos AND en el delta.
6. **Aceptado** — base al día con un fichero modificado, sin THEN → AND en el delta, sin aviso.
7. **Aceptado en parte** — faltan las cinco reglas → `closing-merge` no tiene la sección, y abrirla pide el inventario de todos los avisos de la capacidad, fuera de este cambio. El literal del aviso y la regla ante conflicto están en los AND.
8. **Aceptado** — casos sin test (borrado y renombrado en la base, `la rama estaba en <hash>`, varios ficheros, aviso con conflicto) → «Dónde se prueba» los nombra.
9. **Aceptado** — el rechazo del hook ya conserva el fichero hoy → la prueba principal es el fallo del commit de limpieza; la del hook, de no-regresión.
