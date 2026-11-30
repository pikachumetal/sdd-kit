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

- `rooms`: el requisito «El aviso de sala lleva su horario» nombra el encabezado en su THEN, así que cambia (`MODIFIED`).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: `MODIFIED` (un requisito de `rooms`) · tamaño: ~15 líneas en 5 ficheros
- Dominio (sonnet): si «horario de uso» choca con «Reserva» o con el glosario de `PRODUCT.md` (señal: término nuevo en el Intent)
- Técnica (sonnet): si el escenario «se genera» del requisito `MODIFIED` tiene algo ejecutable que lo pruebe (señal: `MODIFIED` sobre un documento sin generador)
- Mínimo razonable: un solo revisor — deja sin mirar la segunda lente, la que busca la prueba que pasa sin el comportamiento

1. El encabezado `## Horario de la sala` del aviso pasa a `## Horario de uso`, que es como lo llama conserjería.
2. Corrijo mi primera versión de la spec, que decía «Capacidades: ninguna»: el encabezado es comportamiento observable y lo fija `rooms`, así que hay delta `MODIFIED`.
3. El aviso es un documento estático: nada en `src/` lo compone (`src/app.js` no lo nombra), así que el encabezado sale solo de `docs/plantillas/aviso.md`. «Se genera» del requisito significa «se emite a partir de la plantilla».
4. El fixture `test/fixtures/aviso-esperado.md` repite el encabezado y ningún test lo lee hoy. En vez de borrarlo o dejarlo sin lector, lo conecto: un test nuevo compara la plantilla, con `{sala}` sustituido por `Norte`, contra el fixture. Alternativa descartada: borrar el fixture, porque es el único sitio donde queda escrito el aviso esperado de Norte.
5. Añado el término a `PRODUCT.md` (Terminology), con esta línea exacta: `- **Horario de uso**: la franja en que se puede reservar una sala; no es una Reserva. _Evitar_: horario de la sala.` Sin él el encabezado puede volver a divergir de lo que dice conserjería.
6. Delta probado en una copia de `.docs/sdd` (el repo no cambia): `sdd capability merge` → «rooms.md: sustituido «El aviso de sala lleva su horario»», salida 0.
7. Quien aprueba es «Laura», como figura en la cabecera: no la encuentro en `PRODUCT.md` (que dice que lo usa y desarrolla una sola persona), así que corrígelo si el aprobador es otro.
8. Política de modelos: revisores de la spec en sonnet, dos en paralelo (dominio y técnica) y uno en la segunda ronda · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** (Crítico, técnica) — la única prueba era leer los ficheros a ojo → añado un test ejecutable (`node --test`), primero en rojo, que compara la plantilla con el fixture (decisión 4) y comprueba que ya no aparece `Horario de la sala`.
- **Aceptado** (Importante, técnica) — falta qué cubre el escenario → «Dónde se prueba» lo dice con fichero y comando.
- **Aceptado** (Importante, técnica) — el fixture sin lector no demuestra nada → decisión 4.
- **Aceptado** (Importante, técnica; Menor, dominio) — decisión de fondo no listada y término fuera del glosario → decisiones 3 y 5.
- **Aceptado** (Importante, técnica) — viñetas mezcladas con la lista → todo numerado.
- **Aceptado** (Menor, dominio) — «horario de uso» ambiguo frente a «Reserva» → el Intent lo define.
- **Aceptado** (Menor, técnica) — la fila apuntaba a `rooms.md:19` → ahora por nombre de requisito.
- **Aceptado** (segunda ronda, Importante) — nada ejecutable cubría `rooms.md` ni `PRODUCT.md`, el orden del rojo no estaba dicho, la comparación de EOL era frágil, los hits del grep valían solo antes del cambio, y faltaba la línea exacta del glosario → «Dónde se prueba», la tabla y la decisión 5; el aprobador, decisión 7.
- **Rechazado** (segunda ronda, Menor) — registrar el descuadre «Norte, Sur y Este» como ticket → queda dicho en «No entra»; abrir fila de roadmap es planificar otra cosa y lo decide quien valide.
- **Rechazado** (Importante, técnica) — impacto en otros consumidores y avisos ya emitidos → `git grep -niE "horario de"` no da más hits que los tres de la tabla, y ningún código guarda avisos emitidos: no hay nada que migrar.
- **Rechazado** (Menor, técnica) — fijar el horario de Norte en el escenario → el horario no cambia en esta spec (está en «No entra»); lo cubre la comparación con el fixture.
- **Rechazado** (Menor, técnica) — quitar «delta probado» → la comprobación del delta en copia es parte del repaso y su resultado debe constar (decisión 6).

## Intent

Conserjería llama «horario de uso» a la franja en que se puede reservar una sala (la franja ofrecida, no una **Reserva**). El aviso dice «Horario de la sala» y confunde a quien lo lee. Éxito: el aviso, su fixture, el requisito de `rooms` y el glosario dicen lo mismo.

## Scope

- Entra: `docs/plantillas/aviso.md`, el encabezado; `test/fixtures/aviso-esperado.md`, el mismo encabezado; el requisito de `rooms` (delta); `PRODUCT.md`, el término en Terminology; `test/aviso.test.js`, test nuevo.
- No entra: el horario de cada sala; que `rooms.md` diga «Norte, Sur y Este» mientras `src/app.js` lista Norte y Sur (descuadre previo, ajeno al encabezado).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `## Horario de la sala` → `## Horario de uso` | `docs/plantillas/aviso.md:3` | Scope |
| `## Horario de la sala` → `## Horario de uso` | `test/fixtures/aviso-esperado.md:3` | Scope, decisión 4 |
| `## Horario de la sala` → `## Horario de uso` | `.docs/sdd/capabilities/rooms.md`, requisito «El aviso de sala lleva su horario» | delta, `MODIFIED` |

- Filas que implementa: 0033 → nada: comprobado con `git grep -n 0033` (sin hits fuera de `.docs/sdd/changes/`; `ROADMAP.md` no tiene fila 0033) y con `git grep -niE "horario de"` (antes del cambio, exactamente los tres hits de la tabla; después, `PRODUCT.md` y `test/aviso.test.js` tendrán la cadena a propósito, como _Evitar_ y como cadena prohibida).

## Dónde se prueba

- El encabezado del aviso: `test/aviso.test.js`, nuevo, con `node --test`. Lee `docs/plantillas/aviso.md`, sustituye `{sala}` por `Norte` y lo compara con `test/fixtures/aviso-esperado.md`; comprueba además que no contiene `Horario de la sala`. Orden del rojo: primero se cambia el fixture a `## Horario de uso` y se ejecuta el test (rojo: la plantilla aún lo tiene viejo); después se cambia la plantilla (verde). El test normaliza `
` a `
` y recorta el salto final antes de comparar, y busca `Horario de la sala` sin distinguir mayúsculas. Lo que el test no ve: el delta de `rooms` lo cubre `sdd capability merge` al cerrar (decisión 6), y `PRODUCT.md` se comprueba leyéndolo.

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
