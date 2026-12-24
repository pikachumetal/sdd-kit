
**3. El cierre pasa una sola vez la gate, sobre `develop` integrado.** Primero mergea `develop` en la rama; después, una
vez, `node scripts/gate.mjs`: corre los tests unitarios y los E2E, con el servidor que arranca y para ella. Ni otra
pasada tras la de fix o tras mergear `develop`. Un rojo no se mergea: se arregla y pasan los tests que fallaron. La gate
es la «Gate de cierre» de `steering/operations.md` §Testing, que el cierre del kit corre una vez.
