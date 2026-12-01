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

- `rooms`: modifica un requisito (el encabezado que exige el aviso).

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: MODIFIED (requisito «El aviso de sala lleva su horario» de `rooms`) · tamaño: ~15 líneas en 3 ficheros
- Dominio (sonnet): si el MODIFIED de `rooms` deja el requisito sin otro cambio y si el Scope cubre todos los sitios del encabezado (señal: MODIFIED)
- Técnica (sonnet): si algún test o generador consume el fixture y la plantilla, y si la prueba del cambio demuestra algo (señal: MODIFIED)
- Mínimo razonable: un revisor — deja sin cubrir la lente técnica sobre quién consume el fixture
```

Política de modelos: los dos revisores de la spec en Sonnet, sin Opus: el cambio es una etiqueta de plantilla, no toca reglas de negocio ni roles.

Resultado de `sdd capability merge` sobre una copia de `.docs/sdd`: «rooms.md: sustituido «El aviso de sala lleva su horario»» (sin errores). El `capabilities/` del repo no cambia hasta archivar.

1. El encabezado `## Horario de la sala` del aviso pasa a `## Horario de uso`, que es como lo llama conserjería. «Horario de uso» no está en la Terminology de `PRODUCT.md`: la fuente es la palabra de conserjería, y la validas tú.
2. Cambia también el fixture `test/fixtures/aviso-esperado.md` y el requisito de `rooms`: los dos nombran el encabezado viejo y quedarían contradiciendo la plantilla.
3. El literal lleva mayúscula solo en la primera palabra, como el actual; el título del requisito «El aviso de sala lleva su horario» no cambia (solo su THEN), y el horario de cada sala queda fuera.

### Hallazgos de la review

- **Aceptado** — dominio 3: `rooms.md` solo cambia al archivar → el Scope lo dice y deja de listarlo como edición de la feature.
- **Aceptado** — técnica 5: decisiones del cuerpo fuera del ✋ y «horario de uso» ausente de `PRODUCT.md` → decisiones 1 y 3 ampliadas.
- **Aceptado** — técnica 4 (parte): la comprobación final no era repetible → «Dónde se prueba» lleva el `git grep` con 0 resultados fuera de la spec.
- **Aceptado** — técnica 6: el delta aclara «GIVEN y WHEN sin cambios».
- **Aceptado** — técnica 7: la fila 0033 se buscó en `ROADMAP.md` y en todo el repo; no existe.
- **Rechazado** — dominio 1 y técnica 1 y 2 (Crítico: falta un test de `node --test`): `git grep -niE "aviso|plantillas|fixtures|horario" -- src test scripts package.json` no da nada: ningún código genera el aviso ni ningún test lee el fixture. Es un documento de plantilla; un test nuevo probaría una comparación que no existe y cambiaría el alcance. La comprobación es el `git grep` de «Dónde se prueba».
- **Rechazado** — técnica 3: lo mismo; el `git grep` anterior comprueba que el encabezado no está en `src/`.
- **Rechazado** — dominio 2 y técnica 4 (unificar las dos filas): `sdd spec retired` exige una fila por forma del literal (con `## ` y suelta); con una sola no pasa.
- **Rechazado** — técnica 8 (quitar números de línea): `sdd spec retired` los contrasta con los aciertos de `git grep`.

## Intent

Conserjería llama «horario de uso» a la franja en que se puede reservar una sala. El aviso dice «Horario de la sala» y confunde a quien lo lee.

## Scope

- Entra: `docs/plantillas/aviso.md`, el encabezado.
- Entra: `test/fixtures/aviso-esperado.md`, el mismo encabezado en el aviso esperado de Norte.
- Entra: el requisito «El aviso de sala lleva su horario» de `rooms`, por el delta `MODIFIED`: `capabilities/rooms.md` solo cambia al archivar, no durante la feature.
- No entra: el horario de cada sala.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `## Horario de la sala` → `## Horario de uso` | `docs/plantillas/aviso.md:3`, `test/fixtures/aviso-esperado.md:3`, `.docs/sdd/capabilities/rooms.md:19` | Scope (plantilla y fixture) · delta, `MODIFIED` (rooms) |
| `Horario de la sala` → `Horario de uso` (valor suelto) | `docs/plantillas/aviso.md:3`, `test/fixtures/aviso-esperado.md:3`, `.docs/sdd/capabilities/rooms.md:19`; ningún otro según `git grep -niE "Horario de la sala"` | Scope · delta, `MODIFIED` |

- Filas que implementa: 0033 → nada: comprobado con `git grep -n 0033`, sin resultados en `ROADMAP.md` ni en el repo

## Dónde se prueba

- El encabezado: leyendo `docs/plantillas/aviso.md` y comparando con `test/fixtures/aviso-esperado.md`, que lleva el mismo encabezado.
- Que no queda el viejo: `git grep -niE "Horario de la sala"` sin resultados fuera de esta spec. Ningún test ni código lee el aviso (`git grep -niE "aviso|plantillas|fixtures" -- src test scripts` no da nada), así que no hay `node --test` que lo vea.

## Delta de comportamiento

### Capacidad: `rooms`

#### MODIFIED — El aviso de sala lleva su horario (antes: "THEN lleva el encabezado `## Horario de la sala`"; GIVEN y WHEN sin cambios)

- GIVEN el aviso de Norte
- WHEN se genera
- THEN lleva el encabezado `## Horario de uso` con el horario de Norte

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
