# Review de la spec — 0397

## Ronda 1

Dos revisores en Sonnet, effort medium: dominio (D) y técnica (T).

- **Aceptado** — T1 Crítico: con `merge.noFf: false` no hay commit de merge y la enmienda reescribiría el último de la rama → ✋ 9 y 11: solo se remide con commit de merge; en fast-forward, `timing: no remedido (<motivo>)`; AND en el requisito de `closing-merge`.
- **Aceptado** — T2 Crítico: medir con `--artifact` ensucia el worktree del cambio → ✋ 9 y Approach: la medida va en memoria y se escribe solo en el worktree destino; THEN «su worktree no cambia».
- **Aceptado** — T3 Crítico: no dice en qué punto de cada camino va la enmienda ni qué pasa en los reintentos y el hotfix → Approach: en `integrate` antes de `publish` y en `mergeAndPush` antes de `onlyDocsSince`; ✋ 9: cada reintento repite escritura y enmienda con la misma medida; ✋ 10: hotfix fuera; AND del reintento.
- **Aceptado** — T4 Importante: el hook puede rechazar la enmienda → ✋ 11: cuenta como «no remedido» y el merge sigue sin enmendar; AND en el requisito.
- **Aceptado** — T5 Importante: medir dentro del cerrojo lo alarga → ✋ 9: se mide una vez al arrancar `sdd merge`, fuera del cerrojo; dentro solo se escribe y se enmienda.
- **Aceptado** — T6 Importante: el escenario 1 pasa con cualquier reparto → escenario con tokens y modelo por respuesta, una respuesta que cruza `sdd-validate` y los `threadTokens`, `subagentTokens` y `usd` esperados por fase.
- **Aceptado** — T7 Importante: el escenario del log no da cifras completas ni la mediana con «sin precio» → datos completos de las dos carpetas, las dos filas y la fila de mediana enteras; ✋ 14 define la mediana.
- **Aceptado** — T8 Importante: `readTiming` descarta los ficheros fuera del margen y el tipo `MeasuredTiming` no se nombra → ✋ 2: lector propio y tipo nombrado; ✋ 8 y AND: la carpeta fuera del margen tiene fila, sin aviso.
- **Aceptado** — T9 Importante: el redondeo de `usd` → ✋ 7: dólares sin redondear en el JSON; redondea el log.
- **Aceptado** — T10 Menor: THEN de la remedición sin cifras, hotfix y log desfasado sin declarar → escenario con 2.000.000 → 4.500.000 `threadTokens`; ✋ 10 (hotfix y `specs/`) y ✋ 13 (log desfasado).
- **Aceptado** — D1 Crítico: el log no ve el `timing.json` remedido → se toma la alternativa del revisor: ✋ 13, el merge no regenera el log y la fila se pone al día en el siguiente cierre; el Intent dice que el `timing.json` de `develop` cuenta el cierre hasta que arranca `sdd merge`.
- **Aceptado** — D2 Crítico: remedir el reloj rompe «agente + ejecución da el `Esfuerzo real`» y la suma con `Coste de la sesión` → se toma la alternativa del revisor: ✋ 12, la remedición solo sustituye `cost`; `phases`, `totals` y el reloj quedan como los dejó el cierre, y la suma con `Coste de la sesión` vale al escribirlo `session tokens`.
- **Aceptado** — D3 Importante: la celda no dice si suma hilo y subagentes, y el ejemplo mezclaba medianas → ✋ 14: celda `hilo + subagentes`; ejemplo del 🦆 rehecho y marcado como de ejemplo.
- **Aceptado** — D4 Importante: «sin precio» por fase o por sesión → ✋ 7 y 14: por fase; `Total ($)` es `sin precio` si alguna fase lo es; mediana definida.
- **Aceptado** — D5 Importante: el cruce no ejercita lite, sin `sdd-validate`, sin precio → «Dónde se prueba»: el cruce corre las diez features de la muestra, con `null` como 0 (✋ 6), y los casos que la muestra no tiene quedan en los unitarios.
- **Aceptado** — D6 Importante: fuera del margen, ¿fila o no?; ¿qué hace el merge? → ✋ 8: tiene fila, sin aviso; el merge no toca el reloj (✋ 12).
- **Aceptado en parte** — D7 Importante: faltan reglas → «Límites» y «Avisos» de `estimation` sustituidas con los avisos nuevos y el límite del coste del cierre. «Idioma de los nombres» no cambia (ya dice claves en inglés y fases sin tilde) y `closing-merge` no tiene bloque de reglas: una regla que no cambia no va en el delta.
- **Aceptado** — D8 Importante: cerrojo y hook → igual que T4 y T5.
- **Aceptado** — D9 Importante: `specs/` y hotfix → ✋ 10 y Scope: fuera.
- **Aceptado** — D10 Menor: el cierre llega hasta el merge y `Total ($)` no es `Sesión ($)` → Scope y regla «Límites».

## Ronda 2

Un revisor en Sonnet, effort medium, con los siete puntos.

- **Aceptado** — Crítico: el reparto no usaba la selección de `sdd session tokens` (`Inicio:`, último merge, ventana) → ✋ 5: misma selección; con ventana, `cost.measured: false`; AND con `Inicio:` y ventana.
- **Aceptado** — Crítico: «al céntimo» no vale con una fase sin precio → Intent: al céntimo en las sesiones con todos sus modelos con precio.
- **Aceptado** — Importante: con conflicto en el log, `sdd merge` sí lo regenera → ✋ 9 y 13: lo regenera como hoy, antes de la enmienda, con el coste del cierre.
- **Aceptado** — Importante: el AND del reintento es distinto con y sin `--verify` → ✋ 9 y AND partido por camino.
- **Aceptado** — Importante: el hook corre dentro del cerrojo y una enmienda puede fallar por otra causa → ✋ 9 y 11, regla «Límites» y AND: cualquier fallo de la enmienda deja el commit de merge sin enmendar, con el índice y el worktree limpios.
- **Aceptado** — Importante: en fast-forward no se remide → Intent condicionado a `merge.noFf: true`.
- **Aceptado** — Importante: el merge mete contenido propio en su commit → ADR candidata en «Términos y ADR».
- **Aceptado** — Importante: faltan «Regla ante conflicto» e «Idioma» → regla «Regla ante conflicto» de `estimation` (gana la medida más reciente) y la línea de que «Idioma» no cambia; ✋ 12.
- **Aceptado** — Menor: el escenario del log no distingue hilo y subagentes → `revision` de la `0395` con 16.000.000 + 2.000.000.
- **Aceptado** — Menor: `--json` y patch → ✋ 15 (`--json` no cambia) y AND del patch en `closing-merge`.
