## Ronda 1

- **Aceptado** — La vigilancia no limita «documentación» a la raíz de este repo → solo cuentan rutas bajo la raíz; listar la raíz no cuenta; AND con un temporal
- **Aceptado** — Faltan las comprobaciones de existencia y las formas de import → `existsSync`, `statSync` y `access` entran; casos en «Dónde se prueba»
- **Aceptado** — Un merge limpio podría tomarse por un commit normal → AND y caso con `git merge --no-ff` que solo trae `.docs/`
- **Aceptado** — Saltarse `kit:own` y `kit:skill-size` era un `MODIFIED` sin declarar → corren como hoy; ya no cambia ningún requisito vigente
- **Aceptado** — `steering/architecture.md` quedaba falso → entra en el Scope y en la tabla
- **Aceptado** — Sin «Reglas de la capacidad» → las de la capacidad no cambian (la fusión sustituiría las vigentes, que son de lo distribuido); el aviso y el límite van en los escenarios y queda dicho en ✋
- **Aceptado** — El rojo por un nombre inexistente no tenía escenario → AND añadido
- **Aceptado** — `THIRD_PARTY_NOTICES.md` es un `.md` de la raíz generado → AND: editado a mano, el commit no entra
- **Aceptado** — Los 20 s sin condiciones de medida → sin otra suite en la máquina; `publish` y `claim` solo se registran
- **Aceptado** — El 🦆 decía «un `.ts`» → «cualquier fichero que no sea documentación», y el código dentro de `.docs/` va a las decisiones
