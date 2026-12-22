---
status: accepted
date: 2026-12-22
rutas:
  - build/dist.ts
  - cli/bin/session-start.js
---

# El kit se distribuye también como plugin de Antigravity, desde el mismo `dist/`

## Contexto y problema

El kit se instalaba solo en Claude Code ([ADR 0011](0011-node-cli.md)). `agy plugin install` sobre `dist/` ya cargaba las 29 skills y los 3 agentes, pero convertía mal el hook de Claude Code: quedaba `node` sin argumentos y salía con `SyntaxError`. Se perdían el contexto de arranque y los avisos de versión y de migraciones, y el agente adivinaba la ruta de la CLI y la lanzaba en un sandbox donde `node` no arranca ([research de la 0426](../changes/20261222-092110-feature-0426-antigravity-plugin/research.md)).

## Opciones consideradas

- El build genera en `dist/` el manifest y el `hooks.json` de Antigravity, y el hook de sesión sabe por un argumento quién lo llama.
- Los dos ficheros a mano en la raíz del repo: la versión se escribiría en dos sitios, y la raíz pasaría a ser instalable, con las skills sin construir.
- Un hook portable, el mismo fichero para los dos programas: `agy` solo lee el `hooks.json` de la raíz del plugin, y su conversión del de Claude Code pierde los argumentos.
- Un hook aparte que llame al de Claude Code y traduzca su salida: lanza dos procesos y tiene que reescribir un aviso ya redactado.

## Decisión

Un solo `dist/` se instala en los dos programas. `build/dist.ts` genera `.antigravity-plugin/plugin.json`, con la versión de `.claude-plugin/plugin.json`, y `hooks.json`, que llama a `sdd hook session-start --harness agy`. El hook calcula avisos y contexto una vez, y cada programa tiene su forma de respuesta. Amplía la ADR 0011, que sigue vigente: la CLI, el runtime y la forma de invocarla desde las skills no cambian.

### Consecuencias

- Una versión nueva del kit llega a los dos programas con el mismo build. Quien añada un hook al kit decide si va también al `hooks.json` de Antigravity.
- Las skills siguen nombrando `${CLAUDE_PLUGIN_ROOT}`, que `agy` no sustituye: el contexto de arranque dice qué ruta va en su lugar y que la CLI se lanza fuera del sandbox.
- El README no da una regla de permiso para la CLI: la que cubra todos sus verbos aprueba también `sdd lock run`, que lanza cualquier programa fuera del sandbox.
- En Antigravity los avisos solo los ve el agente, así que el contexto le pide contarlos.
- `agy` 1.6.2 no tiene orden de actualizar: se instala otra vez encima.
- `agy plugin validate` da siempre un aviso por `hooks/hooks.json`, que es el de Claude Code.
- El arranque se ha probado en Windows, con el hook instalado lanzado a mano; macOS, Linux y una conversación real quedan para el uso.

### Confirmación

`cli/test/kit/dist.test.ts` fija los dos ficheros generados y `cli/test/hook/session-start-agy.test.ts`, la respuesta del hook. La instalación en `agy` se comprueba a mano con `install.mjs` de la [0453](../changes/20261222-110103-feature-0453-antigravity-install/install.mjs), porque la CI no tiene `agy`.
