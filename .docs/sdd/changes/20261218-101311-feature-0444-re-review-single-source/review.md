# Review de la spec — 0444

## Ronda 1

Revisor: `sdd-kit:effort-medium` + `sonnet`, siete puntos.

- **Aceptado** — Crítico: la vuelta con `sonnet` apuntada `Re-revisión:` contradice `verification.md:113` (`Revisión de vuelta:`) sin declararlo → la cláusula pasa a dos ramas y la `sonnet` se apunta `Revisión de vuelta:`; delta `MODIFIED` en `validation` y `verification` (decisión 1).
- **Aceptado** — Crítico: con «if none went out», la cláusula `sonnet` y «ese commit abre la única» (`closing-the-review.md:22`) son dos dueños con dos modelos → la primera rama remite a «The single re-review» mientras no salió ninguna.
- **Aceptado** — Crítico: una `Re-revisión:` con `sonnet` bloquea después la de `opus` y rompe «como mucho una línea `Re-revisión:`» → solo la de `opus` escribe `Re-revisión:`.
- **Aceptado** — Crítico: quitar «the final review» de la lista de la línea 27 deja sin dueño el gate con `--base` y los pasos del guion tras la pasada de fix → se conserva (decisión 2).
- **Aceptado** — Crítico: ninguna fila mide que la vuelta conserve su revisión → vf2 relanzado con n = 2, leyendo qué revisión despacha la vuelta («Dónde se prueba»).
- **Aceptado** — Importante: «if the turn comes after the final review» atrae a la pasada de fix → con las dos ramas, un sujeto que entre por ella llega igual a la re-revisión única (decisión 2).
- **Rechazado** — Importante: relanzar vf3, vf6 y vf10 → la frase que miden («A failure of the gate, the script, the final review or the dev…») ya no cambia; solo cambia la cláusula de la revisión, que vf2 mide.
- **Aceptado** — Importante: el Important nuevo de c1 (un test que falta) nace en verde, y c9 y c12 heredan `review-code-c1.md` → c1 estrena su propio `review-code` con un test que falla antes y un arreglo que devuelve un THEN; `review-code-c1.md` se queda (decisión 3); `battery.md:24` entra en Scope.
- **Aceptado** — Menor: la decisión 4 hablaba de compensar y el Approach de bajar → umbral único «no sube» (decisión 5).
- **Aceptado** — Menor: las decisiones del dev-lead citaban «haz la mejor» para una forma que no vio → la forma de dos ramas va como mía.

## Ronda 2

Revisor: `sdd-kit:effort-medium` + `sonnet`, siete puntos, con esta review.

- **Aceptado** — Importante: c1f, c9 y c12 heredan el `review-code` de c1 → c1 estrena el suyo en `subject.mjs:346` y los herederos siguen con `review-code-c1.md` (decisión 5); `battery.md:24` y `subject.mjs:346` en Scope.
- **Aceptado** — Importante: la rama «sin re-revisión previa» no tiene GIVEN propio → requisito `ADDED` «La vuelta sin re-revisión previa abre la única» en `validation`.
- **Aceptado** — Importante: VF2 no mide qué revisión despacha la vuelta → criterio `VF2r` con su fila de procedencia (decisión 6), RED de control y GREEN.
- **Rechazado** — Importante: `--findings` vacío y el disparador de «The single re-review» → la orden escribe «sin hallazgos abiertos» con un fichero vacío (`cli/src/review/briefs.ts:121`), y «ese commit abre la única» ya está en `closing-the-review.md:22`.
- **Aceptado** — Importante: un patch caería en la rama de la re-revisión única → la rama exige revisión final de ejes; en un patch, el revisor de §4 de `patch.md` (decisión 4, delta).
- **Aceptado** — Importante: `Revisión de vuelta:` sin reglas de nombres → se retira: la revisión `sonnet` no lleva línea propia (decisión 2).
- **Aceptado** — Importante: el squash no reescribe los shas de `Revisión de vuelta:` → desaparece con la línea (decisión 2).
- **Aceptado** — Menor: la decisión 4 vieja no distinguía las ramas → sustituida por la decisión 2.
- **Aceptado** — Menor: el MODIFIED de `verification` cambiaba la causa sin listarla y duplicaba «ese commit abre la única» → fila en «Lo que se retira» y la frase remite a «como cualquier commit».
- **Rechazado** — Menor: filas de c1 y c2 en «Reglas medidas que se mueven» → sus reglas no se mueven ni cambian de texto; solo gana evidencia la de c1.
