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

🦆 Si pides las salas libres de una franja que acaba antes de empezar, o a la misma hora, ya no recibes una lista de salas. Hoy, de 10:00 a 10:00 salen Norte y Sur como libres. Con el cambio, la respuesta es «franja no válida: el final va después del inicio». Una franja correcta, como de 10:00 a 12:00, sigue respondiendo Sur.

Validación: dev-lead — cambia lo que responde un comando que usa una persona.

## Capacidades

- Nuevas: `rooms` — ver las salas libres; `libres` rechaza una franja cuyo final no va después del inicio.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor — señales: capacidad nueva (`rooms`) · tamaño: ~15 líneas en 2 ficheros
- Dominio y técnica (opus): si «Rechazar una franja que no avanza» deja sin caso el texto del error, las franjas sin forma `HH:MM-HH:MM` o `libres` sin franja (señal: capacidad nueva)
- Mínimo razonable: un revisor — no deja ningún punto sin mirar; con menos no habría lectura independiente
```

1. La comprobación va en la rama `libres` de `run`; `freeRooms` no cambia y sigue devolviendo solo salas.
2. El texto de la respuesta: «franja no válida: el final va después del inicio», el mismo para final anterior y final igual al inicio.
3. Capacidad nueva `rooms`: aún no hay `capabilities/`, así que el requisito entra como `ADDED`. El nombre necesita tu aprobación.
4. Solo se comparan franjas con forma `HH:MM-HH:MM`, con dos cifras en cada parte. Cualquier otra (`abc`, `9:00-10:00`, sin franja) responde como hoy: el formato es la fila de deuda y sigue abierta.
5. Una franja que cruza la medianoche (`22:00-02:00`) se rechaza: el final no va después del inicio.
6. Las horas fuera de rango con la forma correcta (`25:00-26:00`) no se validan: solo se compara el orden.
- Review: 9 hallazgos, 6 aceptados → review.md
- Política de modelos: un revisor de la spec (opus) · revisión final en Native: Spec opus+high, Código sonnet+high, Arquitectura según el plan · en paralelo hasta `control.maxParallelAgents`

### Lo nuevo, ejecutado

| Qué | Debe cumplirse | Debe fallar |
| --- | --- | --- |
| `rooms` · Rechazar una franja que no avanza | con el código de hoy, `libres 10:00-12:00` → `Sur` | con el código de hoy, `libres 12:00-10:00` → `Norte, Sur`; `libres 10:00-10:00` → `Norte, Sur` |
| Lo que no cambia | con el código de hoy, `libres abc`, `libres 9:00-10:00` y `libres` → `Norte, Sur` | sin medir — falta el cambio: no deben dar el aviso |

## Intent

Hoy `libres` responde con salas libres aunque el final de la franja no vaya después del inicio: el caso que reportó conserjería, `libres 10:00-10:00`, lista Norte y Sur en una franja de cero minutos. Debe rechazar esas franjas.

## Scope

- Entra: `run('libres', …)` en `src/app.js`.
- No entra: validar el formato `HH:MM`, que es la fila de deuda «Sin validación del formato de franja horaria».
- No entra: que `libres` distinga el día o detecte solapes; hoy solo compara la franja exacta.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |

- Filas que implementa: nada: comprobado con `git grep -n "libres\|franja"` y la lectura de `ROADMAP.md`; la fila de deuda del formato no se salda

## Approach

- Comparar inicio y final en la rama `libres` de `run`: pocas líneas en `src/app.js`, sin módulos nuevos; `freeRooms` no cambia.
- Elegido: ese. En `freeRooms` mezclaría texto de error y salas; un analizador de horas aparte entraría en la deuda del formato.

## Dónde se prueba

- La franja: por `run('libres', …)`, en `test/app.test.js`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `rooms`

#### ADDED — Rechazar una franja que no avanza

- GIVEN la reserva de Norte del lunes de 10:00 a 12:00
- WHEN `libres 12:00-10:00`
- THEN responde «franja no válida: el final va después del inicio»
- AND `libres 10:00-10:00` responde «franja no válida: el final va después del inicio»
- AND `libres 10:00-12:00` responde `Sur`
- AND `libres abc`, `libres 9:00-10:00` y `libres` sin franja responden `Norte, Sur`

#### Reglas de la capacidad — rooms

- **Dónde viven los datos**: no aplica
- **Idioma de los nombres**: mensajes en castellano
- **Límites**: el final de la franja va después del inicio, dentro del mismo día
- **Avisos**: «franja no válida: el final va después del inicio» cuando no se cumple el límite
- **Regla ante conflicto**: no aplica

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
