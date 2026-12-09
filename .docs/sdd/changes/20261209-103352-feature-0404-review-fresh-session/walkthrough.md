# Walkthrough — La revisión final arranca en una sesión nueva

## 1. Cambios realizados

- **CLI** (`e20f8d59f` y el commit de cierre):
  - `sdd review session` (`cli/src/review/`) abre `claude -p` con el encargo de los pasos 1–3 de `sdd-validate`.
  - Mide el arranque y el coste, guarda el stream en `review-session.jsonl` y sale con 0, 1 (dice el motivo) o 3.
  - `sdd merge` no fusiona con `SDD_REVIEW_SESSION` fijada.
  - La pasada de fix de la revisión final añadió el motivo de la salida 1, la ruta del plan relativa a la raíz y la parada de la hija con SIGINT, SIGTERM o SIGHUP en POSIX. También añadió `cli/test/kit/review-session-brief.test.ts`, que ata los literales que la CLI comparte con las skills.
- **Skills** (`9b5b19b1a` y el commit de cierre):
  - `sdd-validate`, antes del paso 1: en una feature o un spike sin `Revisión final:` en `tasks.md`, el hilo abre la sesión de revisión, que corre los pasos 1–3. Con salida 1, el respaldo los corre en el hilo. Con salida 0, el hilo termina lo que la sesión devuelve y sigue en el paso 4.
  - En `delegate`, la `Política de modelos:` aprobada confirma la sesión y los ejes. Es la regla de la 0185, movida desde «The axes» de `sdd-verify`.
  - `sdd-verify`: dentro de la sesión, los ejes y la re-revisión salen en primer plano. `closing-the-review.md`: sin `tasks.md`, la sesión lo crea con sus líneas.
- **Baterías** (`fc52fa6fa`, `9b5b19b1a`):
  - un `claude` falso (`tests/batteries/sdd-validate/fixtures/fake-claude/clean/`);
  - el molde `reservas-final-session`;
  - los escenarios `vf11`–`vf13`;
  - las filas VF13–VF16;
  - la fila de procedencia de `mp1`, que ahora apunta a «Before step 1».
- **Capacidades**: `validation`, `verification`, `cli` y `closing-merge`, fusionadas con `sdd capability merge`.
- ADR: la revisión final corre en una sesión nueva lanzada por el hilo → decisions/0045-final-review-in-a-fresh-session.md

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 2h (con spec y plan, revisión y cierre: 4,75h)
- Esfuerzo real: 4,29 h — reloj de 4 sesiones 5,65 h desde 2026-12-09T10:21Z, sin 82 min de espera al dev-lead (6 esperas)
- Desviación: −0,46h (−10 %) frente a las 4,75 h de todo el ciclo
- Causa de la desviación: dentro de ±30 %. Las esperas fueron estas: 10:24Z 9 min; 10:33Z 0 min; 10:40Z 15 min; 11:14Z 3 min; 14:33Z 31 min; 15:10Z 24 min.
- Compactación: sí, en la Task 1 → SDD desde la Task 1; sí, en la Task 3 → Native
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 94.185.529 — claude-opus-5-5 94.130.862; claude-haiku-5-5 54.667
- Tokens de subagentes: 21.296.730 en 17 despachos. Los más grandes:
  - Implement Task 3: claude-sonnet-5-5, 5.940.744, 91 min
  - Final review — Spec axis: claude-opus-5-5, 2.583.662, 5 min
  - Implement Task 1: claude-sonnet-5-5, 2.396.734, 8 min
  - Implement Task 2: claude-sonnet-5-5, 2.103.530, 5 min
  - Final review — Architecture axis: claude-opus-5-5, 1.869.183, 4 min
  - Re-revisión final 0404: claude-opus-5-5, 1.450.843, 3 min
  - El resto son revisiones de 0 a 2 min: spec, tasks, REFACTOR, enmienda y eje Código.
