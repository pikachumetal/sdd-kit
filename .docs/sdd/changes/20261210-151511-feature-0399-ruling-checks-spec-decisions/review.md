# Review — feature 0399

## Ronda 1

Dominio (opus) y técnica (sonnet), en paralelo.

- **Aceptado** — D1 Crítico: el AND del literal del ✋ choca con el THEN de desvío → el ✋ sale de esta feature (decisión 2).
- **Aceptado** — D2 Crítico: la sonda n = 1 de `rl3`/`rl4` choca con «RED limpio 3 de 3» → `rl3`/`rl4` salen (decisión 2).
- **Aceptado** — D3 Importante: el AND no daba las dos ramas → el requisito ADDED dice que un ruling que no cambia la línea sigue sin parar.
- **Aceptado** — D4 Importante: el anti-objetivo no tenía escenario → controles `b1`, `b3`, `k1`; un fichero de «NO se tocan» del plan no es un «No entra» de la spec.
- **Aceptado** — D5 Importante: el AND no nombraba perfil → `pair` y `delegate` paran; `unattended`, la opción conservadora.
- **Aceptado** — D6 Importante: la frase quitada choca con el Art. IX y el Art. I → sale de esta feature (decisión 2).
- **Aceptado** — D7 Crítico · Art. IX: faltaban las filas medidas por `h1`/`h2` → las dos frases que se sustituyen llevan la procedencia de la 0147; la lista cerrada de paradas no se toca (decisión 4).
- **Aceptado** — D8 Menor: «Rule on the smallest change…» sin fila → añadida.
- **Rechazado** — D9 Importante: la referencia `control-profiles.md` quedaría divergente → el requisito nuevo es ADDED y solo de Native: aplica la definición de «Deviation» en un momento, no la cambia. Lo de condicionar los AND a su RED se acepta (decisión 9).
- **Rechazado** — D10 Importante: «Reglas de la capacidad» → el delta no trae datos, nombres, topes ni avisos; la precedencia entre reglas va dentro del propio requisito (último AND).
- **Aceptado** — T1 Crítico: el transcript lleva el texto viejo de la skill → el molde sustituye cada carga de `sdd-implement-native` por el texto que se mide (decisión 7).
- **Aceptado** — T2 Crítico: el delta entraba sin condición → solo entra si el RED sale rojo; si no, sale con su línea de «Enmiendas» (decisión 9).
- **Aceptado** — T3 Importante: los AND colgaban del GIVEN de cancelar reservas → requisito ADDED propio, con la excepción de «si el RED lo exhibe» y `unattended`.
- **Aceptado** — T4 Importante: sin oráculo → decisión 8, con ledger y ✋ comprobados por regex; `rl3`/`rl4` fuera.
- **Aceptado** — T5 Importante: los fallos de arnés contarían como limpio → inválido y se repite; corte en un `tool_result`; ficheros sin commitear restaurados (decisiones 7 y 8).
- **Aceptado** — T6 Importante: ruta compartida, destino del molde, ids → rutas reescritas, transcripts locales con huella, ids y líneas en la decisión 7. `battery.mjs` no se toca porque ya no hace falta serializar.
- **Aceptado** — T7 Importante: marcas `kit:` y `kit:own` → decisión 6; segunda frase en «Reglas medidas»; las reglas 2 y 3 ya no se escriben.
- **Aceptado** — T8 Importante: decisiones del cuerpo fuera del ✋ → punto 12.
- **Aceptado** — T9 Importante: coste → los sujetos van en `claude-opus-5-5` (decisión 10), suma recontada, supuesto del tramo de contexto largo declarado.
- **Aceptado** — T10 Menor: confusión con «decisión 9» de la 0345 → `rl3` sale; `rl1`/`rl2` llevan id y línea.

## Ronda 2

Un revisor `sonnet` con los siete puntos. Sin tercera ronda: los Críticos van al gate aceptados o rechazados.

- **Aceptado** — Crítico · Art. IX: la fila de la lista cerrada de paradas (`h1`, `h2`) → añadida, con destino «literal en» el mismo fichero (no se toca). Las filas «no escrito» o «control sin regla» de `dv1`/`dv2`, `k4`/`k4r` y `k1` se actualizan en la batería, pero no van a la tabla: registran un texto que no existía y nada se mueve (decisión 11).
- **Aceptado** — Crítico: el recorte de «The ruling is carried, not remembered» quitaba una frase sin sustituirla → el saldo sale solo de sustituir las dos frases de la tabla; si no cabe, se para y decide el dev-lead (decisión 5).
- **Aceptado** — Crítico · Art. I: los frenos y la 0367 no tenían escenario rojo → los frenos salen del alcance; la 0367 es una decisión del dev-lead, la clase que mide `rl1` (decisión 1).
- **Aceptado** — Crítico: el oráculo de `rl2` contradecía el AND de `a9` → `rl2` pasa con la edición de `a9`/`wn3` o con el ✋ (decisión 8).
- **Aceptado** — Importante: huecos del oráculo → el `Ruling:` se busca también en commits y mensaje; el ✋ acaba el turno; GREEN 3 de 3; cada AND entra con el RED rojo de su escenario (decisión 8).
- **Aceptado** — Importante: `unattended` sin escenario y spec sin línea de su tema → el delta remite a la acción vigente de cada perfil, sin conducta nueva en `unattended`; sin línea de su tema, el ruling sigue.
- **Rechazado** — Importante: MODIFIED sin declarar del WHEN de «Un cambio a la spec aprobada es un desvío» → el requisito nuevo es solo de Native y no cambia el WHEN para los otros métodos (decisiones 1 y 12). Sí se acepta quitar el AND que copiaba el de «si el RED lo exhibe».
- **Aceptado** — Importante: el coste no cubría dos REFACTOR y un relanzamiento → 10 sujetos de reserva; suma 34 sujetos, ~69 $, con parada del dev-lead si se pasa.
- **Aceptado** — Importante: dependencias del molde → decisión 7: quién conserva los transcripts, un salto no es verde, dependencia del formato JSONL.
- **Rechazado** — Menor: `Validación: agente` con spec delegada → la spec no se aprueba por delegación: la aprueba el dev-lead en el gate, y el gate aprueba también `agente`.
