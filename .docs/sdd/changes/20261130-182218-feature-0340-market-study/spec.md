---
id: 20261130-182218-feature-0340-market-study
feature: 0340
title: Spike — estudio del mercado y si la base del kit sigue siendo la correcta
mode: spike
profile: delegate
status: approved
created: 2026-11-30
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-11-30
---

# Spec — Spike: estudio del mercado y si la base del kit sigue siendo la correcta

🦆 El kit tomó la ejecución de superpowers (TDD, subagentes, verificación) y la especificación de OpenSpec (deltas `ADDED`/`MODIFIED`, `capabilities/`), y el dev-lead teme haber elegido mal la base. Este spike lee las cuatro fuentes que dio (elephant-goldfish-model de Google, AI-driven documentation sprawl y OpenSpec del radar de Thoughtworks, Hindsight-driven development) y, para cada una, dice qué propone, qué tiene ya el kit, qué traer y qué no, con su porqué. Después mide cuánto escribe el kit por feature: en las diez últimas features cerradas, lo que lee una persona (spec, plan, walkthrough) por un lado y la evidencia de prueba (transcripciones RED/GREEN, que solo existen en este repo) por otro; hoy una feature va de 2 a 425 ficheros según cuánta evidencia lleva. Con eso, `research.md` responde si la base sigue siendo la correcta frente al riesgo de documentación que nadie lee. No se implementa nada: cada cosa que convenga traer queda propuesta como fila del roadmap.

Validación: agente — la salida es un documento y sus recuentos, que el agente mide; con `validation.mode: field`, la verificación es la tabla, sus sumas comprobadas por el script y las fuentes citadas.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril — un spike sin delta no la lleva (como la 0299 y la 0355).

1. **Enfoque: A, leer las cuatro fuentes y contrastarlas con los clones de OpenSpec y superpowers de `SDD_UPSTREAM_DIR` y con el kit, más un script de recuento, frente a B y C (ver Approach).**
2. **Qué es «feature cerrada»**: carpeta `changes/*-feature-*` con `walkthrough.md` en la base de esta rama (`develop` en `092623c68`). Las diez últimas por timestamp de carpeta: 0345, 0375, 0372, 0374, 0371, 0370, 0366, 0363, 0367 y 0365. Los patches del periodo no entran (decisión del dev-lead, opción 1); se cita de pasada que un patch es un fichero de unas 1.000 palabras, de la muestra ya medida.
3. **Las dos columnas**: **lectura** = los `.md` de la raíz de la carpeta (spec, plan, walkthrough, research, proposal…); **evidencia** = los `.md` de sus subcarpetas (`red/`, `green/`, `controls/`, `fix/`, `refactor/`…). `timing.json` y los ficheros no `.md` no cuentan. Por feature: ficheros y palabras de cada columna; al pie, mediana y total. La columna «lectura» es la que respondería un proyecto consumidor; la de evidencia, lo que añade el dogfooding.
4. **Las palabras**, con el conteo de `cli/test/kit/word-budget.test.ts`: `text.split(/\s+/).filter(Boolean).length`, en un script `measure.mjs` dentro de la carpeta del spike; el script escribe la tabla y comprueba que las sumas cuadran.
5. **Crecimiento de los documentos de anclaje en el mismo periodo** (además de lo que pide la fila, porque el sprawl del radar es también el de los documentos que se reescriben): palabras de `PRODUCT.md`, `ROADMAP.md`, `steering/*.md` y `capabilities/*.md` en el commit anterior a la apertura de la 0365 frente a `092623c68`, con `git show`. Una tabla, sin juicio por fichero.
6. **Qué se lee de cada fuente**: la página o el README tal cual (la de GitHub con `gh api`; las de Thoughtworks y Hackernoon con el agente `web-fetch`), y de OpenSpec y superpowers su versión actual en los clones locales frente a la de `upstream.json`, para decir qué ha cambiado desde que el kit copió. Si una página no se puede leer, se dice y la sección se escribe con lo que hay, marcada así.
7. **Forma de cada sección de fuente**: qué propone (con cita y enlace) · qué tiene ya el kit (con la ruta que lo hace) · qué traer: una fila por cosa, con id provisional `R1`, `R2`… y su texto de fila del roadmap · qué no, con su porqué. Las filas las escribe en `ROADMAP.md` el cierre del spike (feature 0371), no esta rama.
8. **La respuesta sobre la base**: una tabla por pieza que el kit tomó de cada base (ejecución de superpowers, especificación de OpenSpec) con lo que dicen las fuentes y el recuento, y una conclusión en tres valores: se mantiene, se mantiene con cambios (cuáles, como filas `R`) o se cambia (qué y a qué coste). Un juicio que no sale de un dato medido o de una cita se marca «opinión».
9. Política de modelos (solo en `delegate`): sin revisores de la spec · 3 agentes `web-fetch` en Sonnet, en paralelo (las dos páginas de Thoughtworks y la de Hackernoon: resumir una página no pide Opus y Haiku pierde matices de una opinión), dentro de `control.maxParallelAgents` = 3 · el resto (clones, recuento, `research.md`) lo hace esta sesión · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- Medir las diez últimas features cerradas en dos columnas, lectura y evidencia — opción «1» (2026-11-30).
- Las fuentes y el alcance, los de la fila 0340 — «hay mas kits en el mercado que podriamos post v3 revisar» (2026-11-12).

