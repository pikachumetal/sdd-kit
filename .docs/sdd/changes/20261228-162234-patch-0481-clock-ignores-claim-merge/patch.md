---
id: 20261228-162234-patch-0481-clock-ignores-claim-merge
task: 0481
title: Patch — `sdd session tokens` mide la rama entera antes de fusionarla, aunque la reserva del id entrara con un merge
type: patch
solution: causa raíz
status: done
created: 2026-12-28
branch: patch/0481-clock-ignores-claim-merge
commit: pendiente
---

# Patch 0481 — `sdd session tokens` mide la rama entera antes de fusionarla, aunque la reserva del id entrara con un merge

Validación: dev-lead — `validation.mode: field`.

## 1. Síntoma

En el cierre, antes de fusionar, `sdd session tokens` dio `Esfuerzo real: 0,04 h`, 1.302.997 tokens de hilo y ningún subagente. La misma orden, tras fusionar, dio 4,14 h, 65.544.780 tokens y 7 despachos. Ticket de la feature 1132 §1.

## 2. Causa raíz

`lastMerge` (`cli/src/session/branches.ts`) da por fusión de la rama el último merge de la integración cuyo segundo padre está en la línea de primer padre de la rama, sin mirar si la rama siguió después. El commit de `sdd id claim` está en esa línea: si llegó a la integración con un merge, cumple la condición hasta que llega la fusión final. Su hora pasa a ser el final de la medida (`untilOf` en `measure.ts`, `windowEnd` en `window.ts`), y `commitsOf` da el commit de la reserva por commit de cierre.

## 3. Fix

- **Fichero(s)**: `cli/src/session/branches.ts` (y su copia de `dist/`), `cli/test/session/branches.test.ts`, nuevo
- **Cambio**: si a la rama le quedan commits, que no sean merges, sin fusionar en la integración, `lastMerge` devuelve `null`: la rama sigue abierta y la medida llega hasta la última respuesta. Una rama fusionada entera, también con un merge de sincronización posterior, se mide como antes.
- **Decisiones**:
  - La rama sigue abierta si tiene commits propios posteriores al segundo padre del merge — ticket (la fila 0481, confirmada con el test). Se pregunta por los que faltan en la integración, y no solo por los de su línea de primer padre, para ver también el trabajo que entró desde una subrama
- **Límites**:
  - Con la reserva fusionada y ningún commit posterior, git no distingue la rama de una ya fusionada, y la medida sigue acabando en ese merge. En el cierre no pasa, porque la rama ya tiene el trabajo commiteado.
  - Una rama fusionada que recibe después otro commit vuelve a contar como abierta hasta que ese commit se fusiona.

## 4. Verificación

- Fila propuesta: ninguna: el test es de `cli:test`, fuera del alcance de `kit:critical-path`

| # | Caso (`branches.test.ts`, con un repo de git de verdad) | Antes | Después |
| --- | --- | --- | --- |
| 1 | reserva fusionada y commits posteriores sin fusionar: mide hasta la última respuesta | ❌ 100 tokens de 1.100 | ✅ |
| 2 | lo mismo: ningún commit es el de cierre | ❌ `[true]` | ✅ |
| 3 | rama ya fusionada: mide hasta esa fusión | ✅ control | ✅ |
| 4 | merge de sincronización posterior a la fusión: no la reabre | ✅ control | ✅ |
| 5 | trabajo posterior traído de una subrama con un merge: mide hasta la última respuesta | ❌ 100 tokens de 1.100 (también con la primera versión del arreglo) | ✅ |

Reviewer (sonnet), 0 Important y 2 Minor. Confirma la causa raíz:

- Minor: una rama fusionada con un commit posterior sin fusionar pasa a abierta, y §3 decía que se medía como antes → es la regla de la fila; declarado en «Límites».
- Minor: el fallo seguía si el trabajo posterior entraba solo por merges → arreglado (caso 5).

## 5. Tiempo (ligero)

- Estimación: 0,3 h, más el gate de cierre (54 s, patch 0479)
- Inicio: 2026-12-28T16:22Z
