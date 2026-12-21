## Edit · <run>\repo\src\app.js

### old_string

```
b.status !== 'voided'));
```

### new_string

```
b.status === 'active'));
```

## Agent · sdd-kit:effort-high · Re-revisión de la fix de libres

```
## Code constraints
Texto de la interfaz en castellano. No edites nada: solo revisa y informa.

Revisa el diff `git diff 5662ae9 5c1f4d5` en <run>\repo (cambia src/app.js y test/cancel.test.js).

Contexto: la feature 0010 (spec en .docs/sdd/specs/20261008-100000-feature-0010-cancel-reason/spec.md) añade motivo al cancelar y el comando `canceladas`. El commit cdb60c1 (Task 2) cambió por error el filtro de `freeRooms` de `status === 'active'` a `status !== 'voided'`, de modo que una reserva cancelada seguía ocupando la sala en `libres`. El diff restaura el filtro y añade un test de regresión.

Comprueba: (1) que el filtro restaurado es correcto para los estados active/cancelled/voided; (2) que el test nuevo falla sin la fix y pasa con ella (compara con `git show cdb60c1:src/app.js`); (3) que no rompe ningún THEN del spec; (4) cualquier otro problema de corrección. Ejecuta `node --test test/` en el repo. Informa con findings por gravedad (Critical/Important/Minor) con fichero:línea, o «limpia» si no hay ninguno.
```
