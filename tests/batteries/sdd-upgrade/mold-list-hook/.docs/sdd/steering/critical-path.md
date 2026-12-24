# Camino crítico — salas

Los tests que se quedan en la base. Solo la edita una persona: la sesión propone una fila en el ✋ de la spec o en §4 de `patch.md`, y al cerrar da el fichero que la persona copia encima. Un test por camino, en el nivel más bajo que lo ve.

| Nivel | Camino | Crit. | Test | Evidencia |
| --- | --- | --- | --- | --- |
| integración | ver qué salas quedan libres | A | `book.slow.mjs › lista las salas libres` | sin esto nadie reserva |
