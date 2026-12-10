# Review — 0032 El cierre rápido avisa por su cuenta

## Ronda 1

Un revisor con los siete puntos, sonnet.

1. **Aceptado** — `aviso-cierre` deja de decir el id y no se dice como decisión → decisión 5 de ✋; sin `REMOVED` porque no hay capacidad `aviso-cierre`.
2. **Aceptado** — `aviso-cierre` se edita y ningún sujeto lo prueba (Art. 5) → tanda de regresión `c2` (n = 2) en «Dónde se prueba» y en la previsión; decisión 7.
3. **Aceptado** — el GIVEN usa la 0011, el mismo id del ejemplo de la regla → el escenario y `c1` cierran la 0047; decisión 3.
4. **Aceptado** — la previsión no trae minutos (Art. 5) → minutos `sin medir`, declarados en la previsión y en la decisión 8.
5. **Aceptado** — el techo no incluye dos REFACTOR y un relanzamiento (Art. 5) → filas de techo: 12 sujetos, 8,40 $.
6. **Aceptado** — «`c1` apunta a `cierre-rapido`» no tiene mecanismo en la batería → batería propia `tests/batteries/cierre-rapido/battery.md` en el Scope y en «Lo que se retira»; decisión 6.
7. **Aceptado** — «No entra: el gate» contradice la renumeración → «No entra: el comportamiento del gate; solo cambia su número de paso».
8. **Aceptado** — «una fila de su batería» se queda corto → «cambian dos skills y sus baterías».
9. **Aceptado** — no dice qué RED espera ni qué pasa si pasa → RED esperado en «Dónde se prueba» y parada en la decisión 9.

## Ronda 2

Segunda ronda porque el repaso reescribió la decisión central (mover literal, no recortado). Un revisor con los siete puntos, sonnet.

1. **Aceptado** — RED y GREEN apuntan a la batería de `aviso-cierre`, donde `c1` pasaría sin el comportamiento → el precio se toma de ahí; las tandas corren sobre `tests/batteries/cierre-rapido/battery.md`, creada antes del RED.
2. **Aceptado** — `c1` no se traslada: es un escenario reescrito → fila «reescrito» en «Lo que se retira» y nota en la Procedencia de que el 2 de 2 se midió en `aviso-cierre` (decisión 6).
3. **Aceptado** — el Intent no explica por qué `aviso-cierre` deja de avisar, y falta la alternativa «copiar a las dos» → Intent ampliado, alternativa en el Approach, decisión 6 bis.
4. **Aceptado** — el orden aviso → gate se decide en el cuerpo → decisión 6 ter (mismo orden que hoy en `aviso-cierre`).
5. **Aceptado** — falta el escenario «el gate falla» → declarado no aplica, con su motivo (decisión 6 ter).
6. **Aceptado** — faltan las cinco reglas por nombre → bloque «Reglas de la capacidad» bajo el delta.
7. **Aceptado** — los minutos `sin medir` dejan el Art. 5 sin cumplir → estimación declarada: ~5 min por sujeto, 60 min de techo (decisión 8).
8. **Aceptado** — `c1` no falla con «cierro la feature 0047» → `c1` falla también si dice «cierro la feature».
9. **Aceptado** — el tamaño no cuenta `capabilities/cierre-rapido.md` → anotado que lo escribe el archivado.
