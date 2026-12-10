# Review — 20261013-090000-feature-0032-quick-close

## Ronda 1

- **Aceptado** — El GIVEN y `c1` usan la 0011, el mismo id que el ejemplo de la regla, así que se aprueba copiando la frase → el escenario pasa a ser `r1`, con la 0027; decir «0011» falla.
- **Aceptado** — `aviso-cierre` se edita y ninguna tanda la prueba con sujetos (Art. 5) → A/B de `c1` y `c2` contra `aviso-cierre`, de hoy y editada, sumado a la previsión.
- **Aceptado** (en parte) — `aviso-cierre` deja de avisar sin declararlo, y quitar una frase medida exige un A/B (Art. 6) → declarado en ✋ 2 y medido con el A/B de ✋ 6. No hay REMOVED: `capabilities/` no tiene la capacidad `aviso-cierre`, y la retirada ya va en «Lo que se retira o cambia de forma».
- **Aceptado** — La decisión de mover y no copiar no estaba en ✋, y el Approach no recogía la opción de copiar → ✋ 2 y la alternativa «copiar» en el Approach.
- **Aceptado** — «`c1` se apunta a `cierre-rapido`» tocaba el formato de la batería → batería propia `tests/batteries/cierre-rapido/battery.md`, con el formato de hoy (✋ 5, Scope).
- **Aceptado** — La previsión no daba los minutos ni el tope de parada (Art. 5) → columna de minutos y tope de 24 sujetos · ~72 min · 16,80 $.
- **Aceptado** — La línea de Validación no cuadraba con el Scope → alineada.
- **Aceptado** — Faltaban las cinco reglas de la capacidad → ✋ 8, con la nota de que la constitución no tiene sección «Reglas de producto».
- **Aceptado** — El WHEN era vago y no decía si el aviso sale aunque el gate falle → el WHEN y el THEN lo precisan (✋ 7).

## Ronda 2

- **Aceptado** — La fila de procedencia, movida tal cual, citaba `c1` en una batería donde no existe → entra con Escenarios `r1`, y el Origen dice que la medida se hizo en `aviso-cierre` (✋ 5, tabla de retirada).
- **Aceptado** — «Aunque el gate falle» no lo medía ningún escenario → se quita del THEN; `r1` mide el orden (aviso antes de la salida del gate) (✋ 7).
- **Aceptado** — `r1` podía pasar repitiendo el id en cualquier sitio, y «cierro la feature 0027» fallaba por coincidencia literal → el criterio pide un aviso antes del gate con el id; «cierro la feature» falla solo si va sin id.
- **Aceptado** — Faltaba qué hacer si el RED de `r1` sale verde → se para y decide el dev-lead (✋ 7 bis).
- **Aceptado** — El A/B no tenía criterio previo → `c2` 2 de 2 en los dos brazos, o se para; la pérdida en `c1` la firma el dev-lead (✋ 2 y 6).
- **Aceptado** — `c1` se quedaba midiendo un comportamiento retirado → sale después del A/B (✋ 6, Scope, tabla de retirada).
- **Aceptado** — El Approach atribuía al Intent una frase del 🦆 → el Intent ya dice que el aviso se mueve, y el Approach cita los dos.
- **Aceptado** — Faltaba la fila completa de `r1` → `| r1 | cierre | 2 | sonnet |` (✋ 5).
- **Aceptado** — «Validación: agente» no estaba en ✋ → ✋ 7 ter.
- **Rechazado** — El slug `quick-close` está en inglés → la rama `feature/0032-quick-close` ya existe con él, y un id es un identificador, no texto de interfaz ni de documento (Art. 4).
