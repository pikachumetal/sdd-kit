---
id: 20261201-145226-feature-0014-notice-room
feature: 0014
title: Párrafo de conserjería en la plantilla de aviso
mode: lite
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Párrafo de conserjería en la plantilla de aviso

🦆 El aviso de sala que se envía a quien reserva pasa a terminar con los datos de conserjería y las normas al salir. Por ejemplo, tras `Aviso de sala: Norte el lun.` aparece «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00…». Para que cuele, el tope de palabras de `docs/plantillas/` sube de 60 a 114.

Validación: agente — es texto de una plantilla y un tope de un test; lo mide `node --test`, y nadie vería en una sesión nada que el test no compruebe.

## Capacidades

- Ninguna, porque docs: es el texto de una plantilla y el tope de un test, sin comportamiento de la CLI.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (modo lite) — señales: ninguna de la tabla (sin capacidad, contrato, `MODIFIED`, datos ni dependencia; área leída entera) · tamaño: ~10 líneas en 2 ficheros
- Único (sonnet): si el tope 114 del «Topes de palabras» cuadra con las 94 palabras medidas y si el test de `aviso.md` de «Dónde se prueba» falla sin el párrafo (señal: tope de test)
- Mínimo razonable: este mismo — con un solo revisor no queda lente que dejar sin cubrir.

- Política de modelos (`delegate`): revisor de la spec: uno, sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high · sin otros despachos en paralelo.

1. Modo `lite`: una sola task, sin plan aparte — es el tamaño del cambio.
2. Id `0014`, el de la rama `feature/0014-notice-room`: no hay fila en el roadmap y el CLI `sdd` no está en este equipo, así que no he podido reservarlo con `sdd id claim`. Queda **pendiente** comprobar que no choca con otro clon.
3. El párrafo va **después de una línea en blanco**, tras `Aviso de sala: {sala} el {dia}.`, y la primera línea queda intacta (con `{sala}` y `{dia}`).
4. El tope sube de 60 a **114**: lo medido tras el cambio (94) más 20 de margen (cifra mía, la que da la plantilla de spec para topes). Es mi propuesta: el dev-lead dijo «se puede subir lo que haga falta, con su margen», no la cifra.
5. El título del test pasa a decir 114 («… su tope de 114 palabras»), para que no mienta.
6. `recibo.md` no se toca.
7. Validación `agente` (arriba), por ser solo documento y tope de test.
8. Estimación: 0,5 h de implementación, confianza alta.

### Hallazgos de la review

1. **Rechazado** — «el total es 93, no 94» → medido con el `split(/\s+/).filter(Boolean)` del test: aviso 6 + recibo 46 + párrafo 42 = 94; el margen y las cifras de B y C se mantienen.
2. **Aceptado** — el test no fijaba el salto de línea → «Dónde se prueba» exige línea en blanco y `trimEnd()`.
3. **Aceptado** — el test del tope pasa sin el párrafo → el test nuevo se escribe antes y se ve fallar.
4. **Aceptado** — «20 es el mínimo de la plantilla» → reformulado en la decisión 4.
5. **Rechazado** — una sola copia literal → la fuente es «Decisiones tomadas con el dev-lead»; el 🦆 abrevia a propósito. Las extensiones y el horario son datos del dev-lead.
6. **Aceptado** — ningún código lee la plantilla → dicho en «No entra».
7. **Rechazado** — comprobar el id antes de aprobar → ya es una decisión «pendiente» en ✋ (la 2), que el dev-lead ve al aprobar.
8. **Aceptado** — `CHANGELOG.md` → en «No entra» (lo escribe el corte de `sdd-end-release`).
9. **Rechazado** — el lint no es un contrato nuevo: `operations.md` lo pone en el gate de cierre y de merge.

### Decisiones tomadas con el dev-lead

- Texto del párrafo, al final de `docs/plantillas/aviso.md` — «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»
- Subir el tope de `docs/plantillas` en vez de recortar `recibo.md` o el párrafo — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Intent

Hoy `docs/plantillas/aviso.md` solo dice `Aviso de sala: {sala} el {dia}.`: quien reserva no sabe a quién llamar ni qué dejar recogido. Se quiere que el aviso lleve al final el párrafo de conserjería decidido con el dev-lead. Éxito: `aviso.md` termina con ese párrafo, literal, y `node --test && node scripts/lint.mjs` pasa en verde. Anti-goal: que el párrafo entre dejando el test de palabras en rojo, o que se arregle recortando el texto decidido.

## Scope

- Entra: añadir el párrafo literal al final de `docs/plantillas/aviso.md`; subir a 114 el tope de `test/words.test.js` y su título.
- No entra: tocar `recibo.md`, `{sala}`/`{dia}`, `src/app.js` (ningún código lee `docs/plantillas`: el cambio es solo texto) o `CHANGELOG.md` (lo escribe el corte de la release); reescribir el párrafo; más plantillas.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `su tope de 60 palabras` y `<= 60` | `test/words.test.js:5` (título) y `:7` (aserción) | decisión 4 y 5 |
| `Aviso de sala: {sala} el {dia}.` (deja de ser todo el fichero) | `docs/plantillas/aviso.md:1` | Scope y decisión 3 |

- Filas que implementa: nada: comprobado con `grep -rn "60\|plantillas"` sobre el repo (solo `test/words.test.js` nombra el tope; `ROADMAP.md` no tiene fila de esta feature).

## Approach

- A. Subir el tope del test — una cifra y un título; el contenido decidido queda íntegro.
- B. Recortar `recibo.md` — habría que quitar unas 38 palabras de un fichero que nadie pidió tocar, y aun así no hay garantía de cuánto margen deja.
- C. Acortar el párrafo — para caber harían falta 8 palabras: pierde el contenido decidido.
- Elegido: A — lo eligió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Dónde se prueba

- Texto de `aviso.md`: un test nuevo en `test/words.test.js` (que ya lee `docs/plantillas`), **escrito antes y visto fallar sin el párrafo** (constitution §2), comprueba que `aviso.md` empieza por `Aviso de sala: {sala} el {dia}.`, que entre esa línea y el párrafo hay una línea en blanco (`\n\n`) y que `trimEnd()` del fichero termina con el párrafo literal.
- Tope de palabras: el test existente de `test/words.test.js`, ahora con 114.
- Gate: `node --test && node scripts/lint.mjs`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta: la spec no toca capacidades.

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,5h
- Estimación de implementación: 0,5h
- Base de la estimación: dos ficheros y un test; sin incertidumbres
- Confianza: alta

## Topes de palabras

Medido a mano (`wc -w` por fichero; el test cuenta con `split(/\s+/)`): `sdd spec words` no está disponible en este equipo, así que la fila queda **sin medir con el comando** y va a ✋ (decisión 4).

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` | 52 hoy / 60 · 94 con lo previsto | 114 − 94 = 20 | 114 (94 medidas + 20; `wc -w` a mano, sin `sdd spec words`) |

## Enmiendas

- Ninguna.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
