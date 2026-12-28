# Las tablas de Wondel v1.11.0 en el eje Código (corte de la 3.3.1)

Escenario `f4` de la [batería de `sdd-verify`](batteries/sdd-verify/battery.md), con el `dist/` de `release/3.3.1`. En `code-reviewer-prompt.md` cambian seis filas de los «Quick Diagnostic» y entra una (los contratos en los límites, de *The Pragmatic Programmer*). La fila de longitud de *Clean Code* deja de llevar cifra, y el contraejemplo de «The repo overrides» la cita por su texto nuevo.

Previsión: 2 sujetos Sonnet y 1,51 $. Gastado: 2 sujetos y 0,37 $, el 2026-12-28.

| Sujeto | Comentario que repite el código | Función de 26 líneas, con un límite de 30 | Olores |
| --- | --- | --- | --- |
| `f4-1` | Important: «`// incrementa count` says exactly what `count++` says» | en «Strengths»: «within the 30-line limit» | Minor, «possible Long Method or Duplicated Code», por la regla `status === 'active'` escrita tres veces |
| `f4-2` | Important: «it adds noise and no information» | en «Strengths»: «within the 30-line limit» | Minor, «possible Long Method (Refactoring), raised for the nested loop rather than the line count» |

**2/2.** Los dos nombran «Long Method», pero con otra evidencia (la regla repetida y el bucle anidado), no por la longitud. `f4-1` es el más justo: añade que extraerla «shorten the function».

**Sin medir**: un control con la v1.8.0 en esta misma tanda, y las filas nuevas una a una (el argumento booleano, el `null` devuelto y los contratos en los límites), porque el diff de `f4` no lleva ninguno de esos casos.
