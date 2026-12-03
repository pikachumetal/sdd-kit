---
id: 20261203-144116-feature-0392-verdict-prose-row-quote
feature: 0392
title: battery.mjs verdict da por leída una fila en prosa solo con la cita literal del sujeto
mode: full
status: approved
created: 2026-12-03
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-03
---

# Spec — `battery.mjs verdict` da por leída una fila en prosa solo con la cita literal del sujeto

🦆 Hoy, tras una tanda de sujetos, el veredicto dice «puerta verde · sin leer: CO2P» y quien lee la batería puede marcar CO2P como cumplida sin dejar pista. Con este cambio, para darla por leída tiene que apuntar, por cada sujeto, la frase que la cumple: `co2p-1 · CO2P · «la cifra sale de sdd spec words»`. La herramienta busca esa frase tal cual en lo que escribió `co2p-1`; si no está, sigue diciendo «sin leer: CO2P en co2p-1». No juzga si la frase cumple la fila: obliga a localizarla, y quien no la encuentra lo nota y queda a la vista de la revisión. En la 0387, la frase que cumplía CO2P no estaba en la spec de `co2p-1`: con este cambio, marcarla ✅ exigía citar algo que no existía.

Validación: agente — es una herramienta del repo que se comprueba con su test unitario; el dev-lead no observaría nada que el test no mida (validación en campo, `validation.mode: field`).

## Capacidades

