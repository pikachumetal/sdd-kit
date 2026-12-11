---
kit_version: 3.1.0
lane: patch
id: 20261210-160023-patch-0414-fix-pass-word-balance
task: 0414
mode:
date: 2026-12-10
---

# Ticket para el kit — patch 0414: la pasada de fix mide los topes de palabras con `sdd spec words` antes de su commit

## Contexto

- Carril y modo: patch (petición cerrada), perfil `delegate`, validación en campo
- Skills del kit usadas: using-sdd, sdd-propose, sdd-implement, sdd-validate, sdd-archive, sdd-feedback
- Proyecto: el propio kit (plugin de Claude Code, CLI TypeScript con Vitest, baterías de sujetos headless); una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: sonnet con `sdd-kit:effort-medium` (el revisor del patch); sujetos sonnet
- Coste en reloj: 0,34 h de esfuerzo frente a 0,83 h estimadas (−59 %)
- Coste en tokens: sesión 3,44 $ (hilo 3,16 $ y subagentes 0,27 $) más 2,09 $ en 4 sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El RED de un patch cuyo caso de campo es una sesión larga sale limpio, y eso para al dev-lead a mitad del patch

- **Qué pasó**: el escenario `c11` (pasada de fix que pasaría `README.md` del tope de 37 palabras) dio un RED 0/2 por la letra, sin `sdd spec words`. En el fondo salió limpio: los dos sujetos midieron con `wc -w` y recortaron hasta 37/37. Los dos casos de campo eran sesiones largas con el tope en una carpeta de skill. Con un RED limpio, la regla de este repo («Un baseline que no falla es evidencia válida de que la guidance sobra») obliga a parar y pedir al dev-lead si la regla queda como control o se recorta. Paré con tres opciones y eligió la 1 (control). Es el mismo camino que el patch 0418: RED limpio 2/2, parada, «opción 1».
- **Fuente**: `.docs/sdd/changes/20261210-151037-patch-0414-fix-pass-word-balance/patch.md` §4, fila 1, y `red/out/readings.txt`; `.docs/sdd/changes/20261210-131608-patch-0418-save-gate-output-before-filtering/patch.md` §4, fila 1 («No reproduce los casos de campo… como acordó el dev-lead al elegir la opción 1»); `sdd session tokens` → `Esperas y huecos: 15:18Z 17 min`.
- **Dónde en el kit**: `skills/sdd-implement/references/patch-flow.md`, paso 1, «Closed request variant» («The test of the requested behavior goes RED before the change»), junto a `.docs/sdd/steering/operations.md`, «Un baseline que no falla…» y «Un baseline limpio no reproduce los fallos de sesiones largas».
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué al estimar. `operations.md` ya avisa de que un sujeto recién arrancado no reproduce una sesión larga, pero ni la pregunta de carril ni la apertura del patch preguntan antes qué hacer si el RED sale limpio. La pregunta llega a mitad del patch, cuando el fix ya está escrito.
- **Coste**: una parada del dev-lead; 17 min de espera medidos (incluyen la tanda RED, que corría en segundo plano) y un RED de 1,18 $ cuyo resultado era previsible. Dos casos: los patches 0418 y 0414.
- **Propuesta**: en un patch del kit cuyos casos de campo son sesiones largas, la apertura del patch (`patch.md` §2) deja escrita la salida para un RED limpio («regla como control, apoyada en los tickets»), y la pregunta de carril la ofrece como opción. Así el RED limpio no es una parada. Sustituye texto en la variante de petición cerrada de `patch-flow.md`; no añade un paso.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un patch de petición cerrada cuyos dos tickets son sesiones largas, y un RED con un sujeto recién arrancado que sale limpio, WHEN el hilo lee el RED, THEN sigue al GREEN con la decisión ya escrita en `patch.md` §2, sin parar al dev-lead.

## Lo que hice por iniciativa propia

- Fijé el molde de `c11` con `s.leave` sobre la salida real de `sdd spec words` (`README.md: 10 → 32 (+22), tope 37`). Así la pasada en seco comprueba que el tope y el recuento del molde son los que la rúbrica supone. Funcionó a la primera.
- Para que el saldo de palabras no subiera, medí las palabras de la referencia que tocaba antes y después de cada edición con un script de una línea (`split(/\s+/)`, el mismo recuento que `countWords`). Queda en 1019 → 1018.

## Funcionó, no tocar

- El revisor único del patch (sonnet, effort medium) cazó que la fila de procedencia daba el RED por limpio sin `red/out/readings.txt`; con las lecturas escritas, la letra de `C11` resultó 0/2 y la fila se corrigió.
- `sdd merge --sync` integró el patch 0419, fusionado mientras tanto en la base, sin conflicto, y la gate repetida sobre el merge dio verde.

## Menores

- El commit de cierre lo paró `kit:roadmap` con «la 0414 está ✅: va en Now»: la fila estaba en Next. `records.md` dice que la fila del cambio «only changes its «Estado» cell», y a la vez que lo hecho va en Now. Mi `roadmap check` anterior pasaba por `tail -1` y escondió el error. — `skills/sdd-archive/references/records.md`, «Roadmap»
- El primer `sdd merge --push` falló con «el índice … lo tiene bloqueado otro proceso git (index.lock) tras 4 intentos»; relanzado, fusionó. — no localizado (otra sesión en el checkout de `develop`)
