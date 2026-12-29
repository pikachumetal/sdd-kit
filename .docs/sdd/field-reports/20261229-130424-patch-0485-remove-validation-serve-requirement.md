---
kit_version: 3.3.1
lane: patch
id: 20261229-130424-patch-0485-remove-validation-serve-requirement
task: 0485
mode:
date: 2026-12-29
---

# Ticket para el kit — patch 0485: una retirada con el título mal escrito se da por hecha

## Contexto

- Carril y modo: patch
- Skills del kit usadas: el flujo de patch de `sdd-implement` y el cierre de `sdd-archive`, desde la sesión de coordinación
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet (reviewer del patch)
- Coste en reloj: 0,1 h frente a 0,2 h estimadas, aproximado con los commits y sin la espera a la CI
- Coste en tokens: no medido en el hilo; 75.997 el reviewer

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd capability merge` no distingue un requisito ya retirado de un título mal escrito

- **Qué pasó**: el `REMOVED` del patch 0351 llevaba el título estropeado. La fusión no encontró el requisito, escribió «ya no estaba» y acabó bien, así que el requisito siguió en la capacidad 41 días. Repetida la fusión de ese `patch.md` sobre una copia de `capabilities/`, la salida es la misma.
- **Fuente**: `cli/src/capabilities/merge.ts`, `removeRequirement`; `node dist/cli/bin/sdd.js capability merge --path <copia> --artifact <patch.md de la 0351>` → `cli.md: «…» ya no estaba`; commit `6f02afba2`.
- **Dónde en el kit**: `cli/src/capabilities/merge.ts`
- **Por qué el kit no lo evitó**: es lo que pide el requisito vivo (`capability-merge.md:29`), para poder repetir una fusión sin que falle. Un título que nunca existió recibe el mismo trato.
- **Coste**: una capacidad que describía una orden inexistente, y este patch. De los 60 `REMOVED` de `changes/`, es el único caso (reviewer del patch).
- **Propuesta**: si el título no está, buscarlo en el historial de git de la capacidad; si nunca estuvo, fallar y nombrar los títulos parecidos.
- **Verificada**: el fallo, sí — reproducido con el comando de «Fuente» en Git Bash; la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN un delta con `REMOVED — Consultar salas librez` y la capacidad con «Consultar salas libres» WHEN se ejecuta `sdd capability merge` THEN sale con 1, no escribe y nombra «Consultar salas libres» AND repetir una retirada ya hecha sigue saliendo con 0.
