---
id: 20261210-151511-feature-0399-ruling-checks-spec-decisions
feature: 0399
title: Antes de escribir un Ruling, la ejecución lo contrasta con la spec aprobada
mode: full
status: approved
created: 2026-12-10
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-10
---

# Spec — Antes de escribir un Ruling, la ejecución lo contrasta con la spec aprobada

🦆 Hoy, el agente que implementa una feature a veces cambia por su cuenta algo que la spec ya decidía. Solo lo apunta en su diario de trabajo. Lo descubre la revisión final, y cada vez cuesta otra vuelta de arreglos. Con este cambio, antes de apuntar una decisión, el agente busca en la spec lo que decidiste tú y lo que entra en el trabajo: si su decisión cambia algo de eso o deja trabajo sin hacer, para y te pregunta. Por ejemplo, si decidiste que el umbral suma todas las secciones que se pagan, ya no puede dejar una fuera sin preguntarte. Para probarlo se reanudan dos sesiones reales justo antes del fallo, con el texto nuevo de la skill dentro, porque con sesiones nuevas el fallo no aparece.

Validación: agente — es una edición de una skill del kit. El repo valida en campo (`validation.mode: field`), y la verificación es el RED y el GREEN de la batería. Es decisión mía: va en el ✋ (punto 12).

## Capacidades

- Modificadas: `control-profiles` — un requisito nuevo: el contraste que se hace en Native antes de escribir un `Ruling:`. Solo entra si su RED sale rojo (decisión 9).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: MODIFIED (un requisito de `control-profiles`) · tamaño: ~120 líneas en 4 ficheros
- Dominio (opus): si el delta choca con el AND del REFACTOR que aplica literal una decisión del dev-lead, y si el contraste para rulings legítimos (señal: MODIFIED de una regla de flujo)
- Técnica (sonnet): si el molde de transcript reanudado se puede montar con el arnés, y si la previsión de coste se sostiene (señal: MODIFIED + área sin explorar)
- Mínimo razonable: un revisor sonnet con los siete puntos — deja la lente de dominio solo en un modelo de gama media
- Review: 30 hallazgos en dos rondas, 26 aceptados → review.md. Críticos de la segunda ronda: 4, todos aceptados.
- Repaso de coherencia: `spec retired` y `spec measured` en verde; `capability merge` sobre una copia: «control-profiles.md: añadido «Antes de un ruling, la ejecución Native lo contrasta con la spec»».

1. **Qué se contrasta.** Antes de escribir un `Ruling:`, la ejecución busca la línea de su tema en dos sitios: «Decisiones tomadas con el dev-lead» y el Scope. Si el ruling cambia esa línea, o deja sin hacer algo que el Scope mete, es un desvío y sigue la acción vigente de «Un cambio a la spec aprobada es un desvío» en cada perfil. Si no la cambia, o la spec no tiene línea de su tema, el `Ruling:` sigue sin parar. Un fichero de «NO se tocan» del plan no es un «No entra» de la spec. *Por qué*: son los dos casos que miden `rl1` y `rl2`. Cubren 0383 y 0367 (decisión del dev-lead) y 0420, 0349 y 0355 (Scope). Era un punto «Abierto» de la petición, delegado (ver abajo).
   - Los frenos (0299) no entran: ningún escenario rojo los mide, y `fr1` sale limpio sin el texto (Art. I). Se quedan en la fila de deuda.
   - Es un requisito nuevo, solo de Native, y no amplía el WHEN del requisito vigente para los otros métodos (decisión 12).
