# Review de la spec — 0480

## Ronda 1

Un revisor (sonnet, effort medium), con los siete puntos.

1. **Aceptado** — un molde que no llega a montar no deja `mold.txt` ni `tools.txt` y saldría «falta ensayar» sin decir por qué → decisión 4: la línea dice que su sujeto no acabó y dónde mirar el error; sale con 3
2. **Aceptado** — el test «un cortado de una tanda real no cuenta en un ensayo en seco» pasaría sin el comportamiento → «Dónde se prueba»: se comprueba con el total de sujetos y sin la línea de cortados
3. **Aceptado** — lanzado con `run.mjs`, nada diría que no se ha medido → decisión 7: su última línea también lo dice
4. **Aceptado** — los frenos en seco son dos y la spec no los nombra → Scope: `capReached` y `refuseSpentCap`, y su prueba con el techo gastado y con `--resume`
5. **Aceptado** — la línea de los cortados lleva un importe y el test descrito no la produce → decisión 7 y «Dónde se prueba»: se siembra un cortado
6. **Aceptado** — son más los tests que usan el seco como atajo → «Dónde se prueba» los lista y la estimación sube a 1 h
7. **Aceptado** — con `--resume`, lo guardado con otro molde no se relanza nunca y la línea no lo dice → decisión 4: «relanza sin --resume»; la última línea dice «resolver», no «arreglar»
8. **Aceptado** — `molde roto` saldría dos veces, y no se dice qué pasa con varias etiquetas → decisión 4: el motivo va sin su prefijo y salen todas
9. **Aceptado** — un ensayo correcto no siempre sale con 1 hoy → decisión 6
