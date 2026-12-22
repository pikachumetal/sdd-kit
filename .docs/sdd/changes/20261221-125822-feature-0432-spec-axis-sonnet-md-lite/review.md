# Review de la spec — feature 0432

## Ronda 1

Un revisor con los siete puntos (`sdd-kit:effort-medium` + `sonnet`).

1. **Rechazado** — Crítico: el ADDED de `cli` sería un MODIFIED sin declarar de «`sdd review brief` deja worktree, paquete y encargos en una llamada». → El GIVEN de ese requisito es la 0010 con `plan.md`, que es full, y su AND de modo lite no fija el modelo. El ADDED solo añade el caso de la lite de Markdown y arnés y no contradice ninguna línea vigente. «Modificadas: `cli`» nombra la capacidad, no un requisito.
2. **Aceptado** — `verification.md` y la línea `tasks.md` fijan «Spec opus+high». → Los escenarios de `verification.md:22`, `:114` y `:157` llevan plan en su GIVEN, así que no son lites y siguen valiendo (decisión 10). Pero `closing-the-review.md:33` escribe `Revisión final: Spec opus+high` también en una lite: entra en el Scope y en «Lo que se retira» (decisión 9).
3. **Rechazado** — Crítico: el predicado deja pasar `tests/**` con código y el A/B no lo cubriría. → La 0395, la 0416 y la 0444 tocan `tests/batteries/*/subject.mjs`, así que la muestra cubre el arnés con código. Se corrige lo que inducía el hallazgo: el motivo para dejar fuera la 0402 (es `cli/test/**`), y el término pasa de «lite de solo Markdown» a «lite de Markdown y arnés».
4. **Aceptado** — el 4/4 puede ser vacuo. → Decisión 5: una lite sin hallazgos en ninguno de los dos modelos cuenta como «sin señal»; con menos de dos lites con señal, el A/B «no concluye»; y la tabla lista también lo que solo saca sonnet. n ≥ 2 queda fuera porque el dev-lead eligió una vez cada modelo.
5. **Aceptado en parte** — el emparejamiento lo juzga el autor. → Decisión 4: cada emparejamiento cita la línea literal de los dos informes, para que lo comprueben el eje Spec de la revisión final de esta feature y el dev-lead. Un juez aparte queda fuera, porque sería otro despacho sin que nadie lo haya pedido.
6. **Aceptado** — los bordes del predicado. → Decisión 6 y delta: con el diff vacío sale `opus`; los casos `.json`, `tests/**/*.mjs` y spike entran en el unitario y en el delta.
7. **Aceptado en parte** — 5 bis y documentos de anclaje dentro del predicado. → Decisión 6: `constitution.md`, `capabilities/` y `decisions/` quedan dentro, con su motivo. «Reglas de la capacidad» no aplica: el delta no trae datos, nombres, topes, avisos ni una regla ante conflicto, solo una condición de despacho.
8. **Aceptado** — `f1` pasa sin la conducta, porque su 0010 es full. → Decisión 11: escenario `f1l` (lite de solo `*.md`) con una fila de máquina del modelo despachado, más RED, GREEN y el control `f1`; la previsión de coste sube a ~22,6 $.
9. **Aceptado** — la celda repetiría el predicado y el tope estaba sin medir. → Decisión 9: la celda remite a lo que imprime la CLI. Medido hoy: 2470 de 2586.
10. **Aceptado** — la ADR 0015 fija «Spec, en Opus». → Decisión 8 y «ADR candidatas»: el cierre escribe una ADR que completa la 0015, si el A/B lo sostiene. Las otras skills quedan fuera de la lista: `git grep` solo da `closing-the-review.md` y el marcador de `spec-template.md`.

Sin Crítico aceptado y sin cambio de la decisión central (enfoque A): no hay segunda ronda.