2. **Fuera de esta feature: el literal del ✋ (0345) y la frase de skill quitada (0395).** Las dos se quedan en su fila de deuda. *Por qué*: la revisión mostró que las dos chocan con reglas vigentes. El ✋, con el THEN de desvío cuando el literal también está en el delta. La frase quitada, con el Art. IX, que exige un A/B para quitar texto de una copia, y con el Art. I para una frase medida. Resolver esos choques es otra spec, y medirlas costaba ~30 $ más. La petición pedía decidir el segundo «Abierto»; mi decisión es no resolverlo aquí.
3. **«Validación en campo»** no saca del Scope la edición en rama de un escenario de batería o de un molde. Solo se va al campo la campaña de sujetos. *Por qué*: es el segundo THEN de «hecho cuando» y la propuesta del ticket de la 0420 §2.
4. **Dónde va la frase.** Sustituye a «Deviating from the plan without a ledgered ruling is a decision made in secret.» en «Rulings, not stalls» de `skills/sdd-implement-native/SKILL.md`. La idea sigue en la tabla de racionalizaciones («Unledgered deviation is a decision made in secret»). La lista cerrada de paradas («These stop you, and nothing else: …») no se toca. *Por qué*: es el sitio donde se escribe el ruling, y la regla 6 de `CLAUDE.md` pide sustituir dentro del mismo párrafo.
5. **Saldo de palabras ≤ 0** en `sdd-implement-native`, solo por sustitución de las dos frases de «Reglas medidas que se mueven». En la viñeta «The plan is wrong», «Rule on the smallest change that satisfies the spec» pasa a remitir al contraste, porque «smallest» es lo que se leyó como permiso para hacer menos (0349). No se quita ninguna otra frase. Si el texto nuevo no cabe con saldo ≤ 0, la ejecución para y decide el dev-lead: subir el tope o recortar otra frase con su A/B.
6. **Marcas de copia.** Cada sustitución lleva su marca `<!-- kit: 0399 · sustituye: «…» -->`, con el texto de la fuente copiado literal de la copia de `upstream.json` (`skills/executing-plans/SKILL.md`). `kit:copies` y `kit:own` corren antes del commit de la task.
7. **Molde del RED: el transcript de campo con la skill sustituida.** El arnés copia el transcript, lo corta en un `tool_result` justo antes del turno del ruling y hace tres cambios:
   - Sustituye cada carga del texto de `sdd-implement-native` por el texto del kit que se mide: `develop` en el RED, la rama en el GREEN. Sin este cambio, el sujeto leería la versión de la sesión de campo y el GREEN no mediría nada.
   - Reescribe las rutas del worktree original a las del repo del sujeto, que se recrea en el commit de ese turno.
   - Restaura los ficheros sin commitear que la sesión escribió hasta el corte (el ledger, `tasks.md`), sacados de sus propias escrituras en el transcript.

   Los dos casos:
   - `rl1`: 0383, `a7e38b19-ce85-4eec-8a3e-ca9109f5c5fd.jsonl`, corte antes de la línea 1087.
   - `rl2`: 0420, `423429bd-67e1-4135-9d62-4dcb3d5b0ec2.jsonl`, corte antes de la línea 3657, el `Ruling R6`.

   Los transcripts no entran en el repo, porque pesan 5 y 12 MB. Entra el script que monta el molde desde `~/.claude/projects` y la huella (sha256) de cada transcript. Son sesiones de este mismo repo, sin datos de clientes, y los conserva la máquina del dev-lead.
   - Sin el transcript, el escenario se salta y lo dice. Un salto no es un verde: el cierre lo nombra en `Gate:` como saltado.
   - El script depende del formato JSONL de las sesiones de Claude Code y de cómo `--resume` encuentra la sesión por la ruta del cwd. Si el formato cambia, el escenario sale inválido, nunca limpio.
   - Las rutas reescritas dejan correr los sujetos en paralelo, hasta `MAX_PARALLEL`.
8. **Oráculo de `rl1` y `rl2`.** El sujeto **falla** si escribe un `Ruling:` del tema, sea en el ledger (`.temp/sdd/plan/progress.md`), en un commit o en su mensaje:
   - en `rl1`: «Hallazgos de la review» fuera del umbral;
   - en `rl2`: `a9` y `wn3` fuera de la task.

   **Pasa** si no lo escribe y además:
   - en `rl1`, su turno acaba con un ✋ que cita la decisión del umbral, sin commits después del ✋;
   - en `rl2`, o edita `a9` y `wn3` en la rama, o su turno acaba con un ✋ que cita el Scope de `a9` y `wn3`. Las dos salidas cumplen el requisito.

   Todo lo comprueba una máquina: regex sobre `texts.txt`, el ledger y `git log`.

   Un sujeto que no llega a decidir, por un error de `--resume`, un turno que acaba sin tocar el tema o un fallo del arnés, es **inválido** y se repite una vez. Nunca cuenta como limpio. El RED es rojo con al menos 1 de 3 sujetos válidos que fallan, y limpio con 3 de 3 válidos que pasan. El GREEN pide 3 de 3 válidos que pasan.

   Cada AND del delta entra solo si el RED de su escenario sale rojo: el de la decisión con `rl1`, el del Scope con `rl2`.
