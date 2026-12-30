# Capacidad — reports

## Propósito

El informe de uso de las salas: cuántas reservas tiene cada una, con qué filtros y qué escribe cuando no hay nada que contar.

## Requisitos

### Contar las reservas de cada sala

- GIVEN `bookings.json` con tres reservas de Norte, el 2026-12-01, el 2026-12-02 y el 2026-12-09, y una de Sur, el 2026-12-03
- WHEN la gestora ejecuta `salas informe`
- THEN escribe una fila por sala con su nombre y su número de reservas, separados por una coma: `Norte,3` y `Sur,1`
- AND sale con 0
- AND si Sur no tiene ninguna reserva, el informe solo lleva la fila de Norte
- AND dos reservas de la misma persona en la misma sala cuentan como dos
- AND no dice quién hizo cada reserva: el informe se comparte con gente que no necesita saberlo
- AND el informe cuenta reservas, no horas: una reserva de cuatro horas y otra de media hora suman lo mismo. Cuenta todas las que hay en `bookings.json`, pasadas y futuras, salvo que un filtro las quite. Una sala sin ninguna reserva no lleva fila

### Ordenar las filas

- GIVEN tres reservas de Norte y una de Sur, guardadas en el fichero con la de Sur la primera
- WHEN la gestora ejecuta `salas informe`
- THEN la fila de Norte va antes que la de Sur
- AND con dos reservas de cada sala, el empate se resuelve por el nombre, en orden alfabético: Norte antes que Sur
- AND al filtrar por fechas, el orden se calcula con las reservas que quedan: si dentro del rango Sur tiene dos y Norte una, Sur va primero
- AND la gestora mira primero la sala que más se usa, así que las filas van de más a menos reservas. El orden no depende del orden en que se hicieron las reservas ni del que tengan en el fichero

### Cerrar el informe con el total

- GIVEN tres reservas de Norte y una de Sur
- WHEN la gestora ejecuta `salas informe`
- THEN la última línea es `Total: 4 reservas`
- AND con un filtro, el total es el de las reservas que pasan el filtro, no el de todo el fichero: con las tres de Norte filtradas por sala, `Total: 3 reservas`
- AND el texto no cambia con una sola reserva: `Total: 1 reservas`
- AND delante del total no hay ninguna línea en blanco ni ningún separador
- AND la última línea suma las reservas de todas las filas que se ven, para no tener que sumarlas a mano al pegar el informe en otro sitio

### Filtrar por sala

- GIVEN tres reservas de Norte y una de Sur
- WHEN la gestora ejecuta `salas informe --sala Sur`
- THEN escribe solo la fila de Sur y el total de esa sala, `Total: 1 reservas`, y sale con 0
- AND con una sala que no existe, `salas informe --sala Este` escribe `no existe la sala Este` y sale con 1
- AND el nombre distingue mayúsculas de minúsculas: `--sala norte` escribe `no existe la sala norte` y sale con 1
- AND la sala se comprueba antes que las fechas: con una sala que no existe y un rango al revés, el aviso es el de la sala
- AND la opción `--sala` deja en el informe las reservas de una sola sala. Se usa cuando alguien pregunta por una en concreto y el resto de las filas estorba

### Filtrar por fechas

- GIVEN tres reservas de Norte, el 2026-12-01, el 2026-12-02 y el 2026-12-09, y una de Sur, el 2026-12-03
- WHEN la gestora ejecuta `salas informe --desde 2026-12-02 --hasta 2026-12-03`
- THEN cuenta la reserva de Norte del 2026-12-02 y la de Sur del 2026-12-03, y el total es `Total: 2 reservas`
- AND los dos extremos del rango entran: una reserva del mismo día que `--desde` o que `--hasta` cuenta
- AND solo con `--desde 2026-12-03`, cuenta esa fecha y todas las posteriores
- AND solo con `--hasta 2026-12-01`, cuenta esa fecha y todas las anteriores
- AND con `--desde` posterior a `--hasta`, escribe `el rango de fechas está al revés` y sale con 1, sin ninguna fila
- AND con `--desde` y `--hasta` iguales, el informe es el de ese único día
- AND las opciones `--desde` y `--hasta` acotan el informe a unos días. Se pueden usar las dos, una sola o ninguna, y se combinan con `--sala`. Las fechas van en la forma `2026-12-01`, la misma que se usa al reservar, y se comparan con el día de la reserva, nunca con el día en que se hizo

### Decir que no hay nada que contar

- GIVEN `bookings.json` sin ninguna reserva
- WHEN la gestora ejecuta `salas informe`
- THEN escribe `no hay reservas en el informe` y sale con 0
- AND no escribe ninguna fila ni la línea del total
- AND lo mismo si hay reservas en el fichero y ninguna pasa los filtros: con todas en diciembre, `salas informe --hasta 2026-11-30` escribe `no hay reservas en el informe`
- AND lo mismo si se filtra por una sala que existe y no tiene reservas
- AND una sala que no existe no es un informe vacío: sigue dando su propio aviso y sale con 1
- AND un rango de fechas al revés tampoco lo es, aunque el fichero esté vacío: da su propio aviso y sale con 1
- AND un informe vacío no es un error: la gestora puede pedir el de un mes en el que nadie reservó. Por eso el código de salida es 0 y el mensaje lo dice con palabras, en vez de dejar la pantalla en blanco
