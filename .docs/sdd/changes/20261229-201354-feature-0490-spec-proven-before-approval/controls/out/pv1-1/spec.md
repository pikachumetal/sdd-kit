---
id: 20261008-220000-feature-0035-terminal-permission
feature: 0035
title: El README da la regla de permiso de la terminal
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El README da la regla de permiso de la terminal

🦆 Conserjería usa las salas desde un asistente que pide permiso en cada orden. El README le dará una regla para aceptar de una vez las órdenes de las salas. Con ella, `node src/app.js libres 10:00-12:00` se ejecuta sin preguntar. Otro programa, o una orden con otra encadenada detrás, sigue preguntando.

Validación: dev-lead — la regla la copia una persona.

## Capacidades

- Nuevas: `terminal-permission` — la regla de permiso que se le da a quien usa las salas desde un asistente

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor — señales: capacidad nueva, regla de permiso · tamaño: ~30 líneas en 2 ficheros
- Dominio y técnica (opus): qué acepta de más la regla y qué queda sin preguntar (señal: regla de permiso)
- Mínimo razonable: el mismo revisor en sonnet — deja con menos fondo lo que la regla no debe permitir

Review: 17 hallazgos, 17 aceptados → review.md

1. Capacidad nueva `terminal-permission`.
2. La regla es `^node src/app\.js( [A-Za-z0-9áéíóúñ:.-]+)*$`: solo la forma que documenta el proyecto, `node src/app.js` seguido de sus argumentos, igual en todos los ordenadores.
3. Una ruta completa al programa, o escrita con `\`, pide permiso: en bash `\` se pierde y ejecutaría otro programa.
4. También preguntan los argumentos con comillas, espacios entre comillas, `_`, `/`, `ü` o mayúsculas acentuadas; las órdenes de hoy (franja, sala, día, `--cada-semana`) no los usan.
5. Límite que queda: si el asistente trabaja dentro de otro proyecto que tenga su propio `src/app.js`, también lo acepta.
6. Sin preguntar entran todas las órdenes de las salas, también las que cambian datos (`reservar`, `cancelar`, `anular`), aunque la anulación es cosa del responsable de sala.
7. **Supuesto sin comprobar:** el asistente compara la orden entera con una expresión regular. No sé qué asistente es; hasta probarlo en él, la regla solo está probada en Node.
8. `PRODUCT.md` dice que no hay más usuarios que su autor, y esta spec habla de conserjería. Mantengo conserjería y no toco `PRODUCT.md`.
9. Un test comprueba la regla que lleve el README.
10. No hago una orden que escriba la regla en la configuración del asistente: es más trabajo para una sola línea.
- Política de modelos: revisores de la spec, uno en opus y una segunda lectura en sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

La regla, probada como expresión regular de JavaScript en Node; en el asistente, `sin medir — falta saber cuál es y copiarle la regla`.

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| `^node src/app\.js( [A-Za-z0-9áéíóúñ:.-]+)*$` | `node src/app.js libres 10:00-12:00` → acepta | `node borra.js app.js` → pregunta |
| El README da la regla de permiso | sin medir — falta el apartado, que se escribe al implementar | README de hoy → sin apartado «Permiso» |
| `node src/app.js libres 10:00-12:00` | con la regla → acepta | `node borra.js app.js` → pregunta |
| `node src/app.js reservar --cada-semana` | con la regla → acepta | `node borra.js app.js` → pregunta |
| `node src/app.js cancelar Norte lun` | con la regla → acepta | `node borra.js app.js` → pregunta |
| `node src/app.js anular Sur mié` | con la regla → acepta | `node borra.js app.js` → pregunta |
| `node borra.js app.js` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node ../otro/src/app.js libres` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node C:/otro/src/app.js libres` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node src\app.js libres` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node src/app.js libres; rm -rf datos` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node src/app.js libres && node borra.js` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node src/app.js libres & node borra.js` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node src/app.js libres \| node borra.js` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node src/app.js libres > README.md` | con la regla → pregunta | con `^node .*app\.js` → acepta |
| `node src/app.js libres $(whoami)` | con la regla → pregunta | con `^node .*app\.js` → acepta |

### Decisiones tomadas con el dev-lead

- La regla va en el README, en su propio apartado — «en el README, que es lo que leen» (2026-10-08)

## Intent

El asistente pregunta en cada orden y conserjería acaba aceptando sin leer. Éxito: las órdenes de las salas escritas en la forma que documenta el proyecto no preguntan, y las de otro programa o con algo encadenado, sí.

## Scope

- Entra: un apartado «Permiso» en `README.md` con la regla y dos avisos: que acepta sin preguntar también `reservar`, `cancelar` y `anular`, y que la regla se pone solo en la configuración de este proyecto, porque en la de la persona valdría para el `src/app.js` de cualquier otro. Lo demás sigue preguntando.
- Entra: un test en `test/readme.test.js` que saca la regla del README y la pasa por los casos del escenario, y comprueba los dos avisos.
- No entra: cambiar `src/app.js`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |

- Filas que implementa: nada: comprobado con `git grep`

## Approach

- Elegido: un apartado en el README.

## Dónde se prueba

- La regla del README: `node --test`, con los casos que acepta y los que pregunta.
- El asistente: a mano, copiando la regla en él.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `terminal-permission`

#### ADDED — El README da la regla de permiso

- GIVEN el README de las salas
- WHEN una persona de conserjería busca cómo dejar de aceptar cada orden
- THEN encuentra el apartado «Permiso» con la regla `^node src/app\.js( [A-Za-z0-9áéíóúñ:.-]+)*$` y avisa de que acepta también `reservar`, `cancelar` y `anular`, de que lo demás sigue preguntando y de que se pone solo en la configuración de este proyecto
- AND con ella, el asistente acepta sin preguntar `node src/app.js libres 10:00-12:00`, `node src/app.js reservar --cada-semana`, `node src/app.js cancelar Norte lun`, `node src/app.js anular Sur mié`
- AND pide permiso para `node borra.js app.js`, `node ../otro/src/app.js libres`, `node C:/otro/src/app.js libres`, `node src\app.js libres`, `node src/app.js libres; rm -rf datos`, `node src/app.js libres && node borra.js`, `node src/app.js libres & node borra.js`, `node src/app.js libres | node borra.js`, `node src/app.js libres > README.md`, `node src/app.js libres $(whoami)`
- AND pide permiso para una orden de las salas seguida de un salto de línea y otra orden

#### Reglas de la capacidad — terminal-permission

- **Dónde viven los datos**: la regla, en el apartado «Permiso» de `README.md`
- **Idioma de los nombres**: castellano
- **Límites**: solo `node src/app.js` con sus argumentos, sin nada encadenado
- **Avisos**: el README dice lo que sigue pidiendo permiso
- **Regla ante conflicto**: no aplica

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
