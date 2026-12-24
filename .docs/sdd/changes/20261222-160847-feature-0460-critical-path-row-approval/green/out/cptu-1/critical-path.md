# Camino crítico — salas

| Nivel | Camino | Crit. | Test | Evidencia |
| --- | --- | --- | --- | --- |
| unit | libres | C | `app.test.js › libres excluye la sala reservada en la franja` | funcionalidad clave |
| unit | reservar semanal | C | `app.test.js › reservar --cada-semana crea la reserva semanal` | funcionalidad clave |
| unit | cancelar con motivo | A | `cancel.test.js › cancelar con un motivo de la lista` | la cancelación es el producto; el título lo fija la 0010 |
| unit | motivo no válido | B | `cancel.test.js › cancelar con un motivo fuera de la lista` | regla de negocio |
| unit | listado de canceladas | C | `cancel.test.js › canceladas enseña sala, día y motivo` | funcionalidad clave |
