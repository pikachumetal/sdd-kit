---
kit_version: 3.0.6
lane: feature
id: 20261209-152151-feature-0410-delegate-resolves-sync-conflicts
task: 0410
mode: full
date: 2026-12-09
---

# Ticket para el kit — feature 0410: en `delegate`, el agente resuelve el conflicto de código del sync del cierre

## Contexto

- Carril y modo: feature full, perfil `delegate`, validación en campo
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-subagent, sdd-implement-native (tras la compactación), sdd-tdd, sdd-agent-writing, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, CLI TypeScript con Vitest, baterías de sujetos headless); una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: sonnet y opus, con `sdd-kit:effort-high`; sujetos sonnet
- Coste en reloj: 2,08 h de esfuerzo frente a 2,5 h estimadas (−17 %), sin contar el rojo de CI de después del cierre
- Coste en tokens: sesión 32,82 $ (hilo 26,92 $ y subagentes 5,89 $) más ~14,46 $ en 26 sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Dos moldes de conflicto de código dependían del final de línea del checkout: en verde en Windows, rojos en la CI de Linux

- **Qué pasó**: los moldes `reservas-code-join` (m5) y `reservas-code-join-pair` (m6) de la batería de `sdd-archive` montan un conflicto en `src/app.js` entre la rama y la base. El molde copia `app.js` del checkout: en Windows sale en CRLF y cada lado lo reescribe en LF. Ese cambio de finales de línea es lo que hacía chocar el merge. En la CI (Linux, LF), mergiraf junta las dos primeras líneas que añade cada lado y el sync se integra sin conflicto: `AssertionError: [m5-1] molde: el sync no deja «base: conflicto en src/app.js.»: base: integrada 'origin/develop' en 'feature/0010-cancel-reason'`. Se diagnosticó en tres pasos:
  - Un primer arreglo, que quitaba mergiraf del `PATH` del molde, siguió rojo.
  - En Docker con git 2.56.1, el repo montado en Windows sí conflictaba.
  - `git diff <merge-base> <lado> -- src/app.js` cubría el fichero entero (`@@ -1,39 +1,57 @@`), y la base tenía `\r\n`.

  El arreglo fija la base en CRLF en cualquier sistema, que es el conflicto que vieron los sujetos del GREEN.
- **Fuente**: runs de `ci.yml` 48326343136 (rojo, y su relanzamiento rojo), 48329825000 (diagnóstico), 48331373791 (rojo) y 48333795103 (verde); `git show <merge-base>:src/app.js | od -c` → `;  \r  \n`; commits `13ea93824`, `fc6256e95` y `b05b5da31`.
- **Dónde en el kit**: `cli/test/kit/headless/molds.test.ts`, que construye los moldes en seco solo en el sistema del dev; y `skills/sdd-agent-writing/references/skill-testing.md`, que no dice que un molde de conflicto fije los finales de línea de sus ficheros.
- **Por qué el kit no lo evitó**: el gate local corre en Windows y la CI en Linux. Ninguna regla pide que un molde que monta un conflicto de git escriba sus ficheros con finales de línea explícitos, ni que se construya en Linux antes de empujar. El primer rojo se relanzó como si fuera intermitente; el contraste de «A red suite» lo habría dado como determinista antes de relanzar.
- **Coste**: cuatro runs de CI rojos o de diagnóstico y tres commits de arreglo después del cierre; los minutos no están medidos (sin respaldo).
- **Propuesta**: `molds.test.ts` comprueba que cada molde que espera `base: conflicto en <f>` tenga `<f>` con los mismos finales de línea en la base y en cada lado, o que los cambie a propósito. Además, una línea en `skill-testing.md`: un molde de git escribe sus ficheros con finales de línea fijados, nunca copiados del checkout.
- **Verificada**: sí — el arreglo `b05b5da31` pasa en local (`molds.test.ts -t "sdd-archive"`: 156 en verde) y en la CI (run 48333795103, `success`). La comprobación de `molds.test.ts` está sin verificar.
- **Criterio de aceptación**: GIVEN un molde que copia `src/app.js` del checkout en CRLF y cuyos lados lo reescriben en LF, WHEN corre `molds.test.ts`, THEN falla con el fichero y la diferencia de finales de línea, en Windows y en Linux por igual.

### 2. El techo de sujetos de la campaña cuenta los sujetos en seco y los que corta `COST_CAP`

