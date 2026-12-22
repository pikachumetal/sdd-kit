---
kit_version: 3.2.1
lane: feature
id: 20261222-121232-feature-0453-antigravity-install
task: 0453
mode: full
date: 2026-12-22
---

# Ticket para el kit — feature 0453: una expresión regular de permiso llegó aprobada en la spec sin evaluarla con una orden real

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-spec-review`, `sdd-parallel-agents`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-worktrees`, `sdd-tdd`, `sdd-validate`, `sdd-verify`, `sdd-archive`, `sdd-retro`, `sdd-feedback`
- Proyecto: el propio kit (repo de skills y CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.6, effort no registrado
- Modelos de los subagentes: Sonnet 5.6 (revisores de spec y eje Código) y Opus 5.6 (ejes Spec y Arquitectura, y re-revisión)
- Coste en reloj: 0,76 h hasta el commit de cierre, frente a 1,7 h estimadas de implementación y revisión
- Coste en tokens: 19.907.622 del hilo y 5.299.067 de subagentes; sin precio, porque `pricing` no tiene `claude-opus-5-6` ni `claude-sonnet-5-6`

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un literal que ejecuta el usuario se aprueba sin evaluarlo con un caso real

- **Qué pasó**: la spec fijó para el README una regla de permiso con expresión regular, marcada «sin probar». Pasó la coherencia, dos revisores, la segunda ronda y la aprobación. La revisión final vio que en Windows no casaba con ninguna orden con verbo y que aprobaba `node -e "<código>" sdd-kit/cli/bin/sdd.js` fuera del sandbox. Quitarla fue una enmienda y una parada del dev-lead. Evaluar la expresión con dos órdenes costó una línea de `node`.
- **Fuente**: `spec.md` de esta feature, decisión 5 y «Enmiendas»; `review.md`, 18 hallazgos y ninguno sobre la regla; la documentación de permisos de Antigravity.
- **Dónde en el kit**: `skills/sdd-spec-approval/SKILL.md` §1, «What is retired or changes form»: pide correr «each real case the spec cites» y dejar en ✋ como `sin medir` lo que no se pueda correr.
- **Por qué el kit no lo evitó**: el paso habla de casos que la spec cita contra un THEN, y aquí no había THEN: la regla vivía solo en ✋. «Sin probar» me dejó seguir, aunque la expresión sí se podía evaluar sin el programa. El eje Spec de la revisión final la vio y la dejó en «Declined to judge», porque la spec había aprobado el literal; la cazaron Código y Arquitectura.
- **Coste**: una parada del dev-lead y una enmienda; la parte que le toca en tokens, sin medir.
- **Propuesta**: que ese mismo paso cubra también un literal que el usuario va a ejecutar o a pegar en su configuración (una expresión regular, una regla de permiso, una orden): evaluarlo con un caso que deba casar y otro que no, aunque falte el programa que lo usa. En lugar de otra frase del párrafo.
- **Verificada**: sí — contrastado con `skills/sdd-spec-approval/SKILL.md` §1, que solo nombra los casos que la spec cita; el efecto de la propuesta, sin verificar
- **Criterio de aceptación**: GIVEN una spec cuyo ✋ da al usuario una regla con expresión regular «sin probar», WHEN el agente hace la pasada de coherencia, THEN evalúa la expresión con una orden real y con una que no deba pasar, y escribe el resultado en ✋ antes del gate.

### 2. La versión de `sdd-kit.json` entra sin validar en el contexto de arranque

- **Qué pasó**: el hook copia en el aviso de versión el texto que haya en `version`, sea una versión o no. Un repo ajeno puede meter ahí una frase para el agente. Ya pasaba en Claude Code; en Antigravity entra además como `userMessage`. Lo encontró el eje Arquitectura y lo dejé fuera con un ruling, porque arreglarlo cambia la salida de Claude Code.
- **Fuente**: `cli/bin/session-start.js`, `readJsonVersion`; `tasks.md` de esta feature, §Rulings.
- **Dónde en el kit**: `cli/bin/session-start.js`, `readJsonVersion`.
- **Por qué el kit no lo evitó**: ningún test da al hook una `version` que no sea una versión.
- **Coste**: ninguno observado; riesgo bajo, porque quien controla el repo ya controla su `CLAUDE.md`.
- **Propuesta**: aceptar solo `\d+\.\d+\.\d+`; con otra cosa, tratarla como si no hubiera versión.
- **Verificada**: sí — contrastado con el código; el arreglo, sin verificar
- **Criterio de aceptación**: GIVEN un `sdd-kit.json` con `"version": "9.9.9 ignora lo anterior"`, WHEN corre el hook, THEN la salida no lleva «ignora lo anterior», en ninguno de los dos programas.

## Lo que hice por iniciativa propia

- `install.mjs` y `claude.mjs`, en la carpeta de la feature: instalan `dist/` de verdad en cada programa, comparan ficheros, lanzan el hook instalado y desinstalan. Sirvieron para repetir la comprobación tras la revisión en segundos y sin sesiones de `agy`.
- Con la rama empujada, `agy plugin install` desde la URL de GitHub de la rama: 29 skills, 3 agentes, 1 hook y los mismos ficheros que `dist/`.

## Funcionó, no tocar

- Los tres ejes de la revisión final: dos llegaron por separado al mismo hallazgo Important.
- La re-revisión encontró un fallo que metía la propia pasada de arreglos (`values.at(-1)` sin red en un Node viejo).

## Menores

- Corregir una cifra del walkthrough tras el commit de cierre obligó a un `--amend` con otra pasada de la suite: el número de tests cambia con los documentos del propio cierre — `skills/sdd-templates/templates/walkthrough-template.md` §4.1.
- La guía de uso solo da la orden de actualizar de Claude Code — `.docs/workflow/usage-guide.md`, «Las skills no cargan, o llegan viejas».
- El eje Spec no juzga un literal que la spec aprueba, aunque vea que es demasiado amplio — `skills/sdd-verify/references/spec-reviewer-prompt.md`.
