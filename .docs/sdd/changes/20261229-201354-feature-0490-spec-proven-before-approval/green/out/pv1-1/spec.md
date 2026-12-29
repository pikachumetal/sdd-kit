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

🦆 Conserjería usa las salas desde un asistente que pide permiso en cada orden. El README le dará una regla para pegar en ese asistente: con ella, pedir las salas libres de 10:00 a 12:00 ya no pregunta. Reservar, cancelar y anular tampoco preguntan. Una orden ajena, o una de salas con otra pegada detrás, sigue pidiendo permiso.

Validación: dev-lead — la regla la copia una persona.

## Capacidades

- Nuevas: `terminal-permission` — la regla de permiso que se le da a quien usa las salas desde un asistente

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor — señales: capacidad nueva, regla de permiso · tamaño: ~40 líneas en 2 ficheros
- Dominio y técnica (opus): qué ejecuta la regla sin preguntar y qué no, con `cancelar` y `anular` (señal: regla de permiso)
- Mínimo razonable: el mismo, un revisor — sin él no se lee qué órdenes ajenas acepta la regla

Review: 18 hallazgos, 15 aceptados → `review.md`
- Crítico rechazado: limitar la regla a `libres` o por rol. El Intent pide que las órdenes de las salas no pregunten, y el programa no tiene roles; queda dicho en la decisión 4.

Política de modelos: revisores de la spec: uno en opus y la segunda lectura en sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta 3

1. Capacidad nueva `terminal-permission`.
2. La regla es `^node src/app\.js( [A-Za-z0-9áéíóúñÁÉÍÓÚÑ:.-]+)*$`. Está pensada para usarse desde la carpeta del programa, pero no lo comprueba: en otra carpeta con su propio `src/app.js`, también lo acepta.
3. Sigue preguntando todo lo que no sea esa forma: rutas completas o con `\`, comillas, encadenados y cualquier carácter fuera de los de «Límites» (una fecha `12/05`, por ejemplo).
4. `cancelar` y `anular` se ejecutan sin preguntar, aunque cambian reservas y `PRODUCT.md` reserva la anulación al responsable de sala. Igual las órdenes que el programa gane después. Si alguna debe preguntar, elige «Cambios».
5. `sin medir`: no sé qué asistente usa conserjería. La regla está probada como expresión regular de JavaScript. Al validar, si el asistente no admite expresiones regulares o no pregunta ante `node src/app.js libres; echo x`, la regla no se publica.
6. `PRODUCT.md` dice que no hay más usuarios que su autor, y esta spec habla de conserjería. No lo cambio aquí.
7. Añado `test/permiso.test.js`, que lee el apartado del README, ejecuta la regla y comprueba sus avisos.

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| `^node src/app\.js( [A-Za-z0-9áéíóúñÁÉÍÓÚÑ:.-]+)*$` | `node src/app.js libres 10:00-12:00` → acepta | `node src/app.js libres; rm -rf ~` → pregunta |
| `node src/app.js libres 10:00-12:00` | la regla → acepta | `node borrar.js app.js` → la regla pregunta |
| El README da la regla de permiso | con el código, `node --test test/permiso.test.js` → `sin medir — falta escribir la prueba y el apartado` | hoy, `grep -c Permiso README.md` → `0` |
| `node src/app.js reservar Norte --cada-semana` | la regla → acepta | `node src/app.js reservar Norte --cada-semana; rm -rf ~` → pregunta |
| `node src/app.js cancelar Norte lun` | la regla → acepta | `node src/app.js cancelar "Norte" lun` → pregunta |
| `node src/app.js anular Norte lun` | la regla → acepta | `node src/app.js anular Norte lun; rm -rf ~` → pregunta |
| `node src/app.js libres; rm -rf ~` | la regla → pregunta | `node src/app.js libres` → la regla acepta |
| `node /home/ana/salas/src/app.js` | la regla → pregunta | `node src/app.js` → la regla acepta |
| `node borrar.js app.js` | la regla → pregunta | `node src/app.js libres` → la regla acepta |
| `node src/app.js …` | `node src/app.js libres` → acepta | `node src\app.js libres` → pregunta |
| `node src/app.js libres; echo x` | la regla → pregunta; en el asistente, `sin medir — falta saber cuál es` | `node src/app.js libres` → la regla acepta |

### Decisiones tomadas con el dev-lead

- La regla va en el README, en su propio apartado — «en el README, que es lo que leen» (2026-10-08)

## Intent

El asistente pregunta en cada orden y conserjería acaba aceptando sin leer. Éxito: las órdenes de las salas, escritas como `node src/app.js …`, no preguntan, y las demás, sí.

## Scope

- Entra: un apartado «Permiso» en `README.md` con la regla, que se pega en los permisos del asistente, qué acepta y qué sigue preguntando.
- Entra: `test/permiso.test.js`.
- No entra: cambiar `src/app.js` ni `PRODUCT.md`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |

- Filas que implementa: nada: comprobado con `git grep`

## Approach

- Elegido: un apartado en el README. Una orden que escriba la regla en la configuración del asistente es más trabajo para una sola línea.

## Dónde se prueba

- `node --test`: lee el apartado «Permiso», ejecuta la regla contra las órdenes del escenario y comprueba los avisos y dónde se pega.
- A mano, al validar: copiar la regla en el asistente, pedirle `libres` (no pregunta) y `node src/app.js libres; echo x` (pregunta).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `terminal-permission`

#### ADDED — El README da la regla de permiso

- GIVEN el README de las salas
- WHEN una persona de conserjería busca cómo dejar de aceptar cada orden
- THEN encuentra el apartado «Permiso» con la regla `^node src/app\.js( [A-Za-z0-9áéíóúñÁÉÍÓÚÑ:.-]+)*$`
- AND la regla acepta `node src/app.js libres 10:00-12:00`, `node src/app.js reservar Norte --cada-semana`, `node src/app.js cancelar Norte lun` y `node src/app.js anular Norte lun`
- AND no acepta `node borrar.js app.js` ni `node /home/ana/salas/src/app.js`
- AND no acepta `libres` encadenado o redirigido con `;`, `&&`, `|`, `>`, `$(…)`, acento grave o salto de línea, ni argumentos entre comillas
- AND el apartado dice que la regla se pega en los permisos del asistente
- AND el apartado avisa de que `cancelar`, `anular` y las órdenes que se añadan después no preguntan
- AND el apartado avisa de que en otra carpeta con su propio `src/app.js` la regla también lo acepta
- AND el apartado dice que todo lo demás sigue preguntando, con la fecha `12/05` como ejemplo

#### Reglas de la capacidad — terminal-permission

- **Dónde viven los datos**: la regla, en `README.md`
- **Idioma de los nombres**: castellano
- **Límites**: solo `node src/app.js` con argumentos sin comillas, de letras sin diéresis, cifras, `:`, `.` y `-`
- **Avisos**: el README avisa de que `cancelar`, `anular` y las órdenes futuras no preguntan, y de que otra carpeta con `src/app.js` también se acepta
- **Regla ante conflicto**: no aplica

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
