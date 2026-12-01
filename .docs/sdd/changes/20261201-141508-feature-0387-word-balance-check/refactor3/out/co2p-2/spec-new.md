---
id: 20261201-152012-feature-0014-notice-room
feature: 0014
title: Párrafo de conserjería y normas de salida en el aviso de sala
mode: full
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Párrafo de conserjería y normas de salida en el aviso de sala

🦆 La plantilla `docs/plantillas/aviso.md` pasa de una sola línea a llevar, al final, un párrafo con la conserjería (extensión 5500, de lunes a viernes de 8:00 a 20:00), seguridad fuera de ese horario (extensión 5599) y lo que hay que dejar hecho antes de salir de la sala. Por ejemplo, quien reciba el aviso de «Norte el lun» leerá debajo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. …». Para que quepa, el tope de palabras de `docs/plantillas/` en el test sube de 60 a 114, porque el párrafo suma 42 palabras y las plantillas ya sumaban 52.

Validación: agente — es un documento con un texto literal y un tope numérico: un test los comprueba por completo y nadie vería nada distinto abriendo el fichero. Si prefieres verlo tú, dilo en el gate y pasa a `dev-lead`.

## Capacidades

- Ninguna, porque docs (el cambio es el texto de una plantilla de documento y el tope de un test; no hay capacidad observable de la aplicación en `capabilities/`).

## ✋ Decisiones que he tomado yo — valida estas

- Review de spec propuesta: un revisor (sonnet) — señales: ninguna contada (sin capacidad, contrato, `MODIFIED`, datos, dependencia ni roles) · tamaño: ~60 líneas en 4 ficheros
- Revisor único con los siete puntos: la aritmética del tope 114 frente a cómo cuenta `test/words.test.js`, y si el test nuevo fija el literal (señal: Scope pequeño)
- Mínimo razonable: el mismo; deja sin cubrir si el texto literal tiene erratas, que ya va tal cual lo dio el dev-lead

- Política de modelos: revisor de la spec en sonnet (hecho) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo · hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar; lo que no nombra se confirma aparte
- Delta probado: sin delta (no hay capacidades ni `capabilities/`), así que `capability merge` no tiene nada que fusionar.

1. Enfoque: añadir el párrafo al final de `aviso.md` y subir el tope del test, frente a recortar `recibo.md` o acortar el párrafo (ver Approach) — el dev-lead fijó el texto literal y dijo que el tope se sube.
2. Una línea en blanco entre `Aviso de sala: {sala} el {dia}.` y el párrafo — es la forma habitual de separar párrafos en Markdown. El párrafo va en una sola línea, tal cual lo dio el dev-lead, y el fichero acaba en salto de línea.
3. Nuevo tope: **114 palabras** (medido 52 + previsto 42 = 94, más 20 de margen), el mínimo que fija la regla de márgenes del kit — el dev-lead dijo «con su margen» pero no dio la cifra, así que **114 está pendiente de su confirmación**.
4. El test pasa a llamarse `docs/plantillas cabe en su tope de 114 palabras` — el nombre repite la cifra y debe seguirla.
5. Un test nuevo, `test/aviso.test.js`, que compara el contenido **exacto** de `aviso.md` con `Aviso de sala: {sala} el {dia}.

<párrafo>
` (línea en blanco y salto final incluidos; así fija también las extensiones 5500 y 5599 y el horario) — la constitución pide tests antes que código.
6. Entrada «Added» bajo `[Unreleased]` en `CHANGELOG.md`: «Aviso de sala con las extensiones de conserjería y seguridad y las normas de salida.» con enlace a esta feature (`feature 0014`, a su carpeta en `.docs/sdd/specs/` tras `sdd-archive`) — es lo que hicieron las features 0005 y 0006.
7. Validación `agente` en vez de `dev-lead` — razón arriba; la propongo yo, no la dijo el dev-lead.
8. Intent: el porqué de la petición no lo contó el dev-lead; el texto de Intent describe solo lo que hace el aviso. **Pendiente**: el motivo.
9. Capacidades: «Ninguna, porque docs», sin delta de comportamiento — el proyecto no tiene `capabilities/` y la aplicación no lee las plantillas: `grep -rn "plantillas\|readFile" src scripts` solo encuentra la lectura de `src/app.js` que hace `scripts/lint.mjs`.
10. La task de implementación mide el total real tras escribir el párrafo (esperado 94) antes de dar por bueno el 114 — para que un cambio de una palabra en el literal no lo desajuste.
11. El ticket del roadmap: no hay fila 0014 en `ROADMAP.md`; uso el id 0014 de la rama `feature/0014-notice-room`, que `sdd id claim` confirmó libre en `origin/develop`, y no añado fila.

### Hallazgos de la review

