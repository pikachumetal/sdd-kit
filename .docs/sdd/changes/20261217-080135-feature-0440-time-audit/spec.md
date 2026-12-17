---
id: 20261217-080135-feature-0440-time-audit
feature: 0440
title: Spike — auditoría de tiempo del flujo en document-manager
mode: spike
profile: delegate
status: approved
created: 2026-12-17
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-17
---

# Spec — Spike: auditoría de tiempo del flujo en document-manager

🦆 Una feature de document-manager tarda hoy 6,0 h de reloj de mediana con la 3.1.0, y solo la revisión se lleva 161 min. No sabemos qué paso se come ese tiempo ni si lo devuelve en calidad. Este spike parte cada feature en sus pasos (entrevista, rondas de revisión de la spec, plan, cada task y su revisión, cada pasada de la gate, revisión final, fix, re-revisión, guion y documentos) y da, por paso, cuántos minutos escribe el modelo, cuántos corren las herramientas y cuántos se espera a una persona. Por ejemplo, si la re-revisión se lleva 25 min de mediana y casi nunca encuentra nada que la primera no viera, sale como candidata a quitar. Cuenta también cuántas palabras tienen la spec, el plan y el walkthrough, y qué hallazgos de cada revisión se aceptaron frente a lo que se escapó a un patch. Sale una tabla con mantener, encoger o quitar por paso, y las filas del roadmap que propone; no se toca ninguna skill.

Validación: agente — la salida es un documento con recuentos que mide un script; con `validation.mode: field`, la verificación son las tablas, la suma de los pasos cuadrada por el script contra el reloj de cada feature y el comando de origen de cada tabla.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril — un spike sin delta no la lleva (como la 0383 y la 0398).

Repaso de coherencia: el recuento de walkthroughs con `Revisión final:` (30 de 134, no todos) pasó a la decisión 7 y a O2; `spec retired` y `spec measured` pasan sin candidatas.

1. **Enfoque: A, pasos por eventos del transcript con el reloj de `cli/src/session/clock.ts`, y medianas por fase de los `timing.json` para el resto; frente a B y C (ver Approach).**
2. **La muestra**: las features de document-manager con carpeta en `.docs/sdd/changes/` desde la migración a la 3.0.6 (commit del 2026-12-02) hasta hoy: 134 features, las 134 con `timing.json`, 44 con `review.md` y 39 con transcript en `~/.claude-gco/projects` (recuento del 2026-12-16). El detalle por paso sale de las 39; las medianas por fase, de las 134. Cada tabla dice su n y la versión del kit (3.0.6, 3.1.0 o 3.2.x, por la fecha de su migración).
3. **Los pasos**: cada respuesta del hilo cae en un solo paso, por el último evento del kit antes de ella:
   - **entrevista**: de la carga de `sdd-propose` al primer despacho de un revisor de la spec, o a la escritura de `spec.md` si no hay review;
   - **revisión de spec, ronda N**: de un despacho de revisor de la spec a su vuelta, con el plegado de sus hallazgos; una ronda son los despachos hechos antes de que vuelva el primero de ellos;
   - **aprobación**: desde la última ronda hasta la aprobación de la spec, con la espera al dev-lead;
   - **plan**: de la carga de `sdd-plan-writing` a la carga de `sdd-implement`;
   - **task N** y **revisión de task N**: los cortes de task de `cli/src/session/phases.ts`; la revisión de task es el despacho del revisor de esa task y su plegado;
   - **gate, pasada N**: cada llamada que `isGateCall` reconoce con el `gateCommand` de document-manager, más las respuestas hasta la siguiente pasada o el primer revisor;
   - **revisión final**, **fix** y **re-revisión**: los tramos de la 0398 (ronda primera de `sdd-verify`; respuestas que editan fuera de la carpeta del cambio o corren tests; rondas posteriores con su plegado y su fix);
   - **guion**: las respuestas que escriben o recorren el guion del dev de `sdd-validate`;
   - **documentos**: de la carga de `sdd-archive` al merge (walkthrough, `timing.json`, capacidades, roadmap, ticket).
   Lo que no cae en ninguno va a **otro**, con su recuento: si pasa del 10 % del reloj de una feature, la research lo dice.
