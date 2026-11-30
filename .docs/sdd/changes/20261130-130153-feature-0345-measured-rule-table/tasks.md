# Tasks — 0345 Una spec que mueve o reescribe reglas medidas dice el destino de cada una

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — Test de la tabla de reglas medidas | hecha | dbd25b4 |
| 2 — Referencias «skill, Sección» que resuelven | hecha | 664f1f9 |
| 3 — Sección «Reglas medidas que se mueven» y la tabla del Art. I | hecha | 7b56b1b |
| 4 — Punto (3 bis) del revisor, medido con `mr2` | hecha | 4f9ead9 |
Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre juntada en el cierre
Pasada de fix: juntada en el cierre, 3 hallazgos RED→GREEN
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia (2 Menores: 1 ruling, 1 arreglado en el hilo)

## Rulings

Task 2: Ruling: RED real — renombrar «## Recovery» de skills/sdd-implement/SKILL.md hizo fallar «every reference of the
  repo resolves» con «skills/sdd-implement-subagent/references/resuming.md:17: `sdd-implement`, «Recovery»»; deshecho
  con Edit inverso — usé «Recovery» en vez de «Before each task» porque tiene una sola cita y el fallo se lee en una
  línea — ninguno
Task 3: Ruling: desvío — feature-flow.md:246 y el anexo/rúbrica de pl2 nombraban la tabla vieja; enmienda en la spec,
  revisor Sonnet (2 Importantes, 3 Menores aceptados), aprobada por el dev-lead «1» — pl2 entra en controles — si mal,
  una cita vieja más
Task 3: Ruling: un node -e con «$`» en el reemplazo duplicó texto de spec.md; reconstruida desde HEAD con un script de
  split/join — sin coste: diff final +25 −5 y merge limpio
Task 4: Ruling: «a skill's text» → «skill text» en el (3 bis) (y en la decisión 9 de la spec) — el total de
  sdd-spec-review medía 1819 frente a 1818 y la spec pide saldo ≤ 0; es texto nuevo, no una regla medida — si mal, el
  revisor lee igual la condición
Task 4: Ruling: recuperación tras corte — el GREEN de mr2 se cortó a las 14:02 (mr2-1 sin salida, PID muerto; mr2-2 sin
  lanzar) y rv1 de controles sin tools.txt; relanzo con --resume — coste: lo contado del cortado (1,84 $) entra en la
  campaña
Task 4: Ruling: REFACTOR — GREEN mr2 MR2-B 0/2: el encargo llevaba el (3 bis) pero las sesiones creyeron que «este kit
  no tiene esa sección» y usaron «Lo que se retira»; el (3 bis) nombra ahora `spec-template.md`'s «Reglas medidas que se
  mueven» y el Crítico pasa a `Crítico (Art. IX): <rule>, not rejected without its row` (saldo −1) — si mal, otra tanda
  y paro
Task 4: Ruling: segunda tanda de REFACTOR, fuera del plan (que decía parar) y dentro de la previsión (~10,5 $ de 11,55
  $) — los revisores directos dan el Crítico (Art. IX) con la regla pero se comen «not rejected» al encajarlo en el
  formato de cuatro partes; el (3 bis) da ahora el hallazgo en ese formato, `Crítico · Art. IX · <rule> · add its row,
  never rejected`, y «retires» sale de la condición (lo cubre «rewrites») para el saldo — si mal, paro con lo medido
Final: Ruling: Spec I2 §4 de sdd-spec-review no cambia — la decisión 2, aprobada en el gate, pone la regla en el texto
  del hallazgo para no alargar la skill; MR2-C limpia en RED, GREEN y REFACTOR — si mal, una sesión rechaza un Crítico
  del Art. IX reformulado por el revisor
Final: Ruling: Spec m2 el AND «sin medir» del MODIFIED no tiene texto en la skill — lo dice la ayuda de la plantilla
  para retirar o fusionar y el plan lo declara sin observar — si mal, la sesión no sabe qué Procedencia poner cuando el
  revisor se equivoca
Final: Ruling: Spec m4 el (3 bis) puede pedir todas las filas de la batería — la condición entre corchetes lo limita al
  texto que cambia, y los cuatro revisores medidos pidieron solo la fila afectada — si mal, un revisor pide filas de
  sobra
Final: Ruling: Spec m5 «Art. IX» viaja a los proyectos — hay precedentes (Art. IV en merge-recipe.md) y el resto del
  hallazgo nombra la regla — si mal, un proyecto lee un artículo que su constitution no tiene
Final: Ruling: Spec m6 y Código m5 anexo de pl2 con columnas viejas — es la spec de un proyecto del molde, pl2 sale
  limpio y cambiar el molde pide repetir pl2 — si mal, el molde enseña una forma vieja
Final: Ruling: Código m4 sectionExists por includes — una referencia más corta que su encabezado resolvería de más; las
  21 de hoy son exactas — si mal, una referencia rota pasa
Final: Ruling: Código m7 la lista de lectura del revisor no nombra la batería — el (3 bis) la nombra y los cuatro
  revisores medidos la abrieron — si mal, un revisor no la abre
Final: Ruling: Código declinado, tope de sdd-templates — word-budget.test.ts en verde en el gate — ninguno
Final: Ruling: Spec «no verificado» que measured-rules corre en el pre-commit — cli:test lo corrió en el gate (2659
  tests, incluido) — ninguno
Final: Ruling: Spec declinado, ADR 0019 frente a measured-rules — el test fija una regla escrita y solo mientras la spec
  está abierta — si mal, un literal queda bloqueado mientras dure la feature
Final: Ruling: re-revisión m1 la ayuda de spec-template.md dice «mientras la regla siga en su Origen, pasa» y una
  descartada medida falla antes — el test es más estricto que la frase: una fila así falla con su motivo en castellano,
  no pasa de más — si mal, quien escribe la fila se entera por el test y no por la ayuda
