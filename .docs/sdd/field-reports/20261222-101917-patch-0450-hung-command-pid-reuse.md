---
kit_version: 3.2.1
lane: patch
id: 20261222-101917-patch-0450-hung-command-pid-reuse
task: 0450
mode:
date: 2026-12-22
---

# Ticket para el kit — patch 0450: el test del comando colgado mira su latido, no su PID

- Contexto: patch (fallo determinista), Opus 5.6 en el hilo, un revisor Sonnet 5.6
- Coste: 0,35 h frente a 0,57 h estimadas con el gate (−39 %); 4.186.650 tokens del hilo y 190.957 del revisor, medidos antes del commit de cierre; sin precio (`sdd-kit.json` no trae el de los modelos 5.6)
- Nada que reportar

## Menores

- `sdd id claim` tardó más de 2 min (pasó del tope de 120 s de la orden) con el cerrojo de merge cogido, recorriendo las ramas remotas con un `git ls-tree` cada una — `cli/src/ids/`; ya tiene rama propia, `patch/0451-id-scan-batch-read`
- `pricing` no tiene precio de `claude-opus-5-6` ni `claude-sonnet-5-6`: `sdd session tokens` da «sin precio» — `.docs/sdd/sdd-kit.json`
- Mi primer commit de cierre salió sin la fila de `ROADMAP.md`: mi script buscaba `\n` y el fichero lleva CRLF. `sdd roadmap check` dio «Roadmap válido» y el commit pasó, porque nada comprueba que el cambio que se cierra tenga su fila en Now; lo vi en la salida y lo enmendé antes de publicar — `skills/sdd-archive/references/records.md`, «Roadmap»
- El revisor encontró que `process.kill(pid, 0)` da vivo a un zombi en Linux: el test nuevo no habría visto el fallo en la CI (razonado, no ejecutado) — funcionó, no tocar