- **Qué pasó**: la previsión de campaña salió corta y el dev-lead tuvo que subir el techo dos veces, a 22 y a 26 sujetos. Entre lo que contó contra el techo hubo controles cortados por `COST_CAP`, como el control de `g5` con el kit de `develop`, que no llegó a correr.
- **Fuente**: el walkthrough de la feature, §3 («dos rondas REFACTOR con el techo de sujetos subido a 22 y a 26, las dos aprobadas por el dev-lead»; «El control de `g5` con el kit de `develop` no corrió — el `COST_CAP` lo cortó y contó para el techo») y §5 (`Retro: documento o skill desmentido → ticket del kit…`).
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md`, párrafo «A forecast of a test campaign».
- **Por qué el kit no lo evitó**: la previsión cuenta RED, GREEN, dos rondas REFACTOR y un 20 % de controles, pero no separa los sujetos que cuestan dinero de los que solo cuentan contra el techo.
- **Coste**: dos paradas del dev-lead; el control de `g5` quedó sin medir.
- **Propuesta**: la previsión de campaña da el techo en sujetos que corren con modelo. Los sujetos en seco y los que corta `COST_CAP` no cuentan, o cuentan aparte.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una campaña con 2 sujetos cortados por `COST_CAP` y el techo justo, WHEN se lanza la ronda siguiente, THEN el techo no se alcanza por esos 2 y la ronda corre sin pedir subirlo.

### 3. La pasada de fix de la revisión final pasó el tope de palabras de la skill sin medirlo antes

- **Qué pasó**: la pasada de fix de la revisión final añadió 33 palabras a `sdd-archive`, y `dist/skills/sdd-archive` pasó a medir 8251 frente a un tope de 8220. El gate lo cazó, y subir el tope fue una parada del dev-lead. El saldo final de la feature quedó en +170 frente a la regla «saldo ≤ 0» de los arreglos que salen de un ticket.
- **Fuente**: la tabla «Topes» de la spec (`8081 / 8220 | 139 | 8251; saldo +170 aceptado`); `cli/test/kit/word-budget.test.ts:14` → `total: 8251`; el walkthrough, §3.
- **Dónde en el kit**: `skills/sdd-verify/references/closing-the-review.md`, la pasada de fix.
- **Por qué el kit no lo evitó**: la pasada de fix no mide el tope de la skill que edita antes de aplicar los hallazgos. El rojo llega en el gate, cuando el arreglo ya está escrito.
- **Coste**: una parada del dev-lead y un saldo +170 aceptado como excepción.
- **Propuesta**: en un cambio a una skill del kit, la pasada de fix mide `word-budget` tras aplicar los hallazgos. Si pasa el tope, recorta en la misma pasada antes de pedir subirlo.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una pasada de fix que deja una skill 31 palabras por encima de su tope, WHEN acaba la pasada, THEN el hilo recorta hasta el tope o presenta la subida con la medida y lo que recortó.

### 4. La enmienda tardía se añadió fuera de «Enmiendas» y sin aplicarla a las decisiones que cambiaba

- **Qué pasó**: la enmienda del `git reset --keep HEAD^1`, aprobada tras la revisión final, se escribió como una línea suelta. No entró en «## Enmiendas» ni se aplicó a la decisión 8, al ítem 4 de «Con duda» ni a los dos AND de `unattended`. La re-revisión lo dio como Important, y el arreglo hizo falta en la spec, en el plan y en la capacidad. `capability merge` se negó a fusionar de nuevo el ADDED cambiado, y la capacidad se corrigió a mano.
- **Fuente**: `tasks.md` de la feature, línea `Re-revisión:` («un Important nuevo … arreglado en el cierre (revisado en el hilo: spec.md, plan.md · 12 líneas)»); el walkthrough, §3.
- **Dónde en el kit**: `skills/sdd-implement/SKILL.md`, «Deviations and rulings» (dónde y cómo se escribe una enmienda aprobada), y `sdd capability merge`, que no fusiona de nuevo un delta ya fusionado.
- **Por qué el kit no lo evitó**: la regla de la enmienda dice que se aprueba, pero no pide aplicarla en el mismo commit a cada decisión y escenario que cambia.
- **Coste**: un Important en la re-revisión y un commit de arreglo, juntado en el cierre.
- **Propuesta**: una enmienda aprobada entra en «## Enmiendas» con la lista de las secciones que cambia, y en el mismo commit se reescriben esas secciones. `capability check` avisa si un literal del delta difiere del de la capacidad fusionada.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una enmienda aprobada que cambia un comando de la decisión 8 y de dos escenarios, WHEN se commitea, THEN «Enmiendas» la nombra y las tres secciones dicen el comando nuevo; y `capability check` falla si la capacidad fusionada dice el viejo.

## Lo que hice por iniciativa propia

- Reproduje el merge del molde en Docker (Alpine, git 2.56.1) con el repo montado en Windows y con el repo montado en Linux: aisló que la diferencia no era la versión de git ni mergiraf, sino el contenido del molde. Funcionó y es más barato que un run de CI de diagnóstico.

## Funcionó, no tocar

- `sdd merge` con `--verified-at` y el contraste de «After the sync merge»: se repitió solo lo que los diffs seleccionaban.
- La re-revisión única de opus tras la pasada de fix cazó el Important de la enmienda.

## Menores

- Corrí `sdd merge` sin `--push` con `merge.push: true` y hubo que relanzarlo; la receta lo dice («`merge.push: true` … `--push`, without asking») — `skills/sdd-archive/references/merge-recipe.md`, «push».
