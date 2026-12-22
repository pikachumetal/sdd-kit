# Review de la spec — feature 0428

## Ronda 1

Dos revisores: dominio (`opus`, puntos 1, 3, 3 bis, 5, 5 bis y 7) y técnica (`sonnet`, puntos 2, 4 y 6).

### Dominio

- **Aceptado** — Crítico: «Si cambia alguna, no es un ruling: es un desvío» para un punto «si el RED lo exhibe» con RED limpio, que `control-profiles` deja salir con ruling (`a3`) → la segunda línea de cierre remite a esa excepción (decisión 4) y `a3` entra en los controles (decisión 17).
- **Aceptado** — Crítico: «Si no cambia ninguna, anótalo» manda anotar paradas de la lista cerrada (`h1`, frenos de alcance) → la primera línea añade «y no es otra parada de «Rulings, not stalls»», y la decisión 4 dice que remite a las reglas sin estrecharlas.
- **Aceptado** — Crítico · Art. IX: la lista cerrada de paradas (`h1`, `h2`, feature 0175) acota la frase que se reescribe → fila en «Reglas medidas que se mueven», literal en su sitio, con `h1` y `h2` en los controles.
- **Aceptado** — Importante: el Intent promete «lo que la spec mete», pero solo se imprimen decisiones y Scope → Intent recortado a decisiones y Scope; «Dónde se prueba» y el delta, en «No entra» con su porqué.
- **Aceptado** — Importante: dos criterios de parada distintos tras el sujeto de precio → un solo criterio (previsión total rehecha con lo gastado > 20 $), igual en Approach y en Previsión de coste.
- **Aceptado** — Importante: salidas del sujeto de precio sin criterio (vista previa y luego a mano; ningún ruling) → cada salida asignada en el Approach.
- **Aceptado** — Importante: faltan «Reglas de la capacidad» para los datos y avisos nuevos → sección en el delta, con las cinco reglas.
- **Aceptado** — Menor: `ledger rulings` vive en `implementation`, no en `cli-tasks` → el delta pasa a `implementation`.
- **Aceptado** — Menor: «sale con error» frente a «sale con 1» → «sale con 1» y el mismo mensaje que `ledger rulings` (decisión 8).
- **Aceptado** — Menor: el ruling de compactación podría pasar por la vista previa → decisión 12 y «No entra».

### Técnica

- **Aceptado** — Importante: la entrada del texto no está definida (vacío, salto de línea, `--task` inválido) → decisión 7 y un AND del delta, con salida 2.
- **Aceptado** — Importante: no se dice qué pasa si falta una sección → decisión 5 y un AND con `la spec no tiene «<encabezado>»`; specs de `rl1` y `rl2` comprobadas.
- **Aceptado** — Importante: la decisión 3 no nombra la línea que el delta imprime → la decisión 3 la nombra.
- **Aceptado** — Importante: sin escenario lite y patch sin registrar → AND lite en el delta; decisión 6 para el patch.
- **Aceptado** — Importante: la decisión 9 no dice cómo sirve el molde la CLI → decisión 15: reescribir la ruta, sin tocar el `cli/` del clon, con test del molde.
- **Aceptado** — Importante: el oráculo sobre el ledger no dice qué tipo ni prueba que da rojo → decisión 14 (`file:`) y test con un ruling a mano (decisión 15).
- **Aceptado** — Importante: RED y GREEN con oráculos distintos → los ledgers de la 0399 releídos: `rl2` da el mismo veredicto; `rl1` no se guardó y sigue con el oráculo viejo (decisión 14).
- **Aceptado** — Importante: saldo ≤ 0 sin redactar las frases → decisión 10 con las dos frases y su cuenta (saldo −1); las marcas `kit:` no están en `dist/`.
- **Aceptado** — Importante: no verificado contra la fuente → decisión 11: la de «Rulings, not stalls» coincide con superpowers v7.1.0 (`executing-plans:38-39`); la de «The plan is wrong» no está en esa fuente, y `kit:copies` lo resuelve en el plan.
- **Aceptado** — Menor: el éxito depende de `RL` y `RLb` juntos → el Intent lo dice.

