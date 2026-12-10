# Review — 0032 El cierre rápido avisa por su cuenta

## Ronda 1

Un revisor (sonnet), siete puntos.

1. **Aceptado** — Crítico: el GIVEN usa la 0011, el mismo id del ejemplo de la regla, y el sujeto puede copiarlo → GIVEN, THEN y «Dónde se prueba» pasan a la 0047 (decisión 5).
2. **Aceptado** — Crítico: `aviso-cierre` pierde una frase medida sin A/B (constitución, Art. 6) → A/B sobre `c2` en Scope, «Dónde se prueba» y coste. Si falla, la regla se copia (decisión 6).
3. **Aceptado** — Importante: el cambio en `aviso-cierre` no tiene escenario → lo cubre el A/B sobre `c2`. No hay capacidad `aviso-cierre` a la que poner un `REMOVED`.
4. **Aceptado** — Importante: la Intent no pedía la retirada de `aviso-cierre` → la Intent la incluye, condicionada al A/B; la decisión 6 ya no dice «como pide la Intent».
5. **Aceptado** — Importante: `c1` probaría `cierre-rapido` desde la batería de otra skill → batería nueva `tests/batteries/cierre-rapido/battery.md`; `c2` se queda en `aviso-cierre` (decisión 4).
6. **Aceptado** — Importante: faltan los minutos (Art. 5) → columna de minutos, estimada y marcada `sin medir` (decisión 7).
7. **Rechazado** — Importante: el orden aviso → gate es una decisión no declarada → es el mismo orden que `aviso-cierre` tiene hoy y no cambia nada. Queda anotado en la decisión 3. El gate en rojo queda fuera de Scope.
8. **Aceptado** — Menor: faltan las «Reglas de la capacidad» → sección añadida (idioma: Art. 4).
9. **Aceptado** — Menor: la línea de validación era inexacta → «cambian dos skills y sus baterías».
10. **Rechazado** — Menor: `approvers: TBD` → se rellena en el gate con quien aprueba. PRODUCT.md dice que hay un único desarrollador, que es quien hace de dev-lead.

## Ronda 2

Un revisor (sonnet), siete puntos, sobre la spec corregida.

1. **Aceptado** — Crítico: el A/B sobre `c2` no mide la regla, porque su procedencia es `c1` → la regla se **copia** en vez de moverse (decisión 1). `aviso-cierre` no cambia, así que no hace falta A/B. Un A/B en `c1` costaría 2,80 $ para repetir un fallo ya medido (2 de 2).
2. **Aceptado** — Importante: la retirada era condicional en la Intent e incondicional en Scope y tablas → desaparece con la copia: `aviso-cierre`, su `c1` y su procedencia se quedan.
3. **Aceptado** — Importante: el Art. 5 pide dos tandas de REFACTOR y un relanzamiento → filas añadidas (REFACTOR 0 con motivo; relanzamiento 2 sujetos, 1,40 $). La rama «se copia» ya es el plan.
4. **Aceptado** — Importante: el THEN no comprobaba el orden aviso → gate → `AND el aviso sale antes de correr el gate`, también en `c1`.
5. **Aceptado** — Importante: el sujeto podía repetir el id del prompt → el id solo está en el contexto (rama) y el prompt dice «cierra rápido lo que tienes en curso». El RED tiene que fallar con la skill de hoy (decisión 6).
6. **Aceptado** — Importante: el gate en rojo no estaba en el Scope → «No entra: el aviso cuando el gate falla» (decisión 3).
7. **Aceptado** — Menor: el formato de la batería nueva no estaba fijado → declarado en la decisión 5.
8. **Aceptado** — Menor: los minutos sin la marca `sin medir` → en la cabecera de la columna.
9. **Aceptado** — Menor: el Art. 4 no fija nombres → el nombre se da en kebab-case como la skill y el Art. 4 queda para el texto del aviso.
