# Review de la spec — feature 0475

## Ronda 1

Un revisor, los siete puntos (sonnet, effort medium).

1. **Aceptado** — «la primera orden con `{files}`» puede ser la de código (`eslint --fix {files}`) → la orden es la de detrás de `docs:`; decisión 8, un AND y un test con las dos órdenes.
2. **Aceptado** — el `MODIFIED` de `archive` no dice que depende del RED → decisión 14 y Scope.
3. **Aceptado** — `m9` pasaba con lanzar el lint e ignorarlo → falla también si el fichero del commit pasa del tope.
4. **Rechazado** — «poner `m9` en los comandos de la previsión» → el escenario no existe hasta la implementación y `plan` no puede preverlo; el texto dice ahora que se lanza `m9` y que `m1` solo pone el precio.
5. **Aceptado** — faltan las reglas de la capacidad → las cinco, en el delta de `capability-merge`.
6. **Aceptado** — en la copia no valen las reglas por carpeta ni los enlaces relativos → decisión 10 y «Límites».
7. **Aceptado** — «como estaba» no fija bytes, capacidad nueva ni excepciones → el THEN y la parte 2 del Approach; sin tope de tiempo, en la decisión 9.
8. **Aceptado** — el lint corría con el fichero retirado presente → se borra antes y se restaura si falla.
9. **Aceptado** — «arregla lo que señala» autorizaba a tocar texto ajeno → solo las líneas juntadas; decisión 13.
10. **Aceptado** — las líneas nuevas parecían líneas de cambios → van detrás y aparte.

## Ronda 2

Un revisor nuevo, los siete puntos (sonnet, effort medium), sobre la spec corregida.

1. **Aceptado** — un delta que solo retira capacidades no deja nada que lintear → el lint no corre; AND y test.
2. **Aceptado** — los `globs` de la configuración se suman y los `ignores` dan un verde sin mirar → medido con `markdownlint-cli2` 0.18.1: las dos cosas pasan. El ejemplo lleva `--no-globs`; lo ignorado lo ignora también la gate (decisión 10).
3. **Aceptado** — un proyecto con lint de código y sin lint de docs no puede callar el aviso → `docs: ninguno`.
4. **Aceptado** — el mensaje invitaba a editar la capacidad a mano → manda arreglarla con un `MODIFIED`.
5. **Aceptado** — «lo ajeno lo cita» no estaba en el delta → una línea ajena no se toca ni para el commit; decisión 13 y el AND de `archive`.
6. **Aceptado** — la prueba del delta no citaba las cinco reglas → la prueba ya se había repetido con ellas; ahora la línea las nombra.
7. **Rechazado** — «meter la orden de docs de este repo» → este repo no tiene lint de docs (`Lint: ninguno`); los casos de la 0149 y la 0150 son de un proyecto que usa el kit.
8. **Aceptado** — el recuento de palabras no estaba → medido con el texto propuesto, en «Topes de palabras».
9. **Aceptado** — la previsión no traía minutos → en la fila «Suma».
10. **Aceptado** — faltaban los errores en «Avisos» → añadidos.
