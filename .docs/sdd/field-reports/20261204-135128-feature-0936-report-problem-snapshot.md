---
kit_version: 3.0.6
lane: feature
id: 20261204-135128-feature-0936-report-problem-snapshot
task: 0936
mode: full
date: 2026-12-09
---

<!-- cspell:ignore mergiraf -->

# Ticket para el kit — feature 0936: un rojo tras `merge --sync` que la regla de una sola gate no habría visto

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate,
  sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con API .NET y SPA React, editor de documentos embebido con plugins, monorepo con moon, un
  equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Sonnet 5.5 (revisión de la spec y eje de código), Opus 5.5 (ejes de spec y arquitectura,
  re-revisión)
- Coste en reloj: 2,01 h frente a 10 h estimadas (reloj de la sesión de 117,60 h, con 6935 min de espera al dev-lead)
- Coste en tokens: 203.212.271 del hilo y 14.581.619 de subagentes; 67,75 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Tras `merge --sync`, una regla del proyecto de «una sola gate» deja sin pasar los tests que el lado de la base cambió sobre los ficheros de la rama

- **Qué pasó**: entre la validación y el cierre pasaron cinco días. `sdd merge --sync` trajo 836 ficheros de la base;
  seis ficheros de código del frontend estaban tocados por los dos lados, y una herramienta los resolvió sola. El
  proyecto prohíbe otra pasada de la gate tras mezclar la base. La decisión del hilo fue pasar solo los tests
  relacionados con esos seis ficheros, y salió un rojo: un test nuevo de la base cuenta las órdenes de un clic al
  editor, y la rama añadía una orden en ese clic. Se arregló el editor falso del test y quedó en verde.
- **Fuente**: salida de `sdd merge --sync` (`mergiraf: resuelto …`, `base: conflicto en …`); `git diff --name-only`
  de la rama cruzado con el de la base desde la integración anterior; `vitest related --run` → `Tests  3 failed | 3144
  passed`; commit del arreglo del test en la rama.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 6 y `skills/sdd-archive/references/closing-suite.md`
  («After the sync merge»).
- **Por qué el kit no lo evitó**: la regla decide qué corre por las tareas de la gate y sus entradas. Cuando el
  proyecto no deja repetir la gate, no dice qué corre en su lugar. Un hilo que lee «nada corre» habría fusionado en rojo.
- **Coste**: unos 15 min (localizar, arreglar, repetir). El rojo lo destapó una decisión del hilo, no un paso del kit.
- **Propuesta**: en «After the sync merge», cuando un fichero de la rama también lo cambia la base, que corran siempre
  los tests relacionados con esos ficheros (el «related» del runner), aunque la gate no se repita.
- **Verificada**: sí — contrastado en esta sesión: sin el paso, la rama habría entrado en la base con tres tests en rojo.
- **Criterio de aceptación**: GIVEN una rama y una base que cambian el mismo fichero de código tras la última gate,
  y un proyecto que no repite la gate tras la mezcla, WHEN el cierre corre `merge --sync`, THEN el paso 6 manda pasar
  los tests relacionados con los ficheros tocados por los dos lados, y un rojo para la fusión.

### 2. La pasada de la gate de base de `sdd-worktrees` choca con un proyecto que pide una sola pasada

- **Qué pasó**: el paso 3 de `sdd-worktrees` pide la gate de cierre sobre un worktree aparte al empezar. El proyecto
  dice que la gate corre una sola vez, al cierre, sobre la base integrada. El hilo la saltó con un ruling.
- **Fuente**: el ledger del plan (línea `Setup: Ruling: sin pasada de la gate de base…`); las instrucciones del proyecto
  (regla de la gate de cierre).
- **Dónde en el kit**: `skills/sdd-worktrees/SKILL.md`, «Step 3: Verify Clean Baseline».
- **Por qué el kit no lo evitó**: el paso no prevé que el proyecto declare que no hay pasada de base.
- **Coste**: un ruling y unos minutos de decisión; sin respaldo de cifra.
- **Propuesta**: que §Testing de `operations.md` pueda declarar `Gate de base: ninguna (motivo)` y que el paso 3 la
  lea antes de correr nada.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN `operations.md` §Testing con «Gate de base: ninguna», WHEN `sdd-worktrees` llega
  al paso 3, THEN no corre la gate y lo dice en su informe con ese motivo.

## Lo que hice por iniciativa propia

- Recorrí el guion de validación con un navegador automatizado, con editores reales y el MCP con un token, antes de
  presentarlo: salió un fallo de la auditoría (una restricción de base de datos) que ningún test veía. Funcionó.
- En la pasada de fix, cuando un hallazgo dependía de una medida que solo existe en el entorno desplegado, cambié el
  diseño para no depender de ella y dejé la medida en el guion. Funcionó; la re-revisión lo dio por resuelto.

## Funcionó, no tocar

- La segunda vuelta de la revisión de la spec tras un hallazgo crítico: cambió el enfoque antes de escribir código.
- El paquete de revisión en un worktree desacoplado: el hilo siguió trabajando mientras revisaban los tres ejes.
- La re-revisión única: encontró un arreglo que el ledger daba por hecho y no se había aplicado.

## Menores

- El plan nombró un test de integración que el nivel de integración del proyecto no puede correr (su base en memoria
  no ejecuta SQL a mano); se sustituyó por una sonda — `skills/sdd-plan-writing/SKILL.md`, «Task Structure».
- Un literal de interfaz fijado en la spec chocó con una convención tipográfica de una skill del proyecto, y lo marcaron
  dos ejes — no localizado.
