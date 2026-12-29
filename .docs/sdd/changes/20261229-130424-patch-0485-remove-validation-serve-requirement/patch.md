---
id: 20261229-130424-patch-0485-remove-validation-serve-requirement
task: 0485
title: Patch — quitar de `cli` el requisito de `sdd validation serve`
type: patch
solution: causa raíz
status: done
created: 2026-12-29
branch: patch/0485-remove-validation-serve-requirement
commit: abb33b2eb
---

# Patch 0485 — quitar de `cli` el requisito de `sdd validation serve`

## Capacidades

- Modificadas: `cli` — se retira «`sdd validation serve` sirve el panel y guarda las marcas», cuya orden quitó el patch 0351

## 1. Síntoma

`.docs/sdd/capabilities/cli.md` describe `sdd validation serve` con todo detalle, y la CLI no la tiene ([research de la 0482](../20261229-105207-feature-0482-upstream-news-review/research.md) §4.1):

```text
$ node dist/cli/bin/sdd.js validation serve
comando desconocido: «validation»
```

## 2. Causa raíz

El [patch 0351](../20261118-183552-patch-0351-remove-validation-panel/patch.md) quitó la orden y declaró retirar su requisito, pero el título de ese `REMOVED` está estropeado: en lugar de `validation serve` lleva un trozo de la tabla de §4. El título es la clave de la fusión, así que no casó con el requisito vivo, y `sdd capability merge` dio la retirada por hecha. Repetida la orden sobre una copia de `capabilities/` el 2026-12-29:

```text
cli.md: «`sdd | 1 | `git grep` de `validation-panel`, …» ya no estaba
```

El commit de cierre de la 0351 (`6f02afba2`) cambió otras líneas de `cli.md` y dejó ese requisito.

## 3. Fix

- **Fichero(s)**: `.docs/sdd/capabilities/cli.md`
- **Cambio**: se retira el requisito entero con `sdd capability merge`, a partir del delta de §6.
- **Decisiones**:
  - se retira el requisito y no se repone la orden — dev-lead (patch 0351, 2026-11-18: «hay que quitarlo ya!!!»)
  - el `patch.md` de la 0351 no se corrige, porque es el registro de lo que pasó — método, no lo ve el usuario

## 4. Verificación

Gate: nada que correr: la rama solo toca `.docs/` y `ROADMAP.md`

- Fila propuesta: ninguna: el fix no lleva test, solo cambia documentación

| # | Caso | Antes | Después |
| --- | --- | --- | --- |
| 1 | `git grep -c 'validation serve' -- .docs/sdd/capabilities` | 4 líneas | ninguna ✅ |
| 2 | `git diff --stat` de `capabilities/` | — | 12 líneas menos en `cli.md`, solo las de ese requisito ✅ |
| 3 | `sdd capability check` | — | `Capacidades válidas: 38` ✅ |

Reviewer (sonnet): sin hallazgos. Confirma la causa en `cli/src/capabilities/merge.ts` (un `REMOVED` con un título inexistente se anota y sale con 0) y que, de los 60 `REMOVED` de `changes/`, ninguno más sigue vivo.

Validación en campo: 2026-12-29 · casos 1 a 3 · reviewer sin hallazgos

## 5. Tiempo (ligero)

- Estimación: 0,2 h, sin gate de cierre (la rama solo toca documentación)
- Inicio: 2026-12-29T13:04Z
- Esfuerzo real: 0,1 h, aproximado con las marcas de los commits (la sesión corre desde el checkout de `develop`)
- Coste de sujetos: no aplica

## 6. Delta de capacidad

### Capacidad: `cli`

#### REMOVED — `sdd validation serve` sirve el panel y guarda las marcas

- motivo: el patch 0351 quitó la orden el 2026-11-18, y su `REMOVED` llevaba el título estropeado y no casó con el requisito
