# Review de la spec 0492

## Ronda 1

### Técnica (sonnet)

- **Aceptado** — Crítico · `sdd merge` aplicaría la conversión a dos ramas sin migrar → decisión 7 y delta de `merge-records`: solo convierte si un lado ya tiene ocho
- **Aceptado** — Crítico · la conversión se comería el motivo de `🧪` y `⏸️` → decisión 8 y escenario de `sort` con una fila de cada estado
- **Aceptado** — Importante · desde la 3.1, el informe por persona saldría vacío → la línea por persona sale del roadmap en cada `sort`; AND en `migration`
- **Aceptado** — Importante · «Ana» sin commits convierte sus filas en ajenas → `sort` lo señala y el informe ofrece el cambio de nombre
- **Aceptado** — Importante · faltan el merge inverso, la tabla vacía y las filas de fuera del trozo → tres casos y `Roadmap válido` en `merge-records`
- **Aceptado** — Importante · el informe de la migración no tiene escenario → escenario `mg1` en `sdd-upgrade`, con su coste
- **Aceptado** — Importante · cuatro conductas sin escenario, y `as1` pasa a ojo → el molde firma `Ana Ruiz`; las cuatro, declaradas sin medir con su motivo
- **Aceptado** — Menor · `v3.0.0.md` deja filas de seis celdas bajo la cabecera nueva → caso en `sort.test.ts`

### Dominio (opus)

- **Aceptado** — Crítico · fila `🔄` de otro sin `merge.push`: el ADDED contradice al MODIFIED → el ADDED ya no lo promete; sale con 0 como fijó el dev-lead en la 0491, y el Scope lo remite a la 0494
- **Aceptado** — Crítico · la parada nueva contradice `control-profiles` → `MODIFIED` de «El perfil de control decide dónde para el agente»
- **Aceptado** — Crítico · `🔄 en curso` es un estado del conjunto cerrado → pasa a `🔄`, y `sort` quita «en curso»
- **Aceptado** — Crítico · el orden de «qué sigue» contradice el de la familia a medias → `MODIFIED` de ese requisito, con el caso cruzado
- **Aceptado** — Crítico · Art. IX · falta la regla «Cada fila vive en la sección y el orden de su estado» → su fila en «Reglas medidas que se mueven»
- **Aceptado** — Crítico · unir seis y ocho celdas contradice «Los registros se unen por id» → `MODIFIED` de ese requisito
- **Aceptado** — Importante · trabajo propio: dos resultados para el mismo caso → el MODIFIED se acota a filas propias o libres; tras el «sí» la fila sigue `⏳` y de Ana
- **Aceptado** — Importante · Later, aparcada y subcarpeta sin aviso → Later y aparcada paran; la subcarpeta, fuera de alcance
- **Aceptado** — Importante · `--reassign` sin prohibición ni nombre → lleva el nombre confirmado, y `feature-flow` dice qué no vale como «sí»
- **Aceptado** — Importante · el prompt de una fila de otro no lo dice → `MODIFIED` de los dos requisitos del prompt

## Ronda 2

- **Aceptado** — Crítico · tras el «sí» con trabajo propio, la fila seguía siendo de Ana → el agente pone a Luis en la rama y llega con el cierre; en Later o aparcada, al arrancarla desde Next
- **Aceptado** — Crítico · Art. IX · faltan dos reglas medidas del prompt → sus dos filas en «Reglas medidas que se mueven»
- **Aceptado** — Importante · el `sort` final del merge convertiría dos ramas de seis columnas → el MODIFIED dice cuándo completa, con su caso de prueba
- **Aceptado** — Importante · los requisitos del prompt y la familia no tenían un caso con fila de otro → casos con datos; `as1` y `as2` ampliados y `as4` nuevo, con su coste
- **Aceptado** — Importante · migrar hace parar a cada rama abierta en la comparación con la base → el informe nombra esas ramas y pide `sdd merge --sync`; sin MODIFIED de `control-profiles`: decisión 17
- **Aceptado** — Importante · «nadie firma commits» no tenía caso negativo → AND con el nombre que sí firma
- **Aceptado** — Menor · `🔄 en curso` sigue vigente en el 2.x → la regla lo dice
- **Aceptado** — Menor · ocho columnas con `⏳ Ana` → `sort` aborta y remite a `check`
- **Aceptado** — Menor · `sdd-roadmap` no decía cómo sabe quién pregunta → misma resolución que `id claim`; sin `user.name`, pregunta
