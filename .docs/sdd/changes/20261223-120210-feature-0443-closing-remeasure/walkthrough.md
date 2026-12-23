---
id: 20261223-120210-feature-0443-closing-remeasure
feature: 0443
title: Walkthrough — Spike: volver a medir el cierre de document-manager con la 3.2.1
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-23
---

# Walkthrough — Spike: volver a medir el cierre de document-manager con la 3.2.1

## 1. Cambios realizados

- `orders.mjs` y `out/orders.md` (Task 1, `3affa311b`): la copia de la 0441 con otro `SPIKE_START`. La muestra pasa de 3 a 22 features de la 3.2.1.
- `verdict.mjs` y `out/verdict.md` (`3affa311b`): los dos indicios contra sus umbrales, calibrados con la 3.2.0 de la 0441.
- `gate-steps.mjs` y `out/gate-steps.md` (`3affa311b`, retocados en el commit de cierre): cuánto dura cada paso de la gate, con y sin el banco de la sesión.
- `passes.mjs` y `out/passes.md` (commit de cierre): qué corre durante cada gate y si su aviso de fin llegó.
- `research.md` (`3affa311b`, reescrito en el commit de cierre). Ninguno de los dos indicios se confirma:
  - 3 de 19 features nuevas esperan la gate en el guion más de 6,9 min; el umbral era 2.
  - La espera por pasada tiene una mediana de 16,2 min, fuera de 2,4-6,9.
  - Hay dos causas: la gate pasó de 10,5 a 32,9 min con el banco de la sesión, y en 4 features salió con la revisión ya terminada.
- `ROADMAP.md`: la 0462 (la gate sale la primera) y la 0463 (repetir la medida con la gate corta). R1, sacar el banco de la gate, es de document-manager y no se ha escrito en su roadmap.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 0,5 h (más 0,3 h de revisión: 0,8 h)
- Esfuerzo real: 0,60 h — reloj de la sesión 1,09 h desde 2026-12-23T11:58Z, sin 30 min de espera al dev-lead (3 esperas)
- Desviación: −0,20 h (−25 %) frente a 0,8 h
- Causa de la desviación: sin medir (dentro del ±30 %)
- Compactación: sí, tras la Task 1 (en la validación) → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 12.821.908 — claude-opus-5-6 12.821.908
- Tokens de subagentes: 3.009.476 en 2 despachos — Re-revisión del arreglo 0443 claude-opus-5-6 956.195 / 3 min; Revisión final eje Spec 0443 claude-opus-5-6 2.053.281 / 8 min
- Coste de la sesión: 11,62 $ (hilo 8,39 $ + subagentes 3,23 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- La definición de O2 cambió antes de mirar las cifras nuevas: mide la espera de la gate en el guion, no su relanzamiento. La calibración desmintió la primera definición. Enmienda aprobada por el dev-lead («1»).
- `gate-steps.mjs` y `passes.mjs` no estaban en la lista de ficheros del plan.

### Decisiones tomadas sin el dev-lead

- **`gate-steps.mjs` se añade** — O4 pide el porqué y `orders.mjs` no parte la gate por pasos — si sobra, se borra y §3.4 pierde su tabla.
- **`passes.mjs` se añade** — la revisión pide comando de origen para las cifras de §3.3 a §3.5 — si sobra, se borra y esas cifras quedan como lectura.
- **Las 10 pasadas sin aviso no se corrigen en `orders.mjs`** y van como caso más favorable — la copia solo cambia `SPIKE_START` — el veredicto aguanta, pero la espera real de 5 queda sin medir.
- **O2 conserva la definición aprobada** aunque no ve la gate lanzada tras el guion — se dice en §3.2, con las 4 features que se escapan — el veredicto es el mismo.
- **La revisión final lleva solo el eje Spec**, no Spec y Código como decía el plan — `sdd-validate` lo fija para un spike — los cuatro scripts quedan sin eje Código.
- **El coste está calculado con los precios de `develop`** — el `sdd-kit.json` de la rama aún no tiene Opus 5.6 y `sdd session tokens` da «sin precio», también en `timing.json` — si el precio cambia, se recalcula de los tokens.

## 4. Verificación

### 4.1 Builds

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: saltada (la rama solo toca su carpeta de `.docs/sdd/changes/` y `ROADMAP.md`) · cli:test: saltada (lo mismo) · kit:test-headless: saltada (lo mismo)

Línea base sobre `732feba72`: `moon run cli:test` → 3228/3243 (15 saltados). El pre-commit pasa en cada commit.

### 4.2 Validación

Validación en campo: 2026-12-23 · los cuatro scripts relanzados desde la raíz: `features: 29 en 3.2.x · 22 en 3.2.1 · cuadre: 0 diferencias > 1 min · sin dominio: sí`, `calibración: 1208, 1224 · nuevas: 19 · gate en el guion: no confirmado · espera: no confirmado`, `pasadas completas: 43 · con el banco: 14` y `gates en segundo plano: 42`. O1 a O4 tienen su fila y su evidencia en `research.md` §2. Medido con una persona: nada.

Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `3affa311b`: 5 Important y 5 Minor, todos corregidos en la pasada de fix, juntada en el commit de cierre. Re-revisión (`sdd-kit:effort-high` + opus): todos resueltos y 4 Minor nuevos de texto, corregidos y revisados en el hilo.

## 5. Aprendizajes

- Lo medido vive en `research.md`, y lo que propone, en las filas 0462 y 0463. No hay aprendizajes para los documentos de anclaje.
- Retro: documento o skill desmentido → ticket del kit: la política de modelos de `spec-template.md` pone los ejes Spec y Código sin distinguir el spike, y `sdd-validate` le da solo el eje Spec

## 6. Adendas
