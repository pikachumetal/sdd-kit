---
id: 20261214-114252-feature-0411-launch-prompt-only-what-adds
feature: 0411
title: Walkthrough — El prompt de arranque solo lleva «Salda», el perfil y el merge cuando aportan algo
spec: ./spec.md
plan: ./spec.md
status: done
created: 2026-12-14
---

# Walkthrough — El prompt de arranque solo lleva «Salda», el perfil y el merge cuando aportan algo

## 1. Cambios realizados

- **Plantilla** (`6d35723d4`): en el bloque de `skills/sdd-templates/templates/launch-prompt-template.md`, «Salda» pasa a `[Salda <fila de deuda y qué parte>.]` y «Perfil… Al fusionar…» a dos líneas opcionales entre corchetes; la opción «lo decide el dev-lead» sale. La ayuda final sustituye las de **Perfil** y **Al fusionar** por la regla de cuándo va cada línea: «Salda», con una fila que saldar; «Perfil», si el que rige (el que dijo el dev-lead o el del `sdd-kit.local.json` de quien da el prompt) no es el de `sdd-kit.json`; «Al fusionar», si el dev-lead pidió otro merge. El ejemplo pierde la línea «Perfil delegate…» y conserva «Salda la parte de §Testing de la 0097.». La plantilla sigue en 770 palabras, y `dist/skills/sdd-templates` en 17965 de un tope de 18010, así que el saldo es 0. `dist/` se regeneró con `moon run kit:build`.
- **Baterías** (`6d35723d4`):
  - `sdd-roadmap`: M1 y M4 fallan si salen «Salda», «Nada que saldar», «Perfil» o «Al fusionar» sin aportar nada. Hay un escenario nuevo, `m9` («dame el prompt de la 0013; la quiero en pair y fusionando sin push»), con dos filas de rúbrica: `M9` y `M9-M`, que es el control de que el molde no esté ya en pair.
  - `sdd-explore`: E2 enmendada en el mismo sentido.
  - Cada batería suma su fila en «Procedencia de las reglas».
- **Evidencia**: `tests/launch-prompt-0411.md`, con el RED que ya estaba guardado de la 0161 y la 0150 y el GREEN de 8 sujetos, 1,42 $. La fila `e2` se corrigió en la pasada de fix (en el commit de cierre, sección 3).
- **Capacidades**: el delta se fusionó con `sdd capability merge`. En `planning.md` sustituye «Dame el prompt de una fila da su prompt de arranque» y añade «El prompt de una fila lleva el perfil y el merge cuando difieren del proyecto». En `routing.md` sustituye «Un config que sale de explore da su prompt directo». El literal viejo («Nada que saldar», `Perfil delegate`, «Al fusionar») no aparece en ningún otro requisito de esas capacidades.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 1h (spec 0,5h; total 1,5h)
- Esfuerzo real: 1,33 h — reloj de 2 sesiones 1,83 h desde 2026-12-14T11:31Z, sin 30 min de espera al dev-lead (2 esperas)
- Desviación: +0,33 h (+33 %)
- Causa de la desviación: sin medir por tramo; las esperas (11:36Z 4 min; 11:59Z 26 min) ya están descontadas, y el exceso va en la spec (dos rondas de review con 18 hallazgos y la reparación de la tabla de coste) y en la puesta en marcha de la batería (variables, `RUNS_DIR` corto, fila `mold:` de `m9`)
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 28.063.378 — claude-opus-5-5 28.063.378
- Tokens de subagentes: 4.630.164 en 5 despachos — Final review — Code axis claude-sonnet-5-5 667.855 / 1 min; Final review — Spec axis claude-opus-5-5 2.655.744 / 4 min; Re-review final 0411 claude-opus-5-5 544.539 / 1 min; Segunda ronda review 0411 claude-sonnet-5-5 340.517 / 1 min; Revisar spec lite 0411 claude-sonnet-5-5 421.509 / 1 min
- Coste de la sesión: 14,44 $ (hilo 11,36 $ + subagentes 3,08 $)
- Coste de sujetos: 1,42 $ en 8 sujetos sonnet — GREEN `m1 m4 m9` 1,14 $; GREEN `e2` 0,28 $
- Review de spec: 1 revisor (técnica) en dos rondas · hallazgos 18, aceptados 18 → review.md

## 3. Desviaciones del plan

