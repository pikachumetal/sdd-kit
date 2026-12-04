---
id: 20261203-192853-feature-0398-review-cost-spike
feature: 0398
title: Spike — en qué se van los dólares del hilo en la revisión
mode: spike
profile: delegate
status: approved
created: 2026-12-03
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-04
---

# Spec — Spike: en qué se van los dólares del hilo en la revisión

🦆 Cerrar una feature del kit cuesta 9,02 $ de mediana solo en la revisión, y 5,53 $ los paga la conversación principal, no los revisores. Hoy no se sabe en qué momento de la revisión se gastan. Este spike parte la revisión de las mismas diez features de la 0383 en tramos: el gate, la espera a los revisores, el plegado de hallazgos, la pasada de arreglos, la re-revisión y el registro. De cada tramo cuenta cuántos turnos lleva, cuánto contexto relee cada turno y cuántos dólares cuesta. Por ejemplo, en la 0378 cada turno de la revisión relee entre 400.000 y 530.000 tokens, y hay una pausa de 75 minutos tras la que la caché puede haber caducado y vuelto a escribirse entera. Con esas cifras, `research.md` propone el recorte con su ahorro en dólares por feature y las filas del roadmap; no se toca ninguna skill.

Validación: agente — la salida es un documento con recuentos que mide un script; con `validation.mode: field`, la verificación son las tablas, la suma de los tramos cuadrada por el script contra la revisión de `phases.mjs` y el comando de origen de cada una.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril — un spike sin delta no la lleva (como la 0383, la 0340 y la 0355).

1. **Enfoque: A, tramos por eventos del transcript y, dentro de la ventana de arreglos, por la herramienta de cada respuesta; frente a B y C (ver Approach).**
2. **Los tramos de la revisión**: la revisión es la fase de `phases.mjs` de la 0383 (de `sdd-validate`, o del último `sdd-verify` si no hay `sdd-validate`, a `sdd-archive` o al commit de cierre). Cada respuesta del hilo de esa fase cae en un solo tramo:
   - **gate**: desde que empieza la fase hasta el primer despacho de un revisor de la revisión final (gate de cierre, guion, carga de `sdd-verify` y preparación de los encargos);
   - **espera**: del primer despacho de la ronda a la vuelta del último revisor de esa ronda (lo que hace el hilo mientras los revisores trabajan, sondeos incluidos);
   - **plegado**: tras una vuelta, las respuestas que no editan ficheros ni corren tests (leer hallazgos, decidir, escribir el ledger o la spec);
   - **fix**: tras una vuelta, las respuestas que editan un fichero del repo fuera de la carpeta del cambio (`Edit`, `Write`, `sed -i`) o corren tests;
   - **re-revisión**: todo lo que va desde el despacho de una ronda posterior a la primera (otro revisor del mismo diff, una revisión de enmienda) hasta su vuelta, más el plegado y el fix que la siguen;
   - **registro**: las respuestas que escriben el walkthrough, `timing.json` o el bloque de validación tras la última vuelta.
   Un revisor es un `Agent` despachado dentro de la fase. Una ronda son los despachos hechos antes de que vuelva el primero de ellos.
3. **Lo que se mide por tramo**: turnos (respuestas del hilo), contexto por turno (entrada + escritura + lectura de caché de la respuesta, mediana y máximo), dólares del hilo y su reparto en lectura de caché, escritura de caché, entrada y salida, con el precio de `pricing` de este `sdd-kit.json`.
4. **Las pausas**: un hueco de más de 5 minutos entre dos respuestas del hilo se cuenta aparte, con la escritura de caché de la respuesta que lo sigue, porque si la caché caducó el contexto se vuelve a escribir entero (en la 0378 hay una de 75 minutos; el script mide si lo hizo).
5. **La comprobación**: el script comprueba que, en cada feature, la suma de los tramos da los tokens y los dólares del hilo de la revisión que da `phases.mjs`; si no cuadra, para.
6. **El script** vive en la carpeta de la 0398 (`review.mjs`), importa de `phases.mjs` de la 0383 lo que pueda sin copiarlo, y escribe sus tablas en `out/`; `research.md` las cita con su comando.
7. **El ahorro estimado** de cada recorte sale de las medianas de O1 y O2, con la cuenta escrita: qué tramo baja, cuántos turnos o cuánto contexto por turno quita y a qué precio. Si un recorte no se puede estimar con lo medido, la research lo dice y no da cifra.
8. **Cada fila propuesta** lleva su id provisional `R1`, `R2`…, su texto de fila del roadmap, su carril y su coste esperado con las medianas por carril de `estimation-log.md`, como en la 0383. Las filas las escribe en `ROADMAP.md` el cierre del spike.
9. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: el script y `research.md` los hace esta sesión · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- La muestra son las mismas diez features de la 0383 (0344, 0387, 0379, 0385, 0380, 0384, 0354, 0378, 0340 y 0381), para que las cifras partan los 5,53 $ ya publicados — «1» (2026-12-03).
- Puede correr con `phases.mjs` de la 0383 sin esperar a la 0397 — fila 0398 de `ROADMAP.md`.

## Forma spike

- **Pregunta**: ¿en qué tramos de la revisión se van los 5,53 $ de mediana que paga el hilo, y qué recorte los bajaría y cuánto?
- **Objetivos**:
  - O1 — tabla por feature y mediana por tramo (decisión 2): turnos, contexto por turno (mediana y máximo) y dólares del hilo, con la suma de los tramos igual a la revisión de `phases.mjs` en las diez features.
  - O2 — reparto de los dólares de cada tramo en lectura de caché, escritura de caché, entrada y salida, y las pausas de más de 5 minutos con lo que cuesta reescribir la caché tras ellas (decisión 4).
  - O3 — al menos un recorte con su ahorro estimado en $ por feature y su cuenta, atado a O1 u O2; cada uno como fila `R` con su coste esperado (decisiones 7 y 8).
- **Decisión que desbloquea**: qué fila entra al roadmap para bajar el coste del hilo en la revisión, y con qué ahorro esperado.

## Approach

- A: tramos por eventos del transcript (el primer despacho de un revisor, su vuelta, los despachos posteriores) y, entre una vuelta y la siguiente ronda, por la herramienta de cada respuesta (edita o corre tests → fix; si no, plegado) — da las rondas, que es lo que separa la re-revisión, y parte plegado de fix sin leer el texto; cuesta un script que lee los `tool_use` y los `tool_result` del transcript, que `readResponses` hoy no guarda.
- B: solo por la herramienta de cada respuesta — más sencillo, pero no sabe de rondas: un despacho de re-revisión y el de la primera ronda caen en el mismo cajón, y la espera no se ve.
- C: leer a mano los transcripts de dos o tres features — barato, pero no da mediana ni cuadra contra `phases.mjs`.
- Elegido: A — es el único que da los cuatro tramos que pide la fila con turnos y contexto por turno, y cuadra contra la fase entera.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de `.docs/sdd/changes/` | — | — |

- Filas que implementa: 0398 → `ROADMAP.md` (su estado lo marca el cierre) | comprobado con `git grep -n 0398 -- . ':!.docs/sdd/changes'`.
- Una pieza entra, otra sale (Art. I): no entra nada en las skills ni sale nada en esta rama; lo que entre o salga lo decide el dev-lead con las filas `R`.

## Términos y ADR

- Términos resueltos: **tramo** — parte de la fase de revisión a la que va cada respuesta del hilo (decisión 2); **ronda** — los despachos de revisores hechos antes de que vuelva el primero.
- ADR candidatas: ninguna.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-04 | aprobada (opción «Apruebo») |
