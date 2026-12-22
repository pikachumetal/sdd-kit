---
id: 20261222-181721-feature-0454-antigravity-subagents-spike
feature: 0454
title: Spike — los subagentes del kit en Antigravity (agy)
mode: spike
profile: delegate
status: approved
created: 2026-12-22
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-22
---

# Spec — Spike: los subagentes del kit en Antigravity (`agy`)

🦆 El kit reparte trabajo entre ayudantes: a uno le pide pensar poco y a otro, mucho. En Antigravity no sabemos si esos ayudantes arrancan ni con qué modelo corren. Este spike abre `agy`, le pide que lance los tres y lee en el registro de cada uno qué modelo usó. Por ejemplo, si el ayudante de «pensar mucho» corre con el mismo modelo que el de «pensar poco», hoy pedir uno u otro no sirve de nada. Sale un informe con una tabla de equivalencias que no nombra versiones, para no tocarla cada vez que salga un modelo; el kit no cambia.

Validación: agente — la salida es un documento con órdenes y sus salidas, y no cambia nada que use una persona. Con `validation.mode: field`, se verifica con las salidas guardadas en `out/`.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril. Un spike sin delta no la lleva, como la 0426.

1. **Enfoque: A, sesión interactiva con el plugin del kit instalado; frente a B y C (ver Approach).**
2. **No se despacha con ids con versión** (`claude-opus-5-5-high`). Pediste una fórmula sin versión, y Google responde que fijar un id por agente no está admitido: el agente se descarta sin avisar ([issue 1270](https://github.com/google-antigravity/antigravity-cli/issues/1270)). Solo se comprueba con `agy plugin validate`, que no gasta cuota.
3. **Candidatas de traducción**, las dos sin versión: niveles (`opus` → `pro`, `sonnet` → `flash`) y herencia (`model: inherit`, con modelo y effort puestos en la sesión), que es lo que recomienda Google.
4. **«El último Opus» es el último que ofrezca `agy`.** Hoy `agy models` llega a Opus 5.5 y Sonnet 5.5; la 5.6 no está. Se mide si `agy --model opus` se acepta como alias.
5. **El effort de la sesión tiene un coste**: si todos los subagentes lo heredan, `effort-low` y `effort-high` corren igual. Se mide si es así y la recomendación lo dice.
6. **Se añade una medida: si el subagente puede escribir.** Los `effort-*` no declaran `tools`, y el migrador que trae `agy` avisa de que sin ese campo un agente solo recibe herramientas de lectura. Un implementador así no serviría.
7. **`--dangerously-skip-permissions` sigue fuera**, como propone el prompt de arranque. Lo que no se pueda medir sin esa opción queda «no medido», con el motivo.
8. **Permisos que apruebo yo**, uno a uno y nunca con «permitir siempre»: lanzar los `effort-*`, leer el proyecto de prueba y escribir en él un fichero. Lo último amplía lo que te dije en el chat. Cualquier otra petición se deniega y se anota.
9. **Repeticiones**: 3 por agente en la medida principal y 1 en cada variante; una variante que contradiga lo esperado se repite hasta 3. Tope: 15 conversaciones de `agy`; si no bastan, paro y te lo digo.
10. **Tu configuración de `agy`**: el modelo y el effort se ponen con `--model` y `--effort`, que valen para la sesión, no con `/model`, que cambia tu valor por defecto. Al acabar desinstalo el plugin del kit y comparo `settings.json` con su copia previa; si `agy` añade la carpeta de prueba a las de confianza, quito esa línea.
11. **Si Orca no puede con la pantalla de `agy`** tras tres intentos, paro y te paso el guion para que la lleves tú.
12. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos en Claude Code: lo hace esta sesión, en Native · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- La sesión interactiva la lleva el agente con `orca terminal`, y contesta él a las peticiones de permiso — «sí, hazlo tú por Orca» (2026-12-22).
- Se miden más traducciones que `pro` y `flash`, y el resto queda a criterio del agente — «1, en general lo que creas» (2026-12-22).
- La traducción no lleva versión: `opus` y `sonnet` son el último de su familia — «necesitariamos poder usar otra formula... para no tenerte que decir que han actualizado el modelo» (2026-12-22).
- El effort de la sesión es candidato — «el effort quizas tendrias que usar el d ela sesion» (2026-12-22).
- Se mira en internet cómo lo resuelven otros y qué se recomienda — «Sobvre agy miralo en internet como lo hacen otros la forma recomendada etc» (2026-12-22).
- Alcance, exclusiones y criterio de hecho: los del prompt de arranque (2026-12-22).

## Forma spike

- **Pregunta**: ¿se despachan los subagentes del kit en una sesión interactiva de `agy`, con qué modelo y effort corren, y a qué se traducen `opus`, `sonnet` y el effort sin nombrar versiones?
- **Objetivos**:
  - O1 — **Despacho**: `effort-low`, `effort-medium` y `effort-high` arrancan, leen `package.json` y devuelven su campo `name`. Umbral: 3 de 3 cada uno. Se guarda la petición de permiso literal y el modelo de cada transcript.
  - O2 — **Campo `effort`**: con la sesión fija, si el modelo registrado cambia entre los tres agentes. Umbral: se respeta si los tres registran el effort de su fichero en 3 de 3; se ignora si los tres registran el de la sesión.
  - O3 — **Modelo**: qué modelo registra un subagente con `inherit`, `pro` y `flash`, en una sesión Gemini y en una Claude, y si el despacho admite el modelo como parámetro y con qué valores. Incluye si `--effort` pasa al subagente que hereda, si `agy --model opus` y `--model sonnet` se aceptan, y qué dice `agy plugin validate` de un agente con `model: opus`.
  - O4 — **Escritura**: `effort-medium` crea un fichero en el proyecto de prueba. Umbral: 1 de 1; si falla, se repite con `tools` declarado en un agente de prueba.
  - O5 — **Verbos de `sdd`**: salida y código de `sdd session tokens` y `sdd watch subagent` con una sesión de `agy`, tal cual y con `--projects-root` apuntando a sus transcripts, y qué campos de esos transcripts servirían.
  - O6 — **Otros kits**: una tabla de cómo traducen modelo y effort superpowers, impeccable y los publicados que se encuentren, con su enlace, contrastada con lo que dice Google.
  - O7 — **Inventario**: los ficheros de `dist/skills` que nombran `opus`, `sonnet` o un `effort-*`, con lo que tendría que decir cada uno en `agy`.
- **Decisión que desbloquea**: la tabla de equivalencias de la 0457 y si los `effort-*` necesitan una versión propia para `agy`.

## Approach

- A: plugin instalado desde el `dist/` de esta rama y sesión interactiva de `agy` en un terminal de Orca, en un proyecto de prueba del scratchpad. Mide lo que pasa de verdad. Gasta cuota y toca `~/.gemini`, que se deja como estaba.
- B: solo documentación, issues y `agy plugin validate`. No gasta cuota, pero no dice con qué modelo corre cada subagente.
- C: `agy -p`. Es automático, pero la 0426 midió que deniega el despacho en 7 de 7.
- Elegido: A, con B como hipótesis de partida, porque O1 a O4 solo se ven en una sesión interactiva.

El modelo de un subagente se lee del campo `model` de su transcript, no de lo que él diga de sí mismo. Cada medida guarda en `out/` el encargo, la orden de arranque, la versión de `agy` y la salida cruda. `research.md` da una fila por despacho, la recomendación y las filas que salgan.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0454 → `ROADMAP.md` (su estado lo marca el cierre).
- Una pieza entra, otra sale (Art. I): nada entra ni sale de las skills en esta rama.

## Términos y ADR

- Términos resueltos: ninguno.
- ADR candidatas: ninguna en el spike; si la 0457 adopta la tabla, la suya va con ella.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada (opción «Apruebo») |
