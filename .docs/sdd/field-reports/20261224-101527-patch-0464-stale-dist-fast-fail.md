---
kit_version: 3.2.1
lane: patch
id: 20261224-101527-patch-0464-stale-dist-fast-fail
task: 0464
mode:
date: 2026-12-24
---

# Ticket para el kit — patch 0464: el commit con `dist/` sin reconstruir se para antes de la suite

- Contexto: patch de petición cerrada, Opus 5.6, un revisor Sonnet 5.6.
- Coste: 0,47 h hasta el merge frente a 0,68 h estimadas; 4.348.500 tokens en el hilo y 287.685 en un subagente; 3,05 $.
- Nada que reportar.

## Menores

- El commit de cierre dio rojo en `word-budget.test.ts` («mide 4891 y el tope es 4877») por una frase añadida a `architecture.md` sin mirar antes su tope: el paso de los aprendizajes, que lo manda medir, es solo de feature, y un patch que toca un documento de `steering/` no lo lee. 46 s de suite y un turno — `skills/sdd-archive/SKILL.md`, paso 3.
- Un patch con el carril en la petición no recibe la pregunta del carril, así que tampoco la fila de su test lento: el cierre borró el único test que comprueba que el pre-commit bloquea con `dist/` viejo. Quedan cubiertas la comparación y qué commits la lanzan, no el bloqueo — `skills/sdd-propose/references/patch-lane.md`, «The row of a slow test».
- Un Bash que escribía un `.mjs` con heredoc lo paró `.claude/hooks/heredoc-guard.mjs`: la regla está en `operations.md` («El texto con escapes…») y no la apliqué. Un turno repetido; segundo caso, tras el del ticket del patch 0465.
- `sdd merge --check` dio `destino sacado:` mientras otra sesión fusionaba en el mismo checkout, y a los pocos minutos dio `destino: listo`: la salida no distingue un merge en curso de trabajo sin commitear — `skills/sdd-archive/references/merge-recipe.md`, «Its outputs».
- `kit:test-headless` tardó 4 min 6 s y 3 min 55 s en las dos pasadas del gate, y `operations.md` §Suites le da ~60 s; con otras sesiones abiertas y sin medir la carga. Segundo caso, tras los 5 min 11 s del patch 0465 — `.docs/sdd/steering/operations.md`, «Suites».
