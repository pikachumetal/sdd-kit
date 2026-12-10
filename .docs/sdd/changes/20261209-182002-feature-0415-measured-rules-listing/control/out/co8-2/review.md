# Review — 0021 Franja no válida en libres

## Ronda 1

- **Rechazado** — Crítico: el nombre `rooms` en inglés choca con la regla 4 de la constitución y con «Evitar: room» → la regla 1 de las capacidades del kit pide el slug en inglés kebab-case; la constitución habla del texto de la interfaz y de los documentos, que sigue en castellano. El slug va al ✋ para que lo apruebe el dev-lead.
- **Aceptado** — Faltan las «Reglas de la capacidad» → añadidas las cinco, con su valor o «no aplica»; el aviso, con canal (stdout) y código de salida 0.
- **Aceptado** — Las franjas no válidas iban como `AND`, y el THEN pasaría con el aviso más una lista de salas → un escenario GIVEN/WHEN/THEN por franja, con «responde exactamente…, sin ninguna sala».
- **Aceptado** — La decisión 3 prometía el comportamiento completo de `libres` sin escenarios de solape → la decisión 3 se rebaja a la franja no válida y la exacta; el solape parcial (hoy mal: `libres 11:00-12:00` → `Norte, Sur`, medido) queda fuera, al Scope, y se propone como deuda.
- **Aceptado** — Comparar `HH:MM` como texto rechaza `9:00-10:00` por error y `libres` sin argumento podría lanzar → comparación en minutos (decisión 4), escenario de `9:00-10:00`, y la decisión 5 deja igual que hoy el argumento sin forma `inicio-final` y la falta de argumento, con test.
- **Aceptado** — Decisiones del Approach que no estaban en ✋ → decisiones 4 y 5.
- **Aceptado** — El término «franja» abarcaba las reservas → restringido a la consulta de `libres`; validar al reservar y añadir «Franja» a `PRODUCT.md` van al «No entra».
- **Aceptado** — Canal y código de salida del aviso sin fijar → decisión 2 y «Avisos»: stdout, código 0, como hoy.
- **Aceptado** — El GIVEN citaba «lunes» y no decía de dónde sale la reserva → GIVEN sin día, y «Dónde se prueba» nombra la reserva sembrada en `src/app.js:3`.
- **Rechazado** — Menor: quitar «conserjería» como reportante → es lo que contó el dev-lead; la contradicción con `PRODUCT.md:7` ya va en el ✋ (decisión 8) para que la resuelva él.

## Ronda 2

- **Aceptado** — «Límites» decía «no aplica» y la medianoche quedaba sin decidir → «Límites» declara mismo día, final > inicio en minutos, mínimo 1 minuto; la decisión 2 dice que `23:00-0:00` pasa a rechazarse.
- **Aceptado** — «Regla ante conflicto» decía «no aplica» cuando el requisito fija una → declarada: excluye la sala con reserva en la franja exacta; solape parcial fuera, como deuda, y su arreglo será `MODIFIED`.
- **Aceptado** — «Idioma de los nombres» atribuía a la regla 4 algo que no dice → separado: interfaz y documentos en castellano (regla 4); identificadores y slug en inglés, como el código.
- **Aceptado** — stdout, código 0 y `libres` sin argumento no estaban en ningún escenario ni test → escenario sin argumento, THEN con stdout y código 0 en `10:00-9:00`, y test de proceso en «Dónde se prueba».
- **Aceptado** — Ningún escenario de rechazo descartaba la comparación como texto → escenario `libres 10:00-9:00`.
- **Aceptado** — Horas fuera de rango con forma válida sin decidir → la decisión 5 exige horas 0–23 y minutos 0–59; si no, responde como hoy (deuda del formato).
- **Aceptado** — El Scope no decía qué deja el cierre → línea «Al cerrar»: `capabilities/rooms.md` y la fila de deuda del solape.
- **Aceptado** — La tabla de lo retirado citaba `freeRooms` como sitio del cambio → se aclara: origen de la respuesta, no cambia; la validación entra en `run`.
- **Aceptado** — Código 0 sin precedente citado → la decisión 2 cita `cancelar Sur lun` → `sin reserva Sur lun`, código 0 (medido), y por qué se descarta otro código.
