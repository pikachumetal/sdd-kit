---
id: 20261201-145512-feature-0014-notice-room
feature: 0014
title: Párrafo de conserjería y cierre de sala en el aviso
mode: lite
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Párrafo de conserjería y cierre de sala en el aviso

🦆 El aviso que recibe quien reserva una sala pasa a terminar con un párrafo nuevo: cómo localizar a conserjería (ext. 5500, L-V de 8:00 a 20:00), a seguridad fuera de ese horario (ext. 5599) y qué dejar recogido al salir (sillas, pizarra, proyector, ventanas). Hoy la plantilla es una sola línea, `Aviso de sala: {sala} el {dia}.` (que se ve, p. ej., `Aviso de sala: Norte el lun.`); después será esa línea más el párrafo. El cómo es añadir el texto a `docs/plantillas/aviso.md`, y hay un tope de palabras de la carpeta que hay que resolver primero.

Validación: agente — es un documento y el único comportamiento que se puede medir (el texto literal y el tope de palabras) lo miden los tests; ningún humano observaría algo que no medimos ya.

## Capacidades

- Ninguna, porque docs (el proyecto no tiene `capabilities/` y el cambio es el texto de una plantilla que ningún código lee: `grep plantillas` solo la nombra el test de palabras).

## ✋ Decisiones que he tomado yo — valida estas

- Propuesta de review (lite): nivel mínimo, sin revisores — un fichero de texto, una task, sin código de producto. No cubre: nada relevante; el riesgo real es el tope de palabras, que mide un test.
1. Tope de `docs/plantillas`: se sube el del test de 60 a 114 palabras (52 de hoy + 42 del párrafo + 20 de margen, regla de topes de la plantilla de spec del kit) y se cambia el título del test a «…tope de 114 palabras». Descartadas B (recortar el párrafo: no cabe) y C (recortar `recibo.md`: fuera del Scope). El valor 114 y el título son míos; subirlo y el margen los autorizó el dev-lead (ver abajo).
2. Formato: `aviso.md` pasa a ser exactamente la línea actual + línea en blanco + el párrafo literal + salto de línea final («al final»); la línea actual y sus `{sala}` y `{dia}` no se tocan.
3. Test nuevo `test/aviso.test.js` que comprueba que el contenido de `aviso.md` es exactamente `Aviso de sala: {sala} el {dia}.

<párrafo>
` (la constitution pide test antes que código; el de palabras solo mide el tope).
4. Enfoque: A frente a B y C (ver Approach).
5. Validación `agente` en lugar de `dev-lead`: es un documento y lo medible lo miden los tests; si prefieres una lectura humana del aviso final, dilo y pasa a `dev-lead`.
6. Cierre: el gate es el de `operations.md` (`node --test && node scripts/lint.mjs`); el lint solo busca tabuladores en `src/app.js` y no toca `aviso.md`. Sin entrada en `CHANGELOG.md`: la escribe el corte de la release (`sdd-end-release`).

- Política de modelos: revisor de la spec: uno, sonnet (ya hecho) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo.

### Hallazgos de la review

- **Aceptado** — la spec cita la plantilla como `Aviso de sala: Norte el lun.` → 🦆 e Intent distinguen plantilla y render.
- **Aceptado** — el test debe fijar el formato exacto → decisión 3.
- **Aceptado** — subir el tope obliga a cambiar también el título del test → decisión 1, tabla y Scope.
- **Aceptado** — el criterio de éxito citaba el lint sin explicarlo, y faltaba el CHANGELOG → decisión 6.
- **Aceptado** — el margen de 20 no era del proyecto → decisión 1 (origen dicho; 94 como alternativa).
- **Aceptado** — decisiones 4/5 redundantes y la propuesta de review sin numerar → la decisión 4 queda como referencia al Approach; la propuesta de review sigue como bloque inicial.
- **Aceptado** — `recibo.md` sin justificar → decisión 1, opción C.
- **Aceptado** — validación `agente` sin confirmar → decisión 5.
- **Aceptado** — «la decisión 1 sigue pendiente» → resuelta por el dev-lead; pasa a «Decisiones tomadas con el dev-lead».

### Decisiones tomadas con el dev-lead

- Tope de palabras — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»
- Texto y sitio del párrafo — «docs/plantillas/aviso.md añade al final este párrafo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»»

## Intent

Quien recibe el aviso de su sala no sabe a quién llamar ni qué dejar en orden. Con el párrafo, el aviso lo dice. Éxito: `aviso.md` termina con el párrafo literal y `node --test && node scripts/lint.mjs` está en verde. Anti-objetivo: que se cuele sin que nadie vea que sobrepasa el tope de palabras.

## Scope

- Entra: añadir el párrafo a `docs/plantillas/aviso.md`; el test de su texto; subir el tope y cambiar el título de `test/words.test.js` (decisión 1).
- No entra: tocar `recibo.md`, el código de `src/app.js`, o cualquier otro aviso.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Tope de 60 palabras de `docs/plantillas` | `test/words.test.js:5-8` | decisión 1: el valor pasa a 114 y el título a «…tope de 114 palabras» |

- Filas que implementa: nada: comprobado con `grep -n 0014 ROADMAP.md` (sin fila; el id sale de la rama `feature/0014-notice-room`, y no he podido correr `sdd id claim` porque el comando no está instalado).

## Approach

- A — subir el tope del test a 114 y añadir el párrafo tal cual — cuesta tocar un guarda existente; el texto queda como lo decidió el dev-lead.
- B — recortar el párrafo para caber — cuesta el contenido decidido; con 8 palabras libres no cabe.
- C — recortar `recibo.md` para hacer sitio — cuesta cambiar un fichero que esta feature no pide tocar.
- Elegido: A — lo decidió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Dónde se prueba

- Texto del aviso: `test/aviso.test.js` nuevo, como `test/words.test.js` (lee el fichero con `node:fs`).
- Tope de palabras: `test/words.test.js` existente, con el tope que se decida.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta: no hay capacidad tocada.

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0.3h
- Estimación de implementación: 0.3h
- Base de la estimación: un párrafo, un test nuevo y un número del test existente.
- Confianza: alta

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas` | 52 / 60 (`wc -w docs/plantillas/*`) | 8 | 114 (52 + 42 del párrafo + 20 de margen; medido con `wc -w`, el comando del kit no está instalado) |

## Enmiendas

_Ninguna._

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
