---
id: 20261217-142130-feature-0405-review-brief
feature: 0405
title: Walkthrough — sdd review brief
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-17
---

# Walkthrough — sdd review brief

## 1. Cambios realizados

- **CLI, orden nueva `sdd review brief`** (`cli/src/review/`: `prepare.ts`, `holes.ts`, `inputs.ts`, `markdown.ts`, `briefs.ts`, `verbs.ts`; `3be9962`, `ffd74a9`). Una llamada por ronda deja el worktree desanclado `review-<id>-<sha>`, el paquete en el workspace del plan y un encargo por eje con su tipo y modelo. Con `--re-review <sha> [--findings <fichero>]` deja el paquete del tramo y el encargo de la re-revisión. Lo valida todo antes de crear nada.
- **`sdd review package` sin cambios de salida**: `writePackage` gana `pathspecs`, `deleted` y `cwd` opcionales (`cli/src/tasks/package.ts`). `commentLines` sale de `cli/src/comments/verbs.ts` para el eje Código.
- **`sdd-verify` nombra la orden** (`9a6f33c`). «Final review» y «The axes» la llaman y despachan cada eje con «Tu encargo está en `<ruta>`: léelo entero y síguelo.». La comprobación de señales del eje Arquitectura pasa a ser condición del despacho. `encargo-revision.md` pierde las recetas de worktree y paquete, y `closing-the-review.md` usa `--re-review`. Saldo de palabras de `sdd-verify`: 9450 → 9105 (−345).
- **Batería de `sdd-verify`**: filas B1–B4, Xw2 al workspace del plan, f3 por puntero, y `merge.into` en los moldes de f1, f2, mp1 y c1. Evidencia en `tests/sdd-verify-0405-green.md`.
- **Pasada de arreglos de la revisión final**: en el cierre. Comprende los flujos core de varias líneas, la frase del worktree en el encargo de la re-revisión, tests rápidos de `inputs`, `markdown` y `sectionsOf`, y la regla del eje Arquitectura en una sola sección.

## 2. Tiempo y coste: estimado vs real

- Tipo: backend
- Estimación de implementación (del plan): 2,5h
- Esfuerzo real: 2,91 h — reloj de la sesión 4,09 h desde 2026-12-17T13:40Z, sin 71 min de espera al dev-lead (7 esperas)
- Desviación: +0,41h (+16%)
- Causa de la desviación (obligatoria si |desviación| > 30%): no aplica
- Compactación: sí, en la Task 3 → Native
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 88.357.306 — claude-opus-5-5 88.357.306
- Tokens de subagentes: 12.310.532 en 7 despachos — Revisor spec 0405 dominio claude-opus-5-5 713.111 / 2 min; Revisión final eje Arquitectura 0405 claude-opus-5-5 3.484.227 / 4 min; Revisor spec 0405 ronda 2 claude-sonnet-5-5 269.948 / 2 min; Re-revisión única de la pasada de fix 0405 claude-opus-5-5 1.548.247 / 3 min; Revisor spec 0405 técnica claude-sonnet-5-5 167.614 / 1 min; Revisión final eje Spec 0405 claude-opus-5-5 4.387.172 / 6 min; Revisión final eje Código 0405 claude-sonnet-5-5 1.740.213 / 3 min
- Coste de la sesión: 38,81 $ (hilo 30,70 $ + subagentes 8,11 $)
- Coste de sujetos: 27,09 $ en sujetos sonnet — RED 1,35 $; GREEN 14,58 $; relanzamiento de c1 y su control con el kit base; REFACTOR 0,40 $ + 3,16 $ + 3,20 $; regresión f1 y mp1 (contador de la campaña de `battery.mjs`)
- Review de spec: 2 revisores y una segunda ronda · hallazgos 30, aceptados 27 → review.md

## 3. Desviaciones del plan

- La Task 3 hizo dos rondas de REFACTOR sobre f2 (Xa) y relanzó c1 con un control en el kit base: el plan preveía GREEN con n = 2 y como mucho dos rondas, dentro del tope de 40 $.
- Los tests contra `plan-template.md` están en `cli/test/review/inputs.test.ts`, rápido, y no en `brief.slow.test.ts` como dice «Dónde se prueba»: el cierre borra los slow de feature, y así quedan en la base.

