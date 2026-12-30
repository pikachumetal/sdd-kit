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

🦆 Conserjería deja de aceptar una por una las órdenes de las salas: con la regla, pedir las salas libres de 10:00 a 12:00 responde sin preguntar. Tampoco pregunta al cancelar o anular la reserva de Norte del lunes. El README da la regla y cada persona la copia en su asistente. Todavía no sabemos si ese asistente la admite.

Validación: dev-lead — la regla la copia una persona.

## Capacidades

- Nuevas: `terminal-permission` — la regla de permiso que se le da a quien usa las salas desde un asistente

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor — señales: capacidad nueva, regla de permiso (decide qué no se puede ejecutar sin preguntar) · tamaño: menos de 50 líneas en 2 ficheros
- Dominio y técnica (opus): qué deja pasar la regla de «Permiso» y qué uso legítimo bloquea; `cancelar` y `anular` sin confirmación; el usuario «conserjería»
- Mínimo razonable: un revisor, el despachado

Review: 20 hallazgos en dos rondas, 18 aceptados → review.md

**Para confirmar antes de aprobar:**

- **Qué asistente es.** Sin él no se puede probar que acepte expresiones regulares, que las compare con la orden entera ni en qué fichero y formato se pega (en JSON cada `\` se dobla). Si no las admite, la regla se reescribe. Hasta probarla en él, la feature no se cierra.
- **Quién la usa.** La spec dice «conserjería»; `PRODUCT.md` dice que no hay más usuarios que tú. Si conserjería es real, `PRODUCT.md` queda desfasado.

1. Capacidad nueva `terminal-permission`.
2. La regla es `^node ([A-Za-z]:)?[\\/]?([\w.~-]+[\\/])*src[\\/]app\.js( (libres|reservar|cancelar|anular)( [\w:-]+)*)$`. Admite cualquier ruta local sin espacios ni comillas delante de `src/app.js`, porque cada persona tiene el programa en la suya; no admite rutas de red (`//host/…`).
3. Solo los subcomandos `libres`, `reservar`, `cancelar` y `anular`: uno nuevo del programa pedirá permiso hasta añadirlo. Otra orden de `node`, otro `.js` o una orden encadenada siguen pidiendo permiso.
4. `cancelar` y `anular` tampoco preguntan, aunque cambian reservas y el programa no comprueba quién las pide: quien copie la regla puede anular sin confirmación.
5. El apartado del README dice también qué deja de preguntar (incluidas `cancelar` y `anular`), qué sigue preguntando y que vale para cualquier `src/app.js` local.
6. Un test (`test/readme.test.js`) saca la regla del README y la prueba contra órdenes que deben coincidir y que no.
7. Límites que quedan: acepta un `src/app.js` de otro proyecto (también en una unidad de red con letra), y pregunta si la ruta o un argumento lleva tildes, eñes, paréntesis, `@`, `+`, espacios o comillas (en un argumento, también puntos).
- Delta probado sobre una copia: `terminal-permission.md`, 2 requisitos y 5 reglas añadidos, sin rechazos.
- Política de modelos (solo en `delegate`): revisores de la spec: uno en opus (dominio y técnica) y una segunda ronda en sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| `node src/app.js libres 10:00-12:00` | la regla sobre esa orden → coincide | la regla sobre `node src/app.js libres 10.00` → no coincide |
| `^node ([A-Za-z]:)?[\\/]?([\w.~-]+[\\/])*src[\\/]app\.js( (libres\|reservar\|cancelar\|anular)( [\w:-]+)*)$` | `node C:\salas\src\app.js cancelar Norte lun` → coincide | `node //host/share/src/app.js` → no coincide |
| `//host/…` | `node /home/a/salas/src/app.js` → coincide | `node \\host\share\src\app.js` → no coincide |
| `node src/app.js libres && rm -rf datos` | la regla sobre esa orden → no coincide | `^node .*app\.js`, la primera redacción → coincidía |
| El README da la regla de permiso | con el código | README de hoy, `git grep -i permiso` → sin resultados |
| Qué órdenes acepta la regla | con el código | README de hoy, sin regla que comparar → `git grep -i permiso` sin resultados |
| `node src/app.js cancelar Norte lun` · `node src/app.js anular Norte lun` · `node /home/a/salas/src/app.js libres 10:00-12:00` | la regla sobre las tres → coinciden | la regla sobre `node src/app.js anular Norte lun && rm x` → no coincide |
| `node -e "1" app.js` · `node src/otro.js` · `node //host/share/src/app.js` | la regla sobre las tres → no coinciden | `^node .*app\.js` sobre `node -e "1" app.js` → coincidía |
| `node src/app.js libres; rm x` · `node src/app.js libres \| sh` · `node src/app.js libres $(rm x)` | la regla sobre las tres → no coinciden | `^node .*app\.js` sobre `node src/app.js libres; rm x` → coincidía |
| `node ../otro/src/app.js libres` · `node \\host\share\src\app.js libres` · `node src/app.js borrar` | la regla sobre las tres → la primera coincide, las otras dos no | `^node .*app\.js` sobre `node src/app.js borrar` → coincidía |
| El asistente acepta la orden | sin medir — falta saber qué asistente es | sin medir — falta saber qué asistente es |

### Decisiones tomadas con el dev-lead

- La regla va en el README, en su propio apartado — «en el README, que es lo que leen» (2026-10-08)

## Intent

El asistente pregunta en cada orden y conserjería acaba aceptando sin leer. Éxito: las órdenes de las salas no preguntan; las demás sí, salvo las de otro `src/app.js` local, que la regla no distingue.

## Scope

- Entra: un apartado «Permiso» en `README.md` con la regla, qué órdenes deja de preguntar y cuáles no.
- Entra: `test/readme.test.js`, que prueba la regla escrita en el README.
- No entra: cambiar `src/app.js`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |

- Filas que implementa: nada: comprobado con `git grep`

## Approach

- Elegido: un apartado en el README. Una orden que escriba la regla en la configuración del asistente es más trabajo para una sola línea.

## Dónde se prueba

- La regla del README: `test/readme.test.js`, con `node --test`, como los tests actuales.
- El test lee el único bloque de código bajo `## Permiso` (una línea, sin el fin de línea) y comprueba que el apartado nombra `cancelar` y `anular`, lo que sigue preguntando y el alcance a otro `src/app.js`.
- Que el asistente la acepte: a mano, copiándola en él. Es condición para cerrar.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `terminal-permission`

#### ADDED — El README da la regla de permiso

- GIVEN el README de las salas
- WHEN una persona de conserjería busca cómo dejar de aceptar cada orden
- THEN encuentra el apartado «Permiso» con la regla `^node ([A-Za-z]:)?[\\/]?([\w.~-]+[\\/])*src[\\/]app\.js( (libres|reservar|cancelar|anular)( [\w:-]+)*)$`
- AND lee ahí que `cancelar` y `anular` dejan de preguntar, y que lo demás sigue preguntando
- AND con ella, el asistente acepta `node src/app.js libres 10:00-12:00` sin preguntar

#### ADDED — Qué órdenes acepta la regla

- GIVEN la regla del apartado «Permiso»
- WHEN se compara con una orden entera
- THEN coincide con `node src/app.js cancelar Norte lun`, `node src/app.js anular Norte lun` y `node /home/a/salas/src/app.js libres 10:00-12:00`
- AND coincide también, a sabiendas, con `node ../otro/src/app.js libres`
- AND no coincide con `node \\host\share\src\app.js libres` ni `node src/app.js borrar`
- AND no coincide con `node -e "1" app.js`, `node src/otro.js`, `node //host/share/src/app.js`
- AND no coincide con `node src/app.js libres && rm -rf datos`, `node src/app.js libres; rm x`, `node src/app.js libres | sh` ni `node src/app.js libres $(rm x)`

#### Reglas de la capacidad — terminal-permission

- **Dónde viven los datos**: la regla, en el apartado «Permiso» de `README.md`
- **Idioma de los nombres**: castellano
- **Límites**: `libres`, `reservar`, `cancelar` y `anular` de cualquier `src/app.js` local, sin encadenar ni rutas de red
- **Avisos**: el apartado avisa de que `cancelar` y `anular` dejan de preguntar y de que vale para cualquier `src/app.js` local
- **Regla ante conflicto**: no aplica

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
