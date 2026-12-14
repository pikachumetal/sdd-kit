---
kit_version: 3.1.0
lane: patch
id: 20261214-121706-patch-0401-battery-saves-written-content
task: 0401
mode:
date: 2026-12-14
---

# Ticket para el kit — patch 0401: la batería guarda en `writes.md` lo que escribe el sujeto

- Contexto: patch (petición cerrada), perfil delegate, Opus 5.5 en el hilo, un revisor Sonnet 5.5 (`sdd-kit:effort-medium`)
- Coste: 0,66 h frente a 0,6 h + 0,08 h del gate estimadas (`sdd session tokens`, `patch.md` §5); 2,81 $ de sesión al cierre del fix, más 0,015 $ en dos sujetos haiku
- Nada que reportar

## Menores

- El pre-commit del fix dio dos rojos de la rama (~4 min más un segundo pre-commit): `word-budget.test.ts` (`operations.md` pasó su tope de palabras por 27 con la frase nueva) y `git-env.slow.test.ts` (un test nuevo llamaba a `git` sin `cleanGitEnv`; `gitUserConfig` de `cli/test/kit/privacy.ts` ya lo hacía). Para diagnosticarlo corrí la suite Vitest entera, con los lentos, en vez del comando que imprime el pre-commit, y salieron 6 timeouts ajenos que hubo que descartar — `.githooks/pre-commit`, el mensaje «Ejecuta: …» ya decía el comando bueno.
- `readings.txt` de `battery.mjs verdict` no admite una cita de `<etiqueta>.writes.md` (`subjectOutput`, `tests/headless/battery.mjs:261`, solo `texts.txt` y `<salida>/<etiqueta>/`): una fila en prosa sobre el prompt de un `Agent`, el caso de la 0395 §4, se lee ya sin el `.jsonl`, pero aún no se cita. Quedó fuera del alcance de la petición — `tests/headless/battery.mjs`.
- El hook del repo paró dos escrituras (un heredoc y un `node -e` con escapes) y obligó a pasarlas a `Edit` o a un `.mjs` del scratchpad; sin coste más allá del reintento — `.claude/hooks/`.
- Con el patch ya fusionado, descarté con `git checkout --` el `timing.json` que reescribió un segundo `sdd session tokens` (corrido para medir el ticket) — no localizado: ninguna regla dice que `session tokens` tras el cierre ensucia el árbol.
