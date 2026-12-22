---
id: 20261222-093256-feature-0449-codex-plugin
feature: 0449
title: Spike — el kit como plugin de Codex (CLI y app)
mode: spike
profile: delegate
status: approved
created: 2026-12-22
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-22
---

# Spec — Spike: el kit como plugin de Codex (CLI y app)

🦆 Hoy el kit solo está pensado para Claude Code, y los compañeros que usan Codex no saben si pueden instalarlo ni qué se les rompe. Este spike lo instala en Codex, en un proyecto de juguete, y apunta qué funciona y qué no. Por ejemplo, se escribe «añade un filtro por fecha» y se mira si el agente entra por la puerta del kit o se pone a programar. Se prueban las dos formas de presentar el plugin, con el aviso de arranque y sin él, y se recomienda la que mejor funcione. Sale un informe con las tareas del arreglo; el kit no cambia.

Validación: agente — la salida es un documento con órdenes y sus salidas, y no cambia nada que use una persona. Con `validation.mode: field`, se verifica con las salidas guardadas en `out/`.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril. Un spike sin delta no la lleva, como la 0426.

1. **Enfoque: A, plugins de prueba instalados de verdad en Codex; frente a B y C (ver Approach).**
2. **Versión**: `codex-cli` 0.179.0, la última publicada hoy, instalada solo en el scratchpad. No se instala nada global.
3. **La app no se mide.** No está instalada en esta máquina. `research.md` dice qué promete su documentación, marcado «sin medir», y si lo medido en la CLI debería valer para ella.
4. **Modelo**: el que Codex tenga por defecto en tu cuenta, anotado en cada salida. Tope, 40 sesiones cortas, el de la 0426; te dije unas 20 solo para las puertas, y la CLI, el hook y los subagentes necesitan las suyas. Si no bastan, paro y te lo digo.
5. **Puertas**: las tres peticiones de la 0426 (una feature, un fallo y una pregunta), 3 veces cada una, con hook y sin él: 18 sesiones, en lugar de las 5 peticiones por 2 veces que te conté. Así los dos estudios se comparan. Cuenta como acierto leer la skill que toca antes de editar o de responder.
6. **Qué variante es «la que mejor funciona»**: la que carga las 29 skills sin marcas `<!-- kit: … -->`; a igualdad, la que ejecuta la CLI y el hook; después, la que añade menos ficheros al repo. El hook se recomienda solo si mejora los aciertos o si el aviso de versión llega.
7. **Permisos**: las sesiones corren en proyectos de usar y tirar del scratchpad, con el sandbox de Codex en `workspace-write`. La confianza de los hooks se salta con `--dangerously-bypass-hook-trust` solo en ellas; aparte se mide qué ve un compañero que no los ha aprobado.
8. **Tu sesión de Codex** vive en un `CODEX_HOME` del scratchpad, que git ignora. Al acabar se cierra con `codex logout` y se borra la carpeta. Tu `~/.codex` no se usa. Las salidas se guardan sin correo ni rutas de tu usuario.
9. **Los manifiestos de prueba** se guardan en la carpeta del spike como evidencia. No se añade ningún `.codex-plugin/` ni `.agents/` a la raíz ni a `dist/`.
10. **También se prueba el repo tal cual está hoy**: la documentación dice que Codex acepta el `.claude-plugin/marketplace.json` que ya tenemos.
11. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: lo hace esta sesión, en Native · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- Para qué: que los compañeros que usan Codex puedan instalar el kit; el dev-lead no lo usa — «quiero poderlo instalar por que otros compañeros usan codex, auqnue yo no... esta la tarea 426 igual para agy poues lo mismo para codex» (2026-12-22).
- Las sesiones con modelo van con la cuenta del dev-lead, en una carpeta aislada — «1» (2026-12-22).
- Se mide con hook y sin él — «1» (2026-12-22).
- Se miden los dos sitios del manifiesto y se recomienda el mejor — «como te dije en agy, la que funcione mejor :D» (2026-12-22).
- Los cinco puntos del alcance, no adaptar el kit y el criterio de hecho: los del prompt de arranque (2026-12-22).

