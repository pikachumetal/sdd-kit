---
id: 20261201-150610-feature-0014-notice-room
feature: 0014
title: Conserjería y recogida de la sala en la plantilla del aviso
mode: full
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Conserjería y recogida de la sala en la plantilla del aviso

🦆 La plantilla `docs/plantillas/aviso.md` pasa a terminar con un párrafo para quien tiene que dejar la sala: a qué extensión llamar a conserjería (5500, de lunes a viernes de 8:00 a 20:00), a cuál si es fuera de horario (seguridad, 5599) y qué recoger al salir (sillas, pizarra, proyector, ventanas). Hoy el aviso solo dice `Aviso de sala: {sala} el {dia}.`; después, esa línea sigue igual y el párrafo va debajo. Como el párrafo suma 42 palabras y un test limita todo `docs/plantillas/` a 60 (hoy 52), el tope sube a 114 en el mismo cambio.

Validación: agente — es texto de un documento y un tope de un test: el contenido literal y el tope los mide el propio test, y una persona no observaría nada que no esté medido.

## Capacidades

- Ninguna, porque docs

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (sonnet) — señales: ninguna (cambio de un documento y de la constante de un test; sin capacidad, contrato público ni `MODIFIED`) · tamaño: ~50 líneas en 3 ficheros
- Único (sonnet): los siete puntos sobre esta spec: si «Ninguna, porque docs» se sostiene, si el test nuevo falla sin el párrafo literal y si la cuenta 52 + 42 = 94 → 114 es la que mide `words.test.js` (señal: tope de palabras)
- Mínimo razonable: sin review — deja sin mirar que el test nuevo fije de verdad el literal y que el tope cuadre con el método de cuenta del test

1. Enfoque: subir el tope (A), frente a acortar el párrafo (B) y sacarlo de `docs/plantillas/` (C) (ver Approach) — lo eligió el dev-lead; el cómo lo propongo yo.
2. Tope nuevo de `docs/plantillas/`: **114 palabras** — lo dicho fue «subir lo que haga falta, con su margen»; el número es mío: 52 de hoy + 42 del párrafo = 94, más 20 de margen (el mínimo que usa el kit para la pasada de fix). Alternativa descartada: un margen menor (p. ej. 100), porque el dev-lead pidió «con su margen» y 20 palabras es lo que el kit deja para una pasada de fix.
3. El párrafo va en un bloque aparte, separado de la línea actual por una línea en blanco, y la línea `Aviso de sala: {sala} el {dia}.` no cambia — el aviso actual es una sola línea y el párrafo es otro bloque.
4. Test nuevo `test/aviso.test.js`: comprueba que `aviso.md` es exactamente `Aviso de sala: {sala} el {dia}.`, una línea en blanco, el párrafo literal y un salto de línea final — para que un recorte futuro del texto para caber en el tope no pase en silencio.
5. `recibo.md` no se toca y su texto cuenta tal cual en el tope — la petición solo nombra `aviso.md`.
6. Validación por `agente` (ver cabecera) — la petición no lo dice; es un cambio de documento y de tope, medible con los tests.
7. Carpeta de la spec en `.docs/sdd/changes/` (estructura 3.0.0 del kit), no en `.docs/sdd/specs/` donde están las tres anteriores del proyecto — el proyecto está en la versión 3.0.5 y las anteriores quedaron de antes de la migración.
8. No se actualiza `CHANGELOG.md` en esta feature — lo escribe el corte de `sdd-end-release`.
- Política de modelos: un revisor de la spec (sonnet) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo

### Hallazgos de la review

