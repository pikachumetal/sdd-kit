---
id: 20261217-114958-feature-0396-spec-plan-size-warning
feature: 0396
title: Walkthrough — Aviso de tamaño de la spec y el plan en la CLI
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-17
---

# Walkthrough — Aviso de tamaño de la spec y el plan en la CLI

## 1. Cambios realizados

- **CLI** (`cli/src/spec/size.ts`, nuevo): funciones puras de partición y conteo (`splitSections`, `parse`, `decisionItems`, `specSizeReport`, `planSizeReport`) más el lector `readArtifact`, compartidas por los dos verbos. Umbrales constantes (`SPEC_MAX=4875.5`, `PLAN_MAX=3210`, `DECISION_MAX=65`), comparados con `>`. Commit 015eb27fe (Task 1); pasada de fix de la revisión final juntada en el commit de cierre.
- **Verbos** `sdd spec size` (`cli/src/spec/verbs.ts`) y `sdd plan size` (`cli/src/plan/verbs.ts`, carpeta nueva con el `noun` `plan`), registrados en `cli/src/cli/verbs.ts`. Commits 015eb27fe, a9907b151 (Task 2).
- **Skills**: `sdd-plan-writing` sustituye su frase «Proportion» por la llamada a `sdd plan size`; `sdd-spec-approval` añade `sdd spec size` a la tirada de la pasada de coherencia. Commit 41d8fa850 (Task 3). Saldo combinado de las dos skills −1 (≤ 0, ✋ 6).
- **Tests**: `cli/test/spec/size.test.ts` (18, con las fronteras `>`), ampliación de `cli/test/cli.test.ts` (`--help` lista los dos verbos).
- ADR: ninguna candidata.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 1,51 h — reloj de la sesión 1,67 h desde 2026-12-17T11:39Z, sin 9 min de espera al dev-lead (3 esperas)
- Desviación: +0,01h (+1%)
- Causa de la desviación (obligatoria si |desviación| > 30%): no aplica (+1%)
- Compactación: sí, en la ejecución → Native (sin cambio de método; la sesión siguió de hilo)
- Modelo del hilo: claude-opus-4-8, effort no registrado
- Tokens del hilo: 58.182.398 — claude-opus-4-8 58.182.398
- Tokens de subagentes: 1.993.065 en 7 despachos — Final review — Architecture axis claude-opus-4-8 414.483 / 2 min; Revisor técnico spec 0396 claude-sonnet-5-5 143.550 / 1 min; Revisor ronda 2 spec 0396 claude-sonnet-5-5 158.533 / 1 min; Re-review fix pass 0396 claude-opus-4-8 186.605 / 1 min; Revisor dominio spec 0396 claude-sonnet-5-5 242.723 / 1 min; Final review — Spec axis claude-opus-4-8 561.604 / 4 min; Final review — Code axis claude-sonnet-5-5 285.567 / 1 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-4-8)
- Coste de sujetos: no aplica
- Review de spec: 2 revisores · hallazgos 30, aceptados 30 → review.md

## 3. Desviaciones del plan

- _Ninguna_ respecto al Scope de la spec. Los nombres de la API de `size.ts` se apartaron de los que sugería el plan (ruling de Task 1).

### Decisiones tomadas sin el dev-lead

