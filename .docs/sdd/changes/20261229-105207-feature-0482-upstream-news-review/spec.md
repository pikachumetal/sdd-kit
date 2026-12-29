---
id: 20261229-105207-feature-0482-upstream-news-review
feature: 0482
title: Spike — qué traen de nuevo las fuentes del kit y qué nos sirve
mode: spike
status: approved
created: 2026-12-29
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-29
---

# Spec — Spike: qué traen de nuevo las fuentes del kit y qué nos sirve

🦆 El kit copia y adapta piezas de otros proyectos, y solo se entera de lo que cambia en esas piezas. Si uno de ellos estrena una función en otro sitio, nadie lo ve. Este spike lee las versiones que faltan y deja una tabla: una fila por función nueva, con «se trae», «ya lo tenemos» o «se descarta» y el motivo. Por ejemplo, OpenSpec ha dejado varias de sus skills en menos de la mitad: hay que mirar qué quitaron y si eso acortaría nuestras features. Salen como mucho cinco propuestas, cada una atada a un problema que ya tenemos apuntado; el kit no cambia.

Validación: agente — la salida es un documento cuyas citas se comprueban contra los tags de cada fuente, y no cambia nada que use una persona.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril (un spike sin delta no la lleva).

1. **Qué lleva fila**: cada función nueva, o cambio de conducta de una que ya existía. Los arreglos, el mantenimiento, las traducciones y las dependencias van en una sola fila por fuente, con su recuento.
2. **Una función repartida en varias entradas es una fila**, que cita todas sus versiones.
3. **impeccable**: una fila por función que sirva para verificar pantallas; el resto, en una fila de descarte con su recuento, por tu decisión de quedarnos solo con eso.
4. **Las *lifecycle actions* de OpenSpec llevan fila, pero no se proponen otra vez**: la 0340 §3.3 las dejó a la espera de tu decisión.
5. **Contraste**: toda fila «se trae» y toda «ya lo tenemos» cita el fichero de la fuente en su tag; la segunda, también el del kit. Un descarte puede apoyarse solo en el changelog, y lo dice.
6. **Una propuesta sin medir se llama así**: lo que la fuente afirma de sí misma («menos de la mitad») se comprueba contando; que nos vaya a ahorrar tiempo es una hipótesis que mide su propia fila.
7. **Si salen más de 5 candidatas**, quedan las que acortan una feature o ayudan a la 0382, y las demás se descartan nombrando que fue por el tope.
8. Política de modelos (solo en `delegate`): sin revisores de la spec · lectura en esta sesión, sin subagentes · revisión final: según el plan, en paralelo hasta `control.maxParallelAgents`.

### Decisiones tomadas con el dev-lead

- Alcance, exclusiones, máximo de 5 propuestas, prioridades y criterio de hecho: los del prompt de arranque y la fila 0482 — «ok» (2026-12-29).
- El diseño corto, con `harness-audit` y `hillclimb` (de la 1.9.0) como las skills nuevas de Wondel, porque la 1.11.0 no trae ninguna — «si» (2026-12-29).

## Forma spike

- **Pregunta**: ¿qué función nueva de OpenSpec, Spec Kit, impeccable y Wondel resuelve un problema que el kit ya tiene apuntado?
- **Objetivos**:
  - O1 — **Cobertura**: el 100 % de las entradas de changelog del rango acaba en una fila con veredicto y motivo o en el recuento de la fila de mantenimiento de su fuente. Rangos: OpenSpec 2.3.0 a 2.5.0; Spec Kit, de después de la 1.2.6 a la 1.5.1; impeccable, de después de `skill-v4.13.15` a `skill-v4.13.22`; Wondel, dos skills.
  - O2 — **Propuestas**: 5 como mucho, y el 100 % con la fila de deuda, el ticket o la fila de Next que resuelve y con el fichero de la fuente leído en su tag.
  - O3 — **La 0382**: un sí o un no a si algo de lo leído le da enfoque, con al menos una cita de la fuente que lo sostenga o la lista de lo que se miró.
- **Decisión que desbloquea**: qué filas nuevas entran en el roadmap y con qué enfoque arranca la 0382.

## Approach

- A: leer los changelogs por tag y contrastar cada candidata en su código o skill y en el kit. Una función que el changelog calle se escapa.
- B: leer los diffs enteros. No se escapa nada, pero son más de 160.000 líneas añadidas.
- C: solo los changelogs. Es lo más rápido, pero no demuestra que algo funcione como dice.
- Elegido: A, confirmado por el dev-lead: «si».

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0482 → `ROADMAP.md` (su estado lo marca el cierre).

## Términos y ADR

- Términos resueltos: ninguno.
- ADR candidatas: ninguna.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-29 | aprobada (opción «Apruebo») |
