---
id: 20261214-171414-feature-0433-superpowers-7-1-0-review
feature: 0433
title: Walkthrough — Qué trae el kit de superpowers 7.1.0
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-14
---

# Walkthrough — Qué trae el kit de superpowers 7.1.0

## 1. Cambios realizados

- **Revisión de la fuente** (`da3dd71`): `upstream-review.md` da fila a los 21 ficheros de `git diff --name-only v7.0.2 v7.1.0` en el ámbito de superpowers, más la de impeccable, y `research.md` deja los objetivos O1–O4 y las filas R2 y R6 por abrir.
- **Vía rápida** (`d9fda11`): `kit:copies-update` fusiona superpowers v7.1.0 en las copias anotadas de `skills/`. En cada conflicto se queda el bloque del kit (17 en 6 copias, 11 en 5 al devolver `sdd-spec-writing` a su texto). Lo que choca con una regla del kit lleva su marca `0433 · quita` o `sustituye`: «Never on main», «Branch before your first edit», `branch-guard.md` (a `notCopied`) y la cabecera del plan en el brief. `sdd-spec-writing` se queda en `v7.0.2`, impeccable sube a `skill-v4.13.15` y los avisos los regenera el build.
- **`cli/src/tasks/`** (`d9fda11`): el brief de la última task acaba en el siguiente encabezado del plan de su nivel (`brief.ts`), el paquete de revisión lleva el mensaje entero de cada commit (`package.ts`, `--format=medium`) y BASE y HEAD tienen que ser commits (`revision.ts`, `^{commit}`).
- **Topes de palabras** (`daa6ff1`): `sdd-worktrees` 1709, `sdd-agent-writing` total 9107 y `sdd-debugging` total 3450, subidos a lo medido.
- **Pasada de fix de la revisión final**, juntada en el cierre:
  - La línea del ledger de `sdd-implement-native` vuelve a la que escribe `sdd task done`.
  - `discovery.md` deja de mandar al script de tamaños de superpowers.
  - `research.md` lleva O3 y O4 de la spec enmendada, con su evidencia.
  - Los tests del paquete pasan a `package.test.ts`, que es rápido y el cierre no borra.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2h (más 0,3 h de revisión y 0,3 h de cierre)
- Esfuerzo real: 1,79 h — reloj de 2 sesiones 2,14 h desde 2026-12-14T16:08Z, sin 21 min de espera al dev-lead (7 esperas)
- Desviación: −0,21 h (−10 %) sobre la implementación; −0,81 h (−31 %) sobre implementación, revisión y cierre juntos
- Causa de la desviación: la revisión final corrió en su propia sesión (`sdd review session`), en paralelo con nada del hilo, y la fusión de v7.1.0 sustituyó las marcas a mano que estimaba el plan. `Esperas y huecos` da 16:33Z 6 min y 16:48Z 11 min, ya descontados, que son las dos paradas del dev-lead por el enfoque
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 58.673.712 — claude-opus-5-5 58.673.712
- Tokens de subagentes: 7.926.482 en 3 despachos — Re-revisión 0433 claude-opus-5-5 297.899 / 1 min; Final review — Spec axis claude-opus-5-5 4.828.506 / 7 min; Final review — Code axis claude-sonnet-5-5 2.800.077 / 4 min
- Coste de la sesión: 24,38 $ (hilo 20,15 $ + subagentes 4,23 $); la sesión de revisión dijo 9,18 $ de los suyos, contados dentro
- Coste de sujetos: no aplica
- Review de spec: no (spike al aprobarla)

## 3. Desviaciones del plan

- La Task 2 pasa de «marcar `quita` en todo lo nuevo» a la vía rápida, y la spec sube de spike a full con delta en `cli-tasks`: enmienda del 2026-12-14, aprobada por el dev-lead. Cae el `igual` de `kit:dist-compare` y entra `cli/src/tasks/`.
- `plan.md` no reescribió sus «Restricciones globales» ni el título de la Task 2 tras la enmienda; la decisión 8 del plan la registra.

### Decisiones tomadas sin el dev-lead