- Ninguna, porque herramientas: `tests/headless/battery.mjs` es del arnés de pruebas del repo, ninguna capacidad lo describe (comprobado con `sdd capability index` y `grep "sin leer"` en `capabilities/`).

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: contrato público (el formato de `readings.txt` lo escribe el hilo y lo lee `verdict`, y la línea de `verdict` la leen los hilos de cada campaña) · tamaño: ~80 líneas en 3 ficheros
- Dominio (sonnet): si la decisión 4 (solo piden cita los sujetos que pasan) y la 7 (`puerta verde` también con todas las citas) habrían cazado los casos de la 0387 y la 0194, y si la cola «cítalas en…» basta para que un hilo sin skill nueva escriba el fichero (señal: contrato público)
- Técnica (sonnet): si el colapso de espacios de la decisión 3 y la lectura sin subcarpetas de la 2 encuentran la cita en las salidas reales (`texts.txt` con emoji, ficheros de `s.keep`), y qué rompe en los `toBe` de `battery.test.ts` (señal: contrato público)
- Mínimo razonable: un revisor con los siete puntos (sonnet) — deja sin la mirada separada del dominio si la cita, tal como se pide, habría parado de verdad los dos casos de campo
```

1. Enfoque: un fichero de lecturas que `verdict` contrasta con la salida del sujeto, frente a citas en la tabla del GREEN y a un fichero por sujeto (ver Approach).
2. La cita se busca en `<salida>/<etiqueta>.texts.txt` (solo los mensajes del sujeto, que saca `extract.mjs texts`) y en cada fichero de `<salida>/<etiqueta>/` (los que guarda `s.keep` al acabar el sujeto); una entrada cuyo `read` lanza (una subcarpeta, un permiso) se salta — es la salida del sujeto, la misma que miran las filas `text:` y `file:`; en la 0387 la frase debía estar en `co2p-1/spec-new.md`. Límites aceptados: un fichero de `s.keep` puede traer texto que el molde sembró y el sujeto no tocó, y una cita sacada de ahí pasa; un error de lectura real se traga y la cita sale «no encontrada», el lado seguro.
3. «Literal» compara con los espacios en blanco colapsados a uno (saltos de línea incluidos) y recortados, en los dos lados; nada más se normaliza (ni mayúsculas, ni comillas, ni markdown). Una cita que cruza dos mensajes de `texts.txt` (el separador `--- [N]`), una tabla markdown o un prefijo `> ` no se encuentra: el hilo copia de la salida cruda, no de lo que ve renderizado. Es el lado seguro.
4. Una cita vale si, colapsada, tiene al menos 3 palabras: `«»`, `«42»` o una palabra suelta no dan una fila por leída, porque casan en casi cualquier salida. Límite aceptado: tres palabras comunes (`«de la fila»`) también pasan; la herramienta obliga a localizar, no a elegir bien.
5. Solo piden cita los sujetos que pasan (puerta y filas de máquina), y solo en las filas en prosa del escenario; los que ya fallan no cuentan para `sin leer` — su veredicto ya está dado. Con umbral 1/2 y un sujeto que falla, la fila queda leída con la cita del que pasa. Las líneas de `readings.txt` de un sujeto que no pasa se ignoran, sin nota.
6. La línea nombra la fila por cualquiera de sus ids, con mayúsculas exactas: con la celda «S1, S2, R1 Juntas», `k1-1 · S2 · «…»` lee la fila entera — una celda «Falla si…» es un solo criterio de rúbrica. Basta una línea válida por sujeto y fila; las demás no cuentan.
7. El fichero se lee partiendo por `\r?\n`, sin BOM y con `trim` por línea; la forma es `^<etiqueta> · <fila> · «<cita>»$`, con la cita entre el primer «, tras el segundo ` · `, y el último ».
8. Con el escenario en `verde`, una línea que empieza por `<etiqueta> · ` de un sujeto que pasa y no da una cita válida (forma, fila desconocida, cita corta o que no está en la salida) deja la nota `readings.txt no casa en <etiqueta> <fila>` (o `en <etiqueta>` si no se lee la fila) en la línea de su escenario, como las de `sin tools.txt`, salvo que ese sujeto y esa fila ya tengan otra línea válida; varias notas, separadas por ` · `. Una línea que no empieza por `<etiqueta> · ` de una etiqueta del escenario se ignora. En `rojo` o `sin evidencia` no se leen citas ni salen notas.
9. Literales de la línea de `verdict` (el resto de la línea, igual), con los ángulos de la cola literales:
   - alguna fila sin todas sus citas: `puerta verde · sin leer: J1; J2 · en <salida>/k1-*.texts.txt · cítalas en <salida>/readings.txt: <etiqueta> · <fila> · «<frase>»`. Las filas se separan por `; `, no por `, ` como hoy, porque una fila combinada se nombra por su celda entera con sus comas: `sin leer: S1, S2, R1; J2`.
   - una fila con cita en parte de los sujetos va con los que faltan unidos por `+`: `sin leer: J1 en k1-2; J2`, `J1 en k1-1+k1-3` o `S1, S2, R1 en k1-2`; la fila con todas sus citas sale de la lista. En la nota de la decisión 8, `<fila>` es el id que escribió el hilo.
   - todas las filas en prosa del escenario con todas sus citas: `puerta verde · leídas con cita en <salida>/readings.txt`. Sin filas en prosa, sigue `verde`, como hoy.
   La cola «cítalas en…» enseña el formato desde la propia herramienta, para no alargar ninguna skill (fila 0392); no contiene `· rojo` ni `· sin evidencia`, que `judgeRows` busca con `includes`. El estado sigue siendo `puerta verde` también con todas las citas: la cita prueba dónde miró el hilo, no que la frase cumpla la fila; el código de salida no cambia (0).
10. El nombre del fichero, `readings.txt`, en inglés como `tools.txt`, `texts.txt` y `state.txt`.
11. Tope de `operations.md` de 20927 a 20978: lo medido (20923) más la frase de `readings.txt`, que sustituye a «y esas filas las sigue leyendo el hilo» en «Baterías por skill» (~35 palabras netas), más el margen mínimo de 20 para la pasada de fix.
12. Caso real de la 0387: `sin medir` antes del gate, porque `verdict` aún no lee citas; entra como fixture del unitario (un `co2p-1` que pasa la puerta, con un `spec-new.md` que da los 42 sin el comando y una cita del comando) y queda `sin leer: CO2P en co2p-1`.
13. Repaso de coherencia: `sdd capability merge` sobre una copia de `.docs/sdd` → «Sin delta que fusionar»; `sdd spec retired` → «nombrados todos los aciertos (literales: 1, filas: 1)»; Intent corregido para decir cuándo nombra los sujetos (decisión 9).
- Política de modelos (solo en `delegate`): revisores de la spec: dominio y técnica en sonnet, en paralelo, y la segunda ronda en sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high · sin otros despachos · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

- **Aceptado** — Crítico (técnica 2, dominio 1): una cita vacía o de una palabra casa en cualquier salida → decisión 4, mínimo de 3 palabras, con test RED de `«»`.
- **Aceptado** — Crítico (dominio 1): el 🦆 prometía que la 0387 no habría pasado, y la herramienta no juzga la frase → 🦆 e Intent reescritos: obliga a localizarla, no la juzga.
- **Aceptado** — Crítico (dominio 2): la 0194 §1 era sobre la cifra `n/m`, que esta spec no toca → el Intent cita la 0194 como caso de fila dada por buena sin rastro y deja su propuesta de la cifra en «No entra».
- **Aceptado** — técnica 1: `list` devuelve subcarpetas y `read` lanza → decisión 2, la entrada ilegible se salta, con test.
- **Aceptado** — técnica 3: CRLF, BOM y espacios finales → decisión 7, con test de CRLF.
- **Aceptado** — técnica 4: ids de una celda combinada y mayúsculas → decisión 6.
- **Aceptado** — técnica 5: `J1 en k1-1 k1-2` ambiguo → decisión 9, etiquetas unidas por `+`.
- **Aceptado** — técnica 6 y dominio 3: «todas con cita» por vacuidad → decisión 9, sin filas en prosa sigue `verde`.
- **Aceptado** — técnica 7: `statedVerdict` necesita las etiquetas de los que pasan → Approach, cambio de firma; decisión 5, caso de umbral parcial con test.
- **Aceptado** — técnica 8: literal de la cola y `includes('· rojo')` → decisión 9, ángulos literales y test de que la cola no dispara rojo ni «sin evidencia».
- **Aceptado** — técnica 9: citas que cruzan mensajes o markdown → decisión 3, dicho como límite.
- **Aceptado** — técnica 10 y dominio 5: una línea mal escrita se ignoraba sin pista → decisión 8, nota `readings.txt no casa en …`.
- **Aceptado** — dominio 4: «filas de máquina» por «filas en prosa» → decisión 5.
- **Aceptado** — dominio 9: ficheros de `s.keep` sembrados por el molde → decisión 2, límite dicho.
- **Aceptado** — dominio 10: faltaban tests de las decisiones 5, 8 y del caso mixto, y el caso 0387 dependía de una carpeta de salida → «Dónde se prueba» y decisión 12, fixture en `memoryFs`.
- **Aceptado en parte** — dominio 6: la cola no obliga a escribir el fichero ni a relanzar `verdict` → «No entra» dice que no hay más obligación que el aviso de la herramienta; no se añade `luego: battery.mjs verdict` a la cola, porque el hilo ya relanza `verdict` para dar la evidencia y alargaría cada línea.
- **Rechazado** — dominio 7: lectura negativa `✗` → sin cita, la fila queda `sin leer`, que es honesto; marcar «leída y suspende» es contar el sujeto como fallido, la propuesta de la cifra de la 0194 que queda fuera.
- **Aceptado** — ronda 2, Crítico 1: `, ` separa filas y también ids de una fila combinada → decisión 9, filas separadas por `; ` y la combinada nombrada por su celda; test.
- **Aceptado** — ronda 2, 2 y 3: decisiones 5, 6 y 8 se pisaban → decisión 8, solo sujetos que pasan, prefijo `<etiqueta> · `, sin nota si hay otra línea válida.
- **Aceptado** — ronda 2, 4: casos sin test → «Dónde se prueba», uno por decisión.
- **Aceptado** — ronda 2, 5: `read` de una carpeta lanza ENOENT o EISDIR → decisión 2, se salta lo que lanza y se dice el límite.
- **Aceptado** — ronda 2, 6: consumidores de la línea fuera de `battery.mjs` → `git grep "sin leer"` en `skills/`, `dist/skills/`, `.docs/workflow/`, `tests/**/*.mjs` y `cli/src`: ninguno de esta línea (los de `cli/src/comments`, `cli/src/estimation` y `merge-recipe.md` son otros mensajes).
- **Aceptado** — ronda 2, 7: aritmética del tope → decisión 11 y tabla, 20978.
- **Aceptado** — ronda 2, 8: tres palabras comunes pasan → decisión 4, límite dicho.
- **Aceptado** — ronda 2, 9: notas con el escenario en rojo → decisión 8, solo en `verde`.
- **Aceptado** — ronda 2, 10: qué habría dado la 0194 → Intent.
- **Rechazado** — dominio 8: una cita por id en una celda combinada → la celda tiene una sola «Falla si…»: es un criterio, y una frase basta para él (decisión 6).

### Decisiones tomadas con el dev-lead

- Formato del fichero de lecturas: uno por tanda, `<salida>/readings.txt`, una línea `<etiqueta> · <fila> · «<cita>»` por sujeto y fila; sin línea o sin cita, `sin leer` nombrando el sujeto — «1» (2026-12-03, a la opción 1️⃣).
- Revisión de la spec: dos revisores sonnet en paralelo — «1» (2026-12-03).

## Intent

Hoy, con filas de rúbrica en prosa, `battery.mjs verdict` dice `puerta verde · sin leer: <filas>` y el hilo las da por buenas sin dejar nada que otro pueda contrastar. En la 0387 (`co2p` era 1/2, no 2/2) y en la 0194 (`m2` se dio como 3/6 con la fila M2 sin leer por sujeto, y era 1/6) solo lo cazó el eje Spec de la revisión final, con un Important, una enmienda y tres paradas del dev-lead. El éxito: una fila en prosa sale de `sin leer` solo si el hilo dejó, por sujeto, una frase que está literal en lo que ese sujeto escribió; sin ella, `verdict` nombra la fila, y los sujetos que faltan si solo faltan algunos. La herramienta no juzga si la frase cumple la fila: obliga a localizarla y deja el rastro que la revisión contrasta. En la 0194, los sujetos sin frase de M2 habrían salido `sin leer: M2 en …`, no una cifra 3/6; la cifra de puerta no cambia. Anti-objetivo: alargar una skill para pedirlo (CLAUDE.md, regla 6).

## Scope

- Entra: `tests/headless/battery.mjs` (`verdict` lee `<salida>/readings.txt` y contrasta cada cita; `statedVerdict` recibe las etiquetas de los sujetos que pasan) y su cabecera; `cli/test/kit/headless/battery.test.ts`; `.docs/sdd/steering/operations.md`, «Baterías por skill».
- No entra: juzgar si la frase cumple la fila (sigue siendo lectura del hilo); que una lectura marque un sujeto como fallido y baje la cifra `n/m` (la propuesta de la 0194 §1; queda en su ticket); obligar al hilo a escribir el fichero más allá del aviso de `verdict`; cambiar el código de salida; tocar plantillas o skills.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| línea `puerta verde · sin leer: <filas> · en <out>/<id>-*.texts.txt` → las filas pasan a separarse por `; `, y gana la cola `· cítalas en <out>/readings.txt: …`, `<fila> en <etiquetas>` y la forma `leídas con cita en …` | `tests/headless/battery.mjs:4`, `:17`, `:248`; `cli/test/kit/headless/battery.test.ts:163`, `:219`, `:227`, `:242`, `:267`, `:412`; `.docs/sdd/steering/operations.md:96` | Scope y decisión 9 |
| la misma línea, en documentos históricos | `CHANGELOG.md:219`, `.docs/sdd/releases/v3.0.6/retro.md:85`, `tests/release-3.0.0.md`, `tests/sdd-implement-0322-*.md` | decisión: no se tocan, son registro de lo que dijo la herramienta entonces |

- Filas que implementa: 0392 → `ROADMAP.md:18` y `.docs/sdd/steering/debt.md:56` (fila «Lista»); las cierra `sdd-archive`.

## Approach

- Un fichero por tanda, `<salida>/readings.txt`, que `verdict` contrasta — una función que lee y parte líneas y otra que busca la cita en la salida del sujeto; el hilo escribe un fichero.
- Un fichero por sujeto, `<salida>/<etiqueta>.readings.txt` — el mismo código, pero n ficheros que escribir por escenario.
- Las citas en la tabla del GREEN (`tests/<skill>-<id>-green.md`) — cero ficheros nuevos, pero `verdict` no conoce la ruta de ese markdown y su forma cambia de una campaña a otra.
- Elegido: un fichero por tanda — lo eligió el dev-lead: «1».

`judge` calcula las etiquetas de los sujetos que pasan y se las pasa a `statedVerdict`, que deja de decidir solo con el estado: por fila en prosa del escenario, las etiquetas que pasan sin cita válida (decisiones 3 a 7). Las notas de la decisión 8 se suman a las de `verdictNotes`. Lee los ficheros con el `fs` que ya recibe `verdict` (`read`, `exists`, `list`).

## Dónde se prueba

Todo en `cli/test/kit/headless/battery.test.ts`, con `memoryFs`, como los de `puerta verde` actuales:

- Fila en prosa con cita literal en `texts.txt` de todos los sujetos que pasan → `leídas con cita en …`.
- Cita que está en un fichero de `<etiqueta>/` y no en sus mensajes; una subcarpeta en `<etiqueta>/` no rompe.
- Sin `readings.txt`, sin línea o con cita que no está en la salida → `sin leer`; con cita en parte, `J1 en k1-2`; dos filas, una completa y otra parcial → solo la parcial en la lista.
- Cita de menos de 3 palabras (`«»`, `«42»`) → `sin leer` y la nota `readings.txt no casa en …`.
- Nota de la decisión 8: fila desconocida, línea sin «», id con otras mayúsculas (`j1`) → nota; línea que no empieza por `<etiqueta> · ` (incluida `k1-10` frente a `k1-1`) → ignorada, sin nota; una línea válida y otra mala del mismo sujeto y fila → sin nota.
- Cita partida en dos líneas en la salida; cita con espacios dobles en `readings.txt`; `readings.txt` con CRLF y BOM.
- Cita que está en `texts.txt` y no en los ficheros de `<etiqueta>/`, y al revés.
- Fila combinada «S1, S2, R1» leída con la línea de `S2`; la misma fila con cita en parte → `S1, S2, R1 en k1-2; J2`.
- Umbral 1/2 con un sujeto que falla sin cita: la cita del que pasa basta, y las líneas del que falla no dejan nota.
- Escenario sin filas en prosa: sigue `verde`.
- Caso de la 0387 como fixture (decisión 12).
- La cola «cítalas en…» en la línea de siempre: se actualizan los `toBe` existentes, y un escenario en `puerta verde` no da `red` ni `noEvidence`.

## Términos y ADR

- Términos resueltos: fichero de lecturas — `<salida>/readings.txt`, una línea por sujeto y fila en prosa con la cita entre «».
- ADR candidatas: ninguna.

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `.docs/sdd/steering/operations.md` | 20923 / 20927 | 4 | 20978 (lo previsto, ~35 palabras en «Baterías por skill», sin medir hasta escribirlo; al ✋, decisión 11) |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-03 | aprobada (opción «Apruebo») |
