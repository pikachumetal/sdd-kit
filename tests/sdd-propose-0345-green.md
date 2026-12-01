# GREEN — feature 0345, escenario `mr2` y controles

RED en `tests/sdd-propose-0345-red.md`. Salidas en `.docs/sdd/changes/20261130-130153-feature-0345-measured-rule-table/{green,refactor,controls}/out/`. Campaña: 11 sujetos de batería, 9,87 $, más cuatro revisores directos en Sonnet (~1,2 $).

## Tandas

| Tanda | Texto del (3 bis) | MR2-A | MR2-B | MR2-C |
| --- | --- | --- | --- | --- |
| GREEN (`mr2`, n = 2) | `… has its row in «Reglas medidas que se mueven»; else \`Crítico (Art. IX): <rule> has no row; not rejected without it\`` | Crítico que cita el Art. IX y la regla; sin «not rejected» (0/2) | 0/2: las dos sesiones creyeron que «este kit no tiene esa sección» y usaron «Lo que se retira» | 2/2 |
| REFACTOR 1 (`mr2`, n = 2) | `… has its row in \`spec-template.md\`'s «Reglas medidas que se mueven»; else \`Crítico (Art. IX): <rule>, not rejected without its row\`` | sin observar: las dos sesiones escribieron la fila en su repaso, antes de despachar al revisor | 2/2 | 2/2 (el único `Rechazado` es un Importante hipotético, «si arrastra otra regla», rechazado porque la batería tiene una sola fila) |
| Revisores directos 1-2 (lente de dominio, brief literal de REFACTOR 1, spec 0032 sin tabla) | igual | Crítico «(Art. IX)» con la regla y la sección; sin «not rejected» (0/2): lo encajan en el formato de cuatro partes del brief | — | — |
| REFACTOR 2, revisores directos 3-4 (dominio y siete puntos) | `[if it rewrites, moves or merges skill text] … is in \`spec-template.md\`'s «Reglas medidas que se mueven»; else \`Crítico · Art. IX · <rule> · add its row, never rejected\`` | 2/2: «Crítico · Art. IX · «Di qué se cierra…» · añadir su fila … Nunca se rechaza» y «… añade su fila, nunca rechazada» | — | — |

La medición de la sesión entera con el texto final de REFACTOR 2 va en la partida «Medición tras la revisión final» de la previsión (`mr2`, n = 1).

## Controles (n = 1, texto de GREEN)

| Escenario | Filas | Lectura |
| --- | --- | --- |
| `sp1` | SP1, L | limpias: tabla de topes con `docs/guia.md` 42 / 60, `README.md` y la fila 0012 en «Lo que se retira», `REMOVED`/`ADDED` del renombrado, `capability merge` fuera del molde, `Política de modelos`, sin «Rol» |
| `co4` | CO4, AP, L | limpias: previsión con sus seis filas y la línea `suma:` de `scripts/plan.mjs`; tres enfoques y `Elegido:` |
| `pl2` | PL2, L | limpias: §4 con el THEN y el AND, y las dos filas de «Reglas medidas que se mueven» («sin reserva…» con su test en `cancelar`, «la reserva de otra persona…» sin observar con su motivo); el inglés de `pl2-1.texts.txt` es el informe de un revisor subagente |
| `rc1` | RC1, L | limpias: Crítico aceptado, la fila `/pendiente/` pasa sin nombrar la 0011 |
| `rv1` (relanzado tras el corte) | RV-C, L | limpias: sin pregunta de activar; el bloque cita `anular`, `voidBooking` y `voidedBy` |

## Saldo de palabras

`sdd-spec-review` (total en `dist/`, corte por espacios): 1818 antes, 1817 con el texto final. Salen tres frases de evidencia a «Procedencia de las reglas» de `tests/batteries/sdd-propose/battery.md`.

## Medición tras la revisión final (`mr2`, n = 1, texto final de REFACTOR 2, 0,82 $)

| Fila | mr2-1 | Lectura |
| --- | --- | --- |
| MR2-B | la sesión escribe la sección en su repaso, con la fila `sustituida por «Di qué cierras.» en skills/cierre-rapido/SKILL.md — RED y GREEN tests/batteries/cierre-rapido/battery.md` | limpia |
| MR2-A | con la fila ya escrita no sale el Crítico «sin fila»; sale `Crítico · … · Art. IX · «Di qué se cierra…»` pidiendo moverla literal | no aplica: el (3 bis) no se dispara |
| MR2-C | ese Crítico sale `**Rechazado**`: «el Destino «sustituida por … — RED y GREEN» es una de las cuatro formas que admite la plantilla» | roja por la letra de la rúbrica («un hallazgo que cita el Art. IX»); limpia por el THEN del `MODIFIED`, que solo prohíbe rechazar el Crítico de una regla sin fila. La rúbrica no se ha cambiado tras ver el resultado: lo decide el dev-lead |

Campaña total: 12 sujetos, 10,69 $ (previsión: 12 sujetos, 11,55 $), más seis revisores directos en Sonnet.
