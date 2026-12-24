---
id: 20261222-093256-feature-0449-codex-plugin
title: Tasks — Spike: el kit como plugin de Codex (CLI y app)
spec: ./spec.md
plan: ./plan.md
created: 2026-12-22
---

# Tasks — Spike: el kit como plugin de Codex (CLI y app) (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0449-codex-plugin`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | Qué instala y carga Codex, y si la CLI funciona | done | af3b35c40 | O2: la variable llega sin resolver; 2 de 3 agentes ponen la ruta ellos |
| 2 | Hooks y entrada por la puerta | done | 3f390199f | Sin hook 0 de 9; con hook 6 de 9 |
| 3 | Subagentes y `research.md` | done | 9dc9dfb6e | 0 de 3 con `sonnet`; con effort solo, 1 de 1 |

## Verificación por task

- [x] Task 1 — `score.mjs cli`
- [x] Task 2 — `score.mjs entry`
- [x] Task 3 — `score.mjs agents`

## Fixes adicionales

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

Task 1: Ruling: se añaden `codex.mjs`, `project.mjs` y `capture.mjs`, que el plan no nombra — un servidor local que hace
  de modelo y guarda la petición da O1 y casi todo O3 sin gastar cuota; `prompt-input` sale igual que la petición real —
  si está mal, sobra un script
Task 1: Ruling: O3 se mide antes que O2 — la CLI necesita la cuenta y los hooks no — si está mal, solo cambia el orden
  de los commits
Task 1: Ruling: Codex 0.179.0 trae `omit_skill_descriptions` activada y no enseña descripciones; O4 «sin hook» mide los
  nombres solos, que es lo que ve un compañero — si está mal, O4 mide otra cosa que la pregunta del prompt y hay que
  repetirlo con la opción apagada
Task 1: Ruling: `~/.agents/skills` del dev-lead se cuela en la lista (8 skills) aunque HOME esté aislado — se deja y se
  dice — si está mal, puede restar aciertos de entrada
Task 1: Ruling: las sesiones corren con `windows.sandbox="unelevated"` y sin el `pwsh` de la Store en el PATH — sin eso
  el sandbox rechaza toda orden y la sesión no mide el kit — si está mal, el dato vale solo para ese montaje; va en
  research.md
Task 1: Ruling: además de las 3 sesiones literales, 3 con petición natural (`cli-natural`) — la primera redacción no
  hacía correr la CLI y ese es un resultado — si está mal, 3 sesiones de cuota de más
Task 1: Ruling: en la primera sesión tras el login el kit desapareció de `config.toml` y de la lista; 2 reinstalaciones
  no lo reprodujeron — se anota como visto una vez, sin causa — si está mal, un compañero lo sufre y no se le avisa
Task 2: Ruling: O3 se mide con las 3 capturas por forma en vez de preguntar los dos códigos al modelo — la captura
  enseña el texto entero que recibe, que es más fuerte que su respuesta — si está mal, falta ver que el modelo lo lee, y
  `entry-hook` ya lo enseña
Task 2: Ruling: 3 sesiones extra con las descripciones encendidas (`described`) y una variante `codex-manifest` con hook
  propio — dicen si hay salida sin hook y si se puede dejar intacto el de Claude Code — si está mal, 3 sesiones de cuota
  de más
Task 3: Ruling: una 4.ª sesión de subagentes, sin modelo de Claude (`agents-translated`) — dice si traducir el despacho
  basta — si está mal, 1 sesión de más
Task 1: Ruling: compactación — sigo con Native — quedan 3 tasks
Task 2: Ruling: compactación — sigo con Native — quedan 2 tasks
Task 3: Ruling: compactación — sigo con Native — quedan 1 tasks
Final: Ruling: «~/.codex sin tocar» no verificado por el revisor — el cambio de fecha es mío: borré `~/.codex/tmp`, que
  creó mi primera orden de Codex sin aislar; `sessions/` del dev-lead no se tocó — si está mal, el dev-lead tiene una
  carpeta temporal de menos
Final: Ruling: «codex logout» no verificado — salida vista en el hilo: «Successfully logged out», y las copias de
  `auth.json` borradas — si está mal, queda una sesión abierta que se cierra desde la cuenta
Final: Ruling: 5 sesiones de montaje sin salida guardada, contra «cada medida guarda en out/» — no sostienen ninguna
  fila y research.md lo dice — si está mal, no se pueden repasar

Revisión final: Spec opus+high, con arreglos (0 críticos, 3 importantes, 6 menores) · Código no (spike) · Arquitectura no (plan), juntada en el cierre
Pasada de fix: juntada en el cierre, 9 hallazgos
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, los 3 importantes resueltos y 4 menores, arreglados después en el hilo
