---
id: 20261231-142356-patch-0498-ledger-ruling-not-written-notice
task: 0498
title: Patch — `sdd ledger ruling` sin `--write` dice en su última línea que no ha anotado nada
type: patch
solution: causa raíz
status: done
created: 2026-12-31
branch: patch/0498-ledger-ruling-not-written-notice
commit: e19f97bd4
---

# Patch 0498 — `sdd ledger ruling` sin `--write` dice en su última línea que no ha anotado nada

Validación: dev-lead — `validation.mode: field`.

## Capacidades

- Modificadas: `implementation` — «`sdd ledger ruling` imprime las decisiones y el Scope de la spec antes de anotar el ruling» cambia el orden y el texto de las dos líneas de cierre

## 1. Síntoma

`sdd ledger ruling <plan> '<decisión>' | tail -1` no anota nada, sale con 0 y no lo dice: en la feature 0844, dos decisiones faltaban en la lista que lee el dev-lead. Ticket de la 0844 §1.

## 2. Causa raíz

`rulingPreview` (`cli/src/tasks/rulings.ts`) acaba en `DEVIATION_LINE`, la línea del desvío. La que lleva la orden con `--write` va antes, así que `tail -1` la quita, y ninguna de las dos dice que el ruling está sin anotar.

Reproducido en un repositorio desechable, con un plan, su spec y su ledger: `… ledger ruling docs/x/plan.md 'X — Y — Z' | tail -1` imprime `Si cambia alguna, es un desvío de la spec aprobada, …: para y pregúntalo.`, sale con 0 y `progress.md` no cambia.

La llaman dos sitios: el verbo (`cli/src/tasks/verbs.ts`) y el hook (`cli/src/hook/ruling-guard.ts`). El arreglo en `rulingPreview` cubre los dos.

## 3. Fix

- **Fichero(s)**: `cli/src/tasks/rulings.ts` (y su copia de `dist/`), `cli/test/tasks/rulings.test.ts` y `cli/test/hook/ruling-guard.test.ts`
- **Cambio**: las dos líneas de cierre cambian de orden. La última es ahora la de la orden con `--write`, y empieza por «Sin anotar.».
- **Decisiones**:
  - La última línea dice que el ruling está sin anotar y trae la orden — dev-lead (la petición y la fila 0498); «sin anotar» es la palabra del ticket
  - Se reordenan las dos líneas que ya había en vez de sumar una tercera con la misma orden repetida; «de estas líneas» pasa a la del desvío, que ahora va primero. No cambia qué se avisa
  - El código de salida sigue en 0, y no en otro como propone el ticket: la vista previa es el uso normal, y `| tail -1` se come el código — dev-lead (la propuesta de la petición)
  - El motivo del hook `ruling-guard` acaba en la misma línea — dev-lead (la propuesta de la petición)

## 4. Verificación

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, en verde · cli:test: corrió 3672/3686 (14 saltados) · 63 s, sobre `e19f97bd4`

`pnpm exec vitest run test/tasks/rulings.test.ts test/hook/ruling-guard.test.ts` → antes del arreglo, 7 en rojo de 40; después, 40 de 40.

| # | Caso | Antes | Después |
| --- | --- | --- | --- |
| 1 | `sdd ledger ruling <plan> 'X — Y — Z' \| tail -1`, ejecución real en un repositorio desechable | ❌ la línea del desvío | ✅ `Sin anotar. Si no cambia ninguna de las líneas de arriba y no es otra parada de «Rulings, not stalls», anótalo: node '…' ledger ruling 'docs/x/plan.md' --write 'X — Y — Z'`, y sale con 0 |
| 2 | `progress.md` tras la vista previa, ejecución real | ✅ sin cambios | ✅ sin cambios |
| 3 | última línea del motivo de `sdd hook ruling-guard`, ejecución real | ❌ la línea del desvío | ✅ la misma del caso 1 |
| 4 | la orden de la última línea, pegada en Bash y en PowerShell 7, anota el texto (suite) | ✅ control | ✅ |

Reviewer (sonnet), sin Critical ni Important. Confirma la causa raíz:

- Minor: §4 vacía → rellenada.
- Minor: el test del hook buscaba `--write` en todo el motivo → lo exige en la última línea.

Validación en campo: 2026-12-31 · gate de cierre verde · los dos ficheros de test, 40 de 40 · la orden y el hook, ejecutados de verdad en un repositorio desechable · no probado: una sesión real que corte la salida con `tail -1`

## 5. Tiempo (ligero)

- Estimación: 0,4 h, más el gate de cierre (43 s, patch 0491)
- Inicio: 2026-12-31T14:23Z
- Esfuerzo real: 0,12 h — reloj de la sesión 0,12 h desde 2026-12-31T14:23Z, sin 0 min de espera al dev-lead (0 esperas)
- Desviación: −70 %, sin medir la causa: el arreglo era reordenar dos líneas
- Coste de la sesión: 1,96 $ (hilo 1,66 $ + subagentes 0,30 $), antes del cierre
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `implementation`

#### MODIFIED — `sdd ledger ruling` imprime las decisiones y el Scope de la spec antes de anotar el ruling

- GIVEN un plan `changes/<carpeta>/plan.md` con workspace, y su `spec.md` con `### Decisiones tomadas con el dev-lead` que lleva `- El umbral es la suma de las secciones que pagan — «sí»` y `## Scope` que lleva `- Entra: las A/B de a9 y wn3`
- WHEN se ejecuta `sdd ledger ruling <plan> --task 4 'las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir'`
- THEN imprime, en este orden, las líneas de `### Decisiones tomadas con el dev-lead` y de `## Scope` tal cual, la línea `Task 4: Ruling: las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir`, y las dos líneas de cierre: `Si cambia alguna de estas líneas, es un desvío de la spec aprobada, salvo lo que «Deviations and rulings» de sdd-implement deja salir con un ruling: para y pregúntalo.` y, la última, `Sin anotar. Si no cambia ninguna de las líneas de arriba y no es otra parada de «Rulings, not stalls», anótalo: node '<ruta de sdd.js>' ledger ruling '<plan>' --task 4 --write 'las A/B de a9 y wn3 se dejan al campo — validación en campo — dos escenarios sin medir'`
- AND `progress.md` no cambia, y sale con 0
- AND sin `--task`, la línea es `Ruling: <texto>` y la orden de cierre no lleva `--task`
- AND sin workspace para el plan sale con 1 con el mensaje de «Avisos», sin imprimir la spec
- AND con un texto vacío o con un salto de línea, o con `--task` que no es un id de task, sale con 2 y no escribe nada
- AND con un texto que lleva `` ` ``, `$HOME`, `\` y `"`, la orden de cierre, pegada en Bash o en PowerShell 7, anota el texto idéntico; y cada `'`, `‘`, `’`, `‚` o `‛` del texto sale como `ʼ` en la línea y en la orden, que pegada en las dos shells anota esa línea; con un texto que empieza por `-`, la orden de cierre lleva `--` delante
- AND con una spec spike, sin `## Scope`, imprime `## Forma spike` en su lugar
- AND con una spec lite, que es el propio plan, imprime sus secciones igual
- AND sin `spec.md` en la carpeta del plan imprime `sin spec.md junto al plan: no hay decisiones ni Scope que contrastar` antes de la línea
- AND sin `### Decisiones tomadas con el dev-lead` en la spec imprime `la spec no tiene «Decisiones tomadas con el dev-lead»` en su lugar, y lo mismo con `## Scope`
