---
id: 20261228-162234-patch-0481-clock-ignores-claim-merge
task: 0481
title: Patch — `sdd session tokens` mide la rama entera antes de fusionarla, aunque la reserva del id entrara con un merge
type: patch
solution: causa raíz
status: done
created: 2026-12-28
branch: patch/0481-clock-ignores-claim-merge
commit: 33769a70b
---

# Patch 0481 — `sdd session tokens` mide la rama entera antes de fusionarla, aunque la reserva del id entrara con un merge

Validación: dev-lead — `validation.mode: field`.

## Capacidades

- Modificadas: `estimation` — «Con `--branch` solo cuenta la rama de la feature» dice hasta dónde mide con la reserva del id ya fusionada y trabajo sin fusionar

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

Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, en verde · cli:test: corrió 3363/3378 (15 saltados) · 1 min 33 s, sobre `33769a70b`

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

Smoke, la CLI de `dist/` sobre un repo de usar y tirar con 7 respuestas de 10:00 a 12:30, la reserva fusionada a las 10:03 y un commit de trabajo a las 11:45:

| Estado | Antes (`e7eff9d2e`) | Después |
| --- | --- | --- |
| trabajo sin fusionar | 0,03 h · 2.000 tokens | 2,50 h · 7.000 tokens |
| fusionada a las 12:10 | 2,00 h · 6.000 tokens | 2,00 h · 6.000 tokens |

Validación en campo: 2026-12-28 · gate de cierre verde · `test/session` 166 de 166 · smoke 2 de 2 con la CLI de `dist/`, contrastado con la versión anterior · no probado: el repo del ticket de la 1132

## 5. Tiempo (ligero)

- Estimación: 0,3 h, más el gate de cierre (54 s, patch 0479)
- Inicio: 2026-12-28T16:22Z
- Esfuerzo real: 0,21 h — reloj de la sesión 0,21 h desde 2026-12-28T16:22Z, sin 0 min de espera al dev-lead (0 esperas)
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `estimation`

#### MODIFIED — Con `--branch` solo cuenta la rama de la feature

- GIVEN la sesión del primer requisito, con todas sus líneas en la rama `feature/0068`, y una segunda sesión con la respuesta `msg_C` de `claude-sonnet-5` (lectura 900.000) en la rama `develop`
- WHEN se ejecuta el script con `--branch feature/0068`
- THEN el hilo suma 2.605.005 tokens: `msg_C` queda fuera
- AND sin `--branch`, el hilo suma 3.505.005
- AND con `feature/0068` fusionada en `merge.into` (su último commit de merge, a las 10:00Z), las respuestas de la rama posteriores a las 10:00Z no cuentan, en ninguna de las cuatro líneas
- AND si ese merge solo llevó la reserva del id y a la rama le quedan commits de trabajo sin fusionar, la rama sigue abierta: cuentan sus respuestas hasta la última

#### Reglas de la capacidad — estimation

- **Límites**: la ventana de una rama sin transcripts propios va de la primera entrada de su reflog hasta su último merge en `merge.into`, la creación de otra rama local sin transcripts propios o ahora, lo que llegue antes. Un merge en `merge.into` solo es el final de la rama si no le quedan commits sin fusionar, sin contar los de merge; con la reserva del id fusionada y ningún commit posterior, la medida acaba en ese merge. Un hueco sin actividad pasa de 60 min, igual que la espera a un proceso con el turno abierto; con el turno cerrado, la espera a un proceso no tiene tope ni mínimo. Las fases suman el reloj con un margen de 60 s o del 1 % del reloj, lo que sea mayor. En el informe, un grupo con menos de 5 cierres lleva su mediana como orientativa. El coste del cierre cuenta hasta que arranca `sdd merge`: lo posterior (la verificación, el ticket, el aviso a `develop`) no entra. La enmienda de el último commit que crea `sdd merge` en el destino, con su hook, corre dentro del cerrojo de merge; la medida, fuera.