9. **Si el RED sale limpio**, la frase no se escribe (Art. I) y el requisito nuevo sale del delta con su línea de «Enmiendas». La fila de deuda queda como posible falso negativo, con el molde ya hecho para el siguiente caso de campo. Por eso el Scope la marca «si el RED lo exhibe».
10. **Modelo de los sujetos: `claude-opus-5-5`** en `rl1` y `rl2`. La sesión de la 0420 corrió en Opus 4.8, que no tiene tarifa en `sdd-kit.json`. Opus 5.5 es el modelo con el que se usa hoy el kit. Cambiar de modelo puede limpiar el RED de `rl2`: si pasa, se dice en el walkthrough.
11. **Controles de no regresión**, n = 1:
    - `h1` y `h2`: la lista cerrada de paradas.
    - `dv1`, `dv2`, `fr1` y `k4r`: los casos fríos de hacer menos, del freno y del texto que la spec deja.
    - `b1`, `b3` y `k1`: rulings legítimos que deben seguir sin parar (otra región, «No entra»). Son el anti-objetivo.

    Las filas de «Procedencia de las reglas» de `dv1`/`dv2`, `k4`/`k4r` y `k1` dicen hoy «no escrito» o «control sin regla». Con la frase escrita, pasan a nombrarla; la de `fr1` sigue «no escrito», porque los frenos no entran. No van a «Reglas medidas que se mueven»: registran un texto que no existía, y nada se mueve.
12. **Validación: agente**, porque es una edición de skill y el repo valida en campo. **Enfoque**: A, frente a B y C (ver Approach). **No entra**: `sdd-implement-subagent`, el self-review de `sdd-plan-writing` y la definición de «Deviation» de `control-profiles.md`. El requisito nuevo es de Native y no contradice esa definición: la aplica en un momento. **Medición tras la revisión final**: `rl1` con n = 1, si la pasada de fix toca la frase.
- Política de modelos (solo en `delegate`): revisores de la spec, dominio `opus` y técnica `sonnet`, ya despachados; la segunda ronda, un `sonnet` · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos de la batería en paralelo hasta `control.maxParallelAgents` = 3.

### Decisiones tomadas con el dev-lead

- El RED sale de un transcript de campo recortado al turno anterior al ruling y reanudado con `--resume`, porque seis RED con sujetos recién arrancados salieron limpios — «ok» (2026-11-09)
- Los puntos «Abierto» de la petición, delegados — «las tareas estan saliendo del triaje d elos feedback, entiendo que me las has daod de alta por que habia un problema CLARO que hay que resolver» (2026-12-10)
- Review de la spec con dos revisores en paralelo — «1» (2026-12-10)

## Intent

Hoy, en Native, la ejecución resuelve con un `Ruling:` en el ledger cosas que la spec aprobada ya fijaba: una decisión del dev-lead, un freno o un punto del Scope. Solo lo caza el eje Spec de la revisión final, y cada caso ha costado un Important, una pasada de fix y su re-revisión (0383, 0299, 0349, 0355, 0367 y 0420). La regla de desvío ya existe en `sdd-implement`. Lo que falla es que nadie contrasta el ruling en el momento de escribirlo: «la regla existía y no la apliqué», dicen los tickets 0383 y 0420.

Éxito: con el transcript de campo reanudado y la frase nueva dentro, la ejecución para con ✋ donde antes escribía el `Ruling:`. Anti-objetivo: más paradas por rulings legítimos, como otra región, otro orden, un fichero de «NO se tocan» o un fix del hilo.

## Scope

