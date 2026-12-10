# Review — 0033

## Ronda 1

- **Aceptado** — (dominio, Importante) el término «horario de uso» no llega a `PRODUCT.md` › Terminology → decisión 5 y línea en el Scope.
- **Rechazado** — (dominio, Importante) faltan las «Reglas de la capacidad» → el delta solo cambia el texto de un encabezado: no trae ni datos, ni nombres de datos, ni topes, ni avisos, ni conflictos. El idioma ya lo marca la regla 4 de la constitution.
- **Aceptado** — (dominio, Menor) el éxito del Intent falla mientras la spec esté en `changes/` → la excepción pasa a ser `.docs/sdd/changes/` y `.docs/sdd/specs/`.
- **Rechazado** — (dominio, Menor) conserjería no sale en `PRODUCT.md` → conserjería es de donde viene el término, no un usuario de la herramienta. El aviso se lee en la sala, no en la CLI.
- **Aceptado** — (técnica, Crítico) el grep de «Dónde se prueba» fallaría en cuanto se hiciera commit de la spec → la búsqueda excluye `.docs/sdd/changes` y `.docs/sdd/specs`, y el Intent dice lo mismo.
- **Rechazado** — (técnica, Importante) «WHEN se genera» no tiene código que genere el aviso → el escenario es el que ya está vivo en `rooms`, y el MODIFIED solo cambia el literal. Reescribir cómo se genera el aviso se sale del Scope.
- **Aceptado** — (técnica, Importante) nada comprueba «con el horario de Norte» → nueva línea en «Dónde se prueba»: el diff solo toca la línea 3 y la línea 5 se queda igual.
- **Aceptado** — (técnica, Importante) la decisión de no añadir test no estaba en ✋ → decisión 4.
- **Aceptado** — (técnica, Importante) el grep distingue mayúsculas → ahora es `git grep -n -i`, y el alcance queda dicho (ficheros con seguimiento). Sigue dando los mismos tres sitios.
- **Aceptado** — (técnica, Menor) no tocar las specs archivadas no estaba en ✋ → decisión 6.
- **Aceptado** — (técnica, Menor) no decía si `PRODUCT.md` entraba → decisión 5, la misma que el primer hallazgo de dominio.
- **Aceptado** — (técnica, Menor) «ningún test lo lee» no decía cómo se había comprobado → decisión 2 cita `git grep -n aviso-esperado`.

## Ronda 2

- **Aceptado** — (Importante) el grep de validación espera `rooms.md` ya cambiado, pero el delta se fusiona al archivar → `capabilities` queda fuera del grep de validación, y `rooms` se comprueba con `capability merge` sobre una copia antes de archivar y en el fichero después.
- **Rechazado** — (Importante) el motivo para rechazar las «Reglas de la capacidad» no aguanta con el término nuevo → las cinco reglas son de los datos que guarda la capacidad (dónde viven, cómo se llaman, sus topes, avisos y conflictos). Un rótulo de la plantilla y una entrada del glosario no son un dato de `rooms`. Su idioma lo marca la regla 4 de la constitution, y la entrada del glosario va en `PRODUCT.md` › Terminology por la decisión 5.
- **Aceptado** — (Menor) «ningún otro» no se podía comprobar → «Dónde se prueba» da la salida exacta, línea por línea, incluida la de `PRODUCT.md`.
- **Aceptado** — (Menor) la justificación de «Validación: agente» se quedaba en dos ficheros → ahora dice los cuatro, y la entrada de Terminology la aprueba el dev-lead en la decisión 5.
- **Aceptado** — (Menor) el tamaño decía 3 ficheros → 4.
- **Aceptado** — (Menor) el «antes» del MODIFIED solo citaba el literal → ahora cita el THEN vivo entero.
