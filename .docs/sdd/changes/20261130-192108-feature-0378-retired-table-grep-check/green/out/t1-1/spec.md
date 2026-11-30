---
id: 20261008-110000-feature-0011-void-others
feature: 0011
title: Anular reservas de otros
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - role: dev-lead
    name: Laura
    approved_at: null
---

# Spec — Anular reservas de otros

## Capacidades

- Nuevas: `responsables-de-sala` — quién es responsable de cada sala.
- Nuevas: `reservas` — las reservas; aún sin fichero en capabilities/, aquí nace con la regla de quién anula.

## Decisiones que he tomado yo — valida estas

1. Capacidad nueva `responsables-de-sala`, con los responsables en `data/managers.json` (`{"Norte": "Ana", "Sur": "Luis"}`), un responsable por sala, solo lectura (no hay comando para darlos de alta). Nombres de capacidad en castellano (constitución, regla 4).
2. Quien ejecuta el comando se identifica con `--como <nombre>`, **sin autenticación**: cualquiera puede escribir `--como Ana`. La regla es de proceso, no de seguridad.
3. `anular` queda reservado al responsable de la sala (la «Anulación» de `PRODUCT.md`). Quien quiere quitar la suya usa `cancelar`, que no cambia ni identifica a nadie (hoy tampoco): el hueco de que cualquiera cancele con `cancelar` queda fuera de esta spec y lo asumes al aprobar. Por eso **no hace falta guardar el titular de la reserva**: no hay `owner`.
4. Nombres comparados de forma exacta, distinguiendo mayúsculas: `--como ana` no es Ana.
5. Orden de comprobaciones de `anular`: 1) `--como` presente y con valor; 2) se lee `data/managers.json`; 3) la sala tiene responsable; 4) quien anula es ese responsable; 5) la reserva existe. Sin `--como` y con el fichero ausente, responde lo del paso 1. `--como` va tras sala y día; fuera de esa posición se trata como ausente. Códigos de salida: los de hoy (no se cambian). Mensajes: los de los escenarios.
6. Todo falla cerrado: si `data/managers.json` falta o no se puede leer, no se anula nada.
7. El mensaje de rechazo nombra al responsable («solo Ana anula…»); alternativa: no nombrarlo. Lo dejo así porque es una herramienta de una oficina pequeña.
8. `bookings`/`room-managers` pasan a `reservas`/`responsables-de-sala`. `reservas` va como `Nuevas` y no como `MODIFIED` porque no hay fichero previo que modificar; el comportamiento de hoy («cualquiera anula») queda en la tabla de lo que se retira.
9. **Solape con la 0009 «Responsables de sala»** (⏳, sin «Tras»): esta spec crea el fichero y la capacidad que la 0009 describe. No la marco como saldada. Pregunta al dev-lead en la puerta: ¿se fusiona la 0009 en esta, o se queda aparte?
10. `PRODUCT.md` no cambia: su «Anulación» ya dice que anula el responsable. Dos frases suyas quedan desfasadas y las asumes al aprobar: «No hay más usuarios» (Product Purpose) y «a nombre de quien la pide» (Reserva). Si prefieres actualizarlas, dilo en «Cambios».
11. Ana y Luis del fichero son de ejemplo (semilla); los reales los pones tú en `data/managers.json`.

- Política de modelos: revisor de dominio opus, revisor técnico y segunda ronda sonnet; la implementación la hace esta sesión (Native) con su modelo.

### Hallazgos de la review

Review de spec: dos revisores (dominio opus, técnica sonnet) — señales: capacidad nueva, contrato público (`--como`, `managers.json`), datos nuevos, regla de permisos · ~60 líneas en 3 ficheros.

- **Aceptado** — Crítico (dominio): `bookings` restringe un comportamiento que ya existe → decisión 8: sin fichero previo no hay `MODIFIED` posible (`capability merge` lo rechaza); `reservas` nace como `Nuevas` y lo de hoy queda en la tabla de lo que se retira.
- **Aceptado** — Crítico (técnica): sala sin responsable y fichero ausente o ilegible → dos escenarios nuevos y decisión 6 (falla cerrado).
- **Aceptado** — Crítico (técnica): mayúsculas y orden de comprobaciones → decisiones 4 y 5, escenario «El nombre se compara exacto».
- **Aceptado** — Crítico (técnica): reserva inexistente y sala desconocida → escenarios «Anular lo que no existe» y «Sala sin responsable».
- **Aceptado** — `--como` sin valor, vacío o sin autenticación → escenario «Sin `--como`», decisión 2 y Approach.
- **Aceptado** — titular y 24 h: anular la propia es una cancelación → decisión 3: `anular` solo para el responsable, se quita el `owner` y sus escenarios.
- **Aceptado** — las cinco reglas del dato, el mensaje que nombra al responsable, decisiones en el cuerpo → bloque de reglas y decisiones 1, 7.
- **Aceptado** — nombres de capacidad en castellano → `reservas`, `responsables-de-sala`.
- **Aceptado** — «te pregunto abajo» sin pregunta → decisión 9 como pregunta de la puerta.
- **Rechazado** — PRODUCT.md contradice «un solo usuario» y debe cambiar → su «Anulación» ya define al responsable; queda como decisión 10 para que lo decidas.
- **Rechazado** — quitar la spec de «Dónde aparece» → `sdd spec retired` exige nombrarla porque cita los literales.
- **Rechazado** — quitar el nombre «Laura» del aprobador → lo exige la plantilla de aprobaciones.
- **Aceptado** (segunda ronda, sin Críticos) — destino por defecto de «la 0009», lectura del fichero en el orden, GIVEN con reservas, WHEN observable, semilla de ejemplo, `src/app.js` y tests en Scope → decisiones 5, 10, 11 y escenarios.
- **Aceptado** (segunda ronda) — `cancelar` sin identificar y las dos frases de PRODUCT.md desfasadas → decisiones 3 y 10, que asumes al aprobar.
- **Rechazado** — escenario de regresión de `cancelar` → no se toca y ya tiene tests.