- API de `size.ts` = `parse`/`decisionItems`/`specSizeReport`/`planSizeReport`/`readArtifact` (el plan nombró `splitSections`/`sizeReport`/`decisionReport`) — más claros y cohesivos — coste: Task 2 consume `planSizeReport`.
- Tests en `cli/test/spec/size.test.ts`, no `cli/test/kit/` — patrón de retired/words/measured — coste: solo ubicación.
- `readArtifact` (lee contenido) en `size.ts`, compartido; `existingArtifact` de `spec/verbs.ts` intacto; el literal «no existe el artefacto:» queda en dos helpers (registro de Avisos = fuente única) — coste: divergencia del texto, lo pinan los tests.
- `--help lista spec size` añadido a `cli.test.ts` (verde al añadir) para pinar el MODIFIED del `--help`.
- Fixtures de `size.test.ts` corregidos en aritmética de palabras (cabecera ✋ = 10, decisión repartida = 70); aserciones sin cambio.
- `planSizeReport` nació en Task 1 (módulo entero); Task 2 solo añadió el verbo, el `noun` `plan` y el import — coste: ninguno, división de tarea.
- La marca `sustituye` de plan-writing cita solo las dos frases («Compare…not a plan.»); la tercera (code blocks) se reescribe verbatim y kit:copies la acepta — coste: kit:copies rojo, ya verde.
- Saldo combinado −11 + 10 = −1 ≤ 0; recortada la reescritura de plan-writing para cumplir ✋ 6 — coste: rompería la promesa de saldo.
- Celda de spec-approval en «Topes» = 1180; el disco mide 1190 (< 1250); no toco la spec aprobada — coste: celda desfasada, sin efecto.
- Minors de la revisión final, pasada de fix: split de `parse` (≤20 líneas), constantes `DECISION_MAX`/`PLAN_MAX`, comentario recortado, tests de frontera, temporales en `afterEach`.
- Rulings de la revisión que NO se arreglaron: ternario de 3 estados del fence (helper superficial); `readArtifact` repite el literal (4ª copia, no acoplar a `spec/verbs.ts`); EISDIR con `--artifact` a un directorio (preexistente); nombre `spec/size.ts` asimétrico (hasta un tercer consumidor); tie-break explícito de `topThree`.

## 4. Verificación

### 4.1 Builds

- Gate: `cli:typecheck` · `cli:test` → 3083/3083 (15 skipped) · `kit:test-headless` → 948/948 · 2m 57s · configuración: gate de cierre, sin filtro (tres tareas afectadas) · sobre el commit de cierre; rerun verde tras la pasada de fix (cli:test 3083/3083).

### 4.2 Smoke / tests

Validación en campo: 2026-12-17 · gate verde (cli:typecheck · cli:test 3083/3083 · kit:test-headless 948/948); verificación en campo sobre la muestra 0383 con los verbos reales — 4/10 specs y 4/7 planes avisan (criterio de éxito); revisión final Spec/Código/Arquitectura Yes, pasada de fix de 5 Minor, re-revisión All addressed (todo juntado en el commit de cierre). 0 sin revisar.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `--help` lista `spec size` y `plan size` | suite (cli.test) + ejecución real | OK |
| `spec size` avisa del total y nombra las 3 secciones + decisión >65 | suite (size.test) + ejecución real (0344, 0387, 0384, 0378) | OK |
| `spec size` ≤ umbral escribe `Tamaño:`; = umbral no avisa (`>`) | suite (4875/4876) | OK |
| `spec size` sin `##`, decisión repartida, lista fuera del ✋, sin ✋ | suite | OK |
| `spec size` exit 1 (no existe) / 2 (sin `--artifact` u opción desconocida) | suite | OK |
| `plan size` avisa sin la cabecera, ignora `##` en fence | suite (size.test) + ejecución real (0344, 0387, 0384, 0378) | OK |
| `plan size` = 3210 no avisa; 3211 sí; sin `##` = 0; no mira el ✋ | suite | OK |
| En campo: avisa en 4/10 specs y 4/7 planes de la muestra 0383 | ejecución real | OK |

### 4.3 Residuales / deuda generada

- _Ninguna._

## 5. Aprendizajes

- Los umbrales de la 0383 siguen vigentes en la 3.2.x: recalculados con las specs recientes, cambian ≤10% (spec +7,46%, plan −1,71%, decisión +0,77%), bajo el >10% que pedía adoptar nuevos — no se cambian. → spec (research.md) y capacidad `cli` (regla «Dónde viven los datos»).
- Comportamiento observable de los dos verbos → delta de la spec, fusionado en `capabilities/cli.md`.

Retro: sin señales
