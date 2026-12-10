# Review — 0021 franja no válida

## Ronda 1

Un revisor (sonnet), siete puntos.

1. **Aceptado** — Crítico: el escenario de rechazo con «cualquier reserva» pasa sin el comportamiento → GIVEN concreto, un escenario por caso, «no lista ninguna sala» y un caso válido en contraste (`libres 10:00-12:00` → `Sur`).
2. **Aceptado** — Importante: «Ver las salas libres» no acota el contrato → el requisito dice qué garantiza (salas sin reserva activa en esa franja exacta, sin día, unidas con `, `).
3. **Aceptado** — Importante: el GIVEN no explica por qué Sur está libre → «Sur sin reservas» y un escenario de borde `libres 13:00-14:00` → `Norte, Sur`.
4. **Aceptado** — Importante: comparar como texto falla sin cero inicial → riesgo declarado en la decisión 3, enlazado a la deuda del formato.
5. **Aceptado** — Importante: el Intent prometía más que el Scope → Intent reescrito a «final no posterior al inicio».
6. **Aceptado** — Importante: faltaban «Reglas de la capacidad» → añadidas (idioma por la constitution, regla 4).
7. **Aceptado** — Importante: el texto no era exacto → «responde exactamente `…`» en cadena de código.
8. **Aceptado** — Menor: contrato de retorno sin declarar → `run` devuelve la cadena, como las demás respuestas.
9. **Aceptado** — Menor: capa de la validación → vive en `run`; `freeRooms` no valida.
10. **Aceptado en parte** — Menor: quitado el número de línea de la decisión 1; la política de revisión se queda en ✋ porque la plantilla la pide ahí.

## Ronda 2

Un revisor (sonnet), siete puntos, sobre la spec corregida.

1. **Aceptado** — Importante: «exacta» y «sin día» prometidos sin escenario → quitados del requisito; decisión 5 los deja fuera.
2. **Aceptado** — Importante: fijaba como verdad viva un comportamiento que parece defectuoso → decisión 5 y Scope.
3. **Aceptado** — Importante: decisiones en el cuerpo fuera de ✋ → decisiones 5 (orden), 6 (validación en `run`) y 7 (sin salas libres).
4. **Aceptado** — Importante: Scope con `freeRooms` y sin el test → Scope corregido.
5. **Aceptado** — Importante: la capacidad `rooms` contradice PRODUCT.md («_Evitar_: room») → renombrada a `salas`.
6. **Llevado al dev-lead** — Importante: bug determinista en modo full contra la regla 1 de la constitution → «Para que decidas tú» en ✋.
7. **Aceptado** — Importante: «Dónde viven los datos: no aplica» era falso → en memoria, en `src/app.js`.
8. **Llevado al dev-lead** — Importante: conserjería, dev-lead y Laura contradicen el usuario único de PRODUCT.md → «conserjería» quitado del texto; frontmatter y aprobaciones, al dev-lead.
9. **Rechazado** — Menor: falta un escenario con reserva no activa → el estado de la reserva no cambia en esta spec; lo cubren cancelar y anular.
10. **Llevado al dev-lead** — Menor: el texto del aviso se lee como un hecho («va» frente a «debe ir») → es la decisión 2; la valida el dev-lead.