- La primera fusión (16 conflictos en 5 copias) se deshizo con su parche inverso y las marcas se escribieron sobre HEAD. Da lo mismo que quedarse con el lado del kit. Si es un error, una copia pierde un bloque del kit; la enmienda siguiente lo dejó atrás.
- Con la enmienda aprobada se reaplica la fusión guardada y cada conflicto se queda con el lado del kit. Si es un error, no entra un texto útil de v7.1.0; `upstream-review.md` lo dice fila a fila.
- «I think» para el porqué y «commit por rutas» no entran, porque son reglas medidas (0314; h2 de release-3.0.0) y cambiarlas pide medición (Art. IX). Van a R2 y a la fila del porqué.
- `sdd-spec-writing` vuelve a su texto y a `v7.0.2`, porque con la fusión conserva el 48 %. R6 la pasa a propia.
- La spec sube de spike a full, con delta en `cli-tasks`. Si el carril está mal, el cierre la trata como feature.
- El bloque «De código» del plan va literal a los ejes, con una nota que deja sin efecto lo que retiró la enmienda. Si es un error, un eje no audita una restricción que seguía viva.
- `sdd-worktrees` gana la comprobación de `START_HEAD` (`ff-only`, `DIVERGED`) sin delta en `implementation`. La enmienda mete el texto de v7.1.0 tal cual, y añadir el delta cambia la spec. Si es un error, `capabilities/implementation.md` no la describe hasta otra fila.
- La receta del paquete de `encargo-revision.md` sigue con `git log --oneline`, porque está fuera del Scope; va al ticket. Si es un error, los ejes siguen sin ver el cuerpo de los commits.
- El commit de `tasks.md` de la Task 2 no llevaba cuerpo; se junta en el commit de cierre, que sí lo lleva.
- `^{commit}` también endurece `sdd task done`. Es el mismo `requireRevision`, y lo cubre `package.test.ts`. Si es un error, `task done` con un árbol como BASE cambia de mensaje sin test propio.
- `spec.md:18` y las restricciones del plan siguen con el texto de antes de la enmienda, porque son artefactos aprobados y la enmienda lo registra. Si es un error, quien lea el plan cree que `dist/` no cambia.
- «<500 words» para las skills de arranque se queda como meta de la fuente, porque `using-sdd` tiene su tope en `word-budget.test.ts`. Si es un error, un autor sigue una meta que el kit no cumple.
- Un `## Task Overview` tras la última task no la corta, coherente con `cli-tasks`. Si es un error, ese brief lleva un resumen de más.
- Solo se acota la última task, que es lo que pide el delta. Si es un error, un `## Fase B` entre tasks entra en el brief de la anterior.
- `sdd-implement-subagent` queda a 406 bytes de los 20.000 en `dist/`. No es un fallo hoy y va al ticket. Si es un error, la próxima fusión la corta tras compactar.
- Lo que el eje Spec declinó juzgar se queda como está: marcas sin A/B, baterías en la release, «your human partner», vallas solo con ``` y `### ` propio. Si es un error, un plan con `~~~` da un brief corto.
- Lo que el eje Código declinó juzgar se queda como está: la receta, el comentario de `brief.ts`, el texto de la fuente y los recuentos, que se corrieron en el hilo.
- `evidence/word-budget.txt` no lleva la orden. Ya la nombran `research.md` O3 y la decisión 8, y otro commit quedaría sin revisar. Si es un error, quien lea solo la evidencia no sabe qué test dio 92/92.

## 4. Verificación

- Gate de cierre: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` sobre `daa6ff1` más la fila de `tasks.md` → kit:test-headless 952/952, cli:typecheck 0 errores, cli:test 3086/3102 (16 saltados); tras la pasada de fix, con `--base` el commit de la revisión, cli:test 3088/3104 y lo demás igual.
- Smoke, una fila por THEN del delta, con la CLI real sobre este plan: el brief de la Task 2 acaba en su Step 6, sin `---` ni `## Estimación y esfuerzo`; el paquete de revisión lleva el cuerpo de cada commit; con un árbol como BASE, `bad BASE: <id>` y código 2.
- Objetivos: `kit:upstream` solo da la línea de `sdd-spec-writing`; `kit:copies` → `Copias al día: 33 ficheros.`; `kit:skill-size` → OK; los tests de la Task 2 → 113/113.
- No probado: `cli:test-slow`, que se corre al cortar la release.

Validación en campo: 2026-12-14 · gate verde, smoke de los dos ADDED de `cli-tasks` y los objetivos O1–O4 en verde, revisión final de los ejes Spec (opus) y Código (sonnet) con su pasada de fix y su re-revisión limpia; el uso real lo da la próxima feature que corra un plan con el kit.

## 5. Aprendizajes

- En la vía rápida, el texto de la fuente puede describir fuera de los bloques del kit una salida de la CLI que el kit escribe distinto (la línea `Task <N>: complete`). `kit:copies` no lo ve; lo vieron los dos ejes. → ticket del kit (`sdd-feedback`)
- `sdd-implement-subagent` queda a 406 bytes del corte de 20.000 en `dist/`. → ticket del kit, para el triaje antes de la próxima fusión de superpowers

Retro: documento o skill desmentido → corregidos en su sitio: «lo que convenga traer va al roadmap», cuando la vía rápida de la v3 sube las copias con `kit:copies-update` y solo va al roadmap lo que no entra así (`CLAUDE.md` regla 5, `steering/constitution.md` Art. V)
Retro: corrección repetida → ticket del kit: el dev-lead corrigió dos veces que le enseñara skills y mecanismos en vez de qué cambia y cómo entra; la primera pregunta del spike ofreció marcar `quita` en todo lo nuevo
Retro: error que cazaría un chequeo → ticket del kit: `kit:copies` no ve el texto de la fuente que, fuera de un bloque del kit, describe una salida de la CLI distinta (la línea `Task <N>: complete`)

## 6. Adendas
