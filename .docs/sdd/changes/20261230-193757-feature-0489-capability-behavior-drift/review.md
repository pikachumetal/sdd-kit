# Review de la spec — feature 0489

## Ronda 1

Dominio y técnica, los dos en Sonnet con effort medium.

### Dominio

1. **Aceptado** — Crítico · despachar sin vigía y en primer plano contradice `silence-watch` → la decisión 4 y el requisito de Sonnet ponen el vigía; además, en este harness un `Agent` corre siempre en segundo plano
2. **Aceptado** — Importante · «varias» sin definir, y falta el permiso previo, el «no» y el recorte → dos o más, con sus tres casos, en la decisión 7 y en el requisito
3. **Aceptado** — Importante · «Límites» y «Avisos» incompletos → umbral, tope de agentes, subagente por capacidad y mensaje de coste
4. **Aceptado** — Importante · qué cuenta como capacidad → las de `sdd capability index`, y el destino de un puntero (decisión 18)
5. **Aceptado** — Importante · un requisito cuyo código no se encuentra no tiene casilla → va a «Sin comparar»
6. **Aceptado** — Importante · «abrir un patch» choca con `routing` → apuntarlo en el roadmap con `sdd-roadmap`
7. **Aceptado** — Menor · unidad de `Comparados` y `Divergen` → decisión 17 y «Avisos»
8. **Aceptado** — Menor · el AND se lee como prohibido contestar después → acotado a esa respuesta

### Técnica

1. **Aceptado** — Crítico · el saldo de `PRODUCT.md` no era ≤ 0 → la frase final, literal, en «Topes de palabras»
2. **Aceptado** — Crítico · despachar sin vigía → como el 1 de dominio
3. **Aceptado en parte** — Importante · Sonnet dio cuatro líneas y la spec solo explica una → las otras tres salen de los dos cambios plantados en la copia; ahora lo dicen las decisiones 5 y 15, y no van a la deuda
4. **Aceptado** — Importante · sin unidad, cualquier cifra pasa → decisión 17, y cifras exactas en `cb1` y `cb4`
5. **Aceptado** — Importante · 0,30 $ sale sin contar palabras, y tres capacidades caben en el tope → `reports` de unas 1.000 palabras, 0,40 $, y `maxParallelAgents: 2`
6. **Aceptado** — Importante · `cb1` a `cb4` sin filas de rúbrica → filas CB1 a CB6
7. **Aceptado** — Importante · abrir los dos sitios pasaba sin la conducta → la fila CB4 pide la lectura tras el informe; el descarte, `sin medir`
8. **Aceptado** — Importante · «Sin comparar» sin escenario → un requisito que cumple un agente en `bookings`, exigido en `cb1`
9. **Aceptado** — Menor · nombre del molde y `subject.mjs` fuera del Scope → `mold-capabilities` y el Scope

## Ronda 2

Un revisor en Sonnet, effort medium, con todos los puntos. Sin Críticos.

1. **Aceptado** — Importante · un requisito cuyo código no aparece iba a «Sin comparar» y es la divergencia más grave → `hace: no está` (decisión 9 y su requisito); corrige el arreglo del 5 de dominio
2. **Aceptado** — Importante · ninguna fila mira el vigía, y el registro de un cuelgue no tiene dónde ir → CB3, y se cuenta en el chat
3. **Aceptado** — Importante · un subagente que falla parecería una capacidad sin divergencias → `sin comparar, <motivo>`, fuera de la suma (decisión 19)
4. **Aceptado** — Importante · `cb2` sin CB1 ni CB2, y sin decir si hay un recuento o varios → uno solo, con cifras exactas
5. **Aceptado** — Importante · la sesión podía leerlo todo antes de pedir el sí → no lee código antes de despachar; CB3 y CB5
6. **Aceptado** — Importante · el solape de franjas y «semanal» son discutibles con el texto del molde → el molde se escribe sin esa duda
7. **Aceptado** — Importante · `sdd-parallel-agents` y `control-profiles.md` no nombran este despacho → el paso lleva el tope y el vigía; ninguno de los dos cambia (decisiones 3 y 4)
8. **Aceptado** — Menor · precio de `cb2` → 0,90 $; las tandas ya lo cubrían y la suma no cambia
