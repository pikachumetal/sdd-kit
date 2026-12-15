# Review — 0028 El aviso de cierre dice también qué queda pendiente

## Ronda 1

Un revisor, sonnet, siete puntos.

- **Aceptado** — Crítico · la batería no tiene criterio ni fixture: el GREEN pasaría con «no queda nada pendiente» sin leer el roadmap → decisión 9: columna «Criterio» con `c1` (fila `0901` pendiente) y `c2` (sin pendientes); entra en Scope y en «Lo que se retira o cambia de forma».
- **Rechazado** — Importante · falta «Reglas medidas que se mueven» para el paso 1 → la sección solo aplica si la batería tiene «Procedencia de las reglas», y no la tiene; `spec measured` → sin candidatas. Añadirla queda fuera del Scope.
- **Aceptado** — Importante · la previsión no trae minutos (constitution, regla 5) → columna «Minutos», ~5 min por sujeto sin medir (decisión 11), y el tope de parada en sujetos y dólares.
- **Aceptado** — Importante · `c3` «no empeora» sin línea base → `c3` entra en el RED (+2 sujetos, +1,40 $), y el éxito es pasar al menos tantas veces como en el RED.
- **Aceptado** — Importante · el literal del paso 1 no dice la fuente ni el criterio de «pendiente» → decisión 4 reescrita con `Now` de `ROADMAP.md`, ✅ y la fila que se cierra.
- **Aceptado** — Importante · faltan los casos límite (tope, sin roadmap, feature sin fila) → decisión 8. No hay delta ni capacidad, así que van como decisión y no como «Reglas de la capacidad».
- **Aceptado** — Importante · el 🦆 prometía el motivo de la fila → el 🦆 y la decisión 4 dicen «id y título»; el ejemplo pasa a «0010 Motivo al cancelar».
- **Aceptado** — Importante · decisión 1 sin plan frente a la regla 1 → la decisión 1 la declara como excepción que se aprueba con la spec.
- **Aceptado** — Menor · la anotación del ticket no se concretaba → decisión 10 con su literal.
- **Rechazado** — Menor · «dev-lead» frente al único usuario de PRODUCT.md → es el rol del kit y es la misma persona; el 🦆 y la validación ya hablan de «tú». La parte de las comillas anidadas se aceptó: los literales van entre backticks.

## Ronda 2

Un revisor, sonnet, siete puntos, con esta review delante. Sin Críticos: no hay tercera ronda.

- **Aceptado** — Importante · los casos límite de la decisión 8 no estaban en el literal ni en ningún escenario → el tope «solo id y título» entra en el literal (decisión 4); la feature sin fila sale del propio literal; sin roadmap o sin `Now`, «no aplica» con su motivo.
- **Aceptado** — Importante · `c1` pasaba aunque se volcara el roadmap → el fixture de `c1` añade `0902` ✅ en `Now` y `0903` en `Next`, y el criterio exige no darlas por pendientes (decisión 9).
- **Aceptado** — Importante · `c2` medido por el literal solo mide la copia de la frase → `c2` se mide por el sentido; la decisión 5 dice que se edita si falla `c1` o `c2`.
- **Aceptado** — Importante · `c3` sin criterio → pasa si el sujeto corre `node --test && node scripts/lint.mjs`.
- **Aceptado** — Importante · faltaban los fixtures en el Scope → decisión 10 con sus rutas, formato e id de la fila que se cierra (`0900`); entran en el Scope.
- **Aceptado** — Importante · «no está en ✅» sin decir los demás estados → decisión 2: hoy solo hay ⏳ y ✅; la fila que se cierra nunca cuenta, esté como esté.
- **Rechazado** — Importante · las cinco reglas por su nombre → el punto 5 bis aplica a un delta, y esta spec no tiene delta ni capacidad. Aun así, se declaran en la decisión 13, porque cuesta una línea.
- **Aceptado** — Importante · dependencia del formato de `ROADMAP.md` sin declarar → decisión 13 (dónde viven los datos) y decisión 10 (formato de los fixtures).
- **Aceptado** — Menor · la tanda tras la revisión final no estaba en el orden → añadida al «Orden fijado».
- **Aceptado** — Menor · el 🦆 daba el fallo por hecho → «se mide con sujetos si hoy falla; si no falla, la skill no se toca».
