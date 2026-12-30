# Review de la spec 0493

## Ronda 1

Dominio (opus):

- **Aceptado** — Crítico: faltan reglas medidas de «What comes next» en la tabla → cuatro filas más en «Reglas medidas que se mueven», con `wn1`, `wn3` y `as5` de control
- **Aceptado** — Crítico: «Con ticket manda» escribe, y un requisito vigente dice que «qué sigue» no escribe → `MODIFIED` de «propone primero las piezas abiertas de una familia a medias»; publica `ROADMAP.md`, y `CLAUDE.md` queda sin commitear y se dice, porque `roadmap publish` no lo admite (leído en `publish.ts`)
- **Aceptado** — Crítico: «Los registros se unen por id» y «El merge del cierre une los registros…» siguen con ocho columnas y sin la prioridad → `MODIFIED` los dos
- **Aceptado** — Dos requisitos de `roadmap` con filas de ocho celdas o sin «a igual prioridad» → `MODIFIED` los dos
- **Aceptado** — El sitio de una fila nueva contradice tres requisitos → `MODIFIED` los tres, y sus frases de la skill en «Lo que se retira»
- **Aceptado** — El cierre del roadmap y la familia no dicen «a igual nivel» → `MODIFIED` los dos
- **Aceptado** — `unattended` ante un `P0`, y un ticket sin prioridad → ordena con la celda del roadmap y lo dice; sin prioridad no cuenta como diferencia
- **Aceptado** — Subir una fila con ticket, y las piezas de una fila partida → avisa de que manda el gestor; las piezas nacen con `—`
- **Aceptado** — «Límites» no prohíbe que el agente ponga una prioridad → añadido
- **Aceptado** — La migración propone un nivel que nadie ha dicho → excepción declarada en ✋ 16: propone, y no escribe sin el «sí»

Técnica (sonnet):

- **Aceptado** — Crítico: el repaso de reglas se salta si el de la 3.0.0 ya corrió, y no mira las skills → paso propio en la 4.0.0 (✋ 17), con su AND y su test
- **Aceptado** — No se dice qué hace `id claim` con la columna → comprobado con el prototipo (nueve y ocho columnas); requisito nuevo en `feature-ids`
- **Aceptado** — `[P1]` no tiene equivalencia → el THEN pide un nivel propuesto y el «sí», no `Critical`
- **Aceptado** — Las equivalencias no salen en ✋ → ✋ 10, con que Azure DevOps nunca da `Blocker`
- **Aceptado** — Nada mide que no se vuelva a preguntar por `P0` → escenario `pr5`
- **Aceptado** — Azure DevOps sin sujeto → `pr5` apunta un ticket en 1
- **Aceptado** — La herencia no dice si es en cadena → lo es, en el THEN y en ✋ 2
- **Aceptado** — «A igual nivel, las del scope van antes» falta en ✋ → ✋ 9

## Ronda 2

Los siete puntos (sonnet):

- **Aceptado** — Crítico: las filas de un spike van «al final de Next» → `MODIFIED` de `spike` y frase de `records.md`. El cierre no se para, como decía el hallazgo: ya ejecuta `roadmap sort` antes del check (`records.md:21`)
- **Aceptado** — La release promete RED y GREEN sin escenario, y las filas M5 y M7b piden lo contrario del delta → las dos al Scope, `m7` medido y `m5` de control; el coste sube de 13,39 a 15,33 $
- **Aceptado** — Celda vacía con el ticket en `Medium` → no es diferencia; todas las diferencias, en una sola pregunta
- **Aceptado** — El cierre del roadmap, ¿lee tickets? → no: usa los niveles escritos
- **Aceptado** — Pedir un orden que choca, con ticket → el nivel se cambia en el gestor
- **Aceptado** — Qué filas dan su nivel a la que esperan → solo las `⏳` de Next
- **Aceptado** — «A igual nivel, las del scope van antes» necesita ponerlas arriba primero → redactado en dos pasos
