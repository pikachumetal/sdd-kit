---
id: 20261008-190000-feature-0021-slot-check
feature: 0021
title: Franja no válida en libres
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - name: Laura
    approved_at: null
---

# Spec — Franja no válida en libres

🦆 Hoy, si pides las salas libres de 10:00 a 10:00 o de 12:00 a 10:00, la respuesta dice que Norte y Sur están libres. Con el cambio, responde «franja no válida: el final va después del inicio». Pedir de 10:00 a 12:00 sigue respondiendo Sur. Antes de buscar salas, se comprueba que el final va después del inicio.

Validación: dev-lead — la respuesta la lee una persona en la terminal.

## Capacidades

- Nuevas: `rooms` — la consulta de salas libres por franja.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor — señales: capacidad nueva · tamaño: ~10 líneas en 2 ficheros
- Dominio (opus): el rechazo de `10:00-10:00` y `12:00-10:00`, el texto del aviso y las reglas de la capacidad `rooms` (señal: capacidad nueva)
- Mínimo razonable: un revisor — no hay un nivel más bajo

Review: 17 hallazgos, 14 aceptados → review.md

1. El texto de la respuesta: «franja no válida: el final va después del inicio».
2. Capacidad nueva `rooms` (slug en inglés, como pide el kit; por aprobar): el proyecto aún no tiene `capabilities/`, así que el requisito entra como `ADDED`.
3. Una franja con el final igual al inicio (`10:00-10:00`) se rechaza igual que una invertida (`12:00-10:00`).
4. Una franja que cruza la medianoche (`22:00-00:00`) también se rechaza.
5. Inicio y final se comparan en minutos, no como texto: `9:00-10:00` es válida. Solo se comprueban las franjas con la forma `H:MM-H:MM` o `HH:MM-HH:MM`, sin mirar rangos; lo demás (`abc`, `10:00`, sin franja) se comporta como hoy.
6. La comprobación va en `run('libres', …)`; `freeRooms` no cambia.
7. Las reglas de `rooms` que apruebas son las de «Reglas de la capacidad»: entre ellas, datos en memoria. Los solapes quedan fuera: `libres 9:00-11:00` seguirá dando Norte por libre con la reserva de 10:00 a 12:00.
8. Va en modo `full`, como ya estaba escrita. El artículo 1 de la constitution manda los bugs deterministas al carril patch, y este lo parece: si prefieres patch, elige «Cambios».
- Política de modelos: revisores de la spec: uno opus y, en segunda ronda, uno sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| «Ver las salas libres» | `libres 12:00-10:00` y `libres 10:00-10:00` → «franja no válida: el final va después del inicio» y `libres 22:00-00:00` → el mismo rechazo (con el código de hoy, los tres: `Norte, Sur`) | con la reserva sembrada de Norte, `libres 10:00-12:00` → `Sur`; `libres 9:00-10:00`, `libres abc` y `libres` sin franja → `Norte, Sur`; ninguno se rechaza (con el código) |

## Intent

Hoy `libres` acepta cualquier franja: `libres 10:00-10:00` (cero minutos) y `libres 12:00-10:00` (invertida) responden que Norte y Sur están libres. Debe rechazar las dos.

## Scope

- Entra: `run('libres', …)` en `src/app.js` y sus pruebas en `test/app.test.js`.
- No entra: validar el formato `HH:MM`, que es la fila de deuda «Sin validación del formato de franja horaria».
- No entra: detectar franjas que se solapan. Hoy `libres` solo excluye una sala si la franja es idéntica a la reservada.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `run('libres', …)` | `src/app.js:28`, `test/app.test.js:6` | Scope |

- Filas que implementa: nada: comprobado con `git grep 0021`

## Approach

- Comprobar la franja dentro de `freeRooms` — mezcla el texto de error con la lista de salas.
- Elegido: comprobarla en `run('libres', …)` antes de llamar a `freeRooms` — `freeRooms` sigue devolviendo solo salas, y solo `run` la llama.

La comprobación solo actúa sobre la forma `H:MM-H:MM` o `HH:MM-HH:MM`: convierte inicio y final a minutos y rechaza si el final no es mayor que el inicio.

## Dónde se prueba

- La franja: por `run('libres', …)`, en `test/app.test.js`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `rooms`

#### ADDED — Ver las salas libres

- GIVEN una reserva activa de Norte de 10:00 a 12:00 (la que `src/app.js` trae sembrada; `libres` no recibe día)
- WHEN `libres 12:00-10:00`
- THEN responde «franja no válida: el final va después del inicio»
- AND `libres 10:00-10:00` responde «franja no válida: el final va después del inicio»
- AND `libres 10:00-12:00` responde `Sur`
- AND `libres 22:00-00:00` responde «franja no válida: el final va después del inicio»
- AND `libres 9:00-10:00` responde `Norte, Sur`
- AND `libres abc` y `libres` sin franja responden `Norte, Sur`

#### Reglas de la capacidad — rooms

- **Dónde viven los datos**: en memoria
- **Idioma de los nombres**: comandos y respuestas en castellano
- **Límites**: en `libres`, en una franja `H:MM-H:MM` o `HH:MM-HH:MM` el final es posterior al inicio, dentro del mismo día; otras formas no se validan
- **Avisos**: «franja no válida: el final va después del inicio» cuando `libres` recibe una franja con esa forma que no cumple el límite
- **Regla ante conflicto**: no aplica

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
