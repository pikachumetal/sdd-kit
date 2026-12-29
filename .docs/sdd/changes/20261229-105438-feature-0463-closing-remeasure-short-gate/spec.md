---
id: 20261229-105438-feature-0463-closing-remeasure-short-gate
feature: 0463
title: Spike — volver a medir el cierre de document-manager con la gate corta
mode: spike
profile: delegate
status: approved
created: 2026-12-29
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-29
---

# Spec — Spike: volver a medir el cierre de document-manager con la gate corta

🦆 Al cerrar una feature, el agente pasa una comprobación larga, la gate, y a veces se queda parado esperándola. En la 0443 esa espera era de 16,2 min por pasada, porque la gate duraba unos 33. Document-manager la ha acelerado, y ahora dura entre 14 y 19. Se mide la espera otra vez en las 8 features cerradas con la gate corta y sale un veredicto: si baja, por ejemplo, de 16 a 9 min, el cierre ha mejorado; si se queda en 13, no.

Validación: agente — la salida es un documento con recuentos que mide un script. Con `validation.mode: field`, se verifica con las tablas, el cuadre del script y el comando de origen de cada cifra.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril. Un spike sin delta no la lleva, como la 0443.

1. **Enfoque: A, copiar los scripts de la 0443 a esta carpeta; frente a B y C (ver Approach).** `steps.mjs` se importa de la 0440 sin tocarlo.
2. **Los scripts cambian en más que las fechas.** `orders.mjs` solo reconoce la 3.2.0 y la 3.2.1 del kit, y las features nuevas cerraron con la 3.3.x: se amplía. También lee los avisos `queued_command`.
3. **Muestra**: features fusionadas en `dev` después de la 1345 (2026-12-28T08:26:57Z) y antes de `SPIKE_START = 2026-12-29T11:00:00Z`, con transcript en esta máquina. Con gate corta son 8: 0824, 0842, 0912, 1303, 1318, 1325, 1326 y 1351. La 0842 se fusionó después de escribirse tu prompt y entra porque cumple el requisito de la fila.
4. **Gate corta** = lanzada después de fusionar la 1345. Se contrasta con lo que tardó el banco en cada resumen de la gate: de 6,6 a 7,4 min en las 8, frente a 15,5 en la 1087 y 16,5 en la 1132.
5. **Sin medir: 1348 y 1353.** No hay transcripts de sus ramas en esta máquina. Además, la 1353 se fusionó con su task de cierre pendiente. No se estiman.
6. **El patch 0875 va en una fila aparte** y no cuenta en el veredicto: la 0443 solo midió features.
7. **«Espera por pasada»**: la definición de la 0443. Pasadas en segundo plano, con aviso de fin y que no arrancan en el paso documentos. Las demás van aparte, con su n y su motivo.
8. **La 0443 se recalcula** con sus mismas 19 features nuevas y leyendo `queued_command`. Antes, el script tiene que devolver sus 17 pasadas y sus 16,2 min sin esa lectura; si no los da, para.
9. **Atribución**: desde el 24 de diciembre, document-manager pide lanzar la gate antes de la revisión final, y el kit pasó de la 3.2.1 a la 3.3.x. `research.md` dice que el veredicto es del cierre entero y no solo de la 1345.
10. **Dos recuentos, sin umbral**: features cuya primera gate sale antes que la primera revisión final, y features que llegan a `sdd-archive` sin haber lanzado la gate. Al lado va el modelo del hilo, porque la 0462 no reprodujo el fallo con Sonnet.
11. **Lo que salga va a filas** `R1`, `R2`…, con su carril y su coste esperado. Las escribe el cierre en `ROADMAP.md`.
- Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: los scripts y `research.md` los hace esta sesión, en Native · revisión final: eje Spec, opus+high, el único que lleva un spike.

### Decisiones tomadas con el dev-lead

- Reutilizar los scripts de la 0443, contar el orden de la gate y las features sin ella, solo lectura sobre document-manager y salidas sin nombres del dominio — «Reutilizar los scripts de la 0443 (fila 0463 del roadmap)», «solo lectura», «Las salidas van sin nombres del dominio» (prompt de arranque, 2026-12-29).
- La 1087 y la 1132 van en su propia tabla y no cuentan en la mediana ni en el veredicto — «1» (opción «Medirlas aparte», 2026-12-29).
- El umbral de O2 y el diseño corto, antes de mirar las esperas nuevas — «1» (opción «Bajar al menos 5 min frente a las dos cifras», 2026-12-29).

## Forma spike

- **Pregunta**: con la gate corta, ¿espera el agente menos por pasada en el cierre que en la 0443?
- **Objetivos**:
  - O1: la mediana de espera por pasada con la gate corta, con su p90 y su recuento de pasadas y features, al lado de los 16,2 min de la 0443 y de su valor recalculado. El cuadre de `orders.mjs`, sin diferencias de más de 1 min o con cada una nombrada.
  - O2: el veredicto, en este orden.
    - «Faltan datos» si hay menos de 8 pasadas que cuenten, o si mejora frente a una sola de las dos referencias.
    - «Ha mejorado» si la mediana baja al menos 5 min frente a las dos.
    - «No ha mejorado» en el resto.
    - Como dato aparte: si la mediana cae en 6,9 min o menos.
  - O3: los dos recuentos de la decisión 10, con las features de cada uno.
  - O4: qué features y pasadas quedan fuera de la mediana y por qué, con la 1087 y la 1132 en su tabla.
- **Decisión que desbloquea**: dar por cerrado el problema de la espera del cierre, o abrir una fila para lo que la siga alargando.

## Approach

- A: copiar los cuatro scripts y cambiar la muestra y la lectura de avisos. Las cifras salen con el método de la 0443. Cuesta unas 700 líneas duplicadas en una carpeta de evidencia.
- B: añadir parámetros a los scripts de la 0443. No duplica nada, pero cambia la evidencia de una feature cerrada, y al ejecutarlos pisaría su `out/` (Art. XI).
- C: un medidor nuevo solo para la espera. Es más corto, pero sus cifras no se podrían comparar con las de la 0443.
- Elegido: A, porque comparar con la 0443 es el objeto del spike.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0463 → `ROADMAP.md` (su estado lo marca el cierre).
- Una pieza entra, otra sale (Art. I): no entra ni sale nada de las skills.

## Términos y ADR

- Términos resueltos: ninguno que salga de este spike.
- ADR candidatas: ninguna.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-29 | aprobada (opción «Apruebo») |
