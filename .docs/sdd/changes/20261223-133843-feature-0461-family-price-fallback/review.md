# Review — 0461

## Ronda 1

1. **Rechazado** — (Crítico) la línea con aviso choca con el tope de 120 columnas → no hay choque: el requisito vigente ya manda partirla, con la cifra en la primera línea. Se añade el ejemplo con dos modelos
2. **Aceptado** — los ejemplos no prueban la versión anterior intermedia ni el orden numérico → casos `5-3` y `5-12`, y la versión 4 con fecha
3. **Aceptado** — la fecha final no tiene línea literal ni desempate → línea con `claude-haiku-4-5` y «presta la primera de la tabla»
4. **Aceptado** — `:fast` solo tiene el caso negativo → caso positivo con su cifra
5. **Aceptado** — las decisiones 2 y 3 no llegan al delta → dos `AND`
6. **Aceptado** — faltan las reglas de la capacidad → «Avisos» y «Regla ante conflicto»; las otras tres no cambian
7. **Aceptado** — la tabla por modelo y el coste por fase no tienen cifra → fila literal y `usd` 1,2
8. **Aceptado** — falta decir qué se retira (Art. I) → «nada», con su motivo
9. **Aceptado** — `borrowedPrices` con la sesión «sin precio» → en el `AND` de `--json`
10. **Aceptado** — el log mezcla cifras exactas y prestadas → decisión 9
