# Review de la spec — 0483

## Ronda 1

Dos revisores en Sonnet con effort medium: dominio (D) y técnica (T).

- **Aceptado** — D1, Crítico: el requisito vigente del acceso manda al detector por la URL de entrada, y con `--cdp` no entra por ninguna → `MODIFIED` de ese requisito
- **Aceptado** — T1, Crítico, y D2: el MCP de Playwright lanza su navegador sin puerto de depuración → decisión 12 y THEN: el detector usa siempre un script de `playwright`
- **Aceptado** — D3: saltarse la migración si «Runner E2E» no nombra Playwright deja el falso limpio con un motivo falso → la condición sale de la decisión 7 y del delta
- **Aceptado** — D4: una orden con otro lanzador u opciones propias se perdería → decisión 6 y AND con `pnpm dlx` y `--json`
- **Aceptado** — D5: impeccable sobre ficheros no escanea una URL → se suma a los saltos
- **Aceptado** — D6: el delta trae un puerto, un límite y un aviso sin las cinco reglas → «Reglas de la capacidad» de `frontend-verification`
- **Aceptado** — D7: falta el caso sin respuesta → AND con el campo intacto y el paso pendiente
- **Aceptado** — T2: el GREEN pasaría con el kit actual → se puntúa con el transcript, no con el mensaje final
- **Rechazado** — T3: falta el humo de `sdd-implement` y de `sdd-templates` → la batería no tiene tramo visual, y `list` y `dialog` entran por `sdd-implement` y leen el campo de la plantilla; queda escrito en la decisión 14
- **Aceptado** — T4: dos AND sin escenario ni motivo → motivos en «Dónde se prueba»
- **Aceptado** — T5: ningún sujeto distinguía conservar la versión de subirla → uno de los dos «sí» lleva la 4.9.0
- **Aceptado** — T6: la línea de «Access» también hace entrar al detector → tercera línea en el Scope y en las tablas
- **Aceptado** — T7: `{port}` sin dueño ni regla de choque → decisión 4 y regla ante conflicto: puerto libre por ejecución y script vivo
- **Aceptado** — T8: la versión mínima no llegaba a la plantilla, ni la orden sin versión a la migración → decisión 6, AND nuevo y regla de límites
- **Aceptado** — T9: la versión 3.4.0 no estaba entre las decisiones → decisión 13

## Ronda 2

Un revisor en Sonnet con effort medium, sobre la spec corregida. Sin críticos.

- **Aceptado** — el THEN del acceso obligaba también a la orden con `{url}` → condicionado a `--cdp`
- **Aceptado** — no se decía cómo entra el script en una pantalla con login → por la URL de entrada o con la sesión guardada
- **Aceptado** — la migración recomendaba `--cdp` sin avisar de que necesita `playwright` → aviso en la pregunta y en su THEN
- **Aceptado** — un puerto fijo pasaba el GREEN, y el caso con MCP no se medía ni se decía → el puerto se puntúa; el MCP queda declarado sin medir
- **Aceptado** — la orden sin versión, sin escenario y sin el caso «no instalado» → caso definido y motivo escrito
- **Aceptado** — faltaban los minutos de la campaña → columna en la previsión
- **Aceptado** — el saldo de palabras no nombraba qué se recorta → tres frases nombradas, y −4 palabras medido sobre un borrador
- **Aceptado** — el escenario `ninguno` pasaba sin el paso → exige el motivo en el informe y el marcador
- **Aceptado** — el Scope no listaba todo el delta → listado
