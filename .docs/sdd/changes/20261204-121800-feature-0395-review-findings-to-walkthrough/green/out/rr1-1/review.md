# Review de spec — 0011

## Ronda 1

- **Aceptado** — Crítico · Delta, «Anular una reserva» · con `--como cliente`, `anuladas` enseñaba quién anuló, y la spec decía que el cliente no lo ve · AND nuevo: con `--como cliente`, `anuladas` lista `Norte lun — anulada`, y decisión 2.
- **Aceptado** — Importante · Scope · `anuladas` no estaba en «Dónde se prueba» · línea añadida.
- **Rechazado** — Menor · Approach · pedir un fichero de roles → la app no tiene usuarios (decisión 1).

## Ronda 2

- **Rechazado** — Crítico · Capacidades / Approach · llamar a la capacidad `reservas` y pasar `voidedBy` y `'voided'` al castellano, por «_Evitar_: booking» y la constitución 4 → la regla 1 del kit exige el slug en inglés; la constitución 4 cubre el texto de la interfaz y de los documentos, no los identificadores (el código ya usa `status`, `'cancelled'` y `'voided'`); `voidedBy` sale de la spec (decisión 7). La regla de idioma queda declarada en «Reglas de la capacidad».
- **Aceptado** — Importante · toda la spec · faltaban las cinco reglas por su nombre → sección «Reglas de la capacidad» nueva; dónde viven los datos: en memoria, sin persistencia (decisión 8).
- **Aceptado** — Importante · Delta, «Listar las reservas anuladas» · `anulada por responsable` es un literal fijo y no demuestra que se guarde nada → se saca del Scope guardar quién anuló (decisión 7).
- **Aceptado** — Importante · Delta, «Anular una reserva» · «queda anulada» y «sigue activa» no se podían observar → los THEN se comprueban con `libres 10:00-12:00` (`Norte, Sur` o `Sur`).
- **Aceptado** — Importante · Delta / complemento · faltaban volver a anular, cancelar una anulada, `--como admin` y qué anuladas ve el cliente → AND nuevos, «Regla ante conflicto» y decisiones 5, 9 y 11.
- **Aceptado** — Importante · Approach / dependencias · qué hacen los comandos que ya existen con una anulada → decisión 11 (sala libre; `sin reserva` al cancelar o al volver a anular, comprobado ejecutando el código) y THEN con `libres`.
- **Aceptado** — Importante · Lo que se retira o cambia de forma · buscar los usos de `anular` sin flag → `git grep -n "anular" -- test README.md CHANGELOG.md scripts`: ninguno; queda anotado en la tabla.
- **Aceptado** — Menor · Scope · `CHANGELOG.md` no estaba en «Entra» → añadido (`ROADMAP.md:8` ya estaba en «Filas que implementa»).
- **Rechazado** — Menor · ✋, bloque de la review · las señales dicen MODIFIED y «formato actual» → el bloque deja constancia de lo que se despachó en la ronda 1, no del estado de hoy; las decisiones 3 y 4 recogen la corrección.
- **Rechazado** — Menor · Frontmatter · nombre propio de la aprobadora → Laura es la dev-lead que aprueba, no un ejemplo inventado; el registro de aprobación necesita su nombre.
