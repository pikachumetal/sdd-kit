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

## Capacidades

- Modificadas: `rooms` — «El aviso de sala lleva su horario»: el encabezado pasa a `## Horario de uso`

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: MODIFIED (un requisito de `rooms`) · tamaño: ~15 líneas en 4 ficheros
- Dominio (sonnet): si el MODIFIED de «El aviso de sala lleva su horario» conserva el horario de Norte y si «Horario de uso» encaja con la Terminology de `PRODUCT.md` (señal: MODIFIED; sin roles ni reglas de negocio, por eso sonnet)
- Técnica (sonnet): si el THEN del MODIFIED lo comprueba un test o solo se lee a ojo, y si `src/app.js` lleva el encabezado escrito (señal: MODIFIED)
- Mínimo razonable: un revisor con los siete puntos — deja con menos profundidad el hueco entre la plantilla y lo que de verdad se genera

Review: 18 hallazgos en dos rondas, 15 aceptados → review.md

1. El encabezado `## Horario de la sala` del aviso pasa a `## Horario de uso`, que es como lo llama conserjería.
2. El cambio toca comportamiento observable: el requisito «El aviso de sala lleva su horario» de `rooms` cita el encabezado literal, así que la spec lleva delta `MODIFIED` y no «Ninguna, porque docs». Lo he corregido en el repaso de coherencia.
3. Ningún código genera hoy el aviso: `src/app.js` no lo lleva ni lee la plantilla. El requisito pasa de «se genera» a «se rellena `{sala}` con Norte», que es lo que de verdad ocurre. Un test nuevo, `test/aviso.test.js`, lo hace para Norte y compara el resultado con `test/fixtures/aviso-esperado.md`, que así deja de ser un fixture sin uso. El test no escribe el literal viejo. No se escribe un generador en `src/app.js`: no entra en esta feature.
4. El criterio de éxito excluye `.docs/sdd/` del `git grep`: `capabilities/rooms.md` conserva el texto viejo hasta que `sdd-archive` fusiona el delta, y la spec y su review lo citan como «antes».
5. «Horario de uso» entra en la Terminology de `PRODUCT.md` con este texto: «**Horario de uso**: la franja en que se puede reservar una sala. _Evitar_: horario de la sala.» Va en minúscula, como las otras entradas, así que el grep de la decisión 4 no lo cuenta.
7. El horario «de 8:00 a 20:00» es fijo y común a todas las salas, como la plantilla lo tiene hoy. El requisito lo comprueba con Norte, y el horario propio de cada sala queda fuera.
6. La 0033 no tiene fila en `ROADMAP.md` (`git grep -n 0033` sin aciertos en todo el repo), así que al cerrar no hay fila que mover.
- Fusión del delta en copia: `sdd capability merge` sobre una copia de `.docs/sdd` → «rooms.md: sustituido «El aviso de sala lleva su horario»», exit 0.
- Política de modelos: revisores de la spec dominio sonnet + técnica sonnet en paralelo, más una segunda ronda con un revisor sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo · en paralelo hasta `control.maxParallelAgents` (3).

## Intent

Conserjería llama «horario de uso» a la franja en que se puede reservar una sala. El aviso dice «Horario de la sala» y confunde a quien lo lee. Éxito: el aviso de Norte, rellenado desde la plantilla, dice `## Horario de uso` con «Norte: de 8:00 a 20:00.», un test de `node --test` lo comprueba y, fuera de `.docs/sdd/`, ningún fichero conserva «Horario de la sala».

## Scope

- Entra: `docs/plantillas/aviso.md`, el encabezado.
- Entra: `test/fixtures/aviso-esperado.md`, el encabezado.
- Entra: `test/aviso.test.js`, nuevo: rellena `{sala}` con Norte en la plantilla y compara con el fixture.
- Entra: `PRODUCT.md`, una entrada nueva en Terminology: **Horario de uso**.
- No entra: el horario de cada sala; un generador del aviso en `src/app.js`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `## Horario de la sala` → `## Horario de uso` | `docs/plantillas/aviso.md:3` · `test/fixtures/aviso-esperado.md:3` · `.docs/sdd/capabilities/rooms.md:19` | Scope (plantilla y fixture) · delta, `MODIFIED` (`rooms`) |
| «Horario de la sala» → «Horario de uso» | `docs/plantillas/aviso.md:3` · `test/fixtures/aviso-esperado.md:3` · `.docs/sdd/capabilities/rooms.md:19` | Scope (plantilla y fixture) · delta, `MODIFIED` (`rooms`) |

- Comprobado con `git grep -n "Horario de la sala"` y `git grep -n -i "horario"`: esos tres aciertos, ninguno en `src/`, `README.md` ni `CHANGELOG.md`.
- Filas que implementa: 0033 → nada: comprobado con `git grep -n 0033` (decisión 6)

## Reglas de la capacidad

- Dónde vive el dato: el encabezado y el horario, común a todas las salas («de 8:00 a 20:00», decisión 7), en `docs/plantillas/aviso.md`.
- Idioma de los nombres: castellano (constitución, art. 4).
- Límites: no aplica.
- Avisos: no aplica.
- Regla ante conflicto: no aplica.

## Dónde se prueba

- El encabezado y el horario: `test/aviso.test.js` en `node --test`. Rellena la plantilla para Norte, la compara con `test/fixtures/aviso-esperado.md` y comprueba la línea `## Horario de uso` seguida de «Norte: de 8:00 a 20:00.». Se escribe antes del cambio y se ve en rojo.
- El literal viejo: `git grep -n "Horario de la sala" -- . ":!.docs/sdd/"` sale vacío en la rama.

## Delta de comportamiento

### Capacidad: `rooms`

#### MODIFIED — El aviso de sala lleva su horario (antes: "GIVEN el aviso de Norte · WHEN se genera · THEN lleva el encabezado `## Horario de la sala` con el horario de Norte")

- REMOVED GIVEN el aviso de Norte
- REMOVED WHEN se genera
- GIVEN la plantilla `docs/plantillas/aviso.md`
- WHEN se rellena `{sala}` con Norte
- THEN lleva el encabezado `## Horario de uso` seguido de «Norte: de 8:00 a 20:00.»

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
