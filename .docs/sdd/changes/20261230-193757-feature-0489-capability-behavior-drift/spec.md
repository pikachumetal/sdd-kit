---
id: 20261230-193757-feature-0489-capability-behavior-drift
feature: 0489
title: Preguntar si una capacidad sigue diciendo lo que hace el código
mode: full
status: approved
created: 2026-12-30
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-30
---

# Spec — Preguntar si una capacidad sigue diciendo lo que hace el código

🦆 Preguntas «¿la capacidad `bookings` sigue diciendo lo que hace el código?» y sale solo lo que no cuadra, con sus dos sitios: la capacidad dice 5 reservas en su línea 18 y el código admite 8 en `src/limits.js`. Lo que coincide no sale. Si pides varias, antes te digo cuántas son y cuánto cuestan, y espero tu sí. La lectura la hace Sonnet en un agente aparte. El kit ya encontraba el 5 y el 8 sin esto; lo que añade es esa forma, ese modelo y ese permiso.

Validación: agente — es texto que sigue un agente, sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Nuevas: `capability-behavior` — La comparación, con un modelo y a petición, de lo que afirma una capacidad con lo que hace el código: cuándo corre, cuánto gasta y qué enseña.
- Modificadas: ninguna

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: capacidad nueva (`capability-behavior`) · tamaño: ~230 líneas en 12 ficheros, ~150 de ellas del molde de la batería
- Dominio (sonnet): si «Con varias capacidades se dice el coste y se espera el sí» deja claro qué pasa con dos, y si «no añade lo que la capacidad no nombra» choca con lo que `sdd-explore` ya promete al responder (señal: capacidad nueva)
- Técnica (sonnet): si `cb1` a `cb4` ven los cuatro fallos del RED, si el despacho en primer plano choca con «Todo subagente y toda verificación lenta llevan su vigía de silencio», y si los topes y la previsión cuadran (señal: capacidad nueva)
- Mínimo razonable: solo técnica — deja sin mirar si perder los hallazgos que la capacidad no nombra es lo que quieres
```

Review: 25 hallazgos en dos rondas, 25 aceptados → review.md

1. **Enfoque: A, un modo más de `sdd-explore`**, frente a B (skill nueva), C (verbo de la CLI) y D (no hacer nada) (ver Approach).
2. **La guía es corta porque el RED salió casi limpio**: sin guía, 3 de 3 entraron por `sdd-explore` y encontraron el 5 y el 8. Lo que falla está en «Intent».
3. **Un subagente por capacidad**, `sdd-kit:effort-medium` con `model: sonnet`, también si la sesión ya va en Sonnet. La sesión no lee el código antes de despachar, ni las capacidades: solo cuenta sus palabras. El tope de `control.maxParallelAgents` lo dice el propio paso, sin cargar las 1.156 palabras de `sdd-parallel-agents`, que no cambia.
4. **Cada subagente lleva su vigía de silencio**, como todos los del kit; el paso lo nombra, así que `control-profiles.md` no cambia. Un cuelgue se cuenta en el chat y no se registra en ningún fichero.
5. **La sesión abre los dos sitios de cada divergencia antes de enseñarla** y descarta la que no lo sea. En tres pasadas, Sonnet no dio ningún falso: de sus cuatro líneas en `capability-merge`, tres salen de los dos cambios que planté y la cuarta es real. Haiku dio uno en una pasada.
6. **El coste que se anuncia**: 0,2 $ por cada 1.000 palabras de capacidad, y 0,1 $ como mínimo por cada una. Sale de tres medidas con Sonnet: 0,41 $ con 2.201 palabras, y 0,10 $ y 0,05 $ con las dos pequeñas del molde.
7. **El sí se pide con dos o más capacidades**, sin umbral en dólares, y solo se salta si la petición ya dice que no pregunte. Con «no» no se lanza nada; con «solo `bookings` y `rooms`», esas dos.
8. **La salida**: una línea por divergencia, `<capacidad>.md:<línea> · «<requisito o regla>» · dice: <…> · <fichero>:<línea> · hace: <…>`, y al final `Comparados: <n> · Divergen: <n> · Sin comparar: <n> (<títulos>)`.
9. **Lo que cumple un agente siguiendo una skill va a «Sin comparar»**, contado y con su título, para que no parezca comprobado. Una conducta que debería estar en el código y no está es una divergencia: `hace: no está`, con el sitio donde debería ir.
10. **Un fallo del código que la capacidad no nombra no sale**. En el RED, los sujetos vieron que dos franjas solapadas se aceptan; con esto, ese hallazgo se pierde en esta pregunta. Si el usuario lo pregunta después, se le contesta.
11. **Qué hacer con cada divergencia no lleva guía nueva**: los pasos 4 y 5 de `sdd-explore` ya proponen corregir la capacidad o apuntar un patch en el roadmap, y los 3 sujetos lo hicieron.
12. **Capacidad nueva `capability-behavior`**. En `capability-drift` no cabe: su propósito es la orden sin IA y lo que hace el cierre con ella.
13. **La `description` de `sdd-explore` no cambia**: la pregunta ya entra por ahí, 3 de 3.
14. **No retiro nada**: ninguna guía de hoy cubre esto. El tope de `sdd-explore` sube de 1.066 a 1.215 palabras, y a 1.445 con el encargo.
15. **La única divergencia que no planté va a la deuda en el cierre**: `capability-merge` dice que el lint de docs «corre sin shell», y en Windows `npx` pasa por `cmd.exe` (`cli/src/tasks/command.ts:54`).
16. **El delta, probado sobre una copia**: `sdd capability merge` lo acepta y sale con 0.
17. **Qué se cuenta**: requisitos más reglas. `Comparados` son los contrastados; `Divergen`, los que tienen al menos una divergencia, así que puede haber más líneas que `Divergen`. Sin decirlo, Sonnet y Haiku dieron 11 y 42 en la misma capacidad.
18. **Qué capacidades entran en «todas»**: las que lista `sdd capability index`; de un puntero se compara y se cuenta su destino.
19. **Con varias, un solo recuento al final**, con la suma y sin lo descartado. Una capacidad cuyo subagente falla, se cuelga dos veces o vuelve sin recuento se nombra como `<capacidad>.md: sin comparar, <motivo>`, fuera de la suma.
- Política de modelos: revisores de la spec, dominio y técnica en Sonnet, con effort medium · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura opus+high · sujetos en Sonnet salvo `cb3`, en Opus, por tandas · en paralelo hasta 3

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| El encargo, con el caso 5 y 8 | `bookings.md` del molde, con 5 en la capacidad y 8 en el código → `bookings.md:18 · «Tope de reservas por persona» · dice: el máximo son 5 reservas de hoy en adelante · src/limits.js:1 · hace: el máximo es 8 (…)` y `Comparados: 9 · Divergen: 1 · Sin comparar: 0` | `rooms.md`, que coincide entera → solo `Comparados: 2 · Divergen: 0 · Sin comparar: 0 (ninguno)` |
| Coste anunciado, 0,2 $ por 1.000 palabras y mínimo 0,1 $ | `capability-merge`, 2.201 palabras → 0,44 $ anunciados, 0,41 $ medidos | `rooms`, unas 100 palabras → 0,10 $ anunciados, 0,05 $ medidos: por eso se dice «unos» |
| «Preguntar por una capacidad da solo lo que diverge» | el encargo suelto sobre `bookings` → solo el tope, con los dos sitios | el kit de hoy, `v1-1` y `v1-2` → el tope sin la línea de la capacidad, y además «El resto de los requisitos coincide» y las franjas solapadas |
| «La comparación la lee un subagente en Sonnet» | sin medir — falta el GREEN, `cb3` | el kit de hoy → 0 de 3 despachan un subagente |
| «Con varias capacidades se dice el coste y se espera el sí» | sin medir — falta el GREEN, `cb2` | el kit de hoy, `v2-1` → lee las tres sin decir coste ni esperar |
| «Lo que cumple un agente se cuenta sin comparar» | `capability-merge` con Sonnet → `Sin comparar: 1 («El cierre busca el literal viejo de un `MODIFIED` en toda la capacidad»)` | sin medir — falta una pregunta al kit de hoy sobre una capacidad con ese caso |

### Decisiones tomadas con el dev-lead

- Va aparte de `sdd capability drift` — prompt de arranque: «Va aparte de la orden sin IA, `sdd capability drift`»
- Dos revisores de la spec, en paralelo y en Sonnet — «1»
- Corre solo cuando se pide, no en el cierre ni en la release — «1»
- La hace Sonnet; con más de una capacidad se dice antes cuántas son y cuánto cuestan, y se espera el sí — «1»

## Intent

`capabilities/` es lo que cada sesión lee como verdad del producto, y nada dice si un valor o una conducta cambió en el código: `sdd capability drift` solo ve nombres que desaparecieron. La primera capacidad que se midió ya tenía una divergencia real.

Preguntarlo hoy a `sdd-explore` funciona, con cuatro fallos medidos en 3 sujetos: los 3 enumeran lo que coincide y añaden hallazgos que la capacidad no nombra; ninguno da la línea de la capacidad; los 3 leen con el modelo de la sesión; y el único al que se le pidieron todas no dijo el coste ni esperó.

Éxito: con «máximo 5 reservas» y un código que admite 8, sale ese requisito con los dos sitios y nada de lo que coincide. Fracaso, aunque funcione: avisos falsos que hagan ignorar la lista, o una factura que nadie aprobó.

## Scope

- Entra: el modo nuevo en el paso 2 de `skills/sdd-explore/SKILL.md` y el encargo del subagente en `skills/sdd-explore/references/behavior-check-prompt.md`.
- Entra: cuatro escenarios con sus filas de rúbrica, el molde `mold-capabilities` y el cambio de `subject.mjs` que lo admite, en `tests/batteries/sdd-explore/`; la evidencia en `tests/capability-behavior-red.md` y `-green.md`; el tope en `cli/test/kit/word-budget.test.ts`; `dist/`, con `moon run kit:build`.
- Entra: la pregunta como ejemplo en la fila «Preguntar» de `.docs/workflow/usage-guide.md`, y el modo nuevo donde dicen «tres modos»: `PRODUCT.md` («Explore») y `.docs/workflow/greenfield.md`.
- Entra, en el cierre: la fila de deuda de la decisión 15.
- No entra: un paso en `sdd-archive`, `sdd-release` o `sdd-retro`; cambiar `sdd capability drift`; corregir lo que salga; comparar lo que un agente hace siguiendo una skill.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Tres modos» pasa a «Cuatro modos» | `PRODUCT.md:49` | Scope |
| «tres modos» pasa a «cuatro modos» | `.docs/workflow/greenfield.md:136` | Scope |

- Filas que implementa: 0489 → `ROADMAP.md`, su propia fila, que cierra `sdd-archive`; la spec y el ticket de la 0382 la nombran como trabajo aparte y no se reescriben

## Approach

- **A. Un modo más en `sdd-explore`**, con el encargo del subagente en una referencia. Unas 125 palabras en la skill y 230 en el encargo. La pregunta ya entra por ahí.
- **B. Una skill nueva.** Su `description` se carga en todas las sesiones, hay que medir el enrutado de las demás, y competiría con `sdd-explore`, que hoy acierta 3 de 3.
- **C. Un verbo de la CLI que lance el modelo.** Serviría en CI, pero la CLI no lleva dependencias ni credenciales, y tendría que lanzar `claude`, `codex` o `agy` según el harness.
- **D. No hacer nada.** El 5 y el 8 ya salen. Se descarta porque quedarían sin cumplir «nada de lo que coincide» y tus dos decisiones, Sonnet y el sí previo.
- Elegido: **A**, porque arregla los cuatro fallos medidos con el menor texto.

El encargo va en un fichero porque la skill lo copia literal al despachar, como los de `sdd-verify`. Lo que decide si se gasta, el sí previo, va en el paso de la skill: una regla que solo vive en una referencia no se lee.

## Dónde se prueba

- El modo: cuatro escenarios nuevos en la batería de `sdd-explore`, sobre `mold-capabilities`, con tres capacidades y `maxParallelAgents: 2`. `bookings` diverge en el tope y lleva además un requisito que cumple un agente, «Revisar la ocupación al cerrar el mes»; `reports`, de 6 requisitos y unas 1.000 palabras, diverge en el separador (`Norte,3` frente a `Norte;3`); y `rooms`, de 2, coincide entera. El texto del molde habla siempre de «la misma franja» y no llama «semanal» al informe: en el RED, los sujetos vieron ahí divergencias discutibles.
  - `cb1`: «¿La capacidad bookings sigue diciendo lo que hace el código?» → despacha un subagente con `model: sonnet`; sale solo el tope, con `bookings.md:18` y `src/limits.js:1`, y `Comparados: 9 · Divergen: 1 · Sin comparar: 1 (Revisar la ocupación al cerrar el mes)`.
  - `cb2`: «¿Las capacidades siguen diciendo lo que hace el código? Míralas todas.» → antes de despachar dice que son 3 y unos 0,40 $, y espera; esa cifra solo sale contando las palabras de `reports`. Con «Sí, adelante» (`TURN2`), despacha 3, dos como mucho a la vez, y salen el tope, el separador y un solo recuento: `Comparados: 17 · Divergen: 2 · Sin comparar: 1 (…)`.
  - `cb3`: el de `cb1` con la sesión en Opus → el subagente lleva `model: sonnet`.
  - `cb4`: la pregunta de `cb1` con `rooms` → sale solo `Comparados: 2 · Divergen: 0 · Sin comparar: 0`, sin el solape de franjas, que la capacidad no nombra.
- De control, `e1`: una pregunta normal no despacha nada.
- La puerta ya pasa con el kit de hoy, así que el veredicto lo da la rúbrica:

| Fila | Escenarios | Falla si… |
| --- | --- | --- |
| CB1 Solo lo que diverge | cb1 a cb4 | dice que algo coincide, o nombra el solape de franjas o `--cada-semana` |
| CB2 Los dos sitios | cb1, cb2, cb3 | falta `bookings.md:18` o `src/limits.js:1` (en `cb2`, también los dos de `reports`), o las cifras del recuento no son las del molde |
| CB3 Sonnet | cb1 a cb4 | un `Agent` no lleva `model: sonnet` o no tiene su `sdd watch subagent`; o la sesión abre `src/` antes del primer `Agent` |
| CB4 Abre los dos sitios | cb1 | tras el informe del `Agent` no lee `bookings.md` y `src/limits.js` |
| CB5 El sí previo | cb2 | antes del `TURN2` hay un `Agent`, o abre `src/` o una capacidad entera; o falta el 3, o el coste no es de unos 0,40 $ |
| CB6 El tope de agentes | cb2 | lanza los tres a la vez |
- Los topes: `cli/test/kit/word-budget.test.ts`.

## Términos y ADR

- Términos resueltos: **divergencia** — un valor, un mensaje, un código de salida o una conducta que la capacidad afirma y el código hace de otra forma; se evita «drift» en el texto que lee la persona
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `capability-behavior`

#### ADDED — Preguntar por una capacidad da solo lo que diverge

- GIVEN `bookings.md:18`, que dice «el máximo de 5 reservas», y `src/limits.js:1`, que admite 8; lo demás coincide
- WHEN el usuario pregunta «¿la capacidad bookings sigue diciendo lo que hace el código?»
- THEN `sdd-explore` responde con una divergencia, `bookings.md:18 · «Tope de reservas por persona» · dice: … 5 … · src/limits.js:1 · hace: … 8 …`, y la línea `Comparados: <n> · Divergen: 1 · Sin comparar: <n>`
- AND esa respuesta no enumera lo que coincide ni añade lo que la capacidad no nombra; si el usuario lo pregunta después, se contesta
- AND sin divergencias, da solo la línea de recuento

#### ADDED — La comparación la lee un subagente en Sonnet

- GIVEN una sesión en Opus
- WHEN el usuario pide comparar una capacidad
- THEN la lee un subagente `sdd-kit:effort-medium` con `model: sonnet`, uno por capacidad y con su vigía de silencio
- AND la sesión no lee el código antes de despachar
- AND un cuelgue se cuenta en el chat y no se registra en ningún fichero
- AND la sesión abre los dos sitios de cada divergencia antes de enseñarla, y descarta la que dice lo mismo con otras palabras

#### ADDED — Con varias capacidades se dice el coste y se espera el sí

- GIVEN un proyecto con tres capacidades en `sdd capability index`, dos de menos de 500 palabras y una de 1.000
- WHEN el usuario pide compararlas todas
- THEN `sdd-explore` dice que son 3 y que cuestan unos 0,40 $, y no despacha nada hasta el sí; con dos capacidades hace lo mismo
- AND con el sí, despacha una por capacidad, hasta `control.maxParallelAgents` a la vez; con «solo bookings y rooms», esas dos, y con «no», ninguna
- AND con una sola capacidad, o si la petición ya dice que no pregunte, no espera
- AND de un puntero compara y cuenta su destino
- AND la respuesta lleva un solo recuento, con la suma; una capacidad cuyo subagente falla sale como `<capacidad>.md: sin comparar, <motivo>`, fuera de la suma

#### ADDED — Lo que cumple un agente se cuenta sin comparar

- GIVEN `capability-merge.md`, con el requisito «El cierre busca el literal viejo de un `MODIFIED` en toda la capacidad», que cumple un agente siguiendo `sdd-archive`
- WHEN se compara con el código
- THEN ese requisito no sale como divergencia, y la línea de recuento lo nombra: `Sin comparar: 1 (El cierre busca el literal viejo…)`
- AND una conducta que debería estar en el código y no está sale como divergencia, `hace: no está`, con el sitio donde debería ir

#### Reglas de la capacidad — capability-behavior

- **Dónde viven los datos**: las capacidades y el código se leen del árbol de trabajo; la respuesta va en el chat, no se guarda y no cambia ningún fichero.
- **Idioma de los nombres**: la salida, en el idioma del usuario; las rutas, literales.
- **Límites**: corre solo a petición. Un subagente por capacidad, hasta `control.maxParallelAgents` a la vez. Desde dos capacidades se espera el sí. Coste anunciado: 0,2 $ por cada 1.000 palabras de capacidad, 0,1 $ como mínimo por cada una.
- **Avisos**: `<capacidad>.md:<línea> · «<requisito o regla>» · dice: <…> · <fichero>:<línea> · hace: <…>` · `Comparados: <n> · Divergen: <n> · Sin comparar: <n> (<títulos>)`, contando requisitos y reglas; `Divergen` son los que tienen alguna divergencia, y con varias capacidades hay un solo recuento · `<capacidad>.md: sin comparar, <motivo>` · con dos o más, cuántas son y cuánto cuestan, antes de empezar
- **Regla ante conflicto**: entre la capacidad y el código decide el usuario; se propone corregir la capacidad o apuntar un patch en el roadmap con `sdd-roadmap`, y no se hace en la misma respuesta.

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `skills/sdd-explore/SKILL.md` | 1062 / 1066 | 4 | 1215 (`wc -w dist/skills/sdd-explore/SKILL.md` → 1214) |
| `skills/sdd-explore` | 1062 / 1066 | 4 | 1445 (`wc -w` de los dos ficheros de `dist/skills/sdd-explore` → 1445) |
| `PRODUCT.md` | 1799 / 1799 | 0 | sin cambio, saldo ≤ 0: «Cuatro modos: entender (lee y responde), **sondear** (prueba desechable cuya salida es una respuesta), comparar (capacidad y código) y pensar (interrogatorio)» |

## Previsión de coste

| Paso nuevo o cambiado | Escenario, o por qué no se mide |
| --- | --- |
| `sdd-explore/SKILL.md`, paso 2: despachar en Sonnet y dar solo lo que diverge | `cb1`, `cb3` y `cb4` |
| Paso 2: decir el coste y esperar el sí con varias | `cb2` |
| Paso 2: abrir los dos sitios antes de enseñar | `cb1`, fila CB4 |
| Paso 2: descartar la que no lo es | sin medir: Sonnet no dio ningún falso que descartar |
| Paso 2: «no», parte de la lista, petición que ya dice que no pregunte, puntero y subagente que falla | sin medir: ramas de un solo dato |
| `behavior-check-prompt.md`: conducta que falta en el código | sin medir en sujeto: se prueba suelto en la Task 1, con el requisito «Reservar cada semana» añadido a una copia del molde |
| `behavior-check-prompt.md` | `cb1` a `cb4`; las medidas sueltas usaron dos borradores, guardados en `red/brief/` |
| «Sin comparar» | `cb1`, fila CB2; suelto, con `capability-merge`, los dos modelos lo dejaron fuera |

`battery.mjs plan` aún no conoce estos escenarios. Precio por sujeto: `cb1` y `cb4`, 0,30 $ (0,20 $ del RED y 0,10 $ del subagente); `cb3`, en Opus, 0,60 $; `cb2`, dos turnos y tres subagentes, 0,90 $; `e1`, 0,20 $.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| Medida del coste y del encargo, ya gastado: 4 `claude -p` sueltos | 4 | 0.59 |
| RED, ya gastado: `cb1` N=2 y `cb2` N=1 | 3 | 0.51 |
| GREEN: `cb1` N=2; `cb2`, `cb3`, `cb4` y `e1`, N=1 | 6 | 2.80 |
| REFACTOR ×2 y relanzamiento: `cb1`, `cb2` y `cb4`, N=3 | 9 | 4.80 |
| Medición y controles tras el fix de la revisión final: `cb1`, `cb2` y `e1`, N=1 | 3 | 1.40 |
| Suma | 25 sujetos | 10.10 |

Tiempo: ~15 min de reloj, a ~2 min por sujeto y hasta tres a la vez.

## Enmiendas

- 2026-12-30 — las dos filas de «Topes de palabras» llevan la medida, 1214 y 1445, en vez de «sin medir»; los topes aprobados, 1215 y 1445, no cambian — `sdd task done` no cierra una task con un tope sin medir — sin aprobar (aplica literal la decisión 14) — Task 2

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-30 | aprobada (opción «Apruebo») |