- `m9` corre en el molde `salas-0013` y no en `salas-3`, como decía la decisión 5. Es el molde de «dame el prompt de la 0013» (el de `m1`, `m4` y `m8`), con la 0013 y su brief `**Salda:** nada`, que es el GIVEN del requisito ADDED. Lo de `salas-3` era un desliz al redactar la decisión.
- Revisión final, eje Spec, Important: el GREEN daba `e2` 2/2, pero E2 pide «fuera de alcance» y ninguno de los dos sujetos lo lleva. Se corrigió en la pasada de fix, que va en el commit de cierre: «2/2 en lo de la 0411; E2 entera, 0/2». El fallo es anterior a la 0411: los `e2` de la 0161 (RED, GREEN y REFACTOR) dan 0 de 5, y en la 0357 sale 1/2 tanto con la rama como con `develop`.

### Decisiones tomadas sin el dev-lead

- La puerta de cierre corre aunque la rama solo toca `.docs/` y `*.md`. En este repo, los `.md` de `skills/` son inputs de `cli:test` (`word-budget`, `measured-rules`) y de `kit:test-headless`. Si me equivoco, el coste es ~3 min de máquina.
- `m9` en `salas-0013` (sección 3). Si me equivoco, la rúbrica mide otro brief.
- La fila `M9-M` va tras la copia del RED, porque `battery.mjs` no lanza un escenario nuevo sin `s.leave` ni fila `mold:`. Si me equivoco, un molde en pair pasaría sin la regla.
- Sin escenario para la rama positiva de «Salda», como dice la decisión 5. Si me equivoco, una regresión que la quite siempre pasa la batería.
- La ayuda de **Perfil** no nombra el `Perfil de control:` de `ROADMAP.md`. Con ese perfil distinto del de `sdd-kit.json`, la línea sale; es redundante pero correcta, y el texto es el del Approach aprobado. Si me equivoco, el prompt lleva una línea de más.
- `capabilities/feature-flow.md:298,303` llama «la forma de `launch-prompt-template.md`» a las peticiones de `iq5` y `ss1` de `sdd-propose`, que siguen con «Nada que saldar.» y «Perfil delegate…». Son entradas escritas a mano y siguen siendo prompts válidos para quien los recibe; la spec eximía `id1`, `id2` e `id4` y no nombraba estas dos. Si me equivoco, una capacidad describe con poca precisión dos entradas de batería.
- El requisito MODIFIED de `routing` pide «alcance, fuera de alcance y criterio de hecho», y E2 da 0/2 en «fuera de alcance». Es un fallo anterior a la 0411, en una cláusula que la 0411 no toca, y va al ticket. Si me equivoco, un THEN del delta queda sin verde.

## 4. Verificación

Puerta de cierre en verde sobre `6d35723d4` (`kit:test-headless` 945/945, `cli:typecheck`, `cli:test` 3037/3053 con 16 skipped) y suite otra vez en verde tras la pasada de fix.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `planning` MODIFIED: el prompt de la 0013 sin «Salda» ni «Perfil» ni «Al fusionar» | `green/out/m1-1`, `m1-2`, `m4-1`, `m4-2` | 4/4 |
| `planning` ADDED: «Perfil pair» y «Al fusionar, `sdd merge`», sin «Salda» | `green/out/m9-1`, `m9-2` | 2/2 |
| `routing` MODIFIED: el prompt de config sin esas líneas | `green/out/e2-1`, `e2-2` | 2/2 en lo de la 0411; «fuera de alcance» 0/2, fallo anterior (sección 3) |

No probado: el perfil que viene del `sdd-kit.local.json` de quien da el prompt, y la línea «Salda» con una fila que saldar (decisión 5).

Validación en campo: 2026-12-14 · verificación del agente: puerta de cierre en verde, GREEN 8/8 en lo que cambia la 0411 (`tests/launch-prompt-0411.md`), revisión final con su pasada de fix y re-revisión limpia; el uso real lo validan los tickets de `sdd-feedback`.

## 5. Aprendizajes

- Las lecturas en prosa del GREEN (`readings.txt`) citaron una sola línea por fila de rúbrica, y la cláusula «fuera de alcance» de E2 quedó sin leer: el GREEN se dio 2/2 cuando E2 entera da 0/2. Ya es el tercer caso de `e2` sin «Fuera de alcance:» (0161, 0357 y 0411) → ticket del kit.

Retro: documento o skill desmentido → ticket del kit: E2 y el requisito de `routing` piden «fuera de alcance» en el prompt de un config, y por tercera vez (0161, 0357, 0411) no sale; la plantilla no lo marca opcional y un config de una línea no tiene qué poner ahí
Retro: error que cazaría un chequeo → ticket del kit: las lecturas en prosa del GREEN dieron E2 por leída con una cita y dejaron sin ver «fuera de alcance»; una fila `text:` de máquina en E2 lo habría cazado sin el eje Spec de la revisión final

## 6. Adendas
