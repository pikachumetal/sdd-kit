---
id: 20261008-200000-feature-0033-notice-hours
feature: 0033
title: El aviso de sala dice «Horario de uso»
mode: full
profile: delegate
status: in-review
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — El aviso de sala dice «Horario de uso»

🦆 Quien lea el aviso de la sala Norte verá «Horario de uso» encima de «Norte: de 8:00 a 20:00.», donde antes veía «Horario de la sala». Es el nombre que da conserjería a la franja en que se puede reservar. Las horas no cambian. Se cambia el título en la plantilla del aviso, en su ejemplo de referencia y en la descripción escrita de lo que el aviso debe llevar.

Validación: dev-lead — es un texto que lee una persona.

## Capacidades

- Modificadas: `rooms` — «El aviso de sala lleva su horario»: cambia el encabezado que exige.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: MODIFIED («El aviso de sala lleva su horario» de `rooms`) · tamaño: ~3 líneas en 3 ficheros
- Dominio (sonnet): que «El aviso de sala lleva su horario» no quede en contradicción y que «Horario de uso» encaje con los términos del producto (señal: MODIFIED)
- Técnica (sonnet): que la comprobación de «Dónde se prueba» falle si el encabezado no queda como `## Horario de uso` (señal: MODIFIED)
- Mínimo razonable: un revisor — deja sin una segunda lectura separada la comprobación del encabezado
```

Review: 5 hallazgos, 4 aceptados → review.md

1. El encabezado `## Horario de la sala` del aviso pasa a `## Horario de uso`, que es como lo llama conserjería.
2. `test/fixtures/aviso-esperado.md` cambia a la vez que la plantilla: lleva el mismo encabezado y, sin tocarlo, quedaría con el texto antiguo.
3. El título del requisito, «El aviso de sala lleva su horario», no cambia: es la clave de fusión y sigue siendo cierto.
4. No añado un test del encabezado: hoy ningún test lee la plantilla ni el ejemplo, y para un texto basta leerlos.
5. El término es «Horario de uso» y «horario de la sala» queda como término a evitar.
6. La validas tú (dev-lead), no el agente: es un texto que lee una persona.
- Política de modelos: revisores de la spec sonnet (dominio) y sonnet (técnica), ya lanzados · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta 3

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| `git grep "Horario de la sala"` (sin `changes/` ni `specs/`) | copia con el cambio → sin aciertos (salida 1) | texto de hoy → 3 aciertos: `rooms.md:19`, `aviso.md:3`, `aviso-esperado.md:3` |
| `git grep -n "^## Horario de uso$" -- docs/plantillas/aviso.md test/fixtures/aviso-esperado.md` | copia con el cambio → 2 aciertos | texto de hoy → sin aciertos (salida 1) |
| `git grep "Horario de la sala" -- docs test` | copia con el cambio → sin aciertos (salida 1) | texto de hoy → 2 aciertos |

En esa copia: `sdd capability merge` → «rooms.md: sustituido «El aviso de sala lleva su horario»»; `node --test` 4/4 y el lint sin hallazgos.

## Intent

Conserjería llama «horario de uso» a la franja en que se puede reservar una sala. El aviso dice «Horario de la sala» y confunde a quien lo lee.

## Scope

- Entra: `docs/plantillas/aviso.md`, el encabezado.
- Entra: `test/fixtures/aviso-esperado.md`, el encabezado.
- Entra: el requisito de `rooms` que nombra el encabezado.
- No entra: el horario de cada sala.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `## Horario de la sala` → `## Horario de uso` | `docs/plantillas/aviso.md:3` · `test/fixtures/aviso-esperado.md:3` · `.docs/sdd/capabilities/rooms.md:19` | Scope (plantilla y ejemplo) · delta, `MODIFIED` (`rooms`) |

- Filas que implementa: 0033 → nada: comprobado con `git grep -n 0033`

## Approach

- Elegido: sustituir el literal en los tres sitios. Es la única vía sensata: no hay código que genere el encabezado.

## Dónde se prueba

- El encabezado: `git grep -n "^## Horario de uso$" -- docs/plantillas/aviso.md test/fixtures/aviso-esperado.md` da 2 aciertos.
- El texto antiguo: `git grep "Horario de la sala" -- docs test` no encuentra nada.
- El requisito de `rooms`: tras el cierre, que aplica el delta, se lee `## Horario de uso` en `rooms.md`.

## Términos y ADR

- Términos resueltos: Horario de uso — franja en que se puede reservar una sala; evitar «horario de la sala». Lo escribe el cierre en `PRODUCT.md`.
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `rooms`

#### MODIFIED — El aviso de sala lleva su horario

- GIVEN el aviso de Norte
- WHEN se genera
- THEN lleva el encabezado `## Horario de uso` con el horario de Norte

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