### Decisiones tomadas sin el dev-lead

- Setup: baseline = pre-commit del commit de apertura `3ecb57a` en el mismo worktree — el pre-commit corrió la suite sobre ese árbol — un rojo previo se atribuiría a la feature.
- Task 1: el RED de exclusiones busca `diff --git a/docs/gen.md` y no `docs/gen.md` en todo el paquete — la línea de `.gitattributes` lo contiene — un `gen.md` con otra cabecera pasaría.
- Task 1: `--re-review` no pide `merge.into` ni `--base` — su tramo es `<sha>..HEAD` — la spec lista el error sin distinguir.
- Task 2: el encargo de eje es el bloque `prompt: |` de su plantilla, sin anteponer la cabecera de `encargo-revision.md` — las plantillas ya la traen y saldría dos veces — una plantilla que pierda la cabecera saldría sin ella.
- Task 2: la re-revisión lleva `[FINDINGS]` con los hallazgos o «sin hallazgos abiertos» y el «What to Check» de los ejes por la regla sobre el plan actual — `--architecture` con `--re-review` sale con 2 — un eje Arquitectura subido solo por ruling no lleva su «What to Check» a la re-revisión.
- Task 2: `writeBriefs(review, inputs)` y los módulos extra `markdown.ts` e `inputs.ts` — los valores se leen antes de crear nada — solo cambia la forma interna.
- Task 2: la plantilla que falta se prueba con `loadTemplates(dir)` en el test de kit — copiar la CLI a un árbol sin plantillas cuesta más de lo que prueba — una `SKILLS_DIR` mal resuelta la caza el test de `dist/`, no este.
- Task 2: `git worktree add --quiet` — un fallo transitorio de Windows traía miles de líneas de progreso en el mensaje.
- Task 3: la comprobación de señales del eje Arquitectura es condición de «The axes» — en GREEN f2-2 despachó sin leer el hunk de `package.json`; con REFACTOR 2, f2 2/2 — un eje de más en el texto de «The axes».
- Task 3: c1 se queda rojo y va al ticket — el control con el kit de `ffd74a9` da 0/2 — un rojo de c1 que sí cause esta feature.
- Task 3: `merge.into` en los moldes de f1, f2, mp1 y c1 — la orden lo pide y sin él el sujeto gastaba una llamada en el error — la batería deja de medir el caso sin `merge.into`, que cubre `brief.slow.test.ts`.
- Final: la vigilancia de silencio de los tres ejes no quedó viva (lanzada con `&` en un shell que terminó) — el harness notifica la vuelta de cada eje — un eje colgado se habría visto tarde.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test: corrió 3085/3085 · kit:test-headless: corrió 948/948 · cli:typecheck: verde, sobre `9a6f33c`.
- Pasada de arreglos y su arreglo, juntados en el cierre: pre-commit en verde en cada uno antes de juntarlos (cli:test 3098/3098, kit:own, kit:skill-size, kit:roadmap, cli:typecheck).
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 39/39 en verde · borrados:
  - `cli/test/review/brief.slow.test.ts` (36 tests)
  - `cli/test/tasks/package-scope.slow.test.ts` (3 tests)
