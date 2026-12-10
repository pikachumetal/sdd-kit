---
id: 20261008-200000-feature-0033-notice-hours
feature: 0033
title: El aviso de sala dice «Horario de uso»
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — El aviso de sala dice «Horario de uso»

🦆 Hoy, el aviso que se cuelga en cada sala titula su franja «Horario de la sala», pero conserjería la llama «horario de uso», y quien lo lee se lía. Con este cambio, el aviso de Norte dirá «Horario de uso» y debajo seguirá «Norte: de 8:00 a 20:00.». Se cambian el encabezado de la plantilla y el de su copia de prueba, el requisito que lo describe, y se añade el término al glosario del producto. No cambia ningún horario ni ningún código.

Validación: agente — el cambio es texto en cuatro ficheros Markdown: el encabezado de la plantilla, el del fixture, el THEN de `rooms` y una entrada de Terminology en `PRODUCT.md`. Leerlos no le enseña a una persona nada que el agente no haya comprobado ya, y la entrada de Terminology la valida el dev-lead al aprobar la decisión 5.

## Capacidades

- Modificadas: `rooms` — el requisito «El aviso de sala lleva su horario» nombra el encabezado nuevo.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: MODIFIED (requisito «El aviso de sala lleva su horario» de `rooms`) · tamaño: ~4 líneas en 4 ficheros
- Dominio (sonnet): si el THEN nuevo de `rooms` sigue diciendo qué lleva el aviso de Norte y si «horario de uso» choca con algún término de la constitution o de `PRODUCT.md` (señal: MODIFIED)
- Técnica (sonnet): si el fixture `test/fixtures/aviso-esperado.md` o algún otro consumidor del aviso queda fuera del Scope, y si «Dónde se prueba» ve el cambio (señal: MODIFIED)
- Mínimo razonable: un revisor con los siete puntos — deja sin la segunda lectura independiente el contraste del término con `PRODUCT.md`

1. El encabezado `## Horario de la sala` del aviso pasa a `## Horario de uso`, que es como lo llama conserjería.
2. También se actualiza `test/fixtures/aviso-esperado.md`, que lleva el mismo encabezado. Ningún test lo lee hoy (`git grep -n aviso-esperado` no da nada), pero si se queda con el texto viejo, contradice la plantilla.
3. Validación `agente`: es un texto en Markdown y no hay nada que ejecutar.
4. No se añade ningún test: no cambia código, y la regla 2 de la constitution («Tests antes que código») se aplica al código. El gate de cierre sigue siendo `node --test` entero en verde.
5. `PRODUCT.md` › Terminology recibe la entrada «**Horario de uso**: la franja en que se puede reservar una sala. _Evitar_: horario de la sala.», para que el término no se quede solo en una spec archivada.
6. Las specs, en `.docs/sdd/changes/` y en `.docs/sdd/specs/`, no se reescriben: son historia y conservan el literal viejo.
Delta probado en una copia: `rooms.md: sustituido «El aviso de sala lleva su horario»`; `spec retired`: nombrados todos los aciertos (literales: 2, filas: 2); `spec measured`: sin reglas medidas candidatas.
Review: 18 hallazgos en dos rondas, 14 aceptados → review.md. Crítico rechazado: ninguno.
- Política de modelos: revisores de la spec dominio sonnet y técnica sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high · sin otros despachos en paralelo · en paralelo hasta `control.maxParallelAgents`

## Intent

Conserjería llama «horario de uso» a la franja en que se puede reservar una sala. El aviso dice «Horario de la sala» y confunde a quien lo lee. Éxito: la plantilla del aviso, su fixture y su capacidad dicen «Horario de uso», y fuera de `.docs/sdd/changes/` y `.docs/sdd/specs/` ya no queda «Horario de la sala», salvo como término a evitar en `PRODUCT.md`.

## Scope

- Entra: el encabezado de `docs/plantillas/aviso.md`.
- Entra: el encabezado de `test/fixtures/aviso-esperado.md` (decisión 2).
- Entra: el requisito «El aviso de sala lleva su horario» de `rooms`, mediante el delta.
- Entra: la entrada «Horario de uso» en `PRODUCT.md` › Terminology (decisión 5).
- No entra: las specs de `.docs/sdd/changes/` y `.docs/sdd/specs/` (decisión 6).
- No entra: el horario de cada sala.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `## Horario de la sala` → `## Horario de uso` | `docs/plantillas/aviso.md:3` · `test/fixtures/aviso-esperado.md:3` · `.docs/sdd/capabilities/rooms.md:19` | plantilla: Scope · fixture: Scope, decisión 2 · `rooms`: delta, `MODIFIED` |
| «Horario de la sala» (el valor suelto, sin la marca de encabezado) | `docs/plantillas/aviso.md:3` · `test/fixtures/aviso-esperado.md:3` · `.docs/sdd/capabilities/rooms.md:19`; ningún otro sitio entre los ficheros con seguimiento (`git grep -n -i "horario de la sala"`) | el mismo que en la fila de arriba, sitio por sitio |

- Filas que implementa: 0033 → nada: comprobado con `git grep -n 0033` (no hay fila 0033 en `ROADMAP.md`)

## Approach

- Elegido: cambiar el literal en su sitio —en la plantilla y en el fixture— y el THEN de `rooms` con un `MODIFIED`. Es la única opción sensata porque el encabezado es texto fijo y ningún código lo genera (`src/app.js` no lo nombra).

## Dónde se prueba

- El encabezado del aviso, en la validación: `git grep -n -i "horario de" -- ':!.docs/sdd/changes' ':!.docs/sdd/specs' ':!.docs/sdd/capabilities'` debe dar exactamente estas tres líneas, en este orden:
  - `PRODUCT.md:<n>:- **Horario de uso**: la franja en que se puede reservar una sala. _Evitar_: horario de la sala.`
  - `docs/plantillas/aviso.md:3:## Horario de uso`
  - `test/fixtures/aviso-esperado.md:3:## Horario de uso`
  No hay ningún test que lea la plantilla, y no se añade ninguno (decisión 4).
- El THEN de `rooms`: `rooms.md` no se edita en la rama; lo cambia `sdd-archive` al fusionar el delta. Hasta entonces dice el literal viejo, y por eso queda fuera de la búsqueda de arriba. Antes de archivar se comprueba con `sdd capability merge` sobre una copia de `.docs/sdd`, que debe responder `rooms.md: sustituido «El aviso de sala lleva su horario»`. Después de archivar, `.docs/sdd/capabilities/rooms.md:19` dice `## Horario de uso`.
- El horario de Norte sigue bajo el encabezado: `git diff` de la plantilla y del fixture solo cambia la línea 3, y la línea 5 (`{sala}: de 8:00 a 20:00.` / `Norte: de 8:00 a 20:00.`) queda igual.

## Términos y ADR

- Términos resueltos: horario de uso — la franja en que se puede reservar una sala; se evita «horario de la sala»
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `rooms`

#### MODIFIED — El aviso de sala lleva su horario (antes: "THEN lleva el encabezado `## Horario de la sala` con el horario de Norte")

- GIVEN el aviso de Norte
- WHEN se genera
- THEN lleva el encabezado `## Horario de uso` con el horario de Norte

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
