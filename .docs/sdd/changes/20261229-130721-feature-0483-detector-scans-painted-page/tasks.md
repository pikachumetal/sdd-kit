---
id: 20261229-130721-feature-0483-detector-scans-painted-page
title: Tasks — El detector escanea la página ya abierta y pintada
spec: ./spec.md
plan: ./plan.md
created: 2026-12-29
---

# Tasks — El detector escanea la página ya abierta y pintada (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0483-detector-scans-painted-page`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | La orden recomendada corre sobre la página abierta | done | 898a6b56a | |
| 2 | La migración a la 3.4.0 propone la orden nueva | done | 5966c7409 | |

## Verificación por task

- [x] Task 1 — los comandos de su campo «Verificación» del plan
- [x] Task 2 — los comandos de su campo «Verificación» del plan

## Fixes adicionales

Ninguno.

## Revisión

Revisión final: Spec opus+high, con arreglos (4 Important) · Código sonnet+high, con arreglos (1 Important, 2 Minor) · Arquitectura no (plan), sobre 5966c7409
Pasada de fix: juntada en el cierre, 6 hallazgos RED→GREEN
Re-revisión: 5966c7409..HEAD juntada en el cierre, sdd-kit:effort-high + opus, todo arreglado, 2 Minor de documentación
Revisado en el hilo: los dos Minor de la re-revisión · battery.md, frontend-verification-green.md · 2 líneas

## Rulings

Ruling: la evidencia list-2.tools.txt llevaba el usuario de la máquina sin separadores de ruta, que extract.mjs no reconoce — lo cambio a mano por <home> — si estuviera mal, un dato personal en el repo

Task 1: Ruling: el comando de «Verificación» de las dos tasks no corre molds.test.ts, que cli/vitest.config.ts excluye sin SDD_KIT_HEADLESS=1 — lo corro aparte con esa variable y añado los tres moldes nuevos a MIGRATING — si estuviera mal, un molde roto pasaría sin verse

Task 1: Ruling: compactación — sigo con Native — quedan 2 tasks. Hay herramienta Agent, y el kit pide SDD: no cambio porque las dos tasks ya estaban escritas y medidas al salir el aviso, la spec aprobada fija Native y las reglas del dev-lead piden agentes al mínimo; si estuviera mal, falta una revisión por task, que cubre la revisión final

Task 2: Ruling: compactación — sigo con Native — quedan 2 tasks. El mismo motivo que en la Task 1

Final: Ruling: corrijo la tabla «Reglas medidas que se mueven» de la spec para que siga su propio MODIFIED («o con la sesión guardada») — el requisito aprobado manda sobre el texto literal de la tabla — si estuviera mal, sobran cuatro palabras en la referencia

Final: Ruling: «sin él, el detector no ejecuta» se queda (Código Minor 2) — es la pregunta literal que aprobó el dev-lead en la decisión 8 — si estuviera mal, una frase que suena rara en una migración

Final: Ruling: el saldo de palabras queda en 0, no en −4 — nombrar listen(0) y setViewportSize gasta el margen, y la regla pide que no suba — si estuviera mal, nada: 2585 frente a 2585
