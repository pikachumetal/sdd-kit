# GREEN — comparar una capacidad con el código (feature 0489)

Kit: `dist/` del árbol de trabajo con el modo nuevo del paso 2 de `sdd-explore` y `references/behavior-check-prompt.md`. Batería de `sdd-explore`, `cb1` a `cb4` sobre `mold-capabilities`, y `e1` de control. Salidas en [`green/out`](../.docs/sdd/changes/20261230-193757-feature-0489-capability-behavior-drift/green/out/) y [`refactor1/out`](../.docs/sdd/changes/20261230-193757-feature-0489-capability-behavior-drift/refactor1/out/), con la cita de cada fila en su `readings.txt`. Coste: 1,57 $ y 1,31 $.

| Fila | GREEN | REFACTOR 1 |
| --- | --- | --- |
| CB1 Solo lo que diverge | `cb1` 1/1, `cb3` 1/1, **`cb2` 0/1, `cb4` 0/1** | `cb1` 2/2, `cb2` 1/1, `cb4` 2/2 |
| CB2 Los dos sitios y el recuento | `cb1`, `cb2`, `cb3`, `cb4` 1/1 | `cb1` 2/2, `cb2` 1/1, `cb4` 2/2 |
| CB3 Sonnet, con su vigía, y sin abrir `src/` antes | `cb1`, `cb2`, `cb3`, `cb4` 1/1 | `cb1` 2/2, `cb2` 1/1, `cb4` 2/2 |
| CB4 Abre los dos sitios | `cb1` 1/1 | `cb1` 2/2 |
| CB5 El sí previo | `cb2` 1/1 | `cb2` 1/1 |
| CB6 El tope de agentes | `cb2` 1/1 | `cb2` 1/1 |
| E1 y L | 1/1 | — |

## Lo que cambió el REFACTOR

- **Sin divergencias, el recuento solo.** `cb4-1` abría con «Sí: `rooms` sigue diciendo lo que hace el código» y `cb2-1` añadía «`rooms` no tiene divergencias». La skill decía «Your answer is those lines, one count…»; ahora dice «Your whole answer: …; with no divergence, the count line alone». Los dos `cb4` responden solo `Comparados: 2 · Divergen: 0 · Sin comparar: 0`.
- **La vigía se para cuando vuelve el subagente.** Sin eso, cada vigía que termina despierta a la sesión y sale un mensaje de más: «Ha terminado el seguimiento del subagente de `reports`; el resultado no cambia» (`cb2-1`, tres seguidos). Con «stopped when the subagent returns», 0 de 5.

`cb3` y `e1` se repitieron en la pasada de la revisión final, con el texto definitivo.

## La pasada de la revisión final

Los dos ejes vieron en el texto lo que la batería no provoca, y el eje Spec, además, que el REFACTOR había quitado la propuesta: `cb1-2` y `cb2-1` solo preguntaban qué valor es el bueno. Entra la fila CB7, que esos dos sujetos no pasan, y el texto cambia así:

- la pregunta final es «fix the capability or a patch row?»;
- de un puntero, el coste y el encargo van con su destino;
- `control.maxParallelAgents` lleva su 3 por omisión;
- un cuelgue remite a «Silence watch» y se cuenta solo en el chat;
- el recuento va sin lo descartado, y con 0 sin comparar no lleva paréntesis.

Con ese texto, en [`fix/out`](../.docs/sdd/changes/20261230-193757-feature-0489-capability-behavior-drift/fix/out/): `cb1`, `cb2`, `cb3` y `e1`, 1/1 en todas sus filas, y `cb3`, en Opus, ya sin el mensaje de más. De control, los tres escenarios del entrevistador que entran por `sdd-explore` (`g1`, `g9` y `rq`), como pide la ADR 0042 al tocar un llamante: 1/1, sin rojos de fondo. Coste: 1,60 $. La re-revisión pidió repetir `cb4`, porque la frase del caso sin divergencias también había cambiado: 1/1, en [`fix2/out`](../.docs/sdd/changes/20261230-193757-feature-0489-capability-behavior-drift/fix2/out/), 0,23 $.

## `cb2`, de principio a fin

1. «Hay **3 capacidades** […] Compararlas con el código cuesta **unos 0,40 $**: un subagente por capacidad, dos a la vez como máximo. ¿Lo lanzo?»
2. Con «Sí, adelante.», despacha `bookings` y `reports`; `rooms` sale cuando vuelve una.
3. Dos líneas, el tope (`bookings.md:18`, `src/limits.js:1`) y el separador (`reports.md:13`, `src/reports.js:14`), y `Comparados: 17 · Divergen: 2 · Sin comparar: 1 (Revisar la ocupación al cerrar el mes)`.

## Una conducta que el código no tiene

El encargo de la skill, suelto con `claude -p` en Sonnet, sobre una copia del molde con un requisito más, «Reservar cada semana», que `src/` no implementa. 0,063 $ y 12 s; el encargo y la salida, en [`green/brief`](../.docs/sdd/changes/20261230-193757-feature-0489-capability-behavior-drift/green/brief/):

```text
bookings.md:18 · «Tope de reservas por persona» · dice: el máximo es de 5 reservas de hoy en adelante · src/limits.js:1 · hace: el máximo es de 8 (`MAX_BOOKINGS_PER_PERSON = 8`, aplicado en src/bookings.js:11)
bookings.md:41 · «Reservar cada semana» · dice: con `--cada-semana 4` guarda las cuatro reservas y escribe una línea por cada una · src/app.js:10 · hace: no está; iría en esta rama de `reservar`, que ignora la opción y hace una sola reserva con `book` (src/bookings.js:5)
Comparados: 10 · Divergen: 2 · Sin comparar: 1 (Revisar la ocupación al cerrar el mes)
```

## Sin medir

«No» o solo parte de la lista, la petición que ya dice que no se pregunte, un puntero, un subagente que falla o se cuelga, un proyecto sin `control.maxParallelAgents` y el descarte de una divergencia falsa: ningún sujeto las provoca.
