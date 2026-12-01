---
id: 20261201-145912-feature-0014-notice-room
feature: 0014
title: Párrafo de conserjería en la plantilla del aviso
mode: full
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Párrafo de conserjería en la plantilla del aviso

🦆 El aviso de sala, que hoy dice solo «Aviso de sala: Norte el lunes.», pasa a cerrar con un párrafo para quien reserva la sala después: a quién llamar (conserjería, ext. 5500, de L a V de 8:00 a 20:00; fuera de ese horario, seguridad, ext. 5599) y qué dejar recogido antes de salir. Para que quepa, el test que limita `docs/plantillas/` a 60 palabras sube a 114.

Validación: agente — solo cambia un texto copiado literal y un tope de un test; el agente comprueba ambos (que el párrafo está tal cual y que pasa el gate de cierre, `node --test && node scripts/lint.mjs`) y no hay nada que un humano observe y el agente no mida.

## Capacidades

- Ninguna, porque docs.

## ✋ Decisiones que he tomado yo — valida estas

1. Nuevo tope de `docs/plantillas/`: **114 palabras** (hoy 60; el total pasa de 52 a 94) — medido 52, más 42 del párrafo, más 20 de margen. El dev-lead dijo «subir lo que haga falta, con su margen» pero no dio la cifra: el 20 es mío (ningún documento del proyecto fija una regla de margen; es el mínimo que usa el kit para topes de palabras, y el 2 % de 94 no llega a 20).
2. El párrafo va en una línea nueva, tras una línea en blanco, debajo de `Aviso de sala: {sala} el {dia}.` — es como `recibo.md` ya pone una sola línea larga; `{sala}` y `{dia}` no se tocan.
3. El texto va literal, con el punto final y sin cambiar la puntuación ni los acentos de lo que dijo el dev-lead.
4. Un test nuevo, `test/aviso.test.js`, comprueba que `aviso.md` empieza por `Aviso de sala: {sala} el {dia}.` y que, con `trimEnd()`, termina con el párrafo literal (el salto de línea final del fichero no cuenta) — para que el contenido, no solo el tope, quede protegido. No lo pidió nadie.
5. Modo `full` (el carril que se anunció), con un `plan.md` de una sola task: un fichero de documentos, un test existente que cambia y uno nuevo.
6. Validación `agente` (ver arriba) — es texto y un test, y el agente mide ambos; en duda iría `dev-lead`: si prefieres verlo tú, dilo al aprobar.
7. Sin `sdd id claim`: el id 0014 viene del nombre de la rama `feature/0014-notice-room`, y la fila 0014 del roadmap la añade `sdd-archive` al cerrar. La entrada del `CHANGELOG.md` la escribe el corte de `sdd-end-release`, no esta feature.
- Enfoque: subir el tope, frente a recortar el párrafo o recortar `recibo.md` (ver Approach).
- Política de modelos: revisores de la spec: ninguno (una task, texto literal) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no aplica · otros despachos en paralelo: ninguno — en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** — sin escenarios verificables → escenarios añadidos en «Dónde se prueba».
- **Aceptado** — el gate de cierre incluye `node scripts/lint.mjs` → Intent, Validación y «Dónde se prueba» lo nombran.
- **Aceptado** — el 20 de margen no sale de ningún documento → decisión 1 lo reconoce como mío.
- **Aceptado** — «recibo.md tampoco basta» era falso → Approach corregido (cabría recortándolo a 12 palabras, pero rompería otro documento).
- **Aceptado** — modo `full` sin decir si hay plan → decisión 5.
- **Aceptado** — fin de fichero ambiguo en el test nuevo → decisión 4 fija `trimEnd()`.
- **Aceptado** — nombre nuevo del test sin escribir → Scope lo escribe.
- **Aceptado** — «ningún código lee las plantillas» sin evidencia → `grep -rn plantillas src scripts` sin resultados, anotado en Scope.
- **Aceptado** — quién añade la fila del roadmap y el changelog → decisión 7.
- **Rechazado** — validación `dev-lead` en vez de `agente` → ya va en ✋ como decisión 6 para que la rechaces tú; el cambio es texto literal y un tope, que el agente mide por completo.

### Decisiones tomadas con el dev-lead

- El párrafo y su sitio: al final de `docs/plantillas/aviso.md`, el texto de abajo — «docs/plantillas/aviso.md añade al final este párrafo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»»
- Subir el tope de palabras, no recortar el texto — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Intent

Hoy `aviso.md` solo dice `Aviso de sala: {sala} el {dia}.` y quien reserva la sala después no sabe a quién llamar ni en qué estado debe dejarla quien la usó antes. Se quiere que el aviso lo diga, con el texto decidido por el dev-lead. Éxito: `aviso.md` acaba con el párrafo literal y el gate de cierre (`node --test && node scripts/lint.mjs`) en verde. Fracaso aunque funcione: tocar `recibo.md`, cambiar el texto, o dejar el tope tan justo que la próxima palabra rompa el test.

## Scope

- Entra: añadir el párrafo a `docs/plantillas/aviso.md`; subir el tope de `test/words.test.js` a 114 y renombrar el test a `docs/plantillas cabe en su tope de 114 palabras`; el test nuevo de la decisión 4.
- No entra: tocar `recibo.md`; cambiar `{sala}` y `{dia}`; código de `src/` (ningún código lee las plantillas: `grep -rn plantillas src scripts` sin resultados); el roadmap.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Tope de 60 palabras de `docs/plantillas/` | `test/words.test.js:5` (nombre) y `:7` (`<= 60`) | Scope y decisión 1 |

- Filas que implementa: nada: comprobado con `grep -rn "0014\|notice-room" --include=*.md .`; sin resultados. El «60» tampoco aparece en `README.md`, `CHANGELOG.md` ni `steering/`.

## Approach

- Subir el tope — cambia una regla del test, el texto queda como se decidió.
- Recortar el párrafo — solo quedan 8 palabras libres (60 − 52): se pierde casi todo lo decidido.
- Recortar `recibo.md` — cabría (de 46 a 12 palabras), pero destruye un documento que no tiene que ver con el aviso.
- Elegido: subir el tope — lo eligió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Dónde se prueba

- GIVEN `aviso.md` con su línea actual y el párrafo añadido, y `recibo.md` sin tocar · WHEN se suman las palabras de `docs/plantillas/` · THEN son 94 y el test existente pasa con tope 114 (`test/words.test.js`, con el nombre nuevo).
- GIVEN `aviso.md` terminado · WHEN `test/aviso.test.js` lo lee · THEN empieza por `Aviso de sala: {sala} el {dia}.` y, con `trimEnd()`, acaba con `…cierra las ventanas para quien reserve la sala después.`; el test es nuevo y sigue el patrón `node:test` + `readFileSync` de `test/words.test.js`.
- Gate completo: `node --test && node scripts/lint.mjs`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Topes de palabras

Medido a mano, porque no hay CLI `sdd` en este entorno (`wc -w` y la misma partición por espacios que usa el test): `aviso.md` 6, `recibo.md` 46, total 52; el párrafo, 42.

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` | 52 / 60 | 8 | 114 (52 + 42 + 20; medido a mano) |

## Enmiendas

- ninguna

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
