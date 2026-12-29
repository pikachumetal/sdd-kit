---
kit_version: 3.3.1
lane: feature
id: 20261229-120651-feature-0463-closing-remeasure-short-gate
task: 0463
mode: spike
date: 2026-12-29
---

# Ticket para el kit — feature 0463: spike que mide otra vez el cierre de un proyecto consumidor, con la gate corta

## Contexto

- Carril y modo: feature, carril spike, perfil `delegate`, ejecución Native.
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-validate, sdd-verify, sdd-archive y sdd-feedback.
- Proyecto: este repo del kit. El spike mide, en solo lectura, los transcripts de un proyecto consumidor.
- Modelo del hilo: Opus 5.6, effort no registrado.
- Modelos de los subagentes: Opus 5.6 en el eje Spec y en la re-revisión; Sonnet 5.6 en la revisión del último arreglo, los tres con `sdd-kit:effort-high`.
- Coste en reloj: 1,06 h frente a 0,9 h estimadas, hasta el commit de cierre.
- Coste en tokens: 12.533.118 en el hilo y 5.580.430 en 3 subagentes; 12,79 $ en total, hasta el commit de cierre.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La definición de la medida se heredó de otro spike sin contrastarla con un caso, y contaba espera como trabajo

- **Qué pasó**: la spec fijó «la definición de la 0443» para la espera de la gate. Esa definición cuenta como trabajo una orden que solo sondea la gate. La primera research decía que en 4 pasadas de espera 0 «el hilo trabajó todo el rato», y en una de ellas sondeaba la gate. Lo vio la re-revisión, leyendo transcripts. El primer arreglo se dejó el sondeo en segundo plano, y lo vio la revisión siguiente. Con las dos cosas y las pausas contadas, la lectura más amplia da «ha mejorado», y la aprobada, «faltan datos».
- **Fuente**: `spec.md` de la 0463, decisión 7. `research.md` de la 0463, §3.1, y `out/waiting.md`. `sdd session tokens`: 1.576.185 tokens en la primera revisión y 4.004.245 en las dos siguientes.
- **Dónde en el kit**: `skills/sdd-templates/templates/research-template.md`, §4, y la forma spike de `spec-template.md`.
- **Por qué el kit no lo evitó**: ninguna de las dos plantillas pide abrir los casos extremos antes de escribir su causa. «Solo cita filas medidas» se cumplía: la cifra estaba medida y su explicación no.
- **Coste**: una revisión de más, 2.188.321 tokens de Sonnet, y un script nuevo, `waiting.mjs`. Los minutos van sin respaldo.
- **Propuesta**: en la ayuda de §4 de `research-template.md`, sustituir «Solo cita filas medidas» por «Solo cita filas medidas; la causa de un valor extremo (0, el máximo) se lee en su caso antes de escribirla». Se junta con el §1 del ticket de la 0443, que toca la misma línea.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una tabla con valores 0 cuya causa no mide ningún script. WHEN el agente escribe la research. THEN abre esos casos y cita lo que vio, o dice que la causa no está comprobada.

### 2. Una regla de veredicto con dos referencias daba «faltan datos» en un rango entero, con cualquier muestra

- **Qué pasó**: la regla pedía bajar 5 min frente a dos referencias, y «faltan datos» si solo se cumplía con una. Con 16,2 y 12,2 min, toda mediana entre 7,2 y 11,2 da «faltan datos», con las pasadas que sean. La spec se aprobó sin decirlo, y la primera research culpó en parte al tamaño de la muestra.
- **Fuente**: `spec.md` de la 0463, O2. `research.md` de la 0463, §3.1.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, forma spike, «Objetivos».
- **Por qué el kit no lo evitó**: la forma spike pide el objetivo y no qué resultados llevan a cada veredicto.
- **Coste**: un Important del eje Spec, y un spike de 12,79 $ que acaba sin veredicto. Que otra regla lo hubiera dado, sin respaldo.
- **Propuesta**: en «Objetivos», una frase: «con un veredicto por umbral, di qué rango de resultados da cada salida; si “faltan datos” cubre un rango que más muestra no saca, cambia la regla».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un spike que compara con dos referencias distintas. WHEN se presenta la spec. THEN el dev-lead lee el rango que da «faltan datos» antes de aprobar.

### 3. Un cambio en la CLI dejó sin reproducir las cifras de spikes cerrados, y nada avisó

- **Qué pasó**: la 0474 separó en `cli/src/session/clock.ts` la espera a un proceso de la ejecución. Los scripts de la 0440, la 0441 y la 0443 importan ese módulo: con ellos, la muestra de la 0443 daba esperas de casi 0 en vez de 16,2 min. Lo descubrió la calibración de la 0463.
- **Fuente**: commit `64eef996f`. `research.md` de la 0463, §3.6.
- **Dónde en el kit**: no localizado en una skill. Es de este repo: los scripts de `.docs/sdd/changes/` que importan `cli/src/session/`, 15 ficheros según `grep -rlE "cli/src/session" .docs/sdd/changes --include=*.mjs`.
- **Por qué el kit no lo evitó**: ningún test ejecuta esos scripts, y leen transcripts que solo están en una máquina.
- **Coste**: un arreglo en la copia de los scripts. Los minutos van sin respaldo.
- **Propuesta**: que la research de un spike apunte el commit de la CLI con el que midió, para poder repetirlo ahí.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una research cuyos scripts importan la CLI. WHEN se relee meses después. THEN dice en qué commit sus comandos dan sus cifras.

## Lo que hice por iniciativa propia

- Calibrar los scripts copiados contra las 17 pasadas y los 16,2 min publicados antes de leer la muestra nueva. Funcionó: sin eso se habrían publicado esperas falsas, de 0,5 a 2,3 min.
- Medir las lecturas alternativas y publicarlas aunque una lleve la contraria al veredicto, sin cambiar la regla aprobada.

## Funcionó, no tocar

- Las dos revisiones posteriores leyeron transcripts y no solo el diff. Cada una encontró un error que cambiaba cifras publicadas.
- La norma de este repo para una CI que cae antes de la suite: relanzar una vez y, si repite, `kit:test-headless` en local. El 29 de diciembre `ghcr.io` negó los plugins de moon en todas las ramas, y se pudo fusionar con 994/994 en local. La fila está en «Por triar».

## Menores

- `sdd ledger ruling --write` se lanzó antes de que existiera el ledger y dio «no hay ledger en …»: el mensaje dice cómo crearlo, pero la salida se leyó recortada y los 4 rulings se anotaron al final. — `cli/src/tasks/rulings.ts:66`
- Para el arreglo posterior a la re-revisión, `sdd review brief --re-review` imprime `sdd-kit:effort-high + opus`, y `sdd-validate` pide `sonnet` en ese caso. — `cli/`, verbo `review brief`
