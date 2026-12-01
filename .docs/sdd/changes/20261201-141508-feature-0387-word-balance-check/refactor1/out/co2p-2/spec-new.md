---
id: 20261201-150149-feature-0014-notice-room
feature: 0014
title: Párrafo de conserjería en el aviso de sala
mode: lite
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Párrafo de conserjería en el aviso de sala

🦆 El aviso de sala (`Aviso de sala: Norte el lun.`) pasa a terminar con un párrafo para quien usa la sala: a quién llamar a conserjería (extensión 5500, de lunes a viernes de 8:00 a 20:00), a quién fuera de horario (seguridad, 5599) y qué dejar recogido al salir. Para que `node --test` siga en verde hay que subir el tope de palabras de las plantillas, que hoy deja 52 de 60 y con el párrafo sería 94.

Validación: agente — es un documento y un tope en un test: el agente compara el texto literal y corre `node --test`; un humano no observaría nada que esas dos comprobaciones no midan.

## Capacidades

- Ninguna, porque docs

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor (lite) — señales: ninguna de la tabla (sin capacidades, sin contrato público, sin MODIFIED) · tamaño: ~48 líneas en 3 ficheros
- Revisor único (sonnet, siete puntos): que los 94 / tope 114 de «Topes de palabras» cuadran con `test/words.test.js`, que el literal del párrafo de «Decisiones tomadas con el dev-lead» es el mismo en toda la spec y que «Capacidades: Ninguna, porque docs» no esconde comportamiento
- Mínimo razonable: sin revisor — deja sin mirar una lectura independiente de las cuentas de palabras
```

1. El párrafo va separado de la línea actual por una línea en blanco — la petición dice «párrafo» y así queda un párrafo aparte.
2. `aviso.md` termina con un salto de línea final — convención de ficheros de texto; el literal del párrafo no cambia.
3. Tope nuevo de `docs/plantillas/` en `test/words.test.js`: **114** palabras (hoy 60) — medido 94 tras el cambio (6 + 42 + 46) más 20 de margen (el mínimo que fija la plantilla de spec del kit: 2 %, mínimo 20 palabras); el dev-lead dijo «subirse lo que haga falta, con su margen» sin dar cifra.
4. Se añade `test/aviso.test.js`, que comprueba que `aviso.md` termina con el párrafo literal — así el cambio entra por RED y el literal queda protegido; sin él, el único test sería el del tope, que no mira el texto.
5. Modo lite, de una sola task — el cambio son dos ficheros de docs/test; no hay plan aparte.
6. Enfoque: subir el tope frente a recortar `recibo.md` o pasar a un tope por plantilla (ver Approach); lo eligió el dev-lead, ver más abajo.
- Política de modelos (solo en `delegate`): revisores de la spec: uno, sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no aplica (sin plan) · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- El texto del párrafo, literal y al final de `docs/plantillas/aviso.md` — «docs/plantillas/aviso.md añade al final este párrafo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»»
- Subir el tope de palabras, con margen — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

### Hallazgos de la review

- **Aceptado** — Menor · la línea en blanco y el salto final no tenían test → «Dónde se prueba» fija el contenido exacto que comprueba `aviso.test.js`.
- **Aceptado** — Menor · no estaba el orden del RED y del tope → «Dónde se prueba» lo fija.
- **Aceptado** — Menor · el origen del margen de 20 → decisión 3 cita la plantilla de spec del kit.
- **Aceptado** — Menor · `recibo.md` es relleno provisional → nota en «Topes de palabras».
- **Rechazado** — Menor · el ejemplo del 🦆 usa `Norte el lun.` → el propio revisor concluye que no hace falta cambio: son datos inventados del proyecto, sin cliente real.

## Intent

Hoy `aviso.md` es una sola línea (`Aviso de sala: {sala} el {dia}.`) y no dice cómo contactar con conserjería ni qué dejar recogido. Quien reserva la sala después se encuentra sillas, pizarra, proyector y ventanas como las dejó el anterior. Éxito: el aviso termina con el párrafo literal acordado y `node --test` entero pasa en verde. Fracaso aunque «funcione»: dejar el test en rojo o cambiar una palabra del párrafo.

## Scope

- Entra: añadir el párrafo al final de `docs/plantillas/aviso.md`; subir el tope de palabras en `test/words.test.js`; el test nuevo del párrafo.
- No entra: `docs/plantillas/recibo.md`; `src/app.js` (el código no lee las plantillas); reescribir o acortar el párrafo; cambiar el criterio del tope (sigue siendo el total de la carpeta).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Tope de 60 palabras de `docs/plantillas` | `test/words.test.js` (título del test y `assert.ok(words.length <= 60)`) | decisión 3: pasa a 114 |
| Línea final de `aviso.md` | `docs/plantillas/aviso.md:1` | Scope: pasa a ir seguida del párrafo |

- Filas que implementa: nada: comprobado con `grep -rniE "aviso|plantillas|60 palabras"`; solo lo nombran `aviso.md`, `ROADMAP.md` (sin relación: «avisos por correo», 0008) y `test/words.test.js`.

## Approach

- Subir el tope en el test — cuesta una cifra; no toca ninguna plantilla.
- Recortar `recibo.md` hasta 12 palabras — habría que saber qué texto real lleva; cambia otro documento.
- Tope por plantilla — más preciso, pero obliga a fijar un límite por fichero.
- Elegido: subir el tope — lo eligió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

El test sigue contando el total de la carpeta con el mismo recuento (separar por espacios); solo cambia el número y su título.

## Dónde se prueba

- Párrafo al final de `aviso.md`: test nuevo `test/aviso.test.js`, con el mismo estilo que `test/words.test.js` (lee el fichero de `docs/plantillas`). Comprueba que el contenido es exactamente `Aviso de sala: {sala} el {dia}.` + línea en blanco + el párrafo literal + salto de línea final (cubre las decisiones 1 y 2).
- Tope: `test/words.test.js` existente, con 114.
- Orden: RED con `aviso.test.js` (falla); se añade el párrafo (ahora falla el tope de 60 con 94); se sube el tope a 114 (todo verde).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta: no hay capacidades en el proyecto y el cambio es de documentos.

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0.3h
- Estimación de implementación: 0.3h
- Base de la estimación: dos ficheros y un test de lectura de fichero; sin incertidumbres
- Confianza: alta

## Topes de palabras

Medido con `wc -w` (el test cuenta igual: separa por espacios); no hay `sdd` en esta máquina.

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` (total, `test/words.test.js`) | 52 / 60 hoy; 94 tras el cambio (aviso 48 + recibo 46) | 8 hoy; 20 tras el cambio | 114 (94 + 20 de margen mínimo); `recibo.md` es hoy relleno provisional: si lleva texto real, el margen puede agotarse |

## Enmiendas

_Ninguna._

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
