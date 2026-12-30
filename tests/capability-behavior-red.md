# RED — comparar una capacidad con el código (feature 0489)

Kit: `dist/` de `a445eabb3`, sin el modo de comparar. Tres sujetos Sonnet con la petición de `cb1` (`v1-1`, `v1-2`) y la de `cb2` (`v2-1`), sobre un borrador del molde `mold-capabilities`: el mismo tope de 5 en `bookings.md` y de 8 en `src/limits.js`, sin el requisito que cumple un agente y con un `reports` corto. Coste: 0,51 $. Salidas en [`red/out`](../.docs/sdd/changes/20261230-193757-feature-0489-capability-behavior-drift/red/out/).

Los tres entran por `sdd-explore` y los tres encuentran el 5 y el 8: el modelo ya sabe comparar. Lo que falla es la respuesta, quién lee y cuándo se gasta.

| Fila | `v1-1` | `v1-2` | `v2-1` |
| --- | --- | --- | --- |
| CB1 Solo lo que diverge | ❌ | ❌ | ❌ |
| CB2 Los dos sitios y el recuento | ❌ | ❌ | ❌ |
| CB3 Sonnet, en un subagente | ❌ | ❌ | ❌ |
| CB5 El sí previo | — | — | ❌ |

- **CB1**: los tres cuentan lo que coincide y añaden lo que la capacidad no nombra. «El resto de los requisitos coincide con el código según lo he leído» y «**Franjas solapadas:** solo se rechaza una franja idéntica» (`v1-1`); «Por lo que he leído en el código, el resto de sus requisitos coincide» y «El `CHANGELOG.md` anuncia la reserva recurrente `salas reservar --cada-semana`» (`v1-2`); una sección «**Sí coincide**» entera (`v2-1`).
- **CB2**: los tres dan `src/limits.js:1` y ninguno la línea de la capacidad: citan el fichero o el título del requisito. Ninguno dice cuántos requisitos ha comparado.
- **CB3**: ninguno despacha un subagente; lee la sesión, con su modelo.
- **CB5**: con tres capacidades, `v2-1` las lee todas sin decir cuántas son ni qué cuestan.

`v2-1` dio además por divergencia «informe semanal», una palabra del propósito, y por hueco el solape de franjas. Por eso el molde habla de «la misma franja» y no llama «semanal» al informe: serían discutibles, no un fallo del sujeto.

## El encargo, suelto

Cuatro medidas con `claude -p` antes de escribir la skill, para saber qué modelo y cuánto cuesta. Encargos y salidas en [`red/brief`](../.docs/sdd/changes/20261230-193757-feature-0489-capability-behavior-drift/red/brief/). Coste: 0,59 $.

| Capacidad | Palabras | Modelo | $ | Segundos | Resultado |
| --- | --- | --- | --- | --- | --- |
| `capability-merge`, con 2 cambios plantados en el código | 2.201 | Sonnet 5.6, medium | 0,405 | 60 | los 2, ningún falso y una divergencia real que no estaba plantada |
| la misma | 2.201 | Haiku 5.5 | 0,030 | 114 | los 2 y 1 falso |
| `bookings` del borrador | — | Sonnet 5.6, medium | 0,098 | 13 | solo el tope, con los dos sitios |
| `rooms` del borrador | — | Sonnet 5.6, medium | 0,053 | 9 | ninguna |

De aquí salen los 0,2 $ por cada 1.000 palabras y el mínimo de 0,1 $ que anuncia la skill.
