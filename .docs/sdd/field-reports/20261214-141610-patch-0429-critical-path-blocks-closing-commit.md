---
kit_version: 3.1.0
lane: patch
id: 20261214-141610-patch-0429-critical-path-blocks-closing-commit
task: 0429
mode:
date: 2026-12-14
---

# Ticket para el kit — patch 0429: el commit de cierre corre el check del camino crítico

- Contexto: patch (petición cerrada), perfil delegate, Opus 5.5 en el hilo y un revisor Sonnet 5.5; validación en campo.
- Coste: 0,31 h frente a 0,57 h estimadas (0,5 h + 0,07 h del gate), según `sdd session tokens`; 3,02 $ de sesión (hilo 2,56 $ y revisor 0,46 $). La espera de 54 min fue la copia de `critical-path.md` por el dev-lead.
- Por iniciativa propia: de las dos opciones de la fila elegí el pre-commit y no `sdd merge --check`, la que proponía la petición en primer lugar. `--check` corre en el paso 0 de `sdd-archive`, antes de que el paso 2 borre los tests de feature, y ahí el `fuera:` es lo esperado. Además, el disparador es `timing.json` o `walkthrough.md`, no `patch.md`, porque `patch.md` también va en el commit del fix (`patch.md` §3 del patch 0429). Funcionó en su propio cierre: el pre-commit del commit d34813703 corrió `kit:critical-path` y dio `lista-tocada:`, en verde.

## Menores

- El revisor del patch encontró un Important en mi primer fix: `pre-merge-commit` corre antes de que git escriba `MERGE_HEAD`, así que la guarda de merges no funcionaba; lo arreglé con RED→GREEN. El revisor de sonnet del paso 5 cumplió su papel — `skills/sdd-implement/references/patch-flow.md` paso 5.
- `sdd id claim` tardó más de 120 s esperando el cerrojo de merge de otra rama y la herramienta Bash lo pasó a segundo plano; la salida lo explicaba («Esperando el cerrojo de merge: lo tiene …») — no localizado.
- No comprobé las dependencias en una orden aparte antes de lanzar comandos, como pide el paso 2 de `sdd-propose`; el primer `vitest` necesitó un `pnpm install` en `cli/` — `skills/sdd-propose/SKILL.md` paso 2.
