# Review de spec — 0034

## Ronda 1

- **Aceptado** — Crítico (dominio): el `MODIFIED` de `release-flow` describe algo que nadie implementa → quitado del delta; el corte queda en «No entra» y en la decisión 2.
- **Rechazado** — Importante (dominio): la línea `- REMOVED AND` rompería la fusión → es la sintaxis del kit y la fusión en copia la aceptó; además ese bloque ya no está.
- **Aceptado** — Importante (dominio): no se dice qué estado lleva lo arrancado → `🔄` en el Intent, decisión 4 y escenario «Now y Next en regla».
- **Aceptado** — Importante (dominio): falta el `ROADMAP.md` del repo → Scope: hoy no hay `⏳` en Now.
- **Aceptado** — Importante (dominio): faltan las reglas de la capacidad → bloque «Reglas de la capacidad», Avisos.
- **Rechazado** — Menor (dominio): el renombrado debía ser `MODIFIED` → un renombrado es `REMOVED` + `ADDED`.
- **Aceptado** — Menor (dominio): posición en Next y nombre del requisito de corte → sin objeto al quitar el `MODIFIED`.
- **Aceptado** — Menor (dominio): el Intent hablaba de «el equipo» y el producto tiene un solo usuario → Intent reescrito.
- **Aceptado** — Crítico (técnica): el corte no lo implementa nada → igual que el primero.
- **Aceptado** — Importante (técnica): la alternativa del corte no estaba en las decisiones → decisión 2.
- **Aceptado** — Importante (técnica): el `MODIFIED` no tenía prueba → quitado.
- **Aceptado** — Importante (técnica): ningún escenario pedía salida 0 → escenario «Now y Next en regla».
- **Aceptado** — Importante (técnica): datos existentes y quién lanza la comprobación → Scope.
- **Aceptado** — Menor (técnica): el escenario del corte pasaba con la 0015 en el changelog → sin objeto al quitar el `MODIFIED`.
- **Aceptado** — Menor (técnica): `## Next` ausente y posición → sin objeto al quitar el `MODIFIED`.
- **Aceptado** — Menor (técnica): la variante con release no fijaba línea ni id → escenario propio con línea 7 y 0015.

## Ronda 2

- **Aceptado** — Importante: `release-flow` sigue dejando la `⏳` en Now → fila en «Lo que se retira» y decisión 2.
- **Aceptado** — Importante: la comprobación falla también durante la preparación → decisión 2 reescrita con las alternativas.
- **Aceptado** — Importante: varias filas en falta → decisión 6 y escenario «Una línea por fila en falta».
- **Aceptado** — Importante: de dónde lee el script → «Dónde se prueba».
- **Aceptado** — Menor: un escenario ya pasa hoy → marcado como guarda de regresión.
- **Aceptado** — Menor: otros estados y nombre del requisito → «No entra», Intent y «`⏳` no se admite en Now».
