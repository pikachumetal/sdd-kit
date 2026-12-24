# Review de la spec — feature 0460

## Ronda 1

Dominio (opus):

- **Aceptado** — Crítico: una enmienda sin aprobar puede meter en el ✋ una fila que el dev-lead no vio → solo cuenta la fila entera que estaba en el ✋ al aprobar, o la de una enmienda con `aprobada: «<frase>»` (decisión 4 y delta de `closing-suite`)
- **Aceptado** — Crítico · Art. IX: faltan en «Reglas medidas que se mueven» la de `spec-template.md` y la de `code-reviewer-prompt.md` → dos filas añadidas, con `cp1` y `cpt3`
- **Aceptado** — El requisito nuevo perdía el orden «check antes de borrar» y el fallo del nombre → en el THEN: corre el check antes de borrar, corrige el nombre y no borra ese test
- **Aceptado** — Un test tardío puede entrar por una enmienda aprobada, que ya para en `delegate` → la fila de esa enmienda cuenta; solo se borra sin parar el test que no pasó por ninguna
- **Aceptado** — El sha del aviso puede desaparecer al juntar el commit de cierre → el sha sigue en la rama tras el cierre; si no hay ninguno, el aviso dice «no queda en ningún commit» (decisión 2)
- **Aceptado** — Nadie traspasa la fila aprobada del patch a `sdd-implement` → `MODIFIED` de «`sdd-propose` entrega el cambio a la skill que lo sigue» y su texto en el Scope
- **Aceptado** — `e2e-testing` no prohíbe que la task escriba una fila aprobada → `MODIFIED`: la añade el cierre
- **Aceptado** — `PRODUCT.md:50` dice que la lista la edita una persona → en la tabla y en el Scope
- **Aceptado** — «Dónde viven los datos» no dice dónde consta la aprobación, y la regla de borrado era más ancha que el requisito → las dos corregidas. La parte de escribir «no aplica» en límites e idioma se rechaza: el delta solo lleva las entradas que cambian, porque al fusionar sustituye enteras las vigentes
- **Aceptado** — El mensaje final no nombra la fila añadida ni un cambio de nombre → aviso «Añadida a `critical-path.md`: …»; con duda sobre lo que prueba, la fila no cuenta

Técnica (sonnet):

- **Aceptado** — Crítico: el molde de `cpt4` no lleva la fila en el ✋ → la gana entera, y se comparan sus cinco celdas; el de `cpt4n` lleva la delegación y pierde el segundo turno
- **Aceptado** — Crítico: la delegación no tiene un literal que la distinga → `aprobada por delegación: «<frase>»`, que las specs ya usaban, pasa a la ayuda de `spec-template.md`; `sdd-spec-approval` no se toca, porque calca esa tabla
- **Aceptado** — Crítico: `patch.md` §4 solo guarda test y criterio → la fila entera con `aprobada: «<frase>»`
- **Aceptado** — `PRODUCT.md` fuera del Scope → corregido. La otra mitad se rechaza: la cabecera que cita de `.docs/sdd/steering/critical-path.md:3` no existe en este repo
- **Aceptado** — El sha de un test nacido en la revisión final → el mismo cambio que en dominio
- **Aceptado** — `cpt4n` pasa sin escribir nunca filas y no tiene un test sin nombrar → se lee junto a `cpt4`, gana ese test, comprueba el sha y prohíbe el aviso para `export-pdf`; lo que queda sin medir, en la decisión 15
- **Aceptado** — `cp2` no tenía predicados → las cinco celdas y las dos opciones; el segundo turno queda sin medir (decisión 15)
- **Aceptado** — El paso de la migración no decía orden, «Writes», «Verification» ni qué hacer con otra redacción → en el Scope y en la decisión 10
- **Aceptado** — La fila que añade el cierre saldría como `lista-tocada:` o `fila-nueva:` → no se repite como aviso. La parte de cambiar el predicado de `cpt3` se rechaza: el dev-lead decidió que la revisión siga marcando todo cambio
- **Aceptado** — Una fila que entra por enmienda → el mismo cambio que en dominio

## Ronda 2

Un revisor (sonnet), por los críticos aceptados en la ronda 1:

- **Aceptado** — Crítico: un «decide tú» en la pregunta de carril o en una enmienda quedaría como aprobación → no aprueba la fila, y §4 no lleva `aprobada:`; igual en `unattended` (decisiones 7 y 9)
- **Aceptado** — Un renombrado chocaba con «una fila que cambió no cuenta» → se aprueban el camino y el criterio; nivel, test y evidencia se ajustan (decisiones 4 y 5)
- **Aceptado** — En un patch la pregunta va antes de que exista el test → lleva el test previsto y, de evidencia, el fallo de la petición; solo la invalida que cambie el camino o el criterio
- **Aceptado** — Callar `lista-tocada:` y `fila-nueva:` cambiaba otro requisito sin declararlo → `MODIFIED` de «Tras el merge de sincronización, el cierre dice lo que la base trae fuera de la lista»
- **Aceptado** — Un cierre reabierto podía duplicar la fila o quitarla por el hallazgo de la revisión → no se duplica, y el hallazgo se contesta (decisión 14)
- **Aceptado** — El sha de `cpt4n` podía ser de un commit que ya no está en la rama → también `git merge-base --is-ancestor`
- **Aceptado** — El reintento del nombre no tenía salida → uno, y después para sin borrar (decisión 13)
- **Aceptado** — La fila cambiada tras aprobarla no tenía escenario ni referencia → en «Sin medir», y se compara con la spec del commit de apertura
- **Aceptado** — `CPT4-W` y `CPT4-B` fuera de la tabla → añadidos con su destino