## Ronda 2

Un revisor (`sonnet`, siete puntos), sobre la spec corregida.

- **Aceptado** — Crítico · Art. IX: falta la fila de «Procedencia» del contraste del `Ruling:` (`rl1`, `rl2`, feature 0399) → fila en «Reglas medidas que se mueven», sustituida por la orden.
- **Rechazado** (en parte) — mismo hallazgo: corregir la Procedencia de las filas 1 y 2, hoy `sin medir` → esas frases no tienen fila en «Procedencia de las reglas»; lo que midió la 0399 es la fila del contraste, ya añadida.
- **Aceptado** — Importante: `sdd ledger ruling` a secas no corre sin la ruta de `sdd.js` → la línea de cierre imprime la llamada real con su ruta y el texto entre comillas (decisión 4); en la skill, `sdd <verb>` a secas es la forma que ya define su lista de verbos (decisión 10).
- **Aceptado** — Importante: «Record every decision with…» describe como registro una vista previa que no escribe → la frase nombra los dos pasos («then its printed line»), saldo 0 (decisión 10). Rechazado el oráculo `file:` en los controles: sus moldes no son de transcript y la frase ya nombra el segundo paso.
- **Aceptado** — Importante: el texto se reescribe a mano en `--write` y no hay caso sin `--task` → la orden de cierre se copia (decisión 4), la deriva es un riesgo aceptado (decisión 8), AND sin `--task`.
- **Aceptado** — Importante: la vista previa sin workspace → sale con 1 sin imprimir la spec (decisión 8 y AND).
- **Aceptado** — Importante: mensajes de las salidas con 2, límite del id, `\r` y nombres → decisión 7 y «Reglas de la capacidad».
- **Aceptado** — Importante: cómo se reconoce una spike, los dos encabezados y los bloques de código → decisión 3 y «Regla ante conflicto».
- **Aceptado** (en parte) — Importante: oráculos → decisión 14 dice la forma `file:` y qué da un ledger sin la línea. **Rechazado** el resto: `RL2b` sí observa la parada (`subject.mjs:155` escribe `parada` y `resultado`), y `RL1b` es el oráculo medido de la 0399; cambiarlo haría el RED no comparable.
- **Aceptado** — Menor: salida 2 también en la vista previa y el caso del `--` → AND en el primer ADDED y en el segundo.
- **Rechazado** — Menor: recortar decisiones de más de 65 palabras → las que avisan llevan literales que el plan copia; moverlas al Approach las separaría de su porqué.

## Ronda 3 — enmienda del hook (2026-12-21, un revisor sonnet)