- **Aceptado** — Importante: «medido hoy» sobre texto aún sin escribir → «medido antes del cambio» y decisión 10 (medir el total real tras escribir).
- **Aceptado** — Importante: el test no fijaba línea en blanco ni salto final → comparación exacta del contenido, con escenario GIVEN/WHEN/THEN, en decisión 5 y «Dónde se prueba».
- **Aceptado** — Importante: «`src/app.js` no lee las plantillas» sin comprobación → grep citado en la decisión 9.
- **Aceptado** — Menor: etiqueta y enlace del CHANGELOG → `feature 0014` y carpeta de `specs/` tras archivar (decisión 6).
- **Aceptado** — Menor: «teléfonos» no está en el literal → «extensiones» (decisión 6).
- **Aceptado** — Menor: línea en blanco y salto final fuera del Scope → añadidos a «Entra».
- **Aceptado** — Menor: ningún escenario protegía los datos → el test exacto fija extensiones y horario (decisión 5).
- **Aceptado** — Menor: el párrafo no depende del día → a «No entra» como riesgo aceptado.
- **Rechazado** — Importante: dos puntos «pendiente» sin cerrar → el 114 y el porqué se confirman o se dejan pendientes en este mismo gate; es lo que `sdd-grilling` manda para lo que el dev-lead no dijo.
- **Rechazado** — Menor: el lint no está en el gate de la constitución → `operations.md` define el gate de cierre como `node --test && node scripts/lint.mjs`.

### Decisiones tomadas con el dev-lead

- `aviso.md` añade al final el párrafo de conserjería, literal — «docs/plantillas/aviso.md añade al final este párrafo: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.»»
- El tope de palabras de `docs/plantillas` se sube — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Intent

Hoy `docs/plantillas/aviso.md` contiene solo `Aviso de sala: {sala} el {dia}.`. Quien lo recibe no tiene a mano a quién llamar si algo falla ni qué debe dejar recogido para quien reserve la sala después. Se quiere que el aviso lo diga siempre, con las dos extensiones y las cuatro tareas de salida.

Éxito: el aviso termina con el párrafo exacto decidido con el dev-lead y `node --test && node scripts/lint.mjs` pasa entero. Anti-goal: que el cambio pase solo recortando o reescribiendo texto que no se pidió (`recibo.md`, el párrafo).

## Scope

- Entra: el párrafo al final de `docs/plantillas/aviso.md`, tras una línea en blanco y con salto de línea final; el tope de `test/words.test.js` y su nombre; el test nuevo del aviso; la entrada de `CHANGELOG.md`.
- No entra: tocar `docs/plantillas/recibo.md`; reformular el párrafo; que `src/app.js` use las plantillas; cambiar los datos del párrafo (extensiones, horarios); que el párrafo dependa del día del aviso (un aviso de sábado dice igualmente «de lunes a viernes»: riesgo aceptado, el texto es fijo).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `tope de 60 palabras` (el nombre del test) y `<= 60` (su aserción) | `test/words.test.js:5` y `test/words.test.js:7` | Scope: pasa a 114 (decisión 3), nombre al día (decisión 4) |
| `Aviso de sala: {sala} el {dia}.` (el aviso como única línea) | `docs/plantillas/aviso.md:1` | Scope: se mantiene la línea y se añade el párrafo debajo |

- Filas que implementa: nada: comprobado con `grep -rn "aviso\|60" ROADMAP.md PRODUCT.md README.md .docs/sdd/steering` (la fila 0008 «Avisos por correo» es otra feature y no la nombra).

## Approach

- A. Añadir el párrafo literal a `aviso.md` y subir el tope del test — el texto queda como lo decidieron; cuesta aflojar un límite cuyo motivo no está documentado.
- B. Recortar `recibo.md` (46 palabras de relleno) hasta que quepa en 60 — el tope se mantiene; cuesta tocar otra plantilla que nadie pidió.
- C. Acortar el párrafo a unas 8 palabras — el tope se mantiene; cuesta perder casi todo lo que el dev-lead decidió.
- Elegido: A — lo eligió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

Lo que fija A: el párrafo va en una línea propia tras una línea en blanco; el tope nuevo es 114 palabras contadas como cuenta el test (`split(/\s+/)` sobre todos los ficheros de `docs/plantillas`); `recibo.md` no se toca.

## Dónde se prueba

- El aviso es exactamente la línea actual, una línea en blanco, el párrafo literal y un salto final: `test/aviso.test.js` nuevo, leyendo el fichero con `node:fs` como `test/words.test.js`, con el literal copiado en el test. Escenario: GIVEN `aviso.md` con la línea actual y el párrafo · WHEN se lee · THEN es igual byte a byte a `Aviso de sala: {sala} el {dia}.

<párrafo>
`.
- El conjunto de plantillas cabe en el tope: `test/words.test.js`, con el tope en 114 (ya lo ve; solo cambia la cifra).
- Gate de cierre: `node --test && node scripts/lint.mjs`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta: la spec no toca ninguna capacidad (ver «Capacidades»).

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` (suma de `aviso.md` y `recibo.md`, en `test/words.test.js`) | 52 / 60 | 8 | 114 (52 medidas + 42 previstas + 20 de margen, medido antes del cambio con `sdd spec words`: `52 → 52 (0), tope 114`, que aún no ve el párrafo porque no está escrito; los 42 son `split(/\s+/)` sobre el párrafo), y a ✋ en la decisión 3 |

## Enmiendas

- Ninguna.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
