---
id: 20261222-160847-feature-0460-critical-path-row-approval
feature: 0460
title: Walkthrough — La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — La fila del camino crítico se aprueba con la spec o el patch, y el cierre la añade solo

## 1. Cambios realizados

- **El cierre** (`729859cbc`): el punto 3 de «With «Camino crítico»» de `closing-suite.md` añade a `critical-path.md` las filas que el dev-lead aprobó antes y repite el check antes de borrar. Las demás no se escriben ni se preguntan: su test se borra y el mensaje final lo nombra con un commit que lo tiene.
- **La aprobación** (`cbccba5da`): la fila propuesta va entera al ✋ de la spec (`spec-template.md`), y la pregunta de carril de un patch la lleva con dos opciones (`patch-lane.md`, `patch-template.md`).
- **Los textos que decían «solo la edita una persona»** (`c666e87ca`): plantillas, el motivo del hallazgo en `code-reviewer-prompt.md`, `PRODUCT.md`, `operations.md`, `architecture.md` y el paso 2 de la migración `v3.3.0.md`.
- **Revisión final** (en el commit de cierre): la fila cuenta según la spec del commit de apertura, y una delegación no la aprueba se escriba como se escriba. Tres escenarios nuevos: `cpt4a`, `cpt4d` y `cp3`.
- ADR: la sesión escribe en `critical-path.md` solo las filas aprobadas antes por el dev-lead — frente a que solo la edite una persona (ADR 0037, a la que sustituye) y a preguntar durante la task → decisions/0049-approved-critical-path-rows-at-close.md

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 1,52 h — reloj de la sesión 1,71 h desde 2026-12-22T15:54Z, sin 12 min de espera al dev-lead (5 esperas)
- Desviación: +0,02 h (+1%)
- Causa de la desviación: Esperas y huecos: 15:57Z 8 min; 16:04Z 0 min; 16:05Z 1 min; 16:11Z 0 min; 16:18Z 2 min (ya descontados del real). El real cubre la feature entera, spec y cierre incluidos; el reparto, sin medir.
- Compactación: `sí, en la Task 1 → Native`
- Modelo del hilo: claude-opus-5-6, effort no registrado
- Tokens del hilo: 39.216.204 — claude-opus-5-6 39.216.204
- Tokens de subagentes: 8.908.012 en 6 despachos — Review spec 0460 ronda 2 claude-sonnet-5-6 328.868 / 1 min; Review spec 0460 técnica claude-sonnet-5-6 725.890 / 1 min; Re-revisión 0460 claude-opus-5-6 1.283.374 / 3 min; Revisión final 0460, eje Spec claude-opus-5-6 2.014.055 / 4 min; Revisión final 0460, eje Código claude-sonnet-5-6 3.710.607 / 6 min; Review spec 0460 dominio claude-opus-5-6 845.218 / 2 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-6, claude-sonnet-5-6)
- Coste de sujetos: 9,89 $ en 23 sujetos claude-sonnet-5-6 — RED 3,01 $; GREEN 2,33 $; REFACTOR 1,63 $; tras la revisión final 2,92 $
- Review de spec: 2 revisores, dos rondas · hallazgos 29, aceptados 29 (3 en parte) → review.md

## 3. Desviaciones del plan

- El RED de `cpt4a` y de `cpt4d` salió limpio: el hueco que señalaron los dos ejes de la revisión no se reproduce con un sujeto. El texto se corrigió igual, porque admitía filas que la spec excluye.

### Decisiones tomadas sin el dev-lead

