---
kit_version: 3.0.6
lane: patch
id: 20261210-055556-patch-1045-sesion-sin-espera-entre-tandas
task: 1045
mode:
date: 2026-12-10
---

# Ticket para el kit — patch 1045: la solución fijada de la fila cayó al medir y el patch siguió sin re-estimar

## Contexto

- Carril y modo: patch (variante de petición cerrada)
- Skills del kit usadas: sdd-propose, sdd-implement (patch-flow), sdd-validate, sdd-archive, sdd-feedback
- Proyecto: aplicación web interna, backend .NET y frontend React, con un servidor de edición de terceros parcheado
  desde fuente; equipo de 2–3 personas
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-opus-5-5 (5 investigaciones pedidas por el dev-lead); revisiones por un modelo
  externo
- Coste en reloj: 13,38 h frente a 2,6 h estimadas (+415 %)
- Coste en tokens: 135.238.286 del hilo + 30.609.802 de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El patch cambió de solución a mitad y la estimación no se rehízo

- **Qué pasó**: la fila traía una solución de configuración medida en un spike. Al medir su riesgo (conexión lenta,
  entradas a la vez) se descartó y el dev-lead pidió investigar alternativas; el patch acabó en dos parches de fuente
  del servidor de terceros más un fallo de concurrencia. La estimación de 2 h + 0,6 h siguió en §5 hasta el cierre.
- **Fuente**: `patch.md` §3 («Retirado: la configuración … se probó y no se aplica») y §5 («Estimación: 2 h + 0,6 h»,
  «Esfuerzo real: 13,38 h»), salida de `sdd session tokens`
- **Dónde en el kit**: `skills/sdd-implement/references/patch-flow.md` (sin paso para una solución fijada que cae);
  cláusula de escalado de `skills/sdd-archive/SKILL.md`
- **Por qué el kit no lo evitó**: la cláusula de escalado solo mira decisiones `sin el dev-lead`; aquí cada cambio lo
  decidió el dev-lead, así que nada pidió re-estimar ni preguntar si seguía siendo un patch
- **Coste**: +10,8 h; causa respaldada en `patch.md` §3 y §5 (commit 8bf6af4ef)
- **Propuesta**: en patch-flow, cuando la solución de §2 se retira tras medir, un paso que re-estima en §5 con una
  línea `Re-estimación:` y pregunta al dev-lead si sigue en carril patch
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un patch con §2 fijada WHEN §3 la marca retirada y entra otra THEN §5 lleva
  `Re-estimación:` antes del siguiente commit de código y el cierre compara contra ella

## Lo que hice por iniciativa propia

- Volver a medir en el banco tras arreglar los hallazgos de la revisión, antes de la re-revisión: confirmó los
  arreglos (9 de 9 entradas a la vez, Ctrl+Z bien). Funcionó.
- Contrastar en un worktree separado de la base los dos E2E rojos de la gate antes de preguntar: mismos rojos sin la
  rama, lo que dejó la decisión al dev-lead con evidencia. Funcionó.

## Funcionó, no tocar

- «A red suite» de `skills/sdd-archive/references/merge-recipe.md`: el contraste en un worktree desacoplado de la base.
- `sdd merge --push --verified-at`: fusión y publicación sin pasos a mano.

## Menores

- El historial del patch quedó en cuatro commits (fix, merge de la base antes de la gate, arreglo de tests de la base
  pedido por el dev-lead, cierre): «History» pide dos y no dice qué hacer con un merge de la base en medio —
  `skills/sdd-archive/references/records.md` §History
