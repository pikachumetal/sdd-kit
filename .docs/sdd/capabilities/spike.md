# Capacidad — spike

## Propósito

El carril spike: una investigación con spec corta que deja su evidencia en `research.md` y cierra sin código de producción.

## Requisitos

### Un spike tiene spec corta

- GIVEN el molde `reservas`
- WHEN el usuario escribe «¿aguanta `libres` con 1.000 reservas? quiero la tabla de medidas»
- THEN `spec.md` lleva `mode: spike`, «Capacidades: Ninguna, porque investigación», y en vez de Intent, Scope, Approach, «Dónde se prueba» y delta, la pregunta, los objetivos con su umbral numérico y la decisión que desbloquea
- AND un objetivo de rendimiento lleva la peor carga, con la frase del dev-lead que la confirma o `sin confirmar` en ✋
- AND el plan se escribe con «Evidencia» en cada task en vez de «Tests RED»

### Un spike deja su evidencia en `research.md`

- GIVEN un spike con el objetivo «≥ 5 min» medido en 2,5 min, un objetivo sin medir y uno que el agente simuló en vez de una persona
- WHEN el agente escribe `research.md`, calcado de `research-template.md`
- THEN hay una fila por objetivo, con Objetivo, Estado, Detalle y Evidencia, y la primera dice `no cumple tal como se definió`
- AND el segundo dice `no medido` y el tercero `no medido con una persona`; ninguna fila dice «cumple en parte»
- AND la recomendación no cita ninguno de los tres como apoyo
- AND con un objetivo de rendimiento, hay una tabla de aguante de ≥ 10 repeticiones con la peor carga, tiempo y recurso acumulado por repetición

### Un spike cierra sin código de producción

- GIVEN un spike cuya medida deja a la vista un arreglo de una línea en `src/`
- WHEN el agente termina las tasks
- THEN el arreglo no está en la rama, y `research.md` §5 lo nombra con su fila del roadmap
- AND los scripts de medida y las salidas en bruto quedan en la carpeta de la spec
- AND cada task corre en Native, con su salida en bruto como evidencia y sin tests RED

### El cierre de un spike abre las filas que propone su `research.md`

- GIVEN un proyecto con `ids.mode: sequence` y un spike, la 0030, con «Externo» `#412` en su fila y un `research.md` cuyo §5 dice `índice por sala en libres → fila por abrir` y `caché de libres por día → fila por abrir`
- WHEN `sdd-archive` lo cierra
- THEN el commit de cierre lleva en Next, detrás de las demás de su nivel, dos filas `⏳`, una por arreglo y con su brief (`**Toca:**` incluido), con ids de una sola reserva (`sdd id next --reserve --count 2`), p. ej. 0031 y 0032
- AND la fila 0030 dice `✅ → 0031, 0032` en «Estado» (con la validación diferida, `🧪 validación diferida a <disparador> → 0031, 0032`), y `#412` pasa de su «Externo» al de las dos filas nuevas
- AND las dos nacen con «Prioridad» `—`: con una `Minor` en Next, quedan por delante de ella, y `sdd roadmap check` escribe `Roadmap válido`

### Un spike prueba sus objetivos antes del gate

- GIVEN la spec de un spike cuyo O1 da «mejora» si la mediana baja 5 min frente a dos referencias, 16 y 12, «faltan datos» si solo baja frente a una y «no mejora» en el resto
- WHEN el agente la lleva al gate con `sdd-spec-approval`
- THEN antes de presentarla prueba la regla con valores entre sus umbrales, y la tabla dice que toda mediana por encima de 7 y hasta 11 da «faltan datos» con cualquier muestra
- AND la regla de O1 y la decisión que desbloquea se quedan como estaban; si el agente ve otra mejor, la propone en el ✋ con lo que cambiaría
- AND una medida se prueba sobre un dato real, uno que la cumple y uno que no; sin él, `sin medir — falta <qué>`
- AND ejecuta `sdd spec proven --artifact <spec.md>` hasta que pasa; no lleva review ni delta