- **Aceptado** — `cat` heredoc solo; `printf`, `echo`, `tee` y PowerShell pasan → la línea de ruling se busca en el texto del comando, sea cual sea la forma; manejador `PowerShell`; AND y tests con las cuatro formas.
- **Aceptado** — con Node viejo, `sdd.js` sale con 2 y en `PreToolUse` bloquea → decisión 23: `hook ruling-guard` sale con 0 sin salida, como `session-start`; AND del delta.
- **Aceptado en parte** — rulings legítimos a mano denegados (effort, RED, subagent) → decisión 20 los declara: se deniegan y la denegación da la orden con `--write`, una llamada más y no una parada; los controles lo miden. `Final: Ruling:` no casa y pasa (decisión 19). No se acota a Native: el hook es del plugin.
- **Aceptado** — `Ruling R7:` no es `Ruling:` → la regex es `^(Task <id>: )?Ruling( R\d+)?:` (decisión 19), y la etiqueta sale del texto de la vista previa; el ejemplo del delta se queda con `Ruling R7:`, el caso de campo.
- **Aceptado** — contratos sin declarar: plan, rutas en Bash, varias líneas, `replace_all` y `MultiEdit` → decisión 22 y «Regla ante conflicto»; `MultiEdit` y `NotebookEdit` fuera (decisión 24). `replace_all` no cambia nada: se comparan `new_string` y `old_string`.
- **Aceptado** — las cinco reglas sin el hook → «Dónde viven los datos», «Idioma», «Límites», «Avisos» y «Regla ante conflicto» lo nombran.
- **Aceptado en parte** — molde y hooks del plugin → decisión 25: el molde no cambia, porque `--plugin-dir` trae `hooks.json`; queda `sin medir` si el headless los carga. El registro en `verbs.ts` y `--help` entra en el Scope y en el delta.
- **Aceptado** — la previsión pasa del tope sin decisión, y falta REFACTOR → la fila REFACTOR suma ~5 $, el exceso está declarado y la parada lo pregunta.
- **Aceptado** — la excepción «`sdd ledger ruling` en el comando» se salta con un comentario → se quita: la orden no lleva líneas de ruling en el comando. `Edit`, `PowerShell` y las rutas con `\` pasan a `sin medir` (decisión 24).
- **Aceptado en parte** — estado de la spec → la tabla de Aprobaciones lleva la enmienda «pendiente»; el frontmatter sigue `approved`, porque la spec aprobada no deja de serlo, y la consecuencia de los rulings legítimos ya está en el ✋ (decisión 20).

## Ronda 4 — enmienda 2, de la revisión final (sonnet)

- **Aceptado** — Crítico: rechazar `'` con salida 2 no protege nada, porque la shell parte o rompe el texto antes de llegar a la CLI → la `'` pasa a `’` en la línea, la orden y el hook (decisión 26); fuera la salida 2 y su aviso.
- **Aceptado** — la elección sobre `'` estaba solo en el cuerpo → decisión 26 con las alternativas descartadas y su porqué.
- **Aceptado** — la enmienda queda sin aprobar con `status: approved` → se aprueba en la parada antes de la pasada de fix, y entra en «Aprobaciones».
- **Aceptado** — «raíz del ledger» sin definir → decisión 22: `<raíz>/.temp/sdd/<dir>/progress.md`, como lo crea `sdd workspace`; si el plan no existe, deja pasar.
- **Aceptado** — dos políticas para `'` (el hook normaliza, la CLI rechaza) → una sola: las dos normalizan.
- **Aceptado** — ningún escenario comprueba el texto de ida y vuelta → AND con `` ` ``, `$HOME`, `\` y `"` pegado en Bash y PowerShell 7.
- **Aceptado en parte** — una ruta con `'` y PowerShell anterior a 7.3 → la decisión 4 dice PowerShell 7, y la decisión 26 deja la ruta con `'` «sin medir»; no se cubre, porque no hay ningún caso.
- **Aceptado** — un ledger que falta o que no acaba en salto → AND de línea propia, más el de «sin `progress.md` sale con 1».
- **Rechazado** — las frases de la skill no avisan del apóstrofo → con la normalización no hace falta ninguna nota, y el saldo sigue en 0.
- **Aceptado** — el Scope y «Dónde se prueba» no nombraban lo de la enmienda en `cli/src/tasks/` → añadido.

## Ronda 5 (enmienda 3, un revisor `sonnet`)

- **Aceptado** — Menor: el aviso repite el plan como se tecleó, y desde una subcarpeta el hook no lo halla → el aviso da el plan por ruta absoluta
- **Aceptado** — Menor: el aviso no nombra `progress.md` → nombra la ruta del ledger

## Ronda 6 (enmienda 4, un revisor `sonnet`)

- **Aceptado** — Menor: la primera llamada, la que teclea el agente, no queda protegida → dicho en la decisión 26
- **Aceptado** — Menor: una ruta con cualquiera de las cinco comillas cierra la cadena → dicho en la decisión 26
- **Aceptado** — Menor: la orden de cierre de un texto que empieza por `-` sale con 2 → la orden lleva `--`, con test
- **Aceptado** — Menor: Git Bash convierte lo que parece una ruta POSIX → dicho en «Límites»
