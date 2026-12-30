---
kit_version: 3.3.2
lane: feature
id: 20261229-201354-feature-0490-spec-proven-before-approval
task: 0490
mode: full
date: 2026-12-30
---

# Ticket para el kit — feature 0490: una frase de ayuda que nombra la salida fácil la autoriza

## Contexto

- Carril y modo: feature, modo full, perfil delegate
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-agent-writing, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 y Opus 5.6 (9 despachos)
- Coste en reloj: 1,40 h al cerrar, frente a 2 h estimadas
- Coste en tokens: 51,1 M del hilo y 8,5 M de subagentes, 35,39 $; además, 15,38 $ en 33 sujetos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La previsión de sujetos no contaba con reescribir el texto, y paró al dev-lead tres veces

- **Qué pasó**: la spec preveía 19 sujetos. `pv2` falló con dos textos de la misma frase y hubo que medir un tercero: la previsión subió a 25, a 29 y a 33, con una enmienda y una parada cada vez. El tope de 19 $ no se tocó: se gastaron 15,38 $.
- **Fuente**: «Enmiendas» de la `spec.md` de la 0490 (tres líneas que suben la previsión) y `tests/coherence-pass-0490-green.md`.
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md`, «A forecast of a test campaign».
- **Por qué el kit no lo evitó**: la previsión fija sujetos y dólares, y pasarse de sujetos es un desvío aunque sobre dinero.
- **Coste**: tres paradas del dev-lead, según las «Enmiendas» de la spec.
- **Propuesta**: que la spec apruebe un tope en dólares y que el número de sujetos sea solo la previsión; se para al llegar al tope. Sustituye el recuento por el tope, sin alargar la regla.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec aprobada con 19 sujetos previstos y un tope de 19 $ WHEN una frase falla su escenario y hacen falta cuatro sujetos más, con 13 $ gastados THEN el agente los lanza, lo anota como ruling y no para.

### 2. Una frase que dice qué escribir cuando falta un dato da permiso para que falte

- **Qué pasó**: la ayuda de la plantilla pedía ejecutar la regla de un objetivo de spike. Al añadir «con valores supuestos, además `la medida, sin medir — falta <qué>`», los sujetos que ejecutaban la regla con una orden bajaron de 12 de 12 a 2 de 6: los demás hacían la cuenta de cabeza. Con «una orden corre la regla entre sus umbrales», 4 de 4.
- **Fuente**: `tests/coherence-pass-0490-green.md`, «Tras la revisión final».
- **Dónde en el kit**: `skills/sdd-agent-writing/SKILL.md`, «Leading words», el párrafo de la negación.
- **Por qué el kit no lo evitó**: la skill avisa de que prohibir una conducta la acerca, y no de que nombrar la alternativa también.
- **Coste**: 14 sujetos y 5,50 $ tras la revisión final, contando también el control de `pv1` y `co8`; no todo es de esta frase.
- **Propuesta**: ampliar el ejemplo de la negación con este caso: la acción que se pide va primero, con su verbo, y la excepción solo dice qué falta.
- **Verificada**: sí — medido en la 0490 con `pv2`, 2 de 6 frente a 4 de 4.
- **Criterio de aceptación**: GIVEN una skill que pide ejecutar algo y dice qué poner si no se puede WHEN se lanza su escenario con n = 4 THEN los cuatro sujetos lo ejecutan cuando se puede.

### 3. La orden daba por probada una spec con celdas sin medir, y costó tres rondas

- **Qué pasó**: `sdd spec proven` escribía «todo con su salida» con filas que decían `sin medir`. Se arregló en `771a90c0a`, la re-revisión encontró otra forma, y los sujetos una tercera, en la columna «Qué» (`62e206349`). Quedan sin contar una cuarta columna y un doble espacio.
- **Fuente**: `tasks.md` de la 0490, líneas `Pasada de fix:` y `Re-revisión:`; `git show 62e206349`.
- **Dónde en el kit**: `cli/src/spec/proven.ts`, `provenVerdict`.
- **Por qué el kit no lo evitó**: el recuento validaba la forma de la celda, y el sujeto escribe el motivo donde le cabe.
- **Coste**: un Important que siguió abierto tras la re-revisión y una task de más.
- **Propuesta**: contar sobre la línea entera de la fila, con `/sin\s+medir/i`.
- **Verificada**: sin verificar; lo propone la revisión de `62e206349`.
- **Criterio de aceptación**: GIVEN una fila con `sin  medir` (dos espacios) o con el motivo en una cuarta columna WHEN corre `sdd spec proven` THEN la cuenta en «filas con sin medir».

### 4. La CI depende de una descarga de Codeberg, y su caída dejó el merge sin CI

- **Qué pasó**: el run `52721217638` cayó dos veces, el primero y el relanzado, antes de correr la suite: `curl: (92) HTTP/2 stream 1 was not closed cleanly: CANCEL (err 8)` y `curl: (22) The requested URL returned error: 504` al bajar `mergiraf` en el runner. Se fusionó con las tareas de la CI corridas en local, en verde.
- **Fuente**: `gh run view 52721217638 --log-failed`.
- **Dónde en el kit**: `.github/workflows/ci.yml:30`; no es una skill.
- **Por qué el kit no lo evitó**: `--retry 3` reintenta en segundos, y la caída duró más de ocho minutos.
- **Coste**: dos runs perdidos y unos cuatro minutos de tareas en local. Hasta que Codeberg vuelva, cualquier rama, y también el push del merge a `develop`, cae igual.
- **Propuesta**: guardar el binario con `actions/cache`, con la versión en la clave, y bajarlo solo si falta.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un run anterior que ya bajó `mergiraf` v0.20.0 WHEN Codeberg responde 504 THEN el run siguiente corre la suite.

### 5. La tabla «Lo nuevo, ejecutado» crece con los ejemplos

- **Qué pasó**: una orden que la spec cita como caso de prueba también es una orden nueva y pide su fila. `pv1-1` acabó con 11 filas y `pv1-2` con 18, para una sola expresión.
- **Fuente**: `tests/coherence-pass-0490-green.md`, «Hallazgo».
- **Dónde en el kit**: `cli/src/spec/elements.ts`.
- **Por qué el kit no lo evitó**: es la regla aprobada; el efecto se vio al medirla.
- **Coste**: ninguno en la sesión; alarga lo que lee quien aprueba.
- **Propuesta**: no pedir fila a una orden que ya sale a la izquierda de `→` en la fila de otro elemento.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una spec con una expresión nueva y su fila, con dos órdenes como casos WHEN corre `sdd spec proven` THEN no pide fila para esas dos órdenes.

## Lo que hice por iniciativa propia

- Fijar el listón (5 de 6, después 4 de 4) antes de lanzar cada tanda, y dejarlo en la enmienda. Evitó dar por bueno un 2 de 6.

## Funcionó, no tocar

- Leer cada transcript con la rúbrica en la mano: el resumen automático daba «4/4 · puerta verde» en una tanda donde tres sujetos no ejecutaban nada.
- La revisión del diff del último turno, con Sonnet: cuatro bordes en 80 segundos.

## Menores

- El aviso de `cli/test/kit/subject-output-privacy.test.ts:37` manda pasar `extract.mjs clean`, que no cambia una ruta de usuario inventada por el sujeto; se corrigió a mano.
- `capability check --artifact` no lee varias capacidades en una misma línea «Modificadas», y se ve al cerrar, no en la pasada de coherencia — `skills/sdd-spec-approval/SKILL.md` §1.
- `docs-claims.test.ts` leyó «sdd task start» entre comillas latinas como un verbo inexistente; el fallo sale al fusionar el delta, no al escribir la spec — no localizado.
