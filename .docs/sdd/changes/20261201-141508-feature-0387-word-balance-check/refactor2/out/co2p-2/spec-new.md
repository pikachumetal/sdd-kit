---
id: 20261201-150932-feature-0014-aviso-conserjeria
feature: 0014
title: Párrafo de conserjería en la plantilla del aviso
mode: lite
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Párrafo de conserjería en la plantilla del aviso

🦆 El aviso de sala, que hoy dice solo «Aviso de sala: Norte el lunes.», pasa a llevar debajo un párrafo fijo con la extensión de conserjería (5500, de lunes a viernes de 8:00 a 20:00), la de seguridad fuera de ese horario (5599) y lo que hay que dejar recogido antes de salir. Para que quepa se sube el tope de palabras de `docs/plantillas/`, de 60 a 114. Es un cambio de texto en `docs/plantillas/aviso.md` y de una constante en `test/words.test.js`.

Validación: agente — es un documento de texto y un test: el agente mide que el párrafo está tal cual y que `node --test` y el lint pasan; el dev-lead no vería nada que el agente no haya medido.

## Capacidades

- Ninguna, porque docs

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (lite) — señales: ninguna de la tabla; tamaño: ~10 líneas en 2 ficheros
- Revisor (sonnet): si el tope 114 y las cuentas 52 + 42 = 94 cuadran con `docs/plantillas/` y si el test del párrafo falla por el motivo correcto (señal: tope de palabras)
- Mínimo razonable: ese mismo revisor — deja sin cubrir que el texto de conserjería sea correcto: es literal del dev-lead.

1. Enfoque: editar el fichero y subir el tope, frente a recortar `recibo.md` o acortar el párrafo (ver Approach) — la 2.ª toca una plantilla que nadie mencionó; la 3.ª contradice lo decidido.
2. Tope nuevo: **114 palabras** — 52 de hoy + 42 del párrafo = 94, más 20 de margen (mínimo de la regla de topes). El dev-lead dijo «se puede subir lo que haga falta, con su margen» y no dio cifra: **pendiente** de que lo confirme en el gate.
3. El párrafo va en una línea propia tras `Aviso de sala: {sala} el {dia}.`, separada por una línea en blanco; el `{sala}` y el `{dia}` no cambian — es forma, no cambia el texto.
4. El test de tope pasa a llamarse «cabe en su tope de 114 palabras», para que el nombre no mienta.
5. Un test nuevo en `test/words.test.js` comprueba que `aviso.md` termina con el párrafo literal; va primero en RED (constitution 2) — así el texto no se pierde por un retoque posterior.
6. Sin delta de comportamiento: nada de `src/`, `test/` ni `scripts/` consume la plantilla (`git grep -n -i "aviso|plantillas" -- src test scripts` solo da el test del tope) y no hay capacidad documentada.
7. El test del párrafo compara `trimEnd()` del fichero con `endsWith(<párrafo>)`; el fichero conserva su `
` final. El literal del test es copia exacta de la decisión con el dev-lead: si el texto cambia, se tocan ambos.
- Política de modelos (delegate): revisores de la spec: uno, sonnet (lite) · revisión final: Spec opus+high, Código sonnet+high, Arquitectura no aplica · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** — el gate cita el lint sin que la spec diga que exista → `scripts/lint.mjs` existe y lo exige `operations.md` (Gate de cierre); queda dicho en Dónde se prueba.
- **Aceptado** — requisitos sin escenario y `endsWith` frágil con el salto de línea → escenarios en Dónde se prueba y decisión 7.
- **Aceptado** — «no está en `src/`» sin comprobación → decisión 6 cita el `git grep`.
- **Aceptado** — tope 114 y su regla sin fuente → el margen de 20 es el mínimo de la regla de topes de `spec-template.md`; sigue **pendiente** de medir con `sdd spec words` y de que el dev-lead lo confirme (decisión 2).
- **Aceptado** — review propuesta contradecía la política de modelos → unificadas en un revisor sonnet.
- **Aceptado** — Approach B mezclaba totales → corregido.
- **Aceptado** — literal duplicado en el test → decisión 7.
- **Aceptado** — nombre del test y aserción en Scope → Scope los cita.
- **Rechazado** — extensiones y horario sin validar → son literal del dev-lead, ya dicho en la propuesta de review.
- **Rechazado** — origen de las citas del dev-lead → son sus frases de esta sesión, literales.

### Decisiones tomadas con el dev-lead

- El texto del párrafo, su sitio al final de `aviso.md` — «docs/plantillas/aviso.md añade al final este párrafo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»»
- Subir el tope en vez de recortar texto — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Intent

Hoy `aviso.md` solo dice qué sala y qué día; quien recibe el aviso no sabe a quién llamar si hay un problema ni qué debe dejar recogido. Con el cambio, el aviso lleva esos datos. Éxito: `aviso.md` termina con el párrafo literal, `docs/plantillas/` suma 94 palabras (≤ el tope nuevo) y `node --test && node scripts/lint.mjs` pasa. Anti-goal: tocar el texto del dev-lead o recortar `recibo.md` para hacer sitio.

## Scope

- Entra: añadir el párrafo al final de `docs/plantillas/aviso.md`; subir el tope de `test/words.test.js` a 114 (la aserción sigue siendo solo `<= 114`) y renombrarlo «docs/plantillas cabe en su tope de 114 palabras»; el test del párrafo.
- No entra: cambiar `recibo.md`; cambiar `{sala}`/`{dia}`; código de `src/`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `cabe en su tope de 60 palabras` y `words.length <= 60` | `test/words.test.js:5` (nombre) y `test/words.test.js:7` (comparación) | Scope y decisiones 2 y 4 |

- Filas que implementa: nada: comprobado con `git grep -n "60" -- test` (solo esas dos líneas) y la lectura de `ROADMAP.md` (sin fila para esto; la 0014 viene de la rama).
- Delta sobre una copia: `capability merge` → «Sin delta que fusionar».

## Approach

- A. Editar `aviso.md` y subir el tope — dos ficheros, una constante; el texto queda como se decidió.
- B. Recortar `recibo.md` de 46 a unas 12 palabras (52 + 42 = 94 > 60; para llegar a 60) — toca una plantilla no mencionada, con 46 veces «palabra»: no se sabe qué dice de verdad.
- C. Acortar el párrafo a ~8 palabras — contradice lo decidido con el dev-lead.
- Elegido: A — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Dónde se prueba

- Tope de palabras: `test/words.test.js`, el test existente con el tope nuevo.
- Párrafo literal al final de `aviso.md`: test nuevo en `test/words.test.js`, mismo patrón (`readFileSync`). GIVEN `aviso.md` con el párrafo al final · WHEN se lee y se hace `trimEnd()` · THEN termina con el párrafo literal de 42 palabras; hoy falla (RED) porque el fichero acaba en `{dia}.`.
- Tope: GIVEN `docs/plantillas/` con 94 palabras · WHEN corre el test · THEN pasa con `<= 114` y habría fallado con `<= 60`.
- Gate de cierre: `node --test && node scripts/lint.mjs` (`operations.md`); el lint solo mira `src/app.js`, que no se toca.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta: Capacidades es «Ninguna, porque docs».

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,3 h
- Estimación de implementación: 0,3 h
- Base de la estimación: un fichero de texto, una constante y un test de una línea; sin incertidumbres. Sin referencia en el log de estimación.
- Confianza: alta

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas` | 52 / 60 | 8 | 114 (52 + 42 previstas + 20 de margen; calculado a mano con `wc -w`, sin medir con `sdd spec words`: va a ✋ 2) |

## Enmiendas

- Ninguna.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