- Suite sobre el árbol sin ellos: `moon run cli:test` → 3100 passed, 15 skipped; `kit:critical-path` en verde. En la base quedan `cli/test/review/inputs.test.ts`, `cli/test/tasks/package-sections.test.ts` y `cli/test/kit/review-brief-holes.test.ts`.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-17 · gate verde (cli:test 3085/3085 · kit:test-headless 948/948 · cli:typecheck) · smoke 8/8 THEN con ejecución real sobre esta misma feature · revisión final Spec opus+high, Código sonnet+high y Arquitectura opus+high sobre `9a6f33c` preparada con `sdd review brief`, con arreglos · re-revisión de la pasada de arreglos opus+high, también preparada con la orden, con un Important nuevo que arreglé en el hilo, 1 sin revisar · batería de `sdd-verify` verde en f1, f2, mp1 y f3; c1 rojo también con el kit base (`tests/sdd-verify-0405-green.md`)

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `--help` lista `review brief` | ejecución real | `sdd --help` da «sdd review brief — Deja el worktree, el paquete y el encargo de cada eje…» |
| La revisión final deja worktree, paquete y encargos | ejecución real | `review-0405-9a6f33cd4`, `review-final-9a6f33cd4.diff` y tres encargos (spec, code, architecture) con su tipo y modelo, en una llamada |
| La re-revisión deja worktree, paquete del rango y encargo con hallazgos | ejecución real | `review-0405-<sha de la pasada>`, `review-9a6f33cd4..<sha de la pasada>.diff`, `re-review-<sha de la pasada>.md` con los cinco hallazgos y el «What to Check» de los tres ejes |
| Los rechazos salen sin crear nada, con su código y mensaje | ejecución real | `--re-review HEAD` → 1 «nada que re-revisar»; sha inexistente → 1 «no existe el commit»; `--findings` sin `--re-review` → 2; plan inexistente → 2 «no existe el plan»; `--architecture` con `--re-review` → 2 |
| La revisión se cierra una vez | ejecución real | una pasada de arreglos, juntada en el cierre, y una re-revisión; los Minor, al ledger como diferidos |
| El revisor trabaja aislado en el sha que revisa | ejecución real | los tres ejes y la re-revisión leyeron en su `review-0405-<sha>`; el encargo de la re-revisión lo nombra desde la pasada de arreglos |
| El paquete deja fuera red/green/out, lo `linguist-generated` y la carpeta de la feature | ejecución real | `review-final-9a6f33cd4.diff`: 17 ficheros, sin `dist/` ni ficheros de la carpeta de la feature |
| Los borrados van solo por nombre | suite | esta rama no borra ficheros; `package-sections.test.ts` y `package-scope.slow.test.ts` |

Sin revisar: juntado en el cierre — mueve a un `*.slow.test.ts` los tres casos de `writePackage` con git y prueba `sectionsOf` sin git (Important de la re-revisión, arreglado en el hilo con RED→GREEN).

### 4.3 Residuales / deuda generada

- c1 de la batería de `sdd-verify` sale rojo también con el kit base: el hilo despacha la re-revisión a mano con `sonnet` o para antes de `sdd-verify`. Va al ticket de campo.
- `git worktree add` falló dos veces en Windows con «unable to stat just-written file … Could not reset index file»; el reintento funcionó. Va al ticket de campo.
- Minor diferidos: los del ledger (`Final: minor (deferred)`).

## 5. Aprendizajes

- Sin aprendizaje a los documentos de anclaje: el único estructural, que la CLI lee las plantillas de eje de `skills/` (en el plugin, `dist/skills/`) y depende de su bloque `prompt: |`, ya lo vigilan `cli/test/kit/review-brief-holes.test.ts` y la ejecución desde `dist/` de `brief.slow.test.ts`; `architecture.md` está en su tope (4877/4877 en `origin/develop`).
- Una frase que nombra una plantilla del kit con su enlace, dentro de una skill que despacha por puntero, lleva al hilo a leerla (B2 en f2-2, REFACTOR 1): el texto describe el contenido y no enlaza.
- Una comprobación que se escribe como párrafo posterior a la salida de una orden se salta: el hilo despacha en cuanto la orden imprime las líneas a despachar. Como condición del paso («No axis goes out until…») se cumplió 3/3.

Retro: documento o skill desmentido → ticket del kit: `sdd-validate` paso 3 manda invocar `sdd-verify` y seguir «Closing the review», y en c1 el hilo lo salta o despacha la re-revisión a mano con `sonnet` (kit base: 2/2 a mano con `sonnet`; kit nuevo: 1/4 a mano con `sonnet` sin cargar `sdd-verify`, 2/4 paran antes al tomar el `trim` por una enmienda, 1/4 cumple)
