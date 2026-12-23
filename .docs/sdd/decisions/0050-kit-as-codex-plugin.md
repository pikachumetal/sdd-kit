---
status: accepted
date: 2026-12-23
rutas:
  - build/dist.ts
  - cli/bin/session-start.js
---

# El kit se distribuye también como plugin de Codex, con su propio fichero de hooks

## Contexto y problema

Codex ya instalaba `dist/` con el marketplace de Claude Code y cargaba las 29 skills, pero no ejecutaba ningún hook y ninguna de 9 sesiones entró por la puerta del kit ([research de la 0449](../changes/20261222-093256-feature-0449-codex-plugin/research.md)). Codex no ejecuta un hook escrito con `args` y no aplica el filtro `if`: con `hooks/hooks.json` reescrito en `command`, lanza `ruling-guard` en cada orden del agente, unos 375 ms cada vez en Windows ([medidas de la 0456](../changes/20261223-124749-feature-0456-codex-install/spec.md)).

## Opciones consideradas

- El build genera en `dist/` el manifest y un fichero de hooks de Codex, y el hook de sesión sabe por un argumento quién lo llama.
- Un solo `hooks/hooks.json`, todo en `command`: Claude Code lo ejecuta igual en Windows y Linux y no añade ficheros, pero en Codex carga cada orden con un hook que allí no hace falta.
- Los dos ficheros a mano en el repo: la versión se escribiría en dos sitios.

## Decisión

`build/dist.ts` genera `.codex-plugin/plugin.json`, con la versión de `.claude-plugin/plugin.json`, y `codex-hooks.json`, que solo llama a `sdd hook session-start --harness codex`. El `hooks` del manifest hace que Codex no lea `hooks/hooks.json`, que sigue igual para Claude Code. Amplía la [ADR 0011](0011-node-cli.md), que sigue vigente, y sigue la forma de la [ADR 0048](0048-kit-as-antigravity-plugin.md).

### Consecuencias

- Una versión nueva del kit llega a los tres programas con el mismo build. Quien añada un hook decide si va también a cada uno.
- Codex sustituye `${CLAUDE_PLUGIN_ROOT}` en la orden de un hook, pero no en un `SKILL.md`: el contexto de arranque dice qué ruta va en su lugar.
- El usuario aprueba el hook con `/hooks` antes de que corra la primera vez.
- En Codex no corren el hook de cierre ni `ruling-guard`.
- macOS y la app de escritorio están sin medir.

### Confirmación

`cli/test/kit/dist.test.ts` fija los dos ficheros y lanza la orden como Codex, y `cli/test/hook/session-start-codex.test.ts`, la respuesta del hook. La instalación en Codex se comprueba a mano con `probe/codex.mjs` de la [0456](../changes/20261223-124749-feature-0456-codex-install/spec.md), porque la CI no tiene Codex.