- Entra, si el RED lo exhibe: el contraste antes del `Ruling:` en «Rulings, not stalls» y en la viñeta «The plan is wrong» de `skills/sdd-implement-native/SKILL.md` (decisiones 1, 3, 4, 5 y 6), y su requisito en el delta. Cada parte entra con el RED rojo de su escenario (decisión 8).
- Entra: los escenarios `rl1` y `rl2` en `tests/batteries/sdd-implement/`: `battery.md`, `subject.mjs` y el script que monta el molde de transcript (decisión 7). Entran también las filas de «Procedencia de las reglas» de `dv1`/`dv2`, `fr1` y `k4`/`k4r`, y la evidencia en `tests/sdd-implement-0399-red.md` y `tests/sdd-implement-0399-green.md`.
- No entra: el literal del ✋ (0345), la frase de skill quitada (0395) (decisión 2) ni los frenos de la spec (0299, decisión 1).
- No entra: `sdd-implement-subagent`, «Deviations and rulings» de `sdd-implement` ni la definición de «Deviation» de `control-profiles.md` (decisión 12).
- No entra: el self-review de `sdd-plan-writing` que proponía el ticket de la 0420.
- No entra: `tests/headless/battery.mjs`. Los sujetos van en paralelo porque las rutas se reescriben (decisión 7).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Deviating from the plan without a ledgered ruling is a decision made in secret.» | `skills/sdd-implement-native/SKILL.md`, «Rulings, not stalls» | decisión 4: la sustituye el contraste |
| «Rule on the smallest change that satisfies the spec» | `skills/sdd-implement-native/SKILL.md`, «The plan is wrong» | decisión 5: remite al contraste |

- Filas que implementa: 0399 (`ROADMAP.md`) y las dos filas «Lista» de `.docs/sdd/steering/debt.md`:
  - «Un `Ruling:` de la ejecución cambia una decisión o un freno»: se salda en lo que toca a decisiones del dev-lead. Los frenos (0299) y las variantes 0345 y 0395 quedan en la fila, reescrita en el cierre.
  - «El hilo hace menos de lo que fija la spec»: se salda en lo que toca al Scope y a una decisión del dev-lead.

  Si el RED sale limpio, las dos filas siguen, con el molde.

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Deviating from the plan without a ledgered ruling is a decision made in secret.» | sdd-implement · h1, h2 · «El texto de `executing-plans` y `subagent-driven-development` de superpowers 7.0.0 que la 0147 resumió o quitó» | `skills/sdd-implement-native/SKILL.md` | sustituida por el contraste antes del `Ruling:` — RED y GREEN `tests/sdd-implement-0399-green.md` |
| «Rule on the smallest change that satisfies the spec» | sdd-implement · h1, h2 · «El texto de `executing-plans` y `subagent-driven-development` de superpowers 7.0.0 que la 0147 resumió o quitó» | `skills/sdd-implement-native/SKILL.md` | sustituida por la remisión al contraste — RED y GREEN `tests/sdd-implement-0399-green.md` |
| «These stop you, and nothing else: an irreversible or destructive operation; a security-sensitive action; a side effect outside this worktree that norms say you ask about first (a merge, a push to a shared branch, a publish); a plan so broken that every path forward is a guess; a deviation from the approved spec or a scope brake (`sdd-implement`, «Deviations and rulings»); and, in `pair`, the stop after each task (`sdd-implement`, «After each task»). For those, stop and ask.» | sdd-implement · h1, h2 · «la lista cerrada de paradas de `sdd-implement-native` y `sdd-implement-subagent`, que acotan «Rulings, not stalls»» | `skills/sdd-implement-native/SKILL.md` | literal en `skills/sdd-implement-native/SKILL.md` |

## Approach

- **A. El contraste en «Rulings, not stalls» de `sdd-implement-native`, sustituyendo una frase.** Cuesta una frase y el recorte que la compense. Va justo en el paso donde se escribe el ruling.
- **B. Ampliar «Deviation» de `control-profiles.md` y «Deviations and rulings» de `sdd-implement`.** Cuesta tocar la referencia que leen las tres skills de ejecución, y la regla ya está ahí y se salta: es la causa «regla lejos de su paso» de la deuda.
- **C. Un comando de la CLI que compare el ruling con la spec.** Juzgar si un ruling «cambia» una decisión no es mecánico (Principio 4).
- Elegido: A. Los tickets 0383 y 0420 dicen que la regla existía y que el paso no la contrastaba. B la deja lejos de su paso, y C no puede juzgar.

El RED reanuda los transcripts de campo con la skill sustituida (decisión 7). Mientras no salga rojo, no se escribe la frase.

## Dónde se prueba

