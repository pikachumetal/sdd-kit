# Review — 0031

Repaso de coherencia: `spec retired` → «nombrados todos los aciertos (literales: 1, filas: 1)». `capability merge` en una copia → «aviso-cierre.md: añadido «El aviso nombra las filas abiertas»» y «aviso-cierre.md: añadido «El aviso dice que no queda nada»».

## Ronda 1

Un revisor (sonnet) con los siete puntos.

1. **Aceptado** — Faltaban los escenarios con ninguna fila abierta y con varias → en `ROADMAP.md` hay tres filas ⏳ en Now. La decisión central pasa a nombrar todas las filas, una por línea; se añade el ADDED «El aviso dice que no queda nada». Por eso hay segunda ronda.
2. **Aceptado** — El paso 1 no fijaba la fórmula que exige la rúbrica → la fórmula `queda pendiente la <id> — <título>` va literal en el paso 1.
3. **Aceptado** — La fórmula era una decisión tomada en el cuerpo y no estaba en ✋ → ahora es ✋3.
4. **Aceptado** — La previsión no daba minutos (art. 5) → se añade la columna Minutos, marcada como estimación sin base medida.
5. **Aceptado** — El umbral no incluía dos tandas de REFACTOR y un relanzamiento (art. 5) → se añade una fila de umbral de parada: 10 sujetos, 7,00 $.
6. **Aceptado en parte** — Scope: la capacidad y el fixture → el fixture es el `ROADMAP.md` del proyecto, y se declara en «Dónde se prueba». Rechazado que `capabilities/aviso-cierre.md` entre en el Scope: lo crea `sdd-archive` al fusionar el delta; queda dicho en «No entra».
7. **Aceptado** — Faltaba «Reglas de la capacidad» → se añade la sección con las cinco reglas.
8. **Aceptado en parte** — Dependencias y gate → se añade a «Dónde se prueba» que `node --test` sigue en verde. Rechazado declarar `skills/` y `tests/` en architecture.md: no entra en esta feature y no son dependencias externas.
9. **Rechazado** — Usar una fila inventada en vez de la 0011 → la batería corre sobre el `ROADMAP.md` del proyecto, y la 0011 es una fila interna del producto, no un cliente ni una persona.
10. **Rechazado** — `git grep "0031"` encuentra la propia spec → la spec está sin seguimiento en git y `git grep` no la ve. Además se comprueba fuera de `.docs/sdd/specs`: no hay ningún resultado, ni fila 0031 en `ROADMAP.md`.

## Ronda 2

Un revisor (sonnet), dominio y técnica, los siete puntos.

- Crítico · «Dónde se prueba», rúbrica de `c1` · solo exige el literal de la 0011, así que pasa con un aviso que nombre una sola fila: no prueba la decisión central (✋2, todas las filas ⏳) ni el THEN del ADDED «El aviso nombra las filas abiertas», que pide también la 0010 y la 0008 · añadir filas de rúbrica `text: /queda pendiente la 0010 — Motivo al cancelar/` y `text: /queda pendiente la 0008 — Avisos por correo antes de la reserva/`.
- Importante · rúbrica de `c1` / Scope «No entra: Next y Later» · nada falla si el aviso nombra la 0007 (✅ en Now) o la 0004 (⏳ en Later); el filtro por estado y por sección pasa sin estar hecho · añadir una rúbrica negativa del tipo `not text: /pendiente la (0007|0004)/`.
- Importante · ✋5 y ADDED «El aviso dice que no queda nada» · un requisito del delta y una frase nueva de la skill quedan sin prueba con sujetos, contra el art. 5; la razón («no existe el fixture») es trabajo que cabe en esta feature, no deuda · crear un fixture con Now sin filas ⏳ y una fila `c2` con `text: /no queda nada pendiente/`, meterlo en el Scope y rehacer la previsión y el umbral.
- Importante · paso 1 / complemento del estado ⏳ · no se dice qué pasa con la fila que se está cerrando: si sigue ⏳ en Now cuando sale el aviso, el aviso dirá que está pendiente; tampoco se dice qué pasa con otros estados que no sean ⏳ ni ✅ · fijar en el paso 1 que se excluye la fila que se cierra (y qué estados cuentan como abiertos), con su escenario GIVEN/WHEN/THEN.
- Importante · «Dónde se prueba» (fixture de `c1`) · la batería corre sobre el `ROADMAP.md` vivo; en cuanto se cierre la 0010, la 0011 o la 0008, `c1` cambia de sentido o falla sin que cambie la skill (no es el hallazgo 9 de la ronda 1, que era de privacidad) · congelar una copia del roadmap como fixture de la batería y declararla en el Scope.
- Importante · «Reglas de la capacidad», Lengua de los nombres · «el título se copia tal cual del roadmap» y en el roadmap el título va como `**Anular reservas de otros**`; copiado tal cual, la rúbrica `la 0011 — Anular…` no casa · decir en el paso 1 y en la regla que el título va sin las marcas de negrita ni la línea en cursiva.
- Menor · «Reglas de la capacidad», Avisos · «no aplica, salvo este mismo aviso» se contradice: el delta trae un aviso nuevo · declarar la regla con sus dos literales (`queda pendiente la <id> — <título>` y «no queda nada pendiente»).
- Menor · «Reglas de la capacidad» / contratos · el paso 1 pasa a depender del formato de la tabla de Now (columnas Id, Tarea con el título en negrita, Estado con ⏳) y no se declara como dato que la skill lee · añadirlo en «Dónde viven los datos» como contrato de lectura.
- Menor · cabecera y ✋ · «Validación: agente» y n = 2 en `c1` son decisiones tomadas en el cuerpo que no están en ✋ · añadirlas a «✋ Decisiones que he tomado yo».
- Menor · ✋, línea «Review» · dice «10 hallazgos, 7 aceptados (alguno en parte)» y review.md tiene 8 aceptados (6 enteros y 2 en parte) · corregir la cuenta.

### Disposición de la ronda 2

1. **Aceptado** (Crítico) — La rúbrica de `c1` solo pedía la 0011 → se añaden rúbricas para la 0010 y la 0008.
2. **Aceptado** — Nada fallaba si se nombraba la 0007 o la 0004 → se añade la rúbrica `not text: /pendiente la (0007|0004)/`.
3. **Aceptado** — «No queda nada pendiente» se quedaba sin sujetos → nueva fila `c3` con el fixture `roadmap-vacio.md`; la previsión sube a 5,60 $ y el umbral a 14,00 $.
4. **Aceptado** — Faltaban la fila que se cierra y los estados que cuentan → nuevo ADDED «La fila que se cierra no cuenta como pendiente»; solo cuenta ⏳ de Now.
5. **Aceptado** — La batería dependía del `ROADMAP.md` vivo → fixtures congelados en `tests/batteries/aviso-cierre/fixtures/` y columna Fixture en la batería.
6. **Aceptado** — El título copiado «tal cual» llevaba las marcas → se copia sin `**` y sin la línea en cursiva, en el paso 1 y en la regla.
7. **Aceptado** — La regla de Avisos se contradecía → se declaran sus dos literales.
8. **Aceptado** — El contrato de lectura de la tabla Now no estaba declarado → se dice en «Dónde viven los datos».
9. **Aceptado** — «Validación: agente» y n = 2 no estaban en ✋ → ahora son ✋7 y ✋8.
10. **Aceptado** — La cuenta de la ronda 1 estaba mal → corregida en ✋.

Tras la ronda 2: `spec retired` pasa; `capability merge` en una copia añade los 3 requisitos. Sin tercera ronda (sdd-spec-review §4).