- Coste de la sesión: 47,89 $ (hilo 35,15 $ + subagentes 12,74 $). A eso se suma la sesión de revisión, con 9,71 $ propios.
- Coste de sujetos: 51,26 $ en 36 sujetos sonnet (`mp1` en opus):
  - RED: 11,77 $
  - GREEN: 14,56 $
  - base: 0,49 $
  - REFACTOR 1: 9,12 $
  - REFACTOR 2: 15,32 $

  La previsión era de 36,61 $ sin REFACTOR, con una cota de 77,29 $.
- Review de spec: 2 revisores · hallazgos 30, aceptados 30 → review.md

## 3. Desviaciones del plan

- **Enmienda del 2026-12-09.** Los tres ejes de la revisión final vieron que, sin `tasks.md`, el verbo nunca salía con 0. El dev-lead aprobó la opción «1»: la sesión crea `tasks.md`, `closing-the-review.md` lo dice y la opción B queda descartada.
- **Dos rondas de REFACTOR** de la Task 3 (`tests/sdd-validate-0404-green.md`):
  - En la ronda 1, el párrafo pasa a «Before step 1».
  - En la ronda 2, la frase de la 0185 cambia de «dispatch them without asking again» a «open the session, or dispatch the axes, without asking again». Se mueve sin fila en «Reglas medidas que se mueven» y queda registrada aquí.
- **Los controles `vf1`, `f1`, `f2` y `c6`** midieron el texto de la primera versión de la Task 3, no el final. Volver a pasarlos pedía superar el techo de 36 sujetos de la spec.

### Decisiones tomadas sin el dev-lead

Todas están en `## Rulings` de `tasks.md`, copiadas del ledger. Las que pesan:

- `c1` rojo no es una regresión: con el kit de `develop` falla igual. El coste: n=1 tapa un empeoramiento.
- Los topes de palabras por skill de la decisión 18 no se suben. Se recortan 28 palabras de `sdd-validate` que repetían a `sdd-verify`. El coste: un sujeto que no carga `sdd-verify` antes del gate pierde el recordatorio del filtro.
- Los controles no se vuelven a pasar sobre el texto final. El coste: una regresión del filtro del gate o de «The axes» saldría en campo.
- La regla de la 0185 pasa de `sdd-verify` a `sdd-validate` sin enmienda. El coste: una fila de la spec que el dev-lead no aprobó.
- El rojo intermitente de `cli/test/tasks/rulings.test.ts` («expected 2 to be 1») en un pre-commit se trata como intermitente: solo pasa 3/3 y la rama no toca ese código. El coste: un rojo real bajo carga quedaría sin fila.
- Decisiones de la sesión de revisión:
  - los borradores en el respaldo, según la decisión 14;
  - el stream entero en memoria;
  - `review/` solo con `session`;
  - la dirección CLI → `claude -p` fuera de `architecture.md` por su tope (va a la ADR 0045);
  - VF15 «más de una vez» con 0 llamadas;
  - lo que cada eje declinó juzgar.
- Dev-lead, «si»: `session.test.ts` sigue en el conjunto rápido, y `git push` y `git merge` quedan sin bloquear en `--disallowedTools`.

## 4. Verificación

### 4.1 Builds

- Verificado por mí: el pre-commit de la enmienda, juntada en el cierre, (cli:typecheck, cli:test, kit:roadmap, kit:own, kit:skill-size, kit:copies), en verde.
- Gate de la sesión de revisión sobre la pasada de fix, juntada en el cierre: kit:test-headless 890/890, cli:typecheck sin errores, cli:test 2893/2909 (16 saltados por el propio test).

### 4.2 Medida del «hecho cuando»

La revisión final de esta feature corrió en una sesión nueva, con `sdd review session --model claude-opus-5-5`:

| Medida | Valor | Referencia | Resultado |
| --- | --- | --- | --- |
| Contexto de arranque (`arranque:`) | 51 k | umbral de 193 k | cumple, muy por debajo |
| Coste de la sesión | 9,71 $ | 0398: 9,02 $ la fase, 5,53 $ el hilo | +8 % sobre la fase, con tres ejes, una pasada de fix de 12 hallazgos y el desvío |