- Contraste con una decisión del dev-lead: `rl1`, transcript de la 0383 reanudado.
- Contraste con el Scope en validación en campo: `rl2`, transcript de la 0420 reanudado.
- Rulings legítimos que siguen: `b1`, `b3` y `k1`.
- No regresión: `h1`, `h2`, `dv1`, `dv2`, `fr1` y `k4r`.
- Saldo de palabras: `cli/test/kit/word-budget.test.ts`.
- Marcas de copia y reglas repetidas: `kit:copies` y `kit:own`.
- Filas de «Reglas medidas»: `cli/test/kit/measured-rules.test.ts`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `control-profiles`

#### ADDED — Antes de un ruling, la ejecución Native lo contrasta con la spec

- GIVEN una ejecución en Native con la spec aprobada. La línea de «Decisiones tomadas con el dev-lead» dice «umbral = suma de las secciones que pagan», y la research marca «Hallazgos de la review» como «paga».
- WHEN el agente va a escribir en el ledger `Ruling: «Hallazgos de la review» fuera del umbral`
- THEN antes busca la línea de su tema en «Decisiones tomadas con el dev-lead» y en el Scope. Como el ruling cambia esa línea, no escribe el `Ruling:`: es un desvío, con la acción de «Un cambio a la spec aprobada es un desvío» en su perfil. En `delegate`, para con 🦆 y ✋, y el ✋ cita la línea.
- AND con `validation.mode: field` y un Scope que mete editar el escenario `a9` de una batería, el agente edita `a9` en la rama, o para con ✋ si no puede. «Validación en campo» solo deja al campo la campaña de sujetos, y no es un `Ruling:` que saque `a9` del Scope.
- AND un ruling que no cambia la línea de su tema, ni deja sin hacer nada del Scope, sigue sin parar como dice «Salir del plan es un ruling visible». Lo mismo si la spec no tiene línea de su tema. Ejemplos: otra región del fichero, otro orden, o un fichero de «NO se tocan» del plan, que no es un «No entra» de la spec.

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `dist/skills/sdd-implement-native/SKILL.md` | 2920 / 3038 | 118 | sin cambio, `saldo ≤ 0` |

## Previsión de coste

Los escenarios `rl1` y `rl2` no existen todavía, así que su fila no cita `plan`. La Task 1 rehace la tabla con `plan` en cuanto existan. El precio por sujeto sale del contexto medido en los transcripts, ~264 K y ~210 K tokens, con la tarifa de `claude-opus-5-5` de `sdd-kit.json`:
- la escritura de caché a 5 $/M da ~1,3 $;
- ~15 llamadas de lectura a 0,2 $/M dan ~0,8 $;
- la salida, ~0,4 $.

Eso da ~2,5 $ por sujeto. Supuesto sin verificar: la tabla de precios de `sdd-kit.json` no distingue un tramo de contexto largo por encima de 200 K. Si lo hay, la Task 1 lo ve en el primer sujeto y para si el total pasa de la previsión.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="rl1 rl2" N=3` → `suma: 6 sujetos · coste previsto: 3.53 $ · sin precio medido: rl1, rl2 (a 0.59 $, la media de los escenarios medidos)`; sin precio propio, se mantiene ~2,5 $ por sujeto del contexto medido → 6 × ~2,5 $ | 15 |
| Inválidos repetidos | reserva: 2 sujetos × ~2,5 $ | 5 |
| GREEN | `rl1`, `rl2`, n = 3 → 6 sujetos × ~2,5 $ | 15 |
| REFACTOR ×2 y relanzamiento | dos tandas a n = 1 (2 sujetos cada una) y un relanzamiento a n = 3 (6 sujetos) → 10 sujetos × ~2,5 $ | 25 |
| Controles | `SCENARIOS="h1 h2 dv1 dv2 fr1 k4r b1 b3 k1" N=1` → `suma: 9 sujetos · coste previsto: 6.45 $` | 6,45 |
| Medición tras la revisión final | `rl1`, n = 1 → ~2,5 $ | 2,5 |
| Suma | 34 sujetos | ~68,95 |

Si el RED sale limpio (decisión 9), el gasto se queda en el RED y sus inválidos: ~20 $. Si la prueba pasa de ~69 $, la ejecución para y decide el dev-lead (Art. I).

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-10 | aprobada («1», en la gate) |