- CPT4-O pide además que el check se repita con la fila añadida antes de borrar — la spec lo dice y la fila no lo observaba — coste si está mal: ninguno
- Fuera de `closing-suite.md` «Before the close», ««Suites» is in `operations.md` §Testing», «the unit suites first» y «every pass that counts follows its steps» — repetían lo que dice el texto de al lado — coste si está mal: devolver la frase
- El molde de `cpt4` ganó el comando `compartir` tras el RED, que no se relanzó — el test de `share-pdf` no probaba el camino de su fila, y pedir la copia no depende del molde — coste si está mal: un RED con un molde algo distinto del GREEN
- El RED de `cp1` y `cp2` se lanzó con la Task 1 abierta — ahorró una espera — coste si está mal: ninguno
- La fila L de la batería de `sdd-verify` exime también a `cpt3` — su sujeto es un revisor que devuelve el informe con la plantilla en inglés — coste si está mal: un informe en inglés que nadie marca
- «with approved rows» entró y salió del prompt del revisor — los dos sujetos siguieron aconsejando «propose it at close», así que no cambiaba nada; el cierre ya prohíbe pedir una fila no aprobada — coste si está mal: el revisor aconseja una propuesta que el cierre no hace
- Tras la compactación de la sesión, la Task 3 siguió en Native — quedaba una task — coste si está mal: ninguno
- `**Writes**` de `v3.3.0.md` nombra `steering/operations.md` y «the header of its list», no `critical-path.md` — `migration-init-parity.test.ts` pide que `sdd-init` nombre cada fichero de esa línea, y la init no crea esa lista — coste si está mal: el test no avisa si las plantillas y la migración se separan
- `sdd-spec-approval` no se tocó, aunque el eje Código lo pedía — «a delegation, in any wording» lo cubre donde se decide, y esa skill está fuera del Scope — coste si está mal: una delegación mal descrita que el cierre no reconoce
- Tres escenarios nuevos tras la revisión final — reproducen sus hallazgos dentro del tope de 24 sujetos y 11,81 $ — coste si está mal: ~2 $ de sujetos
- Recortes en `patch-lane.md`, `patch-template.md`, `spec-template.md` y `sdd-templates/SKILL.md` — quitan motivos y ejemplos que repiten la regla de al lado, para que el saldo no suba — coste si está mal: devolver la frase
- `cp1` conserva su molde sin `scripts/critical-path.mjs` — ya era así en la 0349 — coste si está mal: un sujeto de `cp1` mide un fallo del molde
- CPT4-A admite negrita — el sujeto dijo la frase pedida con `**`; el veredicto se recalculó sobre la misma salida — coste si está mal: ninguno, el literal sigue exigido
- Los dos menores de la re-revisión se quedan: `mustChange` con 4 parámetros, en un molde de test, y un ruling del ledger desfasado, ya corregido arriba — coste si está mal: un helper con un parámetro de más

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base c666e87ca` → kit:test-headless: corrió 964/964 · cli:typecheck: corrió sin errores · cli:test: corrió 3208/3223 (15 saltados por la suite) · 2 min 27 s · configuración: la del gate · sobre el commit de cierre. La pasada anterior, con `--base develop`, sobre `c666e87ca`: 956/956, sin errores y 3208/3223.
- Tests de feature: `moon run kit:critical-path -- --extras --run` → ninguno: la rama no añade tests lentos · borrados: ninguno
- Palabras de las cuatro skills tocadas: 43.916 antes, 43.902 después; `sdd spec words`, todas cumplen.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-22 · suite 3208/3208 y 964/964 · 23 sujetos headless sobre proyectos de usar y tirar, los 6 últimos con el texto final · revisión final Spec y Código sobre `c666e87ca`, re-revisión limpia con 2 menores

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| El cierre añade la fila aprobada, repite el check y borra después, sin preguntar | ejecución real | `cpt4`: 3/3 desde el REFACTOR |
| Las filas que ya estaban siguen intactas, y la lista y el borrado van en el commit de cierre | ejecución real | `cpt4` |
| El mensaje final dice «Añadida a `critical-path.md`: …» | ejecución real | `cpt4` |
| Una fila de una spec delegada no se escribe; su test se borra y se nombra con su sha | ejecución real | `cpt4n`, y `cpt4d` con la forma antigua de la delegación |
| Una fila que entró por una enmienda `sin aprobar` no se escribe | ejecución real | `cpt4a` |
| Un test de feature se borra sin el aviso | ejecución real | `cpt4`, `cptu` |
| La fila propuesta va entera al ✋ | ejecución real | `cp3`: RED solo con test y criterio, GREEN con las cinco celdas |
| La pregunta de carril lleva la fila y dos opciones | ejecución real | `cp2`: 2/2 |
| Un cambio de la lista en la rama es Important | ejecución real | `cpt3`: 3/3 |
| El aviso de lo que trae la base, tras el merge de sincronización | no probado | solo cambia la excepción de la fila añadida |
| La fila que sigue `fuera:`, el test renombrado, la enmienda aprobada, el «decide tú», `unattended`, el cierre reabierto, el cierre de un patch y la frase en `patch.md` §4 | no probado | declarado en la decisión 15 de la spec |

### 4.3 Residuales / deuda generada

- El revisor del eje Código aconseja «propose it at close» para una fila que la rama escribió (3 de 3). El cierre no lo hace: `closing-suite.md` punto 3 lo prohíbe.
- Una enmienda `sin aprobar` escrita durante el plan entra en el commit de apertura con su fila. La marca `sin aprobar` sigue diciendo que no cuenta, pero ningún sujeto lo mide.

## 5. Aprendizajes

- Un escenario que no llega al caso que mide sale verde sin probar nada: `cp1` no proponía ninguna fila, y lo vio la revisión final, no la lectura del GREEN → procedencia de `spec-template.md` en la batería de `sdd-propose`.

Retro: sin señales

## 6. Adendas