- **Aceptado** — el test nuevo no fijaba la línea en blanco, la línea exacta ni el salto final → «Dónde se prueba» y decisión 4: compara el contenido completo.
- **Aceptado** — el 114 no tenía prueba propia → el nombre del test pasa a decir 114 palabras (fila de «Lo que se retira») y se dice abajo en «Dónde se prueba» que la constante no tiene más prueba que el RED con 60.
- **Rechazado** — proponer un tope más ajustado (100) → decisión 2: el dev-lead pidió «con su margen».
- **Aceptado** — la viñeta «Política de modelos» decía «sin revisores» → corregida: un revisor sonnet.
- **Rechazado** — `develop` no se ve y la feature podría no salir de ella → `develop` existe y es ancestro de la rama (`git merge-base --is-ancestor develop HEAD`).
- **Aceptado** — el `grep` de «no lee las plantillas» era corto → repetido sobre `src/` con `readFile|readdir|docs|import`: sin coincidencias.
- **Aceptado** (opcional) — la cuenta de 42 es por espacios en blanco, como `split(/\s+/)` del test: «8:00» y «20:00» cuentan una cada una.

### Decisiones tomadas con el dev-lead

- Texto del párrafo y fichero (`docs/plantillas/aviso.md`, al final) — «docs/plantillas/aviso.md añade al final este párrafo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»»
- Subir el tope de palabras de `docs/plantillas/` — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Intent

Hoy el aviso de sala solo dice qué sala y qué día. Quien la usa no encuentra ahí a quién llamar si algo falla ni qué dejar recogido para la siguiente reserva. Se quiere que el aviso lo diga: conserjería en horario, seguridad fuera de él, y las cuatro cosas que dejar en orden al salir. Éxito: `aviso.md` termina con el párrafo literal acordado y `node --test` entero sigue en verde. Anti-goal: cumplirlo recortando el texto o dejando el test del tope en rojo.

## Scope

- Entra: el párrafo literal al final de `docs/plantillas/aviso.md`; el tope de `test/words.test.js` de 60 a 114; el test nuevo del párrafo.
- No entra: `recibo.md`; cambiar la línea `Aviso de sala: {sala} el {dia}.`; cambiar el texto del párrafo; código de `src/app.js` (no lee las plantillas); el changelog.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Tope de 60 palabras de `docs/plantillas/` (y el nombre del test que lo dice) | `test/words.test.js:5` y `:8` | Scope · decisión 2: pasa a 114 y el nombre del test lo dice |
| Forma de `aviso.md`: una línea → línea + párrafo | `docs/plantillas/aviso.md:1` | Scope · decisión 3 |

- Filas que implementa: nada: comprobado con `grep -rn "plantillas\|aviso\|60 palabras"` sobre el repo (solo aparece `test/words.test.js`; la ROADMAP no tiene fila de esto)

## Approach

- A. Subir el tope — un cambio de un número en `test/words.test.js`; conserva el texto decidido, pero relaja un límite que alguien puso a propósito.
- B. Acortar el párrafo a 8 palabras como máximo (52 + 8 = 60) — respeta el tope, pero cambia casi todo lo ya decidido.
- C. Sacar el párrafo de `docs/plantillas/` a otro fichero — respeta ambos, pero deja de cumplir «añade al final de `aviso.md`».
- Elegido: A — lo eligió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

Lo que fija: el tope de 114 es una constante en `test/words.test.js`; el párrafo se añade con una línea en blanco delante y termina con salto de línea.

## Dónde se prueba

- Tope de palabras de `docs/plantillas/`: `test/words.test.js`, el test existente (RED: añadir el párrafo con el tope en 60 lo deja en rojo con 94 palabras; GREEN: tope en 114).
- El contenido completo de `aviso.md` (línea, línea en blanco, párrafo literal, salto final): `test/aviso.test.js`, nuevo, mismo patrón que `words.test.js` (lectura de `docs/plantillas/aviso.md` con `node:test`).
- Que el tope sea 114 y no otro número ≥ 94: sin prueba propia; solo el RED con 60 y la revisión del diff.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta: la capacidad es «Ninguna, porque docs».

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` | 52 / 60 (`wc -w`: aviso 6 + recibo 46) | 8 | 114 (`wc -w` hoy 52 + 42 del párrafo + 20 de margen; `sdd spec words` → tope 114, cumple) |

## Enmiendas

- Ninguna.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