4. **Modelo, herramientas y espera** son los de `timing.json` (`agentSeconds`, `execSeconds` y `waitSeconds` de `clock.ts`): el modelo escribiendo, una herramienta corriendo y el hilo esperando a una persona. Los subagentes cuentan aparte: los minutos de un revisor o un implementador, con sus tokens de salida, van a su paso como «subagente», y la columna dice si corre en paralelo con el hilo.
5. **Tokens de salida** por paso: `output_tokens` de las respuestas del hilo y de los subagentes de ese paso.
6. **La comprobación**: el script comprueba, por feature, que la suma de los pasos da el reloj de `clockOf` de la feature; si no cuadra a ±1 min, para y lo dice.
7. **Qué cuenta como «aporta»** (criterio 1️⃣, decidido con el dev-lead): un hallazgo aceptado que cambió la spec o el código, por severidad (Crítico, Important, Minor). Se cuentan en cada `review.md` (rondas de spec y enmiendas) y en la línea `Revisión final:` de los walkthroughs que la llevan (30 de 134), con los rechazados aparte.
8. **Lo que la revisión no vio**: un patch de document-manager fusionado en los 7 días siguientes al merge de una feature que cita su id en `patch.md` o toca un fichero de su diff, y cuyo síntoma cae en el Scope de esa feature (lo leo y lo anoto patch a patch, con el motivo); y cada fallo que registra «Validado por el dev-lead» (§4.3) del walkthrough. Cada escape va al paso que debía verlo: la revisión de spec si contradice la spec, la revisión final si la spec lo pedía y el código no.
9. **Verbosidad**: palabras de `spec.md`, `plan.md` y `walkthrough.md` de las 134 (contadas como en `measure.mjs` de la 0383), y, en las 39 con transcript, los minutos de modelo y los tokens de salida de las respuestas que escriben o editan cada uno.
10. **La tabla de cierre** tiene una fila por paso de la decisión 3: minutos de mediana (modelo, herramientas, espera), tokens de salida, lo que aportó (hallazgos aceptados por severidad y escapes), y `mantener`, `encoger` o `quitar` con su porqué. Un `encoger` o `quitar` lleva los minutos que ahorra por feature, con la cuenta escrita, y el riesgo de calidad según O2. Si un paso no tiene n ≥ 5, su veredicto es `sin datos suficientes`.
11. **Cada fila propuesta** lleva su id provisional `R1`, `R2`…, su texto de fila del roadmap, su carril y su coste esperado con las medianas de `estimation-log.md`, como en la 0383 y la 0398. Las escribe en `ROADMAP.md` el cierre del spike.
12. **El script** vive en la carpeta de este spike (`steps.mjs`), importa de `cli/src/session/` y de `phases.mjs` y `review.mjs` de la 0383 y la 0398 lo que pueda sin copiarlo, solo lee document-manager y escribe sus tablas en `out/`; `research.md` las cita con su comando.
13. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: el script y `research.md` los hace esta sesión, en Native · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- Qué cuenta como «aporta»: hallazgo aceptado que cambió spec o código, por severidad, y el escape a un patch de los 7 días siguientes o a la validación del dev-lead como fallo de la revisión — «1» (2026-12-17).
- Alcance: las features con transcript en esta máquina; las de otros devs, solo por `timing.json` y `review.md`; solo lectura sobre document-manager — fila 0440 de `ROADMAP.md` (dev-lead, 2026-12-16).
- Fuera de alcance: cambiar skills y el coste en dinero — «el dev-lead prioriza el tiempo» (mensaje de arranque, 2026-12-16).

## Forma spike

- **Pregunta**: ¿qué paso del flujo del kit se lleva cuánto tiempo de una feature de document-manager, qué aporta y cuál se puede encoger o quitar sin perder calidad?
- **Objetivos**:
  - O1 — tabla por paso (decisión 3) con los minutos de mediana partidos en modelo, herramientas y espera, y los tokens de salida, en las features con transcript; la suma de los pasos igual al reloj de cada feature (decisión 6), y «otro» por debajo del 10 % del reloj en la mediana. Junto a ella, las medianas por fase de las 134 por versión del kit, con las fases `measured: false` contadas y su motivo.
  - O2 — por cada tipo de revisión (ronda de spec, revisión de task, revisión final, re-revisión): hallazgos aceptados y rechazados por severidad, y escapes (decisión 8), en las 44 features con `review.md` y en los 30 walkthroughs de la muestra con la línea `Revisión final:` (recuento del 2026-12-17; las otras 104 cuentan como revisión final sin registro).
  - O3 — palabras de spec, plan y walkthrough en las 134 (mediana y p90), y minutos de modelo y tokens de salida escribiéndolos en las features con transcript (decisión 9).
  - O4 — la tabla de cierre (decisión 10), con al menos un `encoger` o `quitar` con su ahorro en minutos por feature y su cuenta, o la constatación medida de que ningún paso lo admite; cada recorte como fila `R` (decisión 11).
- **Decisión que desbloquea**: qué pasos del flujo se encogen o se quitan, y en qué orden, para bajar el reloj de una feature sin perder calidad.

## Approach

- A: pasos por eventos del transcript (cargas de skill, despachos y vueltas de `Agent`, llamadas a la gate, commits de task) con el reloj de `clock.ts`, y medianas por fase de los `timing.json` para las 95 sin transcript — da todos los pasos que pide la fila con el mismo reparto que `timing.json`, y cuadra por feature; cuesta un script que extiende `phases.mjs` y `review.mjs` a pasos más finos y a otro proyecto.
- B: solo los `timing.json` de las 134 — más n y sin script nuevo, pero no ve pasos: la entrevista, las rondas de spec y el plan caen juntos en «apertura», y la gate, la revisión y el fix juntos en «revision».
- C: leer a mano los transcripts de cuatro o cinco features — barato, pero no da mediana ni cuadra contra el reloj.
- Elegido: A — es el único que parte la revisión y la apertura en los pasos que pide la fila, con la cifra que ya usa `timing.json`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0440 → `ROADMAP.md` (su estado lo marca el cierre) | comprobado con `git grep -n 0440 -- . ':!.docs/sdd/changes'`.
- Una pieza entra, otra sale (Art. I): no entra nada en las skills ni sale nada en esta rama; lo que entre o salga lo decide el dev-lead con las filas `R`.

## Términos y ADR

- Términos resueltos: **paso** — parte de una feature a la que va cada respuesta del hilo (decisión 3); **escape** — fallo que una revisión debía ver y llegó a un patch de los 7 días siguientes o a la validación del dev-lead (decisión 8).
- ADR candidatas: ninguna.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-17 | aprobada («apruebo») |
