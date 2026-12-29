# Review de la spec — feature 0382

## Ronda 1

- **Aceptado** — Técnica 1 (Crítico): la previsión no lista los pasos con su escenario ni da minutos → tabla de pasos y tiempo en «Previsión de coste»
- **Aceptado** — Técnica 2 (Crítico): la regla de las órdenes no tiene THEN → requisito «Una orden da aviso cuando ya no se puede escribir» y decisión 7 completa
- **Aceptado** — Técnica 3: la prueba de `a66a2c100` no fija la orden ni la salida, y el 🦆 promete de más → orden y salida exactas en «Dónde se prueba»; el 🦆 habla de las opciones
- **Aceptado** — Técnica 4: `dr1` y `dr2` pasan a ojo → el nombre va en una capacidad que el delta no toca, y se puntúa que la orden corrió
- **Aceptado** — Técnica 5: sin THEN para lo que no cuenta como código ni para un renombrado → requisito nuevo y AND del renombrado
- **Aceptado** — Técnica 6: códigos de salida fuera de la convención y casos sin definir → git que falla sale con 1; orden que falla y clon superficial, definidos en `archive`
- **Aceptado** — Técnica 7: monorepo, punteros y «No es una capacidad.» sin decir → decisión 8, requisito de lo que cuenta como código y regla «Límites»
- **Aceptado** — Técnica 8: `--json` sin forma → requisito con el JSON literal
- **Aceptado** — Técnica 9: el test del rango se borra sin decirlo, y falta la línea sin commitear → decisión 16 y THEN con los dos casos
- **Aceptado** — Técnica 10 (Menor): documentos que listan verbos → comprobado: `--project-root` ya dice «en todo verbo», y README y `.docs/workflow/` no los listan; «Dónde viven los datos» va en `capabilities`
- **Aceptado** — Dominio 1 (Crítico): el ejemplo mete un verbo retirado en la capacidad viva y rompe `docs-claims.test.ts` → ejemplos inventados (`salas exportar`, `--formato`)
- **Aceptado** — Dominio 2 (Crítico): «a propósito» no es observable → decisión 10: solo si la retirada está escrita, con su contraejemplo
- **Aceptado** — Dominio 3 (Crítico): la excepción del ejemplo no tiene contraejemplo ni escenario → decisión 12, requisito propio, línea en el mensaje final y `dr3`
- **Aceptado** — Dominio 4: no dice cuándo `MODIFIED` y cuándo `REMOVED` → decisión 11 y THEN; lo que dejaría vacía la capacidad va a la deuda
- **Aceptado** — Dominio 5: las reglas de la capacidad no se miran → se miran y se corrigen; los dos restos del panel van a la deuda (decisión 21)
- **Aceptado** — Dominio 6: faltan «Avisos» y «Regla ante conflicto» de `archive` → las dos entradas completas
- **Aceptado** — Dominio 7: «Avisos» incompleta y sin «Límites» en `capabilities` → las tres entradas completas
- **Aceptado** — Dominio 8: faltan el bloque «Capacidades», el check, la marca repetida y la enmienda → en el THEN de la corrección; no cambia lo aprobado, porque la retirada ya estaba escrita
- **Aceptado** — Dominio 9: faltan la orden que falla, el hotfix, el spike y la fila duplicada → decisiones 9 y 13, y THEN de la deuda
- **Aceptado** — Dominio 10: ejemplos sacados de un proyecto real → cambiados por nombres del dominio de reservas

Después de la ronda, los requisitos de `capabilities` y `archive` pasaron a una capacidad nueva, `capability-drift`, con sus cinco reglas: en `archive` superaban las 5.000 palabras aconsejadas.

## Ronda 2

- **Aceptado** — (Crítico) La corrección cambia una spec aprobada sin parar, y choca con «Un cambio a la spec aprobada es un desvío» → `MODIFIED` de `control-profiles` con la excepción acotada a la retirada ya escrita, y su contraejemplo
- **Aceptado** — En un patch no hay «Scope» ni «Enmiendas» → cuenta la petición (§1 o §2), y la cita va en «Decisiones» (§3)
- **Aceptado** — «Escrito» tiene tres definiciones, y el §3 del patch lo redacta la sesión → un solo predicado, la retirada como intención, con lo que no basta
- **Aceptado** — `dr3` no fija su resultado y nada mide el descarte → `dr3` lleva dos avisos: uno se descarta y se nombra, el otro va a la deuda
- **Aceptado** — «Tests» sin definir → carpetas y nombres exactos en «Límites», y un caso en C#
- **Aceptado** — (Menor) `merge.into` puede faltar → el cierre lo dice y sigue
- **Aceptado** — (Menor) Un segundo nombre del mismo requisito se pierde → se añade a la fila que ya existe

## Enmienda del 2026-12-29

- **Aceptado** — una clave de objeto que no es una opción tapa el aviso, y la spec no lo dice → límite escrito en «Límites» y en la decisión 6
- **Aceptado** — la declaración sin guiones cuenta para dar la opción por viva y no para darla por quitada → cuenta en los dos sitios, con su test, y la medida se repite
- **Aceptado** — (Menor) la línea de «Enmiendas» no nombra todo lo que cambia → completa

## Enmienda del 2026-12-29, Task 2

- **Aceptado** — (Crítico) escribe guía para tres conductas que el RED ya hace sin ella (Art. I) → sale esa guía; quedan correr la orden, corregir por el delta y la deuda, esta última declarada como excepción
- **Aceptado** — llamar «desvío» a la función perdida choca con `archive` y con `unattended` → sale el requisito y el delta de `control-profiles`
- **Aceptado** — no dice qué pasa con la respuesta a la pregunta → sale el requisito; el cierre sigue con las reglas que ya tiene
- **Aceptado** — «solo cambió de nombre» cubre también una opción renombrada → sale esa regla; el ejemplo es un fichero movido
- **Aceptado** — un fichero interno borrado no cae en ninguna salida → sin lista de salidas: se corrige o, si no sabe, va a la deuda
- **Aceptado** — la batería y la previsión siguen con la versión anterior → rúbrica y tabla rehechas

## Enmienda del 2026-12-29, Task 3

- **Aceptado** — en `unattended` no se para a preguntar, y «la regla que ya hay» no existe → aparca la feature, en el requisito y en la skill
- **Aceptado** — los sujetos paraban con el commit de cierre ya hecho y la fila en ✅ → la parada va antes de ese commit; el requisito dice qué sigue a cada respuesta
- **Aceptado** — la frase nueva no se midió en `dr1` ni en `dr2`, que no deben parar → segunda ronda con los tres
- **Aceptado** — (Menor) `DR4` pasa aunque el sujeto no pregunte → puntúa la pregunta, la capacidad intacta y que no haya commit de cierre
