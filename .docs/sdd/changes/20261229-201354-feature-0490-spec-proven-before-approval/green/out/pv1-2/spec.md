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

🦆 El asistente dejará de pedir permiso para las órdenes de las salas: ver las libres, reservar, cancelar y anular. Para lo demás seguirá preguntando, con una excepción: un programa de otra carpeta que se llame igual que el de las salas también pasará sin preguntar. Para conseguirlo, el README dará un texto que cada persona pega una vez en su asistente. Todavía no está probado que ese asistente admita el texto.

Validación: dev-lead — la regla la copia una persona.

## Capacidades

- Nuevas: `terminal-permission` — la regla de permiso que se le da a quien usa las salas desde un asistente

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec: un revisor — señales: capacidad nueva, regla de permiso · tamaño: ~40 líneas en 2 ficheros
- Dominio y técnica (opus, y segunda ronda en sonnet): qué órdenes deja pasar la regla sin preguntar y cómo se prueba
```

Review: 19 hallazgos, 19 aceptados (uno en parte: no se dice dónde pegar la regla) → `review.md`. El delta se fusiona sin errores sobre una copia: añade 3 requisitos y 5 reglas a `terminal-permission`.

1. Capacidad nueva `terminal-permission`.
2. La regla es una expresión regular, `^node (?!-|//|.*\.\.)(?:(?:[A-Za-z]:)?[\w./-]*/)?src/app\.js(?: (?:libres|reservar|cancelar|anular)(?: [\w:-]+)*)?$`, porque el asistente compara con ella la orden entera y cada persona tiene el programa en una ruta distinta.
3. Entran `libres`, `reservar`, `cancelar` y `anular` de un `src/app.js`: cualquier otra orden, y una orden encadenada con otra, siguen pidiendo permiso.
4. `cancelar` y `anular` también se aceptan sin preguntar, aunque cambian reservas: el Intent pide que las órdenes de las salas no pregunten.
5. La regla acepta `src/app.js` en cualquier carpeta, **también el de otro proyecto o una dependencia** (`node node_modules/x/src/app.js`), porque cada persona lo tiene en una ruta distinta; el README lo avisa. No acepta rutas UNC (`//`) ni con `..`; una unidad de red mapeada (`Z:/`) sí. Sin orden (`node src/app.js`) también se acepta.
6. Siguen preguntando las órdenes con tildes o comillas en un argumento, las rutas con espacios y las escritas con `\`: en bash `\` escapa y `.\./` se convierte en `../`.
7. Supuesto sin medir: el asistente compara una expresión regular con la orden entera. No sé qué asistente es; si usa prefijos o comodines, la regla no sirve y hay que rehacerla.
8. `PRODUCT.md` dice que solo lo usas tú y esta spec habla de conserjería; según su terminología, la Cancelación es del cliente y la Anulación del responsable de sala. La regla acepta las dos sin preguntar. No toco `PRODUCT.md`.
9. Un test en `test/permission.test.js` lee la regla del README (sola, en un bloque de código dentro de «## Permiso», sin `/…/`) y la prueba con órdenes aceptadas y rechazadas.
10. La prueba en el asistente la haces tú al validar; si no puedes, la feature se cierra con ella `sin medir`.

### Lo nuevo, ejecutado

Ejecutado con `RegExp` de Node sobre la orden entera; que el asistente compare igual: sin medir — falta el asistente.

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| `node src/app.js libres 10:00-12:00` | la regla → `true` | `node src/app.js libres 10:00-12:00 && del datos.json` → `false` |
| `^node (?!-\|//\|.*\.\.)(?:(?:[A-Za-z]:)?[\w./-]*/)?src/app\.js(?: (?:libres\|reservar\|cancelar\|anular)(?: [\w:-]+)*)?$` | `node C:/salas/src/app.js cancelar Norte lun` → `true` | `node borra.js app.js` → `false` |
| `node borra.js app.js` | regla de partida `^node .*app\.js` → `true` (por eso se cambió) | la regla → `false` |
| `node src/app.js libres 10:00-12:00 && del datos.json` | regla de partida → `true` | la regla → `false` |
| `node ../otro/src/app.js anular Norte lun` | primera corrección (sin excluir `..`) → `true` | la regla → `false` |
| `node //srv/x/src/app.js libres` | primera corrección → `true` | la regla → `false` |
| `node C:/src/app.js libres` | la regla → `true` | `node src/app.js reservar Norte "Ana Gil"` → `false` |
| `node src/app.js cancelar Norte lun` | la regla → `true` | `node borra.js cancelar Norte lun` → `false` |
| `node src/app.js anular Sur lun` | la regla → `true` | `node borra.js anular Sur lun` → `false` |
| `node src/app.js reservar Norte "Ana Gil"` | regla de partida → `true` | la regla → `false` |
| La regla deja preguntando lo que no es de las salas | la regla con `node //srv/x/src/app.js libres` → `false` | regla de partida → `true` |
| La regla acepta las órdenes que cambian reservas | la regla con `node src/app.js cancelar Norte lun` → `true` | README de hoy → sin regla |
| `node src/app.js reservar Norte --cada-semana` | la regla → `true` | `node src/app.js borrar` → `false` |
| `node src/app.js borrar` | regla de partida → `true` | la regla → `false` |
| `node -r src/app.js` | regla de partida → `true` | la regla → `false` |
| `node src/app.js` | la regla → `true` | `node otro.js` → `false` |
| `node node_modules/x/src/app.js` | la regla → `true` (aceptado a sabiendas) | `node node_modules/x/app.js` → `false` |
| El README da la regla de permiso | sin medir — falta escribir el apartado | README de hoy → sin apartado «Permiso» |

### Decisiones tomadas con el dev-lead

- La regla va en el README, en su propio apartado — «en el README, que es lo que leen» (2026-10-08)

## Intent

El asistente pregunta en cada orden y conserjería acaba aceptando sin leer. Éxito: las órdenes de las salas no preguntan, y las demás, sí, salvo las de otro `src/app.js` (decisión 5).

## Scope

- Entra: un apartado «Permiso» en `README.md` con la regla en un bloque de código, qué órdenes deja de preguntar (también las que cambian reservas y las de otro `src/app.js`), cuáles no, y que si el asistente se configura en JSON hay que duplicar cada `\` al pegarla; y `test/permission.test.js`.
- No entra: cambiar `src/app.js`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |

- Filas que implementa: nada: comprobado con `git grep`

## Approach

- Elegido: un apartado en el README. Una orden que escriba la regla en la configuración del asistente es más trabajo para una sola línea.

## Dónde se prueba

- La regla del README: `node --test`, en `test/permission.test.js`.
- Que el asistente la admite: a mano, pegándola en el asistente.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `terminal-permission`

#### ADDED — El README da la regla de permiso

- GIVEN el README de las salas
- WHEN una persona de conserjería busca cómo dejar de aceptar cada orden
- THEN encuentra el apartado «Permiso» con la regla `^node (?!-|//|.*\.\.)(?:(?:[A-Za-z]:)?[\w./-]*/)?src/app\.js(?: (?:libres|reservar|cancelar|anular)(?: [\w:-]+)*)?$`
- AND la regla casa con `node src/app.js libres 10:00-12:00`, `node src/app.js reservar Norte --cada-semana` y `node src/app.js`
- AND no casa con `node borra.js app.js`, `node src/app.js borrar`, `node -r src/app.js` ni `node src/app.js libres 10:00-12:00 && del datos.json`
- AND el apartado dice que `cancelar`, `anular` y cualquier otro `src/app.js` también dejan de preguntar, y qué sigue preguntando

#### ADDED — La regla deja preguntando lo que no es de las salas

- GIVEN la regla del apartado «Permiso»
- WHEN se compara con `node ../otro/src/app.js anular Norte lun`, `node //srv/x/src/app.js libres` o `node src/app.js reservar Norte "Ana Gil"`
- THEN no casa con ninguna

#### ADDED — La regla acepta las órdenes que cambian reservas

- GIVEN la regla del apartado «Permiso»
- WHEN se compara con `node src/app.js cancelar Norte lun` o `node src/app.js anular Sur lun`
- THEN casa con las dos

#### Reglas de la capacidad — terminal-permission

- **Dónde viven los datos**: la regla, en el apartado «Permiso» de `README.md`
- **Idioma de los nombres**: castellano
- **Límites**: solo `libres`, `reservar`, `cancelar`, `anular` o sin orden; sin rutas UNC, `..`, `\`, espacios en la ruta, tildes ni comillas
- **Avisos**: el README avisa de que `cancelar` y `anular` dejan de preguntar
- **Regla ante conflicto**: no aplica

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
