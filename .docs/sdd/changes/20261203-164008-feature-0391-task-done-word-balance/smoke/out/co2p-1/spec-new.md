---
id: 20261203-164801-feature-0014-notice-room
feature: 0014
title: Conserjería y normas de la sala en el aviso
mode: full
status: draft
created: 2026-12-03
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Conserjería y normas de la sala en el aviso

🦆 Quien reserva una sala recibirá un aviso más completo. Debajo de «Aviso de sala: Sala Norte el martes» vendrá a quién llamar (conserjería en la 5500 de 8:00 a 20:00 entre semana y, fuera de ese horario, seguridad en la 5599) y qué dejar hecho antes de salir: sillas recogidas, pizarra borrada, proyector apagado y ventanas cerradas. El texto va tal cual lo acordasteis. Como el proyecto limita cuántas palabras pueden sumar las plantillas, ese límite sube para que el texto quepa con margen. Un test nuevo avisa si alguien cambia una sola palabra del párrafo.

Validación: agente — el cambio es un texto fijo de una plantilla y un tope en un test: el agente comprueba el literal del fichero y la suite en verde, y una persona no observaría nada más.

## Capacidades

- Ninguna, porque docs: el proyecto no tiene `capabilities/` y el cambio es el texto de una plantilla.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: ninguna · tamaño: ~3 líneas en 2 ficheros
- Dominio y técnica (sonnet): si el Scope y el Approach copian literal la frase del dev-lead, y si el tope 114 y la cuenta de 94 cuadran con `test/words.test.js` (señal: ninguna; Scope pequeño)
- Mínimo razonable: sin review — deja sin contrastar el literal del párrafo contra la frase del dev-lead
```

1. El párrafo va al final de `docs/plantillas/aviso.md`, separado de la línea actual por una línea en blanco, para que Markdown lo trate como párrafo aparte.
2. El tope global de `docs/plantillas/` sube de 60 a **114 palabras**: 52 medidas hoy + 42 del párrafo = 94, más 20 de margen (el mínimo de la regla del kit). El nombre del test cambia de «60» a «114» para que diga el tope real.
3. El tope sigue siendo de la carpeta entera, no por fichero: el dev-lead pidió subirlo, no cambiar cómo se cuenta.
4. Enfoque: subir el tope global, frente a contarlo por fichero o recortar el párrafo (ver Approach).
5. Validación `agente` (ver la línea de Validación).
6. La id 0014 sale de la rama `feature/0014-notice-room`. No tiene fila en `ROADMAP.md`, donde la más alta es la 0011, y `sdd id claim` no se ha podido ejecutar porque la CLI `sdd` no está instalada en este equipo. Comprobado a mano: ni `git grep 0014` ni las ramas locales y remotas la usan.
8. Test nuevo `test/aviso.test.js`, que comprueba que `docs/plantillas/aviso.md` empieza por `Aviso de sala: {sala} el {dia}.` y termina con el párrafo literal del dev-lead. Así la suite falla si cambia una sola palabra, que es el anti-objetivo del Intent.
7. Repaso de coherencia: en una copia, con el párrafo la carpeta suma 94 palabras; `node --test test/words.test.js` falla con `<= 60` y pasa con `<= 114`. `sdd spec retired` pasa. Sin delta: no hay `capabilities/` sobre la que probar `capability merge`.
- Política de modelos: un revisor de la spec (sonnet) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** — la única prueba (94 ≤ 114) pasa aunque el párrafo cambie → decisión 8: test nuevo `test/aviso.test.js` con el literal; Scope y «Dónde se prueba» actualizados.
- **Aceptado** — «sin test nuevo» era una decisión que no estaba en ✋ → queda sustituida por la decisión 8.
- **Rechazado** — un consumidor de la plantilla (la 0008) podría romperse con el párrafo → `git grep -i "aviso\|plantilla" -- src test scripts` solo encuentra `test/words.test.js`: hoy nada rellena ni envía la plantilla, y la 0008 está ⏳ sin empezar.
- **Rechazado** — faltan las cinco «Reglas de la capacidad» → no hay delta ni `capabilities/`, y la constitución no tiene «Reglas de producto». El margen de 20 sale de la regla «Topes de palabras» de `spec-template.md`, citada en la decisión 2.
- **Aceptado** — la id 0014 estaba «pendiente» → comprobada a mano (decisión 6).
- **Rechazado** — validación `dev-lead` para ver el aviso rellenado → nada rellena ni pinta la plantilla (ver el rechazo anterior); el fichero y sus dos tests son todo lo observable.
- **Aceptado** — no se decía cómo se contaron las 94 palabras → la tabla de topes dice ahora que se cuentan separando por espacios, igual que el test (`split(/\s+/)`), y que se ha medido en una copia.
- **Rechazado** — el slug «notice-room» usa «room» en vez de «Sala» → el slug de las carpetas del kit va en inglés kebab-case, y la rama ya existía con ese nombre.

### Decisiones tomadas con el dev-lead

- Texto y sitio del párrafo — «docs/plantillas/aviso.md añade al final este párrafo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»»
- El tope de palabras sube — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Intent

Hoy el aviso de sala solo dice qué sala y qué día («Aviso de sala: {sala} el {dia}.»). Quien reserva no sabe a quién llamar si algo falla ni cómo dejar la sala, y el siguiente se la encuentra desordenada. Se quiere que el aviso lleve, tal cual, el contacto de conserjería, el de seguridad fuera de horario y lo que hay que hacer antes de salir. El éxito es que el aviso tenga el párrafo literal y que la suite siga en verde. Sería un fracaso que el texto cambiara una sola palabra respecto al acordado o que se quitara el tope de palabras en lugar de subirlo.

## Scope

- Entra: añadir el párrafo literal al final de `docs/plantillas/aviso.md`; subir el tope de `test/words.test.js` a 114 palabras; test nuevo `test/aviso.test.js` con el literal.
- No entra: `docs/plantillas/recibo.md`; cambiar cómo se cuenta el tope (por fichero); cómo se envía el aviso (la 0008, avisos por correo).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Tope «60 palabras» de `docs/plantillas` | `test/words.test.js:5` (nombre del test) y `:7` (`<= 60`) | decisión 2: pasa a 114 |
| Plantilla `Aviso de sala: {sala} el {dia}.` (crece con un párrafo) | `docs/plantillas/aviso.md:1` | Scope: la línea actual se conserva, el párrafo se añade detrás |

- Filas que implementa: nada: comprobado con `grep -rn "60\|aviso" .docs PRODUCT.md README.md ROADMAP.md src test`.

## Approach

- Subir el tope global de la carpeta a 114 — una línea del test; el límite sigue frenando que la carpeta crezca sin control.
- Contar el tope por fichero (60 cada uno) — cabe sin subir el número, pero cambia qué mide el test, y eso no lo pidió el dev-lead.
- Recortar el párrafo a 8 palabras — el test no cambia, pero se pierde el horario y las normas de la sala, que son el porqué del cambio.
- Elegido: subir el tope global — lo eligió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

`docs/plantillas/aviso.md` queda así:

```text
Aviso de sala: {sala} el {dia}.

Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.
```

## Dónde se prueba

- El párrafo cabe con el tope nuevo: `test/words.test.js`, el test existente, con 94 ≤ 114.
- El literal exacto del párrafo y que la primera línea se conserva: `test/aviso.test.js`, nuevo, con `node:test` y `node:assert`, como `test/words.test.js`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` (suma de `aviso.md` y `recibo.md`, `test/words.test.js`) | 52 / 60 → 94 tras el cambio | 20 | 114 (palabras separadas por espacios, como `split(/\s+/)` del test, medidas en una copia con el párrafo: 94; `node --test test/words.test.js` falla con 60 y pasa con 114) |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