## Forma spike

- **Pregunta**: ¿qué traer o descartar de las cuatro fuentes, y la base del kit (superpowers para ejecutar, OpenSpec para especificar) sigue siendo la correcta frente al riesgo de documentation sprawl?
- **Objetivos**:
  - O1 — una sección por fuente con sus cuatro partes (decisión 7); cero cosas propuestas sin fila `R` ni descartadas sin porqué.
  - O2 — tabla de las diez features con ficheros y palabras en las dos columnas, mediana y total, sumas comprobadas por el script.
  - O3 — tabla de crecimiento de los documentos de anclaje en el periodo (decisión 5).
  - O4 — respuesta sobre la base en uno de los tres valores de la decisión 8, con cada razón atada a O1, O2 u O3.
- **Decisión que desbloquea**: qué filas `R` entran al roadmap y si la base se mantiene.

## Approach

- A: leer las cuatro fuentes, contrastar OpenSpec y superpowers en su versión actual (clones locales) con lo que el kit copió, y medir con un script — responde a «¿nos equivocamos de base?» con lo que las bases son hoy, no con lo que eran al copiarlas; cuesta tres agentes `web-fetch` y leer dos clones por encima.
- B: solo las cuatro páginas, sin los clones — más barato, pero la pregunta de la base quedaría con la idea de OpenSpec que da el radar, no con su código.
- C: además, pasar una feature real por OpenSpec y comparar los artefactos — la medida más directa del sprawl de cada base, pero instalar y recorrer OpenSpec es otra investigación; si A no basta, queda como fila `R`.
- Elegido: A — contesta la pregunta de la fila con datos de las dos bases a un coste de una sesión.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de `.docs/sdd/changes/` | — | — |

- Filas que implementa: 0340 → `ROADMAP.md` (su estado lo marca el cierre) | comprobado con `git grep -n 0340 -- . ':!.docs/sdd/changes'`.
- Una pieza entra, otra sale (Art. I): no entra nada en las skills ni sale nada en esta rama; lo que entre o salga lo decide el dev-lead con las filas `R`.

## Términos y ADR

- Términos resueltos: **lectura** — los `.md` de la raíz de una carpeta de `changes/`; **evidencia** — los `.md` de sus subcarpetas.
- ADR candidatas: ninguna en el spike; si la base cambia, la escribe la feature que la cambie.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-11-30 | aprobada: «ok» |
