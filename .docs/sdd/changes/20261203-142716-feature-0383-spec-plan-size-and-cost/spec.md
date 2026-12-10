---
id: 20261203-142716-feature-0383-spec-plan-size-and-cost
feature: 0383
title: Spike — qué pesa en la spec y el plan, y en qué fase se va el coste del hilo
mode: spike
profile: delegate
status: approved
created: 2026-12-03
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-03
---

# Spec — Spike: qué pesa en la spec y el plan, y en qué fase se va el coste del hilo

🦆 Una feature del kit deja una spec de 4.465,5 palabras de mediana y un plan de 2.683, frente a 1.323 de un cambio entero de OpenSpec, y nadie sabe qué secciones lo hacen tan largo ni en qué momento de la sesión se van los tokens. Este spike mide las diez últimas features: cuántas palabras tiene cada sección de su spec y de su plan, marcando las que vienen de superpowers, y cuántos tokens y cuánto reloj se llevan la spec, el plan, la implementación, la revisión y el cierre. Por ejemplo, en la 0344 el hilo gastó 71,5 M tokens y los subagentes 7,5 M, pero hoy no se sabe cuántos fueron de la spec. Con las dos tablas, `research.md` propone las filas que bajarían el tamaño o el coste, y el umbral de un aviso de tamaño: la suma de las secciones que se pagan. No se toca ninguna plantilla ni ninguna skill.

Validación: agente — la salida es un documento con recuentos que mide un script; con `validation.mode: field`, la verificación son las dos tablas, sus sumas comprobadas por el script y el comando de origen de cada una.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril — un spike sin delta no la lleva (como la 0299, la 0355 y la 0340).

1. **Enfoque: A, fases por las skills que invoca el hilo en su transcript, frente a B y C (ver Approach).**
2. **La muestra**: las diez últimas carpetas `changes/*-feature-*` con `walkthrough.md` en la base de esta rama (`d6889ec4e`), por timestamp de carpeta: 0344, 0387, 0379, 0385, 0380, 0384, 0354, 0378, 0340 y 0381. Es la que pide el prompt («las diez últimas features»), no la de la 0340: las medianas de la 0340 se citan al lado para comparar. La 0340 es un spike sin `plan.md`; la mediana del plan sale de las que lo tienen, y se dice cuántas son.
3. **Las palabras**, con el conteo de `cli/test/kit/word-budget.test.ts` (`text.split(/\s+/).filter(Boolean).length`), en un script `measure.mjs` dentro de la carpeta del spike. Una sección es un encabezado `##` con todo lo que cuelga de él hasta el siguiente `##`; el frontmatter y el título `#` son una fila aparte. El script comprueba que la suma de las secciones da el total del fichero.
4. **Los nombres de sección se normalizan** para agrupar entre features: el encabezado sin su texto entre paréntesis ni su emoji, y con un mapa escrito en el script para los que cambian de nombre (p. ej. `## Forma spike` y `## Forma spike *(…)*`). Una sección que no casa con ninguna de la plantilla vigente va a la fila «otras», con su nombre.
5. **Heredada de superpowers**: una sección de `spec-template.md` o del plan que `sdd-plan-writing` manda escribir se marca «heredada» si su equivalente está en `brainstorming` o `writing-plans` de superpowers en la versión de `upstream.json`, leída del clon de `SDD_UPSTREAM_DIR`; «del kit», si no. La tabla cita la línea de la fuente.
6. **Qué sección «se paga»** (umbral elegido por el dev-lead, opción 1): la que nombra un fallo medido (Principio 1): una ADR, un ticket de `field-reports/`, una fila de «Procedencia de las reglas» de una batería, o la evidencia de su fuente (Art. IX). Cada sección lleva su veredicto con la cita; sin cita, «sin evidencia». El umbral propuesto es la suma de las medianas de las secciones que se pagan, para la spec y para el plan por separado. Si salen todas pagadas, se dice, y la research propone entonces bajar el tamaño dentro de las secciones, no un umbral que lo bendiga.
7. **Las fases**: spec (de la invocación de `sdd-propose` a la de `sdd-plan-writing`, o a la de `sdd-implement` sin plan), plan (hasta `sdd-implement`), implementación (hasta `sdd-validate`), revisión (hasta `sdd-archive`) y cierre (hasta el final del transcript). Los tokens de cada mensaje van a la fase en curso por su timestamp; los de un subagente, a la fase de su despacho. Una frontera que no aparece (una sesión retomada, una skill cargada por `Read`) se dice en la fila de la feature y la fase se toma de los commits de la rama.
8. **Los tokens**, desde el mismo transcript que lee `sdd session tokens`, con su mismo reparto (entrada, escritura de caché, lectura, salida) y su precio de `pricing` de este `sdd-kit.json`; el script comprueba que la suma de las fases da el total de `sdd session tokens` de la feature. **El reloj**, de `timing.json` y `sdd estimation report` (que no parten spec y plan: la «apertura» va a la fila de las dos) y del bloque de tiempo del walkthrough.
9. **Cada fila propuesta** lleva su id provisional `R1`, `R2`…, su texto de fila del roadmap y su coste esperado en horas (por el tamaño S/M/L de `estimation.md`) y en dólares del hilo, más lo que bajaría (palabras o tokens) con la cuenta. Las filas las escribe en `ROADMAP.md` el cierre del spike, como en la 0340.
10. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: los scripts y `research.md` los hace esta sesión · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- El umbral del aviso es la suma de las medianas de las secciones que se pagan — «1» (2026-12-03).
- El spike mide también el coste del hilo por fase — «ok» (2026-12-03, en la fila 0383).
- Lo que revisa la persona es corto, y hoy nada lo mide (Principio 3; fila 0383).

