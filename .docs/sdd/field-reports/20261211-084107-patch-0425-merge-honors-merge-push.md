---
kit_version: 3.1.0
lane: patch
id: 20261211-084107-patch-0425-merge-honors-merge-push
task: 0425
mode:
date: 2026-12-11
---

# Ticket para el kit — patch 0425: `sdd merge` publica según `merge.push` sin `--push`

- Contexto: patch de petición cerrada, perfil delegate, validación en campo, Opus 5.5 en el hilo y un revisor sonnet; el merge de cierre (`c5335f962`) corrió sin `--push` y dio «publicado en origin», primer uso real del arreglo.
- Coste: 0,27 h frente a 0,68 h estimadas (−60 %); 3,38 $ (`sdd session tokens`, `patch.md` §5).
- Iniciativa propia: en la pregunta de carril señalé que en `pair` el push automático se saltaría la confirmación y propuse `--no-push`; el dev-lead lo eligió (opción 1). También añadí al camino crítico un test que fija que el hotfix no publica por `merge.push`, y el dev-lead copió la lista.

## Menores

- El primer RED usó `git branch --contains` en el remoto, que falla con «no such commit» cuando no se publicó nada; lo cambié por comparar el sha de `develop` en los dos lados — no localizado.
- El hook del repo bloquea escrituras con heredoc y con `node -e` que llevan escapes; usé Edit/Write o un `.mjs` del scratchpad — no localizado (hook del repo, no del kit).
