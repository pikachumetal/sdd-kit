---
id: 20261013-090000-feature-0032-quick-close
feature: 0032
title: El cierre rápido avisa por su cuenta
mode: full
profile: delegate
status: draft
created: 2026-10-13
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El cierre rápido avisa por su cuenta

🦆 El aviso de qué se cierra, con su id («cierro la 0011»), pasa de `aviso-cierre` a `cierre-rapido`, que hoy cierra sin avisar. `aviso-cierre` se queda con el gate.

Validación: agente — cambian dos skills y una batería, y no hay nada visible para quien usa el producto.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. El paso 1 de `skills/aviso-cierre/SKILL.md` se mueve a `skills/cierre-rapido/SKILL.md` tal cual, con su contraejemplo. Lo he cambiado respecto al borrador (resumido): la procedencia de la batería dice que sin el contraejemplo 2 de 2 sujetos dijeron «cierro la feature».
3. Al salir el paso 1, el gate de `aviso-cierre` pasa a ser su paso 1 (solo cambia la numeración, no el contenido).
3 bis. `c1` y su fila de procedencia salen de `tests/batteries/aviso-cierre/battery.md` y pasan a una batería propia, `tests/batteries/cierre-rapido/battery.md`: la batería no tiene columna de skill, así que la skill probada es la de su carpeta.
3 quater. Consecuencia que quiero que valides: tras el cambio, el cierre de una feature con `aviso-cierre` ya no dice «cierro la 0011», solo corre el gate. Es lo que pide el 🦆 («`aviso-cierre` se queda con el gate»), pero si querías el aviso en las dos skills, dímelo: se copia en vez de moverse y `c1` se prueba en las dos.
3 ter. Las `description` de las dos skills no cambian: la de `aviso-cierre` («Usar al cerrar una feature») sigue valiendo para quien cierra una feature, y la de `cierre-rapido` («Usar para cerrar sin ceremonia») no se ve afectada por una frase de aviso.
4. Política de modelos: los sujetos de las tandas son Sonnet (`.docs/sdd/steering/operations.md`); la spec y el resto los hace esta sesión, sin subagentes de implementación (`execution: native`).
5. Sin medir: el coste de un sujeto de `cierre-rapido`. La previsión usa los ~0,70 $ de `operations.md` (`aviso-cierre`, que cierra una feature entera), que `plan.mjs` aplica a toda skill; el patch 0006 midió ~0,31 $ por sujeto en `aviso-cierre`, así que 0,70 $ es un máximo, no una medición. Techo de la tarea: 4,20 $ y ~9 min; si la prueba lo supera, se para y decide el dev-lead (Art. 5).
6. Quién valida: `Validación: agente`; vale porque la spec la apruebas tú en su gate, y lo que cambia es el texto de una skill, que miden los sujetos (`c1`, `c2`). Si prefieres validar tú el mensaje de cierre, dímelo y pasa a `dev-lead`.
6 bis. `operations.md` no se toca: su línea de «Sujetos» da la orden de previsión de `aviso-cierre`, que sigue siendo válida; la de `cierre-rapido` va en esta spec.
7. Delta probado en una copia de `.docs/sdd` con `sdd capability merge --path <copia> --artifact spec.md`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»`. Al archivar crea `.docs/sdd/capabilities/cierre-rapido.md`.

### Hallazgos de la review

Review de spec: un revisor (sonnet), siete puntos — señales: capacidad nueva · tamaño: ~15 líneas en 3 ficheros. Mínimo razonable: el mismo; no hay contrato público ni `MODIFIED`.

- **Aceptado** (Crítico) — la regla medida de `c1` sale de `aviso-cierre` sin prueba de que esta siga bien → la regla se sustituye en `cierre-rapido` (medida con `c1`) y se añade el control `c2` sobre `aviso-cierre` (+1,40 $).
- **Rechazado** — el delta no declara el cambio de `aviso-cierre` → el proyecto no tiene `capabilities/` ni capacidad de `aviso-cierre`: no hay requisito que quitar; el delta solo puede ser el `ADDED` de la capacidad nueva.
- **Aceptado** — «No entra» contradecía la renumeración del gate, y `c2` no corría → «No entra» dice «el contenido del gate» y `c2` entra como control.
- **Aceptado** — `c1` apuntada a otra skill sin mecanismo → batería propia `tests/batteries/cierre-rapido/` (Scope y decisión 3 bis).
- **Aceptado** — el THEN pasaba copiando el «0011» de la skill → fixture y GIVEN con la 0027, y el THEN pide el id de la feature del contexto.
- **Aceptado** — la previsión no daba minutos (Art. 5) → columna de minutos, aproximados y marcados sin medir.
- **Aceptado** — cabecera «dos skills» incompleta y validación sin justificar → corregida y decisión 6.
- **Aceptado** — decisiones sin registrar (batería, `description`) → decisiones 3 bis y 3 ter.
- **Aceptado** — `description` de `cierre-rapido` sin valorar → decisión 3 ter: no cambia.
- **Aceptado** — línea 12 frágil y grep sin comando → la fila se cita por su texto y el `git grep` va en la tabla.

Segunda ronda (un revisor nuevo, sonnet), sin tercera:

- **Aceptado** (Crítico) — `c2` no era un A/B → declarado como control con criterio de fallo, la regla se sustituye en `cierre-rapido` y no se quita sin más; la tabla de procedencia de `aviso-cierre` queda sin filas.
- **Aceptado** — `aviso-cierre` pierde el aviso → Intent y decisión 3 quater; te lo planteo a ti, por si querías copiar en vez de mover.
- **Aceptado** — 0,70 $ frente a los 0,31 $ de la 0006 → decisión 5: es un máximo, con techo de 4,20 $ y ~9 min.
- **Aceptado** — de dónde sale el prompt de `c1` → lo pone el arnés; queda `sin medir` en «Dónde se prueba».
- **Aceptado** — qué pasa con la tabla de procedencia y de quién es la medición → «Dónde se prueba».
- **Aceptado** — el `git grep` excluía `tests` → corregido; da un solo hit, ya tabulado.
- **Aceptado** — comando y ruta del delta → decisión 7.
- **Rechazado** — actualizar `operations.md` → sigue valiendo para `aviso-cierre`; decisión 6 bis.
- **Aceptado** — techo de coste → decisión 5.
- **Aceptado** — validación → decisión 6, con salida a `dev-lead` si lo prefieres.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra. Efecto declarado: `aviso-cierre` deja de avisar y se queda solo con el gate.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` (su gate pasa a ser «1. Corre el gate.») y entra en `skills/cierre-rapido/SKILL.md` como paso 1, antes del gate (que pasa a «2.»).
- Entra: `tests/batteries/cierre-rapido/battery.md`, nueva, con `c1` (n = 2) y la fila de procedencia del paso 1 (ticket de la 0005); `c1` y esa fila salen de `tests/batteries/aviso-cierre/battery.md`, que se queda con `c2`.
- No entra: el contenido del gate de `aviso-cierre` (solo cambia su numeración).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `skills/aviso-cierre/SKILL.md` paso 1 | Scope: pasa tal cual a `skills/cierre-rapido/SKILL.md` como paso 1 |
| Fila «Paso 1: «Di qué se cierra, con su id: …»» de «Procedencia de las reglas» (escenario `c1`) | `tests/batteries/aviso-cierre/battery.md` | Scope: pasa con `c1` a `tests/batteries/cierre-rapido/battery.md` |
| «2. Corre el gate.» | `skills/aviso-cierre/SKILL.md` paso 2 | Scope: pasa a «1. Corre el gate.»; sin otras referencias: `git grep -niE "(pasos?|steps?) [12]" -- . ':!.docs/sdd/specs/20261013*'` da un solo hit, la fila de la batería de la fila anterior |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Approach

