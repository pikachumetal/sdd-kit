# Review de la spec — 0411

## Ronda 1

Un revisor (sonnet), los siete puntos.

1. **Aceptado** — Crítico · Art. IX: las dos líneas no son `sin medir`; las miden m1 y m4 (0161, 0150) y e2 (0161), y la ayuda «lo decide el dev-lead» sale sin fila → Procedencia corregida en «Reglas medidas que se mueven» y fila nueva para la ayuda de **Al fusionar**.
2. **Aceptado** — Crítico · Art. I: ningún escenario mide el camino en que la línea sí va (perfil distinto, fila que saldar) → escenario nuevo `m9` (decisión 5), `ADDED` en `planning` y fila en «Dónde se prueba» y en la previsión de coste.
3. **Aceptado** — Importante: el GIVEN no fija `**Salda:** nada` ni, en `routing`, que no hay fila → GIVEN de los dos `MODIFIED` completados y THEN con su porqué.
4. **Aceptado** — Importante: `dist/` se versiona y el Scope no lo listaba → Scope con `dist/skills/sdd-templates/templates/launch-prompt-template.md` regenerado por `moon run kit:build`.
5. **Aceptado** — Importante: el saldo de palabras no estaba calculado → decisión 8 con el recuento (59 salen, 56 entran: −3) y el texto exacto de la ayuda en Approach.
6. **Aceptado** — Importante: la lectura de `sdd-kit.local.json` por quien da el prompt no estaba declarada → decisión 6.
7. **Aceptado** — Importante: «`sdd-archive` ya pregunta» citado solo de la constitution, y el bloque `merge` a medias sin caso → decisión 2 cita `dist/skills/sdd-archive/SKILL.md:70` y `references/merge-recipe.md:129`, y cubre `into` sin `noFf`.
8. **Aceptado** — Menor: RED citado en dos sitios distintos → decisión 4: `tests/launch-prompt-0411.md` cita el RED guardado y lleva el GREEN.
9. **Aceptado** — Menor: `**Salda:** —` frente a `nada` → Intent con los dos literales y de dónde sale cada uno.
10. **Aceptado** — Menor: WN1 y WN3 heredan la forma → anotado en «No entra».

## Ronda 2

Un revisor (sonnet), los siete puntos, con la spec corregida y esta review.

1. **Aceptado** — Crítico: la tabla de «Previsión de coste» salió corrupta (un `$` de la tabla se leyó como patrón de sustitución al editar y duplicó la spec) → reescrita la tabla; la spec tiene un solo frontmatter y un solo `# Spec`.
2. **Aceptado** — Importante: faltaban las filas de «Procedencia de las reglas» y la fila de **Al fusionar** decía «RED y GREEN» sin tenerlos → Scope con las filas de Procedencia de las dos baterías; la fila de la ayuda, `descartada` con su motivo (decisión 2).
3. **Aceptado** — Importante: `m9` pedía saldar una fila que el molde `salas-3` no trae («Lista» vacía) → `m9` ya no pide «Salda»; la rama queda sin escenario, con su porqué en la decisión 5.
4. **Aceptado** — Importante: solo se medía una rama de «aporta» → `m9` mide también «Al fusionar, `sdd merge`»; las ramas sin escenario (Salda con fila, perfil del local, `sdd-explore`) se declaran en la decisión 5 con su porqué.
5. **Aceptado** — Importante: la regla de **Al fusionar** no cubría el caso sin bloque `merge` → «si el dev-lead pidió otro merge que el de `sdd-kit.json`»; remedido: saldo 0 (decisión 8).
6. **Aceptado** — Menor: `m9` tiene RED en la evidencia guardada → decisión 5 lo dice.
7. **Aceptado** — Menor: la omisión de «Salda» ataba al literal `nada` → los THEN dicen «no nombra ninguna fila que saldar», con `nada` entre paréntesis como dato del molde.
8. **Aceptado** — Menor: la fila 0411 de `ROADMAP.md` no tenía destino en el Scope → «No entra»: queda como histórico y la cierra `sdd-archive`.