El hilo no cargó el contexto de la revisión: los ejes y la pasada de fix corrieron en la sesión. La re-revisión única (opus, juntada en el cierre, limpia) la despachó el hilo después del desvío, como pide la spec.

La primera vez, la sesión lanzada con `watch command` salió con 1 a los 16 s, sin evento `result` ni mensaje. Relanzada directa, salió con 0, y un `claude -p` mínimo bajo `watch command` corre bien. Es un solo caso, sin reproducir, y va al ticket.

### 4.3 Smoke / tests

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `sdd-validate` abre la sesión de revisión y esta corre gate, guion y revisión | ejecución real (la 0404) · suite (`vf11` 2/2) | la sesión corrió el gate (890/890, 2885/2900), el guion de 5 pasos y tres ejes |
| El hilo abre la sesión y no corre gate ni ejes él mismo | ejecución real · suite (VF13 2/2) | el hilo no corrió gate ni ejes propios |
| Un fallo de la validación vuelve a una task | no probado | esta feature no lo cambia salvo quién lo devuelve; sin fallo del dev-lead |
| La revisión final sale en ejes, en primer plano en la sesión | ejecución real · suite (VF15 2/2) | Spec opus, Código sonnet y Arquitectura opus, sobre `9b5b19b1a` más la tabla de `tasks.md` |
| La revisión se cierra una vez | ejecución real | una pasada de fix (juntada en el cierre) y una re-revisión, limpia |
| El revisor sale con el gate y el guion en verde | ejecución real | `Final: Gate:` y el guion, en el ledger antes de los ejes |
| Un arreglo que cambia la spec es un desvío | ejecución real | la sesión lo devolvió sin commitear; el hilo escribió la enmienda, despachó su revisor y paró |
| Un Critical de la re-revisión no se adjudica | no probado | la re-revisión no dejó ningún Critical |
| `sdd review session` lanza `claude -p`, mide y sale con 0/1/3 | ejecución real · suite (`session.test.ts`) | `arranque: 51 k` · `coste de la sesión: 9.71 $`; 3 dentro de la sesión; 1 sin `claude` |
| `--help` lista `review session` | ejecución real | el paso 1 del guion de la sesión |
| `sdd merge` no fusiona desde la sesión | ejecución real · suite | «sdd merge: estás en la sesión de revisión; el cierre es del hilo», salida 1 |

Sin probar: el test de SIGTERM de `session.test.ts` solo corre en POSIX, así que lo verifica el CI de Linux. Tampoco se probó un `claude.cmd` real.

Validación en campo: 2026-12-09 · la revisión final de la 0404 corrió en su propia sesión (arranque 51 k, 9,71 $) y el smoke de arriba; lo «no probado» queda como está.

### 4.4 Residuales / deuda generada

Minors diferidos (ledger):

- `runSession` con 4 parámetros: resuelto en la pasada de fix.
- `StreamSummary.toolUses` sin uso fuera del parser.
- El stream entero en memoria.
- El último fragmento de stderr cuando vence el tiempo.
- El `\r` final en las líneas de stderr.
- Tres de `clean/claude.mjs` y de `subject.mjs`.
- `import` de `brief.ts` probado solo con Node 26.
- Siete de redacción de la Task 3: el porqué del primer plano en `sdd-verify:216`, la guarda del orden solo en `sdd-verify:218` y el resto.
- En el respaldo de una lite, el hilo no crea `tasks.md`, y una vuelta tras un fallo del dev-lead reabre la sesión.
- `session.ts:203`: SIGHUP en Windows, sin verificar.
- La línea `Pasada de fix:` no sigue la plantilla.

## 5. Aprendizajes

- La dirección CLI → `claude -p` y el módulo `cli/src/review/` van a la ADR 0045 (`rutas: cli/src/review/**`). No caben en `architecture.md`, que tiene 4875 palabras con tope 4877, y `sdd decision index --files` la encuentra desde esas rutas.
- Retro: sin señales
