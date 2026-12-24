---
id: 20261222-092110-feature-0426-antigravity-plugin
feature: 0426
title: Spike — el kit como plugin de Antigravity (agy)
mode: spike
profile: delegate
status: approved
created: 2026-12-22
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-22
---

# Spec — Spike: el kit como plugin de Antigravity (`agy`)

🦆 Hoy el kit se instala en Antigravity, pero arranca cojo: la sesión empieza sin que nadie le diga al agente que en este proyecto se trabaja con SDD. Este spike prueba el kit en un proyecto de juguete y apunta qué funciona y qué no. Por ejemplo, se escribe «añade un filtro por fecha» y se mira si el agente entra por la puerta del kit o se pone a programar. Se prueban las dos formas de arranque que documenta Google y se recomienda la que mejor funcione. Sale un informe con las tareas del arreglo; el kit no cambia.

Validación: agente — la salida es un documento con órdenes y sus salidas, y no cambia nada que use una persona. Con `validation.mode: field`, se verifica con las salidas guardadas en `out/`.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril. Un spike sin delta no la lleva, como la 0407.

1. **Enfoque: A, plugins de prueba instalados de verdad en `agy`; frente a B y C (ver Approach).**
2. **Versión**: `agy` 1.6.2, la instalada. Lo medido el 2026-12-10 con la 1.5.28 se repite. Si `agy` se actualiza a mitad, se dice y se repite lo afectado.
3. **Modelo**: el que `agy` tiene por defecto en tu cuenta, anotado en cada salida. Las sesiones gastan su cuota; tope, 40 sesiones cortas. Si no bastan, paro y te lo digo.
4. **Permisos**: las sesiones corren en proyectos de usar y tirar del scratchpad, sin `--dangerously-skip-permissions`. Si algo no se puede medir sin esa opción, queda «no medido», con el motivo.
5. **Tus otros plugins no se tocan.** Superpowers también quiere entrar al empezar una conversación; si gana al kit, el resultado lo dice.
6. **Entrada por la puerta**: tres peticiones (una feature, un fallo y una pregunta), 3 repeticiones de cada una por variante. Cuenta como acierto leer la skill que toca antes de editar o de responder. El n = 3 es el de superpowers.
7. **Qué forma del hook es «la que mejor funciona»**: la que mete el contexto de `using-sdd` en 3 de 3 sesiones; a igualdad, la que mantiene skills y agentes cargados; después, la que menos ficheros propios de `agy` pide.
8. **Los otros kits**: se compara cómo resuelven manifest, arranque, raíz del plugin y subagentes superpowers, impeccable y los que hay instalados en `agy`, leyendo sus ficheros. No se prueban en sesión.
9. **Los manifests y hooks de prueba** se guardan en la carpeta del spike como evidencia. No se añade ningún `.antigravity-plugin/` a la raíz ni a `dist/`.
10. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: lo hace esta sesión, en Native · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- El kit 3.1.0 instalado en `agy` se borra con `agy plugin uninstall sdd-kit`, y el de prueba usa el nombre real. Al acabar se desinstala, y no queda kit en `agy` — «3» (2026-12-22).
- Se miden las dos formas del hook, shell y portable, y se recomienda la mejor — «la que funcione mejro :D» (2026-12-22).
- Se consulta la documentación oficial y se revisa cómo resuelven el plugin los otros kits — «mira documentacion oficial, y si esta bien hehco revisa los otros kits como hacen lo del plugin» (2026-12-22).
- Los cuatro puntos del alcance, no adaptar el kit y el criterio de hecho: los del prompt de arranque (2026-12-22).

## Forma spike

- **Pregunta**: ¿qué le falta al kit para que, instalado como plugin de `agy`, cargue sus skills, ejecute su CLI, entre por la puerta de cada petición y despache sus subagentes?
- **Objetivos**:
  - O1 — **Skills**: con el manifest en la raíz del repo y con el manifest en `dist/`, cuántas de las 29 skills carga `agy`, desde qué carpeta y cuántas llevan marcas `<!-- kit: … -->`. Umbral: 29 de 29 y 0 marcas en al menos una variante. Incluye si el campo `skills` del manifest de la raíz puede apuntar a `dist/skills`.
  - O2 — **CLI**: qué texto ve el agente donde el `SKILL.md` dice `${CLAUDE_PLUGIN_ROOT}`, y si un verbo de la CLI termina con código 0 siguiendo la skill. Umbral: 3 de 3. Si no se sustituye, se mide además si el agente llega al verbo por la ruta de la skill.
  - O3 — **Entrada sin hook**: aciertos de la decisión 6 solo con la descripción de `using-sdd`. Umbral: 9 de 9.
  - O4 — **Hook `SessionStart`**: en la forma nativa (shell, ruta relativa) y en la portable (Agent Plugins 1.1.0, con `args`), si el proceso arranca, en qué carpeta, qué recibe por `stdin` y si su contexto llega al modelo. Umbral: 3 de 3 en al menos una. Con la que cumpla, se repite O3. Si ninguna cumple, se dice por qué.
  - O5 — **Subagentes y avisos**: si `agy` lista y despacha `effort-low`, `effort-medium` y `effort-high`, si respeta `effort` y `model`, y si el aviso de versión del kit llega al usuario o al agente. Umbral: 3 de 3 agentes despachados y el aviso visible con un marcador de proyecto más nuevo que el kit.
  - O6 — **Otros kits**: una tabla con lo de la decisión 8, con fichero y línea, contrastada con la documentación oficial.
- **Decisión que desbloquea**: si el kit se distribuye para `agy`, con qué manifest y qué hook, y qué filas de trabajo lo consiguen.

## Approach

- A: instalar en `agy` plugins de prueba construidos desde este worktree y lanzar sesiones `agy -p` cortas. Mide lo que de verdad ve el modelo. Cuesta cuota y toca `~/.gemini`, que se deja sin kit al acabar.
- B: solo `agy plugin validate` y la documentación. No gasta cuota, pero no dice si el modelo entra por la puerta ni si la variable se sustituye.
- C: copiar lo de superpowers sin medir. Es lo más rápido, pero superpowers no tiene CLI y sus pruebas son de la 1.3.1, donde `SessionStart` no existía.
- Elegido: A, con la documentación como hipótesis de partida, porque O2, O3 y O4 solo se ven en sesión.

Cada medida guarda en `out/` su orden, la versión de `agy`, el modelo y la salida. `research.md` da una fila por objetivo con su estado, y cierra con las filas propuestas: carril, tamaño y qué toca cada una.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0426 → `ROADMAP.md` (su estado lo marca el cierre).
- Una pieza entra, otra sale (Art. I): nada entra ni sale de las skills en esta rama.

## Términos y ADR

- Términos resueltos: ninguno.
- ADR candidatas: ninguna en el spike. Si el dev-lead decide distribuir para `agy`, la fila de ese trabajo lleva la suya, porque la ADR 0011 y `architecture.md` dicen «solo plugin de Claude Code».

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada (opción «Apruebo») |
