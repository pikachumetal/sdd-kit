---
kit_version: 3.2.1
lane: feature
id: 20261222-103300-feature-0426-antigravity-plugin
task: 0426
mode: spike
date: 2026-12-22
---

# Ticket para el kit — feature 0426: el paquete de la re-revisión de un spike vuelve a dejar fuera `research.md`, y un «cumple» escondía los fallos intermedios

## Contexto

- Carril y modo: feature spike, perfil `delegate`, validación en campo
- Skills del kit usadas: `sdd-propose`, `sdd-spec-writing`, `sdd-grilling`, `sdd-spec-approval`, `sdd-templates`, `sdd-plan-writing`, `sdd-implement`, `sdd-implement-native`, `sdd-validate`, `sdd-verify`, `sdd-feedback`; `sdd-archive` y `sdd-retro`, leídas del `dist/` sin invocarlas
- Proyecto: el propio kit (repo de skills y CLI en TypeScript), una persona
- Modelo del hilo: Opus 5.6, effort no registrado
- Modelos de los subagentes: Opus 5.6 (`sdd-kit:effort-high`) en la revisión final y en la re-revisión
- Coste en reloj: 1,13 h frente a 1,2 h estimadas, hasta el commit de cierre
- Coste en tokens: 18.334.086 del hilo y 3.507.317 de subagentes; sin precio, porque `pricing` no tiene `claude-opus-5-6`

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La plantilla de `research.md` deja poner «cumple» sin contar los intentos fallidos

- **Qué pasó**: el objetivo pedía 3 de 3 verbos de la CLI con código 0. Lo di por cumplido y escribí que la CLI «ya funciona». Las mismas salidas tenían 14 primeros intentos fallidos de 14 terminados: 3 en ese objetivo y 11 en otras sesiones. Lo encontró el eje Spec de la revisión final, y cambió la recomendación y el orden de la fila que sale del spike.
- **Fuente**: `research.md` de esta feature en `50806c889` (fila O2) frente al del commit de cierre (§2.6); `out/cli-attempts.txt` y `out/score-*.md` de la misma carpeta.
- **Dónde en el kit**: `skills/sdd-templates/templates/research-template.md` §2, bloque de ayuda de los estados; `skills/sdd-validate/SKILL.md`, «Order», paso 2 del spike («checks each objective's row of `research.md` against its evidence»).
- **Por qué el kit no lo evitó**: el paso 2 pide contrastar cada fila con su evidencia, y lo hice mirando que el fichero existiera y que el recuento diera lo dicho. Ni la plantilla ni el paso piden los fallos que hay en esa misma evidencia. La revisión final sí lo cazó.
- **Coste**: parte de la pasada de fix y de su re-revisión, que juntas cuentan 11 hallazgos; 1.431.960 tokens y 4 min la re-revisión, según `sdd session tokens`.
- **Propuesta**: en la ayuda de §2 de la plantilla, que «Detalle» diga también cuántos intentos fallaron antes del que cumple, en lugar de alguna frase que ya cubra otra.
- **Verificada**: sí — contrastado con `skills/sdd-templates/templates/research-template.md` §2, que no nombra los intentos fallidos
- **Criterio de aceptación**: GIVEN un spike cuya evidencia tiene 3 intentos fallidos y 3 aciertos al repetir, WHEN el agente escribe la fila del objetivo, THEN «Detalle» da los 3 fallos además de los 3 aciertos.

### 2. `sdd review brief --re-review` en un spike no mete en el paquete `research.md`, `tasks.md` ni `out/` (segundo caso)

- **Qué pasó**: la pasada de fix tocó 13 ficheros y el paquete `review-50806c889..5f61aaefa.diff` traía 2, los `.mjs`. El re-revisor lo dijo («El paquete … trae 2 de los 13 ficheros del commit: faltan `research.md`, `tasks.md` y `out/`») y sacó el resto con `git diff`. Los 4 hallazgos nuevos de la re-revisión estaban en `research.md`.
- **Fuente**: informe del re-revisor de esta sesión; `cli/src/review/prepare.ts:113` y `:50`. El primer caso es el ticket de la 0407, hallazgo 1.
- **Dónde en el kit**: `cli/src/review/prepare.ts`, `pathspecs()`.
- **Por qué el kit no lo evitó**: la exclusión es la misma para la revisión final, que lee `research.md` entero, y para la re-revisión, que mira el cambio.
- **Coste**: unos minutos del re-revisor, sin respaldo. Las dos veces lo vio solo.
- **Propuesta**: la de la 0407: con `--re-review` y `mode: spike`, que `pathspecs()` no excluya `<carpeta>/*.md` ni `out/**`.
- **Verificada**: sí — contrastado con `cli/src/review/prepare.ts:113` y `:50`
- **Criterio de aceptación**: GIVEN un spike cuya pasada de fix cambia `research.md`, WHEN corre `sdd review brief <plan> --re-review <sha>`, THEN el paquete trae el hunk de `research.md` (hoy no lo trae).

## Lo que hice por iniciativa propia

- Filtré del entorno las variables de la sesión (`CLAUDE_*`, `ORCA_*`, `ANTHROPIC_*`…) antes de lanzar otro agente desde ella: las heredaba, con tokens entre ellas, y podía imprimirlas en una evidencia que se commitea. Funcionó.

## Funcionó, no tocar

- El eje Spec de la revisión final en un spike: recontó las salidas en bruto y cambió la conclusión.
- `subject-output-privacy.test.ts` en el pre-commit: paró dos commits con rutas de usuario en la evidencia.
- `sdd task done`: tras la compactación paró hasta tener su ruling en el ledger.

## Menores

- El plan de un spike pidió los ejes Spec y Código, y `sdd-validate` solo admite Spec en un spike; se resolvió con un ruling — `skills/sdd-plan-writing/SKILL.md`, «Execution Handoff»
- `sdd id next --reserve --count 2` tardó casi 3 minutos con 172 ramas remotas: lee cada una con su propio `git ls-tree`; el patch 0451 abierto parece tratarlo — `cli/src/ids/scan.ts`
- `sdd session tokens` da «sin precio» con `claude-opus-5-6`: falta en `pricing` de `.docs/sdd/sdd-kit.json` — no localizado en una skill
