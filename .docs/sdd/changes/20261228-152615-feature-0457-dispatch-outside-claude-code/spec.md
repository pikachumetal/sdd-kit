---
id: 20261228-152615-feature-0457-dispatch-outside-claude-code
feature: 0457
title: Los despachos del kit fuera de Claude Code
mode: full
status: approved
created: 2026-12-28
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-28
---

# Spec — Los despachos del kit fuera de Claude Code

🦆 Cuando el kit pide «lanza un subagente con Sonnet y effort medium», Codex lo rechaza, y Antigravity lanza uno que no puede escribir ficheros. Con este cambio, el agente recibe al arrancar una tabla corta que le dice cómo pedirlo en su herramienta. En Codex, por ejemplo, pide effort medium sin nombrar modelo. En Claude Code no cambia nada. Ya se ha probado con una sesión en cada herramienta, y los cuatro subagentes escribieron su fichero.

Validación: agente — es texto que lee un agente, sin pantalla, y el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `cli` — el contexto del hook de sesión lleva la tabla en Codex y en `agy`
- Modificadas: `implementation` — un despacho se traduce con esa tabla fuera de Claude Code, y el plan se escribe igual en las tres herramientas

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (el contexto que `cli` da a Codex y a `agy`), MODIFIED (dos requisitos de `cli` y dos de `implementation`) · tamaño: ~60 líneas en 6 ficheros
- Dominio (sonnet): si el MODIFIED de «Sin el tipo de effort, se dice antes del primer despacho» choca con el requisito nuevo «Fuera de Claude Code, el despacho se traduce» (señal: MODIFIED)
- Técnica (sonnet): si la tabla cubre todos los tipos y modelos que el kit nombra, y si cabe en el límite de contexto de Codex (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos — deja sin cubrir una segunda lectura independiente
```

1. Enfoque: A, frente a B (ver Approach). Los ficheros de `skills/` no se tocan: los dos sujetos siguieron la tabla con el texto actual.
2. La tabla cubre también `haiku`, `fable` y el tipo `general-purpose`, que el kit nombra en `sdd-init`, en los encargos de `sdd-implement-subagent` y en la plantilla de plan. Van como `sonnet`, `opus` y `effort-*`; estas filas no las ha visto ningún sujeto.
3. La tabla dice que manda sobre la skill, porque dos skills piden despachar «con el `model`» si falta el tipo, y eso en Codex es el nombre que rechaza.
4. Un plan escrito en Codex o en `agy` lleva los nombres de Claude Code, no «effort: no disponible»: así vale en las tres herramientas y la tabla tiene qué traducir.
5. Efecto en la política de modelos: en Codex y en una sesión Claude de `agy`, todos los subagentes corren con el modelo de la sesión, también los de Opus. En una sesión Gemini, `sonnet` y `haiku` van a `flash`, como propone la research de la 0454. En `agy` el effort es el de la sesión. Lo recoge el Art. IV.
6. En `agy`, con un modelo que no sea Gemini, todo va a `inherit`.
7. Corrijo también el párrafo «Subagentes» de Codex en `README.md`: dejaría de ser cierto.
8. Medida final: 2 sesiones, una en Codex y otra en `agy` con Gemini, con el código definitivo. `agy` con Claude queda medido solo con la copia de prueba, cuyo texto cambia un poco. Tampoco mido sin la tabla: el fallo sin ella ya está en las research de la 0449 (§2.3) y la 0454 (§2.1 y §2.2).
9. Queda sin medir si la tabla aguanta en una sesión larga. Si falla en uso, llegará por un ticket.
10. El delta se fusiona sin error en una copia de `.docs/sdd`: cuatro requisitos sustituidos y dos añadidos.
11. Una pieza entra y ninguna sale: no hay texto en el kit que la tabla deje sobrando, porque el de las skills sigue valiendo en Claude Code.

- Review: 15 hallazgos en dos rondas, 14 aceptados → review.md
- Política de modelos: revisión de la spec, dos revisores en Sonnet con effort medium, en paralelo, y uno en la segunda ronda · revisión final, Spec opus+high y Código sonnet+high, sin eje de Arquitectura · sujetos, uno en Codex (`gpt-6-luna`) y uno en `agy` (Gemini) · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- La tabla vive en el contexto del hook de arranque, solo fuera de Claude Code — «1»
- En una sesión Claude de `agy`, `sonnet` va a `inherit` — «1»
- Primero, un sujeto de prueba por herramienta — «1»
- Dos revisores de la spec, en Sonnet y a la vez — «2»
- La medida es mínima — «yo mientras lo pueda instalar y mas o menos funcione... el ejemplo tiene que ser minimo»

## Intent

Las skills y los planes del kit escriben cada despacho con los nombres de Claude Code: `sdd-kit:effort-medium`, `sonnet`, `opus`. Codex rechaza el modelo y no conoce el tipo. En `agy` el modelo da error de validación, y el tipo existe pero su subagente no puede escribir. Quien usa el kit ahí no puede ejecutar un plan con subagentes ni lanzar una revisión.

Éxito: en Codex y en `agy`, un agente recién arrancado que llega a un despacho del kit lanza el subagente con la traducción, y ese subagente escribe un fichero. Fracaso, aunque funcione: que cambie algo en Claude Code o que se alarguen las skills.

## Scope

- Entra: la tabla de cada herramienta en el contexto que da `cli/bin/session-start.js` con `--harness agy` y `--harness codex`
- Entra: los párrafos «Subagentes» de Antigravity y de Codex en `README.md`
- Entra: el Art. IV de `.docs/sdd/steering/constitution.md`, «Política de modelos»: su cláusula «si el harness no lo expone, el plan escribe «effort: no disponible…»» deja fuera Codex y `agy`, donde el plan no cambia y el despacho se traduce con la tabla del contexto de arranque, que puede omitir el modelo o el effort
- No entra: los modelos o los despachos en Claude Code
- No entra: el texto de `skills/`
- No entra: elegir otro effort por despacho en `agy` (`Gemini Neon (Low)`), que no existe en sesión Claude

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| El orden del contexto del hook: la tabla entra entre el texto de la CLI y la skill de entrada | dos requisitos de `.docs/sdd/capabilities/cli.md` | delta, `MODIFIED` |
| «su despacho está sin probar» | `README.md`, párrafo de subagentes de Antigravity | Scope |
| «Codex los rechaza» | `README.md`, párrafo de subagentes de Codex | Scope |

- Filas que implementa: 0457 → solo `ROADMAP.md`, que marca el cierre

## Approach

- A, la tabla en el contexto del hook: un solo sitio, y Claude Code no la recibe. Cuesta que el agente la lee al arrancar y el despacho puede llegar mucho después.
- B, un fichero de referencia que enlaza cada despacho: se lee justo cuando hace falta. Cuesta tocar hasta 22 ficheros y alargar las skills, también para Claude Code.
- Elegido: A — lo eligió el dev-lead: «1». Los dos sujetos la siguieron (`out/`).

El texto va en `session-start.js`, detrás del de la CLI y delante de `using-sdd`, con una frase de entrada común y una tabla por herramienta.

## Dónde se prueba

- El texto y su orden: `cli/test/hook/session-start-codex.test.ts` y `session-start-agy.test.ts`, como los del texto de la CLI
- Claude Code no la recibe: `cli/test/hook/`, junto a los tests de su salida
- El límite de contexto de Codex: el test actual de `session-start-codex.test.ts`, sin subir su tope
- Un agente la sigue: un sujeto en Codex y otro en `agy` con Gemini, con el `dist/` definitivo. Su salida, en `out/`, lleva la llamada de despacho del hilo y la escritura del fichero en el transcript del subagente

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: los despachos se traducen con una tabla del contexto de arranque — frente a un fichero de referencia enlazado desde cada despacho

## Delta de comportamiento

### Capacidad: `cli`

#### MODIFIED — El hook de sesión responde a Antigravity con `--harness agy`

- GIVEN el kit 3.2.1 instalado en `agy` en `C:\Users\Ana López\.gemini\config\plugins\sdd-kit`, un proyecto en `D:\code\facturas` con `.docs/sdd/sdd-kit.json` en `3.1.0`, y `CLAUDE_PROJECT_DIR` con la ruta de otro proyecto
- WHEN `agy` ejecuta en la raíz del plugin `node ./cli/bin/sdd.js hook session-start --harness agy` con `{"hookEventName":"SessionStart","cwd":"D:\\code\\facturas","conversationId":"ec33ebf9"}` en stdin
- THEN escribe `{"injectSteps":[{"userMessage":"<texto>"}]}`, sin `systemMessage` ni `hookSpecificOutput`, y sale con 0
- REMOVED AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la frase que pide contarlo, la orden de ofrecerlas, el texto de la CLI y `using-sdd`
- AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la frase que pide contarlo, la orden de ofrecerlas, el texto de la CLI, la traducción de los despachos y `using-sdd`
- AND el texto de la CLI es «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`. Ejecútala siempre fuera del sandbox (`BypassSandbox: true`), desde el primer intento: dentro, `node` puede no arrancar.», con `<raíz>` = `C:/Users/Ana López/.gemini/config/plugins/sdd-kit`: la carpeta de donde se cargó `sdd.js`, absoluta y con `/`
- AND la traducción empieza por «Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en Antigravity, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:»
- AND su tabla lleva `sdd-kit:effort-<nivel>` y `general-purpose` a `TypeName: self`; `opus` y `fable`, a `Model: inherit`; `sonnet` y `haiku`, a `Model: flash` si el modelo de la sesión es Gemini y a `Model: inherit` con cualquier otro
- AND acaba con «El effort no se traduce: vale el de la sesión. Si el encargo lanza `node`, dile al subagente que lo ejecute fuera del sandbox (`BypassSandbox: true`).»
- AND sin avisos, `<texto>` empieza por el texto de la CLI
- AND con Node 20.11.0, `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0` va en `<texto>` como último aviso, y sale con 0
- AND con un `cwd` sin `.docs/sdd/`, vacío o ausente, o con una entrada que no es JSON, escribe `{}` y sale con 0, también con Node 20.11.0
- AND con un `cwd` en `D:\code\facturas\src`, sin `.docs/sdd/` propio, escribe `{}`: no sube a buscar el proyecto, como hoy en Claude Code sin `CLAUDE_PROJECT_DIR`
- AND no escribe la marca de la sesión

#### MODIFIED — El hook de sesión responde a Codex con `--harness codex`

- GIVEN el kit 3.2.1 instalado en Codex en `C:\Users\Ana López\.codex\plugins\cache\sdd-kit\sdd-kit\3.2.1`, un proyecto en `D:\code\facturas` con `.docs/sdd/sdd-kit.json` en `3.1.0`, y `CLAUDE_PROJECT_DIR` con la ruta de otro proyecto
- WHEN Codex ejecuta `sdd hook session-start --harness codex` con `{"hook_event_name":"SessionStart","source":"startup","cwd":"D:\\code\\facturas"}` en stdin
- THEN escribe `{"systemMessage":"<avisos>","hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"<texto>"}}`, y sale con 0
- REMOVED AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la orden de ofrecerlas, el texto de la CLI y `using-sdd`
- AND `<texto>` lleva, en este orden, el aviso de migraciones de `D:\code\facturas`, la orden de ofrecerlas, el texto de la CLI, la traducción de los despachos y `using-sdd`
- AND el texto de la CLI es «La CLI del kit se lanza con `node "<raíz>/cli/bin/sdd.js" <verbo>`: donde una skill escriba `${CLAUDE_PLUGIN_ROOT}`, pon `<raíz>`.», con `<raíz>` = `C:/Users/Ana López/.codex/plugins/cache/sdd-kit/sdd-kit/3.2.1`: la carpeta de donde se cargó `sdd.js`, absoluta y con `/`
- AND la traducción empieza por «Los despachos de subagentes de las skills y de los planes están escritos para Claude Code. Al escribir un plan, déjalos así, aunque la plantilla pida «effort: no disponible». Al lanzarlos en Codex, traduce cada uno con esta tabla; manda sobre lo que diga la skill, también si no encuentras el tipo de agente:», y su tabla dice, para `spawn_agent`: `sdd-kit:effort-<nivel>`, sin tipo de agente y con `reasoning_effort: <nivel>`; `general-purpose`, sin tipo de agente; `opus`, `sonnet`, `haiku` y `fable`, sin modelo, porque hereda el de la sesión
- AND sin avisos no lleva `systemMessage`, y `<texto>` empieza por el texto de la CLI
- AND con Node 20.11.0, `sdd-kit necesita Node 22.18 o posterior; tienes 20.11.0` va como último aviso, y sale con 0
- AND con `source` `clear`, `compact`, `fork`, otro valor o ninguno, responde igual que con `startup`
- AND con un `cwd` en `D:\code\facturas\src`, sin `.docs/sdd/` propio, no escribe nada: no sube a buscar el proyecto
- AND con `"source":"resume"`, con un `cwd` sin `.docs/sdd/`, vacío o ausente, o con una entrada que no es JSON, no escribe nada y sale con 0
- AND no escribe la marca de la sesión

### Capacidad: `implementation`

#### ADDED — Fuera de Claude Code, el despacho se traduce

- GIVEN un plan cuya Task 1 declara `sdd-kit:effort-medium` + `sonnet` y pide escribir `notes/bookings.md`, y una sesión recién arrancada con el kit instalado
- WHEN el hilo despacha su subagente
- THEN en Codex, `spawn_agent` lleva `reasoning_effort: medium`, sin tipo de agente y sin modelo
- AND en `agy`, `invoke_subagent` lleva `TypeName: self`, con `Model: flash` si el modelo de la sesión es Gemini y `Model: inherit` con cualquier otro
- AND el hilo no dice «effort: no disponible en este harness» ni registra un ruling por el tipo que falta
- AND el fichero `notes/bookings.md` lo escribe el subagente, no el hilo
- AND en Claude Code el contexto de arranque no lleva la traducción, y el despacho sigue con `sdd-kit:effort-medium` y `sonnet`

#### MODIFIED — Sin el tipo de effort, se dice antes del primer despacho

- REMOVED GIVEN una sesión cuyos tipos de agente no incluyen el `sdd-kit:effort-<nivel>` que toca
- GIVEN una sesión que no es de Codex ni de `agy`, cuyos tipos de agente no incluyen el `sdd-kit:effort-<nivel>` que toca
- WHEN el hilo va a hacer el primer despacho de la feature (implementador en SDD, revisor final en Native)
- THEN antes de despachar dice que el tipo falta, despacha con el `model` y la frase de respaldo «effort: no disponible en este harness, hereda el de la sesión», y lo registra como ruling

#### MODIFIED — Sin effort en el harness, el plan lo dice

- REMOVED GIVEN un harness que no expone el effort al despachar (kit instalado sin sus agentes, u otro harness)
- GIVEN un harness que no expone el effort al despachar (kit instalado sin sus agentes, u otro harness que no sea Codex ni `agy`)
- WHEN se escribe el campo `Modelo` de una task
- THEN dice «effort: no disponible en este harness, hereda el de la sesión» en vez de un nivel de effort

#### ADDED — Un plan escrito en Codex o en `agy` lleva los despachos de Claude Code

- GIVEN una sesión de Codex o de `agy` con el kit instalado
- WHEN se escribe el campo `Modelo` de una task para Sonnet con effort medium
- THEN lleva `sdd-kit:effort-medium` + `sonnet`, sin «effort: no disponible en este harness»

## Previsión de coste

Ninguna skill se edita. Los sujetos gastan cuota de las cuentas del dev-lead, sin dólares medidos.

| Tanda | Sujetos | Coste |
| --- | --- | --- |
| Hechos | 1 en Codex · 1 en `agy` con Opus 5.5 | Codex, como mucho 7 puntos de la cuota de 30 días · `agy`, 15 puntos de la semanal de Claude |
| Con el código definitivo | 1 en Codex · 1 en `agy` con Gemini | Codex, unos 7 puntos · Gemini, sin medir, con la cuota al 100 % |
| Repetición, si uno falla | 1 por herramienta | lo mismo, una vez; si vuelve a fallar, decide el dev-lead |

Cada sesión tarda de 1 a 4 minutos; con la repetición, unos 15 en total.

| Lo que el agente sigue | Con qué se mide |
| --- | --- |
| `effort-*`, `opus` y `sonnet` en Codex | hecho, y otra vez con el código definitivo |
| `effort-*`, `opus` y `sonnet` en `agy` con Claude | hecho con la copia de prueba |
| `effort-*`, `opus` y `sonnet` en `agy` con Gemini | la sesión final |
| «manda sobre lo que diga la skill» | las mismas sesiones: cargan `sdd-parallel-agents`, que pide despachar con el `model` |
| `haiku`, `fable` y `general-purpose` | sin medir: el kit casi no los usa, y su fila es la misma regla |
| Los planes nuevos llevan los nombres de Claude Code | sin medir: escribir un plan cuesta una sesión larga |
| `node` fuera del sandbox | sin medir aquí: la research de la 0454 (§2.1) ya vio que dentro no arranca |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-28 | aprobada (opción «Apruebo») |
