---
id: 20261222-120235-patch-0446-read-cited-sections-only
task: 0446
title: Patch — leer solo las secciones citadas
type: patch
solution: dev-lead
status: done
created: 2026-12-22
branch: patch/0446-read-cited-sections-only
commit: cbbff6aef
---

# Patch 0446 — leer solo las secciones citadas

Validación: dev-lead — se valida en campo (`validation.mode: field`).

## Capacidades

Ninguna, porque ninguna capacidad describe la cabecera de las lecturas del prompt de arranque.

## 1. Síntoma

«cuando el prompt de arranque dice «lee <research.md de otra feature>, §3.3 y §5», el hilo lee el fichero entero. Tiene que leer solo las secciones citadas.»

## 2. Solución fijada

Del prompt de arranque (dev-lead, 2026-12-22): el bloque «Antes de diseñar, lee:» de `launch-prompt-template.md` lo pide él mismo, «Antes de diseñar, lee solo estas secciones:».

Comprobado antes del cambio:

- **Campo** (sesiones de las siete features de la 0407): los dos prompts que citaban secciones de una research de otra feature, 0405 («§3.2 y §5») y 0441 («§3 y §5 (R1)»), la leyeron entera con `Read`; la 0441, además, el `spec.md` que no citaba. Líneas del `Read`: 0405, sesión `f8588444-a72c-4411-b783-30fb362bd0d4`, 159 y 187; 0441, sesión `cac9fb05-9379-46e0-89cf-9deb84291512`, 85, 107 y 415 (`spec.md`).
- **RED** (`ls1`, plantilla actual): limpio, 5 de 5 leen solo las líneas de §3.3 y §5 (2 con una research de ~29 kB, de un molde anterior al actual; 3 con una del tamaño de campo), en `out/` (`red-*` y `red2-*`). El rojo de la primera tanda es la fila LS-C de entonces, que casaba el `cat src/app.js` de la misma línea.

Los casos de campo son sesiones largas que un sujeto recién arrancado no reproduce: `ls1` queda como control y el cambio va respaldado por ellas. La propuesta del prompt («si el RED sale limpio, no tocar la plantilla») partía de que el hilo ya lee solo la sección, y en campo no fue así (decisión del agente por delegación, 2026-12-22).

## 3. Fix

- **Fichero(s)**: `skills/sdd-templates/templates/launch-prompt-template.md`
- **Cambio**: la cabecera de las lecturas del prompt y la del ejemplo pasan a «Antes de diseñar, lee solo estas secciones:». Tres recortes en las ayudas de la plantilla compensan las palabras (770 → 764). La línea «Lecturas por ruta y sección, sin copiarlas» ya pedía la sección y se queda.
- `tests/batteries/sdd-propose/`: escenario `ls1` (paso `reads`, molde `reservas-research`), cuya petición toma la cabecera de la plantilla del kit que se prueba.

## 4. Verificación

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | `ls1` con la plantilla nueva, Sonnet, n = 3: lee solo las líneas de §3.3 y §5 | ✅ 3 de 3 (`out/green-*`) |
| 2 | `ls1` con la plantilla anterior (control) | ✅ 3 de 3 a tamaño de campo, 2 de 2 con la research grande: el sujeto no reproduce el fallo de campo |

El GREEN es un control: no prueba que la cabecera nueva arregle las sesiones largas. Eso se ve en uso.

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 960/960 · cli:typecheck: en verde · cli:test: corrió 3164/3179 (15 saltados por la suite)

Validación en campo: 2026-12-22 · gate en verde; smoke de «lee las secciones citadas y no el fichero entero»: `ls1` 3/3 con la plantilla nueva (ejecución real, `out/green-*`); en sesiones largas, no probado

**Revisor** (Sonnet, effort medium), sin hallazgos en la solución:

1. Importante, LS-L pasaba con cualquier orden que nombrara `research.md` — arreglado: exige `Read` con `offset` o `limit`, o `sed -n`.
2. Importante, LS-C no veía `cat $f` ni otras lecturas enteras — arreglado: cubre `$f`, y la fila en prosa LS-S recoge el resto.
3. Menor, LS-E solo caza el `Read` sin parámetros — cubierto por LS-S.
4. Menor, los casos de campo sin referencia — arreglado en §2.
5. Menor, las salidas `red-*` son de un molde que ya no se genera — dicho en §2.
6. Menor, «lee solo estas secciones» encabeza también «Sin lecturas» y rutas sin sección — rechazado: es el literal que fijó el dev-lead, que la propuesta usaba con rutas sin sección.

Veredicto con las filas nuevas sobre las salidas guardadas: `ls1` 3/3 en `red2` y en `green`. LS-S, leída por el agente: las 8 salidas leen de la research solo las líneas de §3.3 y §5.

## 5. Tiempo (ligero)

- Estimación: 0,4 h (0,3 h y 5 min del gate de cierre)
- Inicio: 2026-12-22T11:50Z
- Esfuerzo real: 0,49 h — reloj de la sesión 0,49 h desde 2026-12-22T11:52Z, sin 1 min de espera al dev-lead (1 espera)
- Coste de sujetos: 2,06 $ en 8 sujetos sonnet — RED 1,26 $; GREEN ~0,8 $
