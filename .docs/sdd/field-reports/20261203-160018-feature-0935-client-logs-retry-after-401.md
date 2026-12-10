---
kit_version: 3.0.6
lane: feature
id: 20261203-160018-feature-0935-client-logs-retry-after-401
task: 0935
mode: lite
date: 2026-12-03
---

# Ticket para el kit — feature 0935: cierre limpio con validación diferida

- Contexto: feature lite en `delegate`, Opus 5.5 en el hilo, revisores Sonnet 5.5 y Opus 5.5 (5 despachos)
- Coste: 1,69 h frente a 4 h estimadas (`sdd session tokens`); 61,4 M tokens en el hilo y 3,3 M en subagentes
- Lo hecho por iniciativa propia: ante un «validado» con dudas del dev-lead, consulté los registros de la base local de
  su prueba; no había llegado ningún retenido, y lo registré como `Validación diferida:` en vez de `Validado:`

## Menores

- En lite no hay `tasks.md`, y «Finish» de `sdd-implement-native` borra el workspace antes de invocar `sdd-archive`,
  cuyo paso 2 lee los rulings del ledger «si el workspace aún existe»: copié el ledger fuera para escribir el
  walkthrough — `skills/sdd-implement-native/SKILL.md` «Finish» y `skills/sdd-archive/SKILL.md` paso 2.
- El paso 8 de `sdd-archive` obliga a abrir el ticket por un rojo en la suite tras el merge de sincronización aunque sea
  un timeout por carga ya registrado en la deuda del proyecto y pase solo — `skills/sdd-archive/SKILL.md` paso 8.