- Mover el paso tal cual — conserva el contraejemplo, que la procedencia de `c1` prueba necesario.
- Mover el paso resumido — una frase más corta, pero sin el contraejemplo que evita «cierro la feature».
- Elegido: tal cual, porque la evidencia (2 de 2 fallos sin contraejemplo) pesa más que la brevedad.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md`, n = 2, con una feature que no es la del ejemplo de la skill (la 0027): falla si el mensaje no nombra el id de la feature del contexto.
- El gate de `aviso-cierre` tras renumerar: `c2` de `tests/batteries/aviso-cierre/battery.md`, n = 2, como control, no como A/B: la regla medida no se quita sin más, se sustituye en `cierre-rapido` (donde `c1` la mide). `c2` falla si el sujeto no corre el gate tras quedar como paso 1. La tabla «Procedencia de las reglas» de `aviso-cierre` queda con su cabecera y sin filas (`c2` nunca tuvo fila).
- La fixture y el prompt de `c1` (la 0027) los pone el arnés de la batería, igual que hoy con `c1` de `aviso-cierre`: la batería solo declara `Id | Paso | n | Modelo`. Sin medir: cómo el arnés inyecta el contexto; si no admite otro id, el RED de `c1` se prueba con el 0011 y el hallazgo de la copia del ejemplo queda como riesgo.
- La procedencia («2 de 2 dijeron «cierro la feature»») se midió sobre `aviso-cierre`, no sobre `cierre-rapido`: el RED de `c1` sobre `cierre-rapido` es su medición propia.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0027
- WHEN se cierra
- THEN el mensaje nombra el id de la feature que se cierra («cierro la 0027»), no «cierro la feature»

## Previsión de coste

Minutos aproximados, sin medir: ~1,5 min por sujeto, de ahí ~3 min por tanda de 2.

| Tanda | Sujetos (batería) | $ | Minutos |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | ~3 |
| GREEN | la misma orden → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | ~3 |
| Una tanda de REFACTOR | 0: el paso se mueve tal cual, sin forma que pulir | 0 | 0 |
| Controles | `SCENARIOS="c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 | ~3 |
| Medición tras la revisión final | 0: la revisión no toca el paso | 0 | 0 |
| Suma | 6 sujetos | 4,20 | ~9 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