## Forma spike

- **Pregunta**: ¿qué secciones de la spec y del plan pesan, y en qué fase se van los tokens y el reloj del hilo de una feature del kit?
- **Objetivos**:
  - O1 — tabla de palabras por sección de spec y de plan en las diez features, con mediana por sección, marca heredada o del kit (decisión 5), veredicto de pago (decisión 6) y sumas comprobadas por el script.
  - O2 — tabla de tokens (hilo y subagentes, en tokens y en dólares) y de reloj por fase en las diez features, con mediana por fase y la suma de fases igual al total de `sdd session tokens` de cada feature.
  - O3 — umbral propuesto para la spec y para el plan, con su cuenta.
  - O4 — cada fila propuesta con su coste esperado y lo que bajaría, atada a O1 u O2.
- **Decisión que desbloquea**: qué filas entran al roadmap para bajar el tamaño de la spec y el plan y el coste del hilo, y con qué umbral avisa la CLI.

## Approach

- A: fases por las skills que invoca el hilo (las llamadas a `Skill` del transcript), cruzando cada mensaje con su timestamp — parte la spec del plan, que ninguna otra marca separa; cuesta un script que lee diez transcripts y falla donde la skill se cargó con `Read` o la sesión se retomó, que se cubre con los commits (decisión 7).
- B: fases por los commits de la rama (apertura, tasks, cierre) — no depende del transcript, pero el commit de apertura junta spec y plan, y la revisión no tiene commit propio.
- C: solo `timing.json` y `sdd estimation report` — ya existen y dan el reloj por fase, pero no tienen tokens ni separan spec y plan, que es lo que pide el segundo eje.
- Elegido: A — es el único que da tokens por las cinco fases que nombra la fila; B entra como respaldo de las fronteras que falten.

Los scripts viven en la carpeta del spike (`measure.mjs` para O1, `phases.mjs` para O2) y escriben sus tablas en `out/`; `research.md` las cita con su comando.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de `.docs/sdd/changes/` | — | — |

- Filas que implementa: 0383 → `ROADMAP.md` (su estado lo marca el cierre) | comprobado con `git grep -n 0383 -- . ':!.docs/sdd/changes'`.
- Una pieza entra, otra sale (Art. I): no entra nada en las skills ni sale nada en esta rama; lo que entre o salga lo decide el dev-lead con las filas `R`.

## Términos y ADR

- Términos resueltos: **sección que se paga** — la que nombra un fallo medido con su cita (decisión 6); **fase** — el tramo del hilo entre dos invocaciones de skill (decisión 7).
- ADR candidatas: ninguna.

## Enmiendas

- 2026-12-03 — decisión 9: el coste esperado de cada fila sale de las medianas por carril de `estimation-log.md`, porque `estimation.md` no define tallas S, M y L — la re-revisión final lo marcó sin enmienda — sin aprobar (corrige la fuente del dato, no cambia ningún objetivo)
- 2026-12-03 — decisión 7: una skill cargada con `Read` no marca frontera (`cli/src/session/clock.ts` no guarda la ruta); si falta una, la fila lo dice y la fase sale de los commits de la rama (`phaseStarts`) — la re-revisión final — sin aprobar (corrige un supuesto técnico, no cambia ningún objetivo)
- 2026-12-03 — decisión 2: la 0340 sí tiene `plan.md`; la mediana del plan sale de 7 features porque las tres lite (0379, 0385 y 0381) no llevan plan — la revisión final (eje Spec) lo cazó — sin aprobar (corrige un dato, no cambia ningún objetivo)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-03 | aprobada (opción «Apruebo») |