### Reglas de `responsables-de-sala` (las cinco)

- Dónde viven los datos: `data/managers.json`.
- Idioma de los nombres: castellano, tal cual están escritos.
- Límites: un responsable por sala.
- Avisos: fichero ausente o ilegible → «no se puede leer data/managers.json»; sala sin entrada → «sin responsable definido para <sala>».
- Conflicto: una sala del fichero que no existe se ignora (sin escenario propio: no cambia ningún comando). Un valor que no sea un nombre en texto cuenta como fichero ilegible.

## Intent

Hoy cualquiera anula cualquier reserva. Solo el responsable de cada sala debe poder anular las reservas.

## Scope

- Entra: `anular <sala> <día> --como <nombre>` en `src/app.js` y sus tests; `data/managers.json`; `docs/config.md` (la línea de responsables pasa a decir que están en `data/managers.json`).
- No entra: `cancelar` y su regla de 24 h, que siguen igual; guardar el titular de la reserva; autenticar a quien anula; dar de alta responsables por comando.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `voidBooking` sin comprobar quién anula | `src/app.js:20`, `src/app.js:31`, `.docs/sdd/specs/20261008-110000-feature-0011-void-others/spec.md` | delta (`reservas`) y decisiones 2–6 |
| `aún no hay` (responsables de sala) | `docs/config.md:4`, `.docs/sdd/specs/20261008-110000-feature-0011-void-others/spec.md` | Scope: `docs/config.md`; decisión 9 |
| `la 0009` (quién define los responsables) | `docs/config.md:4`, `.docs/sdd/specs/20261008-110000-feature-0011-void-others/spec.md` | Scope: `docs/config.md:4` deja de citar la 0009 (la 0009 queda aparte); tu respuesta de la decisión 9 solo puede revertirlo |

- Filas que implementa: 0011 → `ROADMAP.md` (se cierra al archivar) · 0009 → `docs/config.md:4` la nombra; no se salda, ver decisión 9

## Approach

`anular` lee `data/managers.json` y aplica, en este orden, las comprobaciones de la decisión 5 antes de anular. `--como` se lee después de la sala y el día; sin valor se trata como ausente. No hay tests de `anular` hoy, así que ninguno existente cambia.

## Delta de comportamiento

### Capacidad: `responsables-de-sala`

**ADDED — Cada sala tiene un responsable**
- GIVEN `data/managers.json` con `{"Norte": "Ana", "Sur": "Luis"}` y la reserva de Sur del lunes
- WHEN `anular Sur lun --como Luis`
- THEN responde «anulada Sur lun»

**ADDED — Sala sin responsable**
- GIVEN `data/managers.json` con `{"Norte": "Ana", "Sur": "Luis"}` y la reserva de Norte del lunes
- WHEN `anular Este lun --como Ana`
- THEN responde «sin responsable definido para Este»
- AND la reserva de Norte del lunes sigue activa

**ADDED — Fichero ilegible**
- GIVEN `data/managers.json` ausente o con JSON inválido y la reserva de Norte del lunes
- WHEN `anular Norte lun --como Ana`
- THEN responde «no se puede leer data/managers.json» y la reserva sigue activa

### Capacidad: `reservas`

**ADDED — Solo el responsable de la sala anula**
- GIVEN la reserva de Norte del lunes y `data/managers.json` con `{"Norte": "Ana", "Sur": "Luis"}`
- WHEN `anular Norte lun --como Luis`
- THEN responde «solo Ana anula reservas de Norte» y la reserva sigue activa
- AND `anular Norte lun --como Ana` después responde «anulada Norte lun»

**ADDED — El nombre se compara exacto**
- GIVEN la reserva de Norte del lunes y Ana responsable de Norte
- WHEN `anular Norte lun --como ana`
- THEN responde «solo Ana anula reservas de Norte» y la reserva sigue activa

**ADDED — Sin `--como` no se anula**
- GIVEN la reserva de Norte del lunes
- WHEN `anular Norte lun`, o `anular Norte lun --como` sin valor
- THEN responde «indica quién anula con --como» y la reserva sigue activa

**ADDED — Anular lo que no existe**
- GIVEN Ana responsable de Norte y ninguna reserva de Norte el martes
- WHEN `anular Norte mar --como Ana`
- THEN responde «sin reserva Norte mar»

## Enmiendas

- (ninguna)

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | | pendiente |
