---
kit_version: 3.0.6
lane: patch
id: 20261203-140849-patch-0393-ledger-rulings-no-workspace
task: 0393
mode:
date: 2026-12-03
---

# Ticket para el kit — patch 0393: `sdd ledger rulings` falla y nombra el plan sin workspace

- Contexto: patch de fallo en la CLI del kit, perfil delegate, Opus 5.5 en el hilo y un revisor Sonnet 5.5
- Coste: 0,32 h frente a 0,5 h estimadas (`patch.md` §5); 2,20 $ de la sesión (hilo 1,88 $ + revisor 0,32 $, `sdd session tokens`)
- Por iniciativa propia: probé el verbo en proceso con `run()` de `main.ts` y `process.chdir` a un repo temporal, restaurado en un `finally`, en vez de lanzar la CLI con `sdd()` de `harness.ts`. Con spawn el test iría a `*.slow.test.ts`, y el cierre borra esos tests de feature (`operations.md`, «Camino crítico»). Funcionó: 7/7 y dentro de `cli:test`.

## Menores

- El primer commit del fix lo paró el pre-commit en `test/kit/dist.test.ts` («dist/ no es lo que sale del build»): había editado `cli/src/` sin `moon run kit:build`. `CLAUDE.md` regla 1 lo pide para las skills, no para `cli/src/`. — `skills/sdd-implement/references/patch-flow.md` paso 4 («Check the project's build passes»)
- Para sacar el rojo del pre-commit lancé `pnpm exec vitest run` entero desde `cli/` y metió los `*.slow` y 20 rojos ajenos de entorno; lo que vale es `moon run cli:test` (`operations.md`, «Verificación de una task»). — no localizado
- El hook del repo bloqueó un heredoc de Node que escribía un test (`.claude/hooks`); se rehízo con Edit. — no localizado
