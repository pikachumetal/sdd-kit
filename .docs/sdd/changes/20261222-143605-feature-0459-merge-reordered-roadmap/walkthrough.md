---
id: 20261222-143605-feature-0459-merge-reordered-roadmap
feature: 0459
title: Walkthrough — sdd merge une ROADMAP.md aunque la rama haya reordenado Now
spec: ./spec.md
status: done
created: 2026-12-22
---

# Walkthrough — `sdd merge` une `ROADMAP.md` aunque la rama haya reordenado `Now`

## 1. Cambios realizados

- `cli/src/merge/keyed.ts`: en `Now`, una fila cuyo Estado cambió puede haberse movido (`4407062ba`).
- `cli/src/merge/registries.ts`: `roadmap sort` en toda unión por id de `ROADMAP.md`, y conflicto cuando un movimiento repartido duplica una fila (`6a729b84b`, enmienda del 2026-12-22).
- Comentario de `reordered` en `keyed.ts`, revisado en el hilo (2 líneas con su copia en `dist/`), en el commit de cierre.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,5h
- Esfuerzo real: 1,48 h — reloj de la sesión 3,35 h desde 2026-12-22T13:01Z, sin 112 min de espera al dev-lead (3 esperas)
- Desviación: +0,98 h (+196%)
- Causa de la desviación: `Esperas y huecos`: 13:09Z 87 min; 14:41Z 24 min; 15:45Z 1 min (ya descontados del real). El resto, sin medir: la revisión final obligó a una enmienda, una pasada de fix y una re-revisión de 24 min.
- Compactación: `sí, en la Task 2 → Native`
- Modelo del hilo: claude-sonnet-5-6, effort no registrado
- Tokens del hilo: 22.855.374 — claude-sonnet-5-6 22.855.374
- Tokens de subagentes: 5.801.375 en 6 despachos — Re-revisión 0459 claude-opus-5-6 1.493.985 / 24 min; Revisión final eje Spec 0459 claude-opus-5-6 1.383.776 / 10 min; Review de la enmienda 0459 claude-sonnet-5-6 248.085 / 1 min; Segunda ronda spec 0459 claude-sonnet-5-6 223.640 / 1 min; Review de spec 0459 claude-sonnet-5-6 228.062 / 1 min; Revisión final eje Código 0459 claude-sonnet-5-6 2.223.827 / 12 min
- Coste de la sesión: sin precio (modelos sin precio: claude-sonnet-5-6, claude-opus-5-6)
- Coste de sujetos: no aplica
- Review de spec: 1 revisor (dominio), dos rondas · hallazgos 18, aceptados 16 → review.md

## 3. Desviaciones del plan

- Enmienda del 2026-12-22, aprobada («1»): la de la spec, §Enmiendas.

### Decisiones tomadas sin el dev-lead

- Línea base: el pre-commit del commit de apertura (`aeab7cc9e`, `cli:test` 3193) en vez de un worktree aparte — ese árbol no tenía aún ningún test RED — si está mal, un rojo ajeno se vería en el gate de cierre.
- El test lento «la misma celda» repite el unitario y se dejó — la spec lo lista y es de feature, se borra al cerrar — coste si está mal: ~30 s de test hasta el cierre.
- Una fila nueva anclada tras una cerrada pierde posición al ordenar y se dejó — es un anclaje que ya existía y la fila no se pierde — coste si está mal: reordenar una fila a mano.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base 4407062ba` → kit:test-headless: corrió 960/960 · cli:typecheck: corrió sin errores · cli:test: corrió 3204/3219 (15 saltados por la suite) · sobre `6a729b84b`. La pasada anterior, con `--base develop`, sobre `4407062ba`, también en verde. Después solo cambió un comentario (pre-commit en verde).
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 6 passed, 1 saltado · borrados (todos de `merge/registries.slow.test.ts › ROADMAP.md con filas de Now movidas al cerrar`):
  - `--sync une, ordena y pasa roadmap check`
  - `sin filas perdonadas también ordena`
  - `sin exención, un fichero que sort rechaza se escribe sin ordenar`
  - `la misma fila movida por los dos lados es conflicto y no avisa de duplicada`
  - `la misma celda en los dos lados es conflicto`
  - `si sort rechaza el fichero unido es conflicto`
- Árbol sin ellos: `moon run cli:test-slow` → 94/94; `moon run kit:critical-path` → sale con 0.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-22 · `sdd merge --sync` real sobre 8 repos de usar y tirar · los syncs `4c71252ca`, `691ad613c` y `c2818ffc9` rehechos con `resolveConflicts`, iguales al fichero de cada sesión y con `roadmap check` en 0 · revisión final Spec y Código sobre `4407062ba`, re-revisión de `6a729b84b` sin críticos ni importantes

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| Filas cerradas y movidas en `Now` se unen en orden | ejecución real | `0901✅ 0902✅ 0904✅ 0903`, check 0 |
| Toda unión por id de `ROADMAP.md` se ordena | ejecución real | `0901✅ 0903🧪 0902 0904`, check 0 |
| Orden de `Now` sin cambio de estado: conflicto | ejecución real | `base: conflicto en ROADMAP.md` |
| Misma celda: conflicto | ejecución real | `base: conflicto en ROADMAP.md` |
| Misma fila movida por los dos: conflicto | ejecución real | `base: conflicto en ROADMAP.md` |
| Reordenado en `Next`: conflicto | ejecución real | `base: conflicto en ROADMAP.md` |
| `sort` rechaza el fichero, con exención: conflicto | ejecución real | `base: conflicto en ROADMAP.md` |
| `sort` rechaza el fichero, sin exención: se escribe sin ordenar | ejecución real | sale con 0, sin ordenar |
| `sdd merge` sin `--sync` | suite | casos de feature, en verde antes de borrarlos |
| Los dos requisitos `MODIFIED`: «destino primero» dentro de cada grupo | suite | `lock-and-base` y `keyed` |

### 4.3 Residuales / deuda generada

- Una fila nueva de la rama anclada tras una fila que cambió de estado puede quedar por detrás de otra al ordenar. No se pierde.
- La fila 0459 y la de deuda dicen que fallaban los tres syncs: eran dos. `c2818ffc9` ya se unía, porque solo había reordenado la rama destino.

## 5. Aprendizajes

- Un movimiento de fila no siempre cae en un trozo: git lo parte en trozos que solo añaden. Un molde de merge necesita comprobarse en RED antes de darlo por bueno → este walkthrough.

Retro: documento o skill desmentido → la fila de deuda que decía «tres syncs» se borra al cerrar; la corrección queda en §4.3 (walkthrough.md)