## Forma spike

- **Pregunta**: ¿qué le falta al kit para que, instalado como plugin de Codex, cargue sus skills, ejecute su CLI, entre por la puerta de cada petición y despache sus subagentes?
- **Objetivos**:
  - O1 — **Instalación y skills**: con `codex plugin marketplace add <ruta>` y `codex plugin add`, en cuatro variantes (el repo tal cual; `.codex-plugin/` en la raíz con `skills` apuntando a `./dist/skills/`; `.codex-plugin/` en `dist/`; `plugin.json` portable en `dist/`), si se instala, cuántas de las 29 skills carga, desde qué carpeta y cuántas llevan marcas `<!-- kit: … -->`. Umbral: 29 de 29 y 0 marcas en al menos una variante.
  - O2 — **CLI**: qué texto ve el agente donde el `SKILL.md` dice `${CLAUDE_PLUGIN_ROOT}`, y si un verbo de la CLI termina con código 0 siguiendo la skill. Umbral: 3 de 3. Si no se sustituye, se mide si el agente llega al verbo por la ruta de la skill.
  - O3 — **Hooks**: si `SessionStart` corre con la forma actual (`command` + `args`) y con todo en `command`, qué recibe por `stdin`, si su contexto llega entero al modelo (la documentación habla de un límite de unos 2.500 tokens) y si llega el aviso de versión; si `SessionEnd` corre; y qué pasa sin aprobar los hooks. Umbral: 3 de 3 en al menos una forma.
  - O4 — **Entrada por la puerta**: aciertos de la decisión 5 sin hook y con la forma del hook que cumpla O3. Umbral: 9 de 9 en cada una. Si ninguna forma cumple, solo sin hook.
  - O5 — **Subagentes**: si Codex carga `agents/effort-*.md` del plugin, qué hace al seguir una skill que pide `sdd-kit:effort-medium` con `model: sonnet`, y con qué modelo y effort sale el subagente. Umbral: 3 de 3 despachados con el effort pedido. Incluye la lista de sitios de `dist/skills/` que fijan un modelo de Claude.
- **Decisión que desbloquea**: si el kit se distribuye para Codex, con qué manifiesto y con hook o sin él, y qué filas de trabajo lo consiguen.

## Approach

- A: instalar en Codex plugins de prueba construidos desde este worktree. Lo que se puede, se mide sin gastar cuota, con `codex plugin list` y `codex debug prompt-input`; el resto, con sesiones `codex exec` cortas. Cuesta cuota de la cuenta del dev-lead.
- B: un servidor local que haga de modelo y guarde lo que Codex le envía. No gasta cuota, pero no dice si el modelo entra por la puerta ni si despacha el subagente.
- C: copiar lo de superpowers sin medir. Es lo más rápido, pero superpowers no tiene CLI ni aviso de versión, así que no responde a O2 ni a O3.
- Elegido: A, con la documentación como hipótesis de partida, porque O4 y O5 solo se ven con un modelo real.

Cada medida guarda en `out/` su orden, la versión de Codex, el modelo si lo hay y la salida. `research.md` da una fila por objetivo con su estado, y cierra con las filas propuestas: carril, tamaño y qué toca cada una. Los scripts parten de los de la 0426 si sirven.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0449 → `ROADMAP.md` (su estado lo marca el cierre).
- Una pieza entra, otra sale (Art. I): nada entra ni sale de las skills en esta rama.

## Términos y ADR

- Términos resueltos: ninguno.
- ADR candidatas: ninguna en el spike. Si el dev-lead decide distribuir para Codex, la fila de ese trabajo lleva la suya, porque la ADR 0011 y `architecture.md` dicen «solo plugin de Claude Code»; conviene que sea la misma que la de `agy`.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada (opción «Apruebo») |
