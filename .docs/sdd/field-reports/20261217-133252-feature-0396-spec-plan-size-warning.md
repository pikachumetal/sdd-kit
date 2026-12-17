---
kit_version: 3.2.1
lane: feature
id: 20261217-114958-feature-0396-spec-plan-size-warning
task: 0396
mode: full
date: 2026-12-17
---

# Ticket para el kit — feature 0396: aviso de tamaño de spec y plan en la CLI

## Contexto

- Carril y modo: feature full, perfil delegate, ejecución Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-retro, sdd-feedback, sdd-archive
- Proyecto: el propio kit (CLI Node + skills), monorepo moon, 1 persona
- Modelo del hilo: claude-opus-4-8
- Modelos de los subagentes: opus (ejes Spec y Arquitectura, re-revisión), sonnet (eje Código, revisores de spec)
- Coste en reloj: 1,51 h frente a 1,5 h estimadas de implementación (+1%); spec+plan aparte, 1 h estimada
- Coste en tokens: hilo 58.182.398 (opus, sin precio); subagentes 1.993.065 en 7 despachos; sujetos 1,26 $ (sonnet, revisores de spec)

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Con `review.minors: fix`, un lote de solo Minores dispara igual una pasada de fix y una re-revisión opus

- **Qué pasó**: la revisión final de los tres ejes volvió sin ningún Critical ni Important: solo Minores (parse 1 línea sobre el tope, literales 65/3210 duplicados, un comentario que repetía el código, huecos de test de frontera, temporales de test sin `finally`, y dos judgment-call por eje que se dejaron como ruling). Con `review.minors: fix`, «Closing the review» obliga a la pasada de fix de los Minores y a la re-revisión única `sdd-kit:effort-high + opus`. Se arreglaron 5, se dejaron 6 como ruling, y la re-revisión opus (186.605 tokens / 1 min) verificó un diff de 11 KB enteramente cosmético.
- **Fuente**: `dist/skills/sdd-verify/references/closing-the-review.md:7` («Minor, with review.minors: fix, enters the fix pass»); `dist/skills/sdd-verify/references/closing-the-review.md:27` («The single re-review ... sdd-kit:effort-high + opus»); salida de `sdd session tokens` (re-review 186.605 tokens).
- **Dónde en el kit**: `skills/sdd-verify/references/closing-the-review.md`, bloque «The single re-review».
- **Por qué el kit no lo evitó**: la re-revisión única es el suelo de ojos frescos sobre la pasada de fix, y su modelo está fijado a opus sin mirar la severidad de lo que se arregló. No hay escalón que diga «si lo arreglado son solo Minores cosméticos, la re-revisión puede bajar de modelo».
- **Coste**: ~0,19 $ y ~1 min de la re-revisión opus sobre un diff cosmético (respaldo: salida de `sdd session tokens`, despacho «Re-review fix pass 0396»).
- **Propuesta**: considerar que, cuando la pasada de fix solo tocó Minores (ningún Critical/Important, ni ✋ sin revisar), la re-revisión única pueda ir en `sonnet` en vez de `opus`; o que el ejecutor pueda dejar los Minores cosméticos como ruling sin pasada cuando `review.minors: fix` y el saldo es solo estilo. Sin verificar.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una revisión final cuyos únicos hallazgos son Minores de estilo y `review.minors: fix`, WHEN se cierra la revisión, THEN la re-revisión única se despacha con un modelo proporcional a la severidad de lo arreglado (sonnet), no siempre opus.

## Lo que hice por iniciativa propia

- Verificación en campo con los verbos reales sobre la muestra 0383 (10 specs, 7 planes) para confirmar el criterio de éxito de la spec (4/10 y 4/7 avisan) antes de registrar «Validación en campo»; la spec no pedía un test atado a esos ficheros.

## Funcionó, no tocar

- El flujo delegate Native de punta a punta sin paradas: spec por delegación, plan, 3 tasks con TDD, gate en segundo plano en paralelo con los 3 ejes de revisión, pasada de fix y re-revisión única. Ninguna parada intermedia, ninguna intervención del dev-lead salvo la aprobación inicial.
- `sdd capability merge` aplicó el delta (MODIFIED del `--help` + dos ADDED + 4 reglas) sin edición a mano; `capability check` solo dio avisos de >500 caracteres (consejo, no fallo), coherentes con el resto de `cli.md`.

## Menores

- Las plantillas de encargo (`encargo-revision.md` + los tres prompts de eje) obligan a reunir a mano paquete, worktree, ADRs, índice de capacidades y comentarios para cada despacho: ~6 llamadas de preparación antes de los 3 ejes. Ya está en el roadmap como feature 0405 (`sdd review brief`). — `skills/sdd-verify/references/encargo-revision.md`.
