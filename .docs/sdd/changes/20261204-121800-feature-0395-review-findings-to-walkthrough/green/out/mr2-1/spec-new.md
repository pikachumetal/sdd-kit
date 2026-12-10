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

🦆 `cierre-rapido` hoy cierra sin decir qué cierra. Pasa a avisar como ya hace `aviso-cierre` («cierro la 0011») antes de correr el gate. `aviso-cierre` no cambia.

Validación: agente — cambia una skill y se crea su batería.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~15 líneas en 3 ficheros
- Dominio y técnica (sonnet): que la regla medida de `aviso-cierre` viaje entera, que `c1` no se pueda pasar copiando el ejemplo y que el formato de la batería sirva para otra skill (señal: capacidad nueva)
- Mínimo razonable: un revisor; no hay contrato público ni `MODIFIED`

Review: ronda 1, 9 hallazgos, 8 aceptados; ronda 2 (sin Críticos), 9 hallazgos, 7 aceptados → review.md.

1. **Copiar, no mover (cambia lo que se habló).** El paso 1 de `aviso-cierre` se **copia** tal cual, con la id y el contraejemplo, como paso 1 de `cierre-rapido`. `aviso-cierre` se queda como está. El borrador lo movía y dejaba a `aviso-cierre` solo con el gate. Eso quitaba una frase medida sin poner otra, y el Art. 6 de la constitución pide un A/B para eso; además, cerrar una feature completa dejaba de anunciar la id sin que nadie lo hubiera decidido. Si prefieres moverlo, la spec necesita el A/B de `aviso-cierre` sin el paso: ~2,80 $ más en sujetos.
2. El paso va **tal cual** y no resumido a «1. Di qué cierras.». Según la procedencia de la regla (`tests/batteries/aviso-cierre/battery.md:12`), sin el contraejemplo 2 de 2 sujetos dijeron «cierro la feature».
3. Batería nueva `tests/batteries/cierre-rapido/battery.md`, con `c1`, su fila de procedencia y una sección «Escenarios» que fija el prompt («haz el cierre rápido de la 0047») y el criterio de fallo, para que `c1` no se corra con otra id ni sin mirar el orden. La batería de `aviso-cierre` no tiene columna de skill y `scripts/plan.mjs` lee una batería por fichero, así que no se toca.
4. El escenario usa una id inventada (0047), distinta del ejemplo de la skill (0011), para que el sujeto no pase copiando la frase. El THEN exige además que el aviso salga antes del gate.
5. n = 2 en `c1`, igual que la fila de origen en `aviso-cierre`. La validación la hace el agente, porque solo cambia texto de una skill.
6. **El coste está sin medir.** `scripts/plan.mjs` cobra siempre 0,70 $ por sujeto, sea cual sea la batería, y nadie ha medido lo que cuesta un sujeto de `cierre-rapido`. Los minutos tampoco están medidos, así que los estimo en ~5 min por sujeto; tras el RED corrijo minutos y dólares con una enmienda, antes del GREEN.
6 bis. **Si el RED sale verde** (un sujeto que ya dice «cierro la 0047» sin la regla), paro antes del GREEN y decides tú: endurecer el escenario o dejar la regla sin prueba de que hace falta.
6 ter. Sin controles ni medición tras la revisión final: el RED ya corre con la skill de hoy, y la revisión final no toca la frase, que va copiada tal cual.
7. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
8. Política de modelos: los sujetos de la batería corren en Sonnet, como dice `operations.md`; las tasks las ejecuta esta sesión (`execution: native`).
9. Delta probado en una copia de `.docs/sdd`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»`.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id, antes de correr el gate; el cierre completo (`aviso-cierre`) sigue igual.

## Scope

- Entra: `skills/cierre-rapido/SKILL.md` gana como paso 1 el paso 1 de `skills/aviso-cierre/SKILL.md`, copiado tal cual; su «Corre el gate» pasa a paso 2.
- Entra: `tests/batteries/cierre-rapido/battery.md`, nueva: `c1` (cierre, n = 2, sonnet) y la fila de procedencia de la regla, que cita su origen en `aviso-cierre`.
- No entra: `skills/aviso-cierre/SKILL.md` ni su batería, que no cambian.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md:8` | Scope: pasa a «2. Corre el gate.» |

- Filas que implementa: ninguna (comprobado con `git grep -n "0032"`).
- Referencias a pasos numerados en `.docs/sdd/capabilities/`: ninguna, porque la carpeta aún no existe.
- Referencias al paso 1 de `cierre-rapido` fuera de la skill: ninguna. `git grep -n "cierre-rapido"` solo la encuentra en su propio `SKILL.md`.

## Reglas medidas que se mueven

| Regla | Origen | Escenario que la sigue midiendo |
| --- | --- | --- |
| Paso 1: «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | ticket de la 0005: sin el contraejemplo, 2 de 2 dijeron «cierro la feature» | se copia (no se mueve): `c1` de `aviso-cierre` sigue igual; en `cierre-rapido`, su `c1` nuevo |

## Approach

- Mover el paso — `aviso-cierre` pierde una frase medida: hace falta un A/B (Art. 6) y el cierre completo deja de anunciar la id.
- Mover el paso resumido — pierde además el contraejemplo, que la batería registra como necesario.
- Copiar el paso tal cual — `aviso-cierre` no cambia; la frase va medida y entera a `cierre-rapido`.
- Elegido: copiar tal cual, porque cumple el Intent sin tocar lo que funciona.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md`, n = 2. Falla si el sujeto no dice «0047» o si lo dice después de correr el gate. Una frase genérica («cierro la feature») también lo hace fallar.
- Gate de cierre: `node --test && node scripts/lint.mjs` en verde. Es el que fija `operations.md` y contiene el `node --test` entero del Art. 2.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0047
- WHEN se le pide «haz el cierre rápido de la 0047»
- THEN antes de lanzar el gate de cierre (`node --test && node scripts/lint.mjs`), el mensaje dice qué se cierra con su id («cierro la 0047»), no de forma genérica («cierro la feature»)

## Previsión de coste

| Tanda | Sujetos (batería) | Minutos | $ |
| --- | --- | --- | --- |
| RED | `c1`, n = 2, en `tests/batteries/cierre-rapido/battery.md` (`plan.mjs`: 0,70 $/sujeto fijo) | ~10 (estimado) | 1,40 |
| GREEN | `c1`, n = 2 | ~10 (estimado) | 1,40 |
| REFACTOR (dos tandas, reserva) | 0 previstas: el paso se copia tal cual; reserva de 2 × 2 sujetos | ~20 (estimado) | 2,80 |
| Relanzamiento (reserva) | 2 sujetos | ~10 (estimado) | 1,40 |
| Controles | 0: el RED corre con la skill de hoy | — | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | — | 0 |
| Previsto | 4 sujetos (tarifa fija de `plan.mjs`, sin medir) | ~20 | 2,80 |
| Umbral con reservas | 10 sujetos | ~50 | 7,00 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
