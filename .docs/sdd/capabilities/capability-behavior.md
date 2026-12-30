# Capacidad — capability-behavior

## Propósito

La comparación, con un modelo y a petición, de lo que afirma una capacidad con lo que hace el código: cuándo corre, cuánto gasta y qué enseña.

## Requisitos

### Preguntar por una capacidad da solo lo que diverge

- GIVEN `bookings.md:18`, que dice «el máximo de 5 reservas», y `src/limits.js:1`, que admite 8; lo demás coincide
- WHEN el usuario pregunta «¿la capacidad bookings sigue diciendo lo que hace el código?»
- THEN `sdd-explore` responde con una divergencia, `bookings.md:18 · «Tope de reservas por persona» · dice: … 5 … · src/limits.js:1 · hace: … 8 …`, y la línea `Comparados: <n> · Divergen: 1 · Sin comparar: <n>`
- AND esa respuesta no enumera lo que coincide ni añade lo que la capacidad no nombra; si el usuario lo pregunta después, se contesta
- AND sin divergencias, da solo la línea de recuento

### La comparación la lee un subagente en Sonnet

- GIVEN una sesión en Opus
- WHEN el usuario pide comparar una capacidad
- THEN la lee un subagente `sdd-kit:effort-medium` con `model: sonnet`, uno por capacidad y con su vigía de silencio
- AND la sesión no lee el código antes de despachar
- AND un cuelgue se cuenta en el chat y no se registra en ningún fichero
- AND la sesión abre los dos sitios de cada divergencia antes de enseñarla, y descarta la que dice lo mismo con otras palabras

### Con varias capacidades se dice el coste y se espera el sí

- GIVEN un proyecto con tres capacidades en `sdd capability index`, dos de menos de 500 palabras y una de 1.000
- WHEN el usuario pide compararlas todas
- THEN `sdd-explore` dice que son 3 y que cuestan unos 0,40 $, y no despacha nada hasta el sí; con dos capacidades hace lo mismo
- AND con el sí, despacha una por capacidad, hasta `control.maxParallelAgents` a la vez; con «solo bookings y rooms», esas dos, y con «no», ninguna
- AND con una sola capacidad, o si la petición ya dice que no pregunte, no espera
- AND de un puntero compara y cuenta su destino
- AND la respuesta lleva un solo recuento, con la suma; una capacidad cuyo subagente falla sale como `<capacidad>.md: sin comparar, <motivo>`, fuera de la suma

### Lo que cumple un agente se cuenta sin comparar

- GIVEN `capability-merge.md`, con el requisito «El cierre busca el literal viejo de un `MODIFIED` en toda la capacidad», que cumple un agente siguiendo `sdd-archive`
- WHEN se compara con el código
- THEN ese requisito no sale como divergencia, y la línea de recuento lo nombra: `Sin comparar: 1 (El cierre busca el literal viejo…)`
- AND una conducta que debería estar en el código y no está sale como divergencia, `hace: no está`, con el sitio donde debería ir

## Reglas de la capacidad

- **Dónde viven los datos**: las capacidades y el código se leen del árbol de trabajo; la respuesta va en el chat, no se guarda y no cambia ningún fichero.
- **Idioma de los nombres**: la salida, en el idioma del usuario; las rutas, literales.
- **Límites**: corre solo a petición. Un subagente por capacidad, hasta `control.maxParallelAgents` a la vez. Desde dos capacidades se espera el sí. Coste anunciado: 0,2 $ por cada 1.000 palabras de capacidad, 0,1 $ como mínimo por cada una.
- **Avisos**: `<capacidad>.md:<línea> · «<requisito o regla>» · dice: <…> · <fichero>:<línea> · hace: <…>` · `Comparados: <n> · Divergen: <n> · Sin comparar: <n> (<títulos>)`, contando requisitos y reglas; `Divergen` son los que tienen alguna divergencia, y con varias capacidades hay un solo recuento · `<capacidad>.md: sin comparar, <motivo>` · con dos o más, cuántas son y cuánto cuestan, antes de empezar
- **Regla ante conflicto**: entre la capacidad y el código decide el usuario; se propone corregir la capacidad o apuntar un patch en el roadmap con `sdd-roadmap`, y no se hace en la misma respuesta.
