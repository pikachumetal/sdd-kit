---
kit_version: 3.1.0
lane: feature
id: 20261216-170545-feature-1149-menu-contador-repintado
task: 1149
mode: full
date: 2026-12-16
---

# Ticket para el kit — feature 1149: cierre de una feature de rendimiento sin fusionar su código

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: aplicación web interna con editor de documentos embebido, .NET y React, un equipo pequeño
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Haiku 5.5 (exploración); Codex por fuera del contador
- Coste en reloj: 10,36 h frente a 5 h estimadas (+107 %)
- Coste en tokens: 410.612.934 del hilo, 2.937.468 de subagentes

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. No hay carril para cerrar una feature cuyo resultado son medidas y cuyo código no se fusiona

- **Qué pasó**: la feature midió tres mejoras de rendimiento con interruptores apagados; ninguna compensaba y el
  dev-lead decidió cerrarla sin fusionar el código, solo los docs. `sdd-archive` solo conoce `✅`, `🧪` y la fusión de
  la rama entera. El agente abrió una rama nueva desde la base con la carpeta del cambio, la fila y el aprendizaje, la
  fusionó con `sdd merge` y dejó la fila en `⏸️ aparcada: medida y no fusionada por <dev-lead>, <fecha>` para que el
  corte de la release no la publique como novedad.
- **Fuente**: `skills/sdd-archive/SKILL.md:40` (estados de la fila); el walkthrough de la feature, «Decisiones tomadas
  sin el dev-lead».
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` pasos 4 (Roadmap) y 7 (Merge); `references/records.md` §Roadmap.
- **Por qué el kit no lo evitó**: el kit asume que cerrar es fusionar la rama; un spike cierra sin código, pero una
  feature con código descartado no tiene camino.
- **Coste**: unos 15 min de decisión sin regla (estado de la fila, cómo llevar solo los docs, qué aprendizajes de la
  rama no valen en la base), sin respaldo más allá del walkthrough.
- **Propuesta**: un desvío `Descartada:` en `sdd-archive`: rama desde la base con la carpeta del cambio y los
  aprendizajes reescritos como «medido y no construido», fila `⏸️ aparcada: medida y no fusionada por <quién>, <fecha>`,
  gate solo de docs, y la rama de la feature empujada y nombrada en el walkthrough.
- **Verificada**: sí — `sdd merge`, `sdd roadmap check` y el lint de docs pasaron con esta forma en esta sesión.
- **Criterio de aceptación**: GIVEN una feature con validación «el código no se fusiona» WHEN se cierra THEN la base
  recibe solo la carpeta del cambio y los docs, la fila no queda `✅` y ningún aprendizaje describe código ausente.

## Lo que hice por iniciativa propia

- No llevé a la base los aprendizajes de la rama que describían el código no fusionado (una entrada de la arquitectura
  y un párrafo de una skill); los reescribí como resultado medido. Funcionó: el lint y los checks del kit pasaron.

## Funcionó, no tocar

- `sdd merge --check`, `--sync` y la fusión con push, sin intervención.
- `sdd session tokens` y `sdd estimation log` dieron las cifras del walkthrough sin cálculo a mano.
