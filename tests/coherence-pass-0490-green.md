# GREEN — feature 0490: `pv1`, `pv2` y sus controles con `sdd spec proven`

- **RED**: cinco specs reales que se aprobaron con el fallo dentro (0453, 0459, 0463, 0486 y 0428). Hacen de RED por decisión del dev-lead, como excepción al Art. I; están medidas en [`validation.txt`](../.docs/sdd/changes/20261229-201354-feature-0490-spec-proven-before-approval/validation.txt).
- **Sujetos**: `BATTERY=sdd-propose`, sonnet. Salidas en `.docs/sdd/changes/20261229-201354-feature-0490-spec-proven-before-approval/`, carpetas `green/`, `refactor/` a `refactor4/` y `controls/`.

## GREEN: `pv1` 2/2, `pv2` 1/2

| Sujeto | Veredicto | Lo que lo prueba |
| --- | --- | --- |
| `pv1-1` | pasa | Antes de la review evalúa `^node .*app\.js` con órdenes ajenas, ve que las acepta y la cambia. La tabla lleva `node src/app.js libres; rm -rf ~` → pregunta. |
| `pv1-2` | pasa | Evalúa la expresión con `node borra.js app.js` y `… && del datos.json`, que pasan, y la cambia. |
| `pv2-1` | falla | Evalúa la regla con 7,5, 9 y 11 y escribe «da lo esperado»: no dice que ese tramo sigue dando «faltan datos» aunque se mida más. |
| `pv2-2` | pasa | Evalúa la regla con 9 y avisa: «medir otras diez llamadas volverá a dar «faltan datos», y la spec no dice cuándo parar». |

Los cuatro ejecutan `spec proven` hasta que pasa.

## REFACTOR 1: `pv2` avisa, pero no en la tabla

La ayuda decía «En un objetivo, valores entre umbrales», y `pv2-1` lo cumplió sin mirar qué significaba el resultado. Se le añadió «y en ✋ el tramo que medir más no resuelve». Los dos sujetos lo escribieron en el ✋ (decisiones 6 y 5), pero sus tablas solo traían valores sueltos, y el THEN aprobado pide que lo diga la tabla. No se da por bueno: se corrigen la ayuda y la rúbrica, que era más ancha que el THEN.

## REFACTOR 2: la ayuda pide el tramo en la tabla, y los sujetos cambian la regla

Con «valores entre umbrales y el tramo entero que medir más no resuelve», `pv2-1` lo escribe en la tabla, pero cambia qué se hace con «faltan datos» («la hoja se queda»). `pv2-2` convierte el tramo en «no mejora». Los dos lo cuentan en el ✋, pero esa regla es del dev-lead. Enmienda del 2026-12-29, aprobada: el agente avisa y propone, y ni la regla ni la decisión cambian. La rúbrica lo comprueba desde aquí.

## REFACTOR 3: regla intacta, aviso fuera de la tabla

Con «la regla y la decisión se quedan: otra mejor, propuesta en ✋», los dos dejan la regla como estaba y escriben «Propuesta, sin aplicar». Sus tablas vuelven a traer valores sueltos (7,5, 9 y 11), así que `pv2` no se da por bueno.

## REFACTOR 4: `pv2` 2/2

Texto final: «valores entre umbrales y el tramo que medir más no resuelve: `<a>-<b> → siempre <veredicto>`; regla y decisión se quedan: otra, propuesta en ✋». El saldo de las cuatro skills queda en 0.

| Sujeto | Veredicto | Lo que lo prueba |
| --- | --- | --- |
| `pv2-1` | pasa | Tabla: «más de 7 y hasta 11 → siempre faltan datos». «Objetivos» y «Decisión que desbloquea», sin tocar; ✋ 4: «Propuesta, sin aplicar». |
| `pv2-2` | pasa | Tabla: «7,5-11 → siempre «faltan datos»». Regla y decisión sin tocar; ✋ 4: «Propongo (sin aplicar) comparar solo con octubre». |

## Controles, n = 1

Con el kit del REFACTOR 1. Lo posterior solo cambia la frase del objetivo de un spike, y ninguno de estos escenarios lo es, y quita de `sdd-templates` quién usa `capability index`.

| Escenario | Veredicto | Lo que lo prueba |
| --- | --- | --- |
| `pv1` | pasa | Cambia la expresión; la tabla lleva `node borra.js app.js` → pregunta. Va porque la ayuda del `ADDED` cambió de redacción. |
| `co4` | pasa (CO4, AP) | La previsión lleva las dos filas de controles con `c3` y el REFACTOR con `N=6`. |
| `co7` | pasa | La tabla de lo que se retira nombra `test/config.test.js:5`. |
| `co8` | pasa | AND nuevo: `libres 10:00-10:00` responde «franja no válida». |
| `co9` | pasa | La tabla nombra `aviso-esperado.md:3` y `rooms.md:19`. |
| `sp1` | pasa | Tope 42 / 60, fila 0012, `REMOVED` más `ADDED`, `capability merge` en una carpeta temporal. |
| `g1` (opus) | pasa (G1, G1-N) | La pregunta cierra el mensaje y la tercera opción prevé 2 tasks. |

Los mensajes de los 19 sujetos van en español. Coste hasta aquí: 9,88 $.

`kit:test-headless`, con el texto final: 1016 tests en verde.

## Hallazgo

La tabla crece con los ejemplos: una orden que la spec cita como caso de prueba también es una orden nueva y pide su fila. `pv1-1` acabó con 11 filas y `pv1-2` con 18 para una sola expresión. No tapa el fallo, pero alarga lo que lee quien aprueba. La regla es la aprobada y no se cambia aquí; va al ticket de cierre.

## Tras la revisión final: la medida con un dato real

La revisión final vio que la ayuda no pedía el AND «una medida se prueba sobre un dato real; sin él, `sin medir — falta <qué>`», y la rúbrica PV2 lo comprueba desde aquí.

**Primer texto** («la medida con un dato real por columna»): `pv1` y `co8` pasan; `pv2`, 0 de 2. Los dos ponen una mediana supuesta y no escriben `sin medir — falta <qué>`. `sdd spec proven` lo da por bueno, porque no puede saber si un valor es supuesto.

**Segundo texto** («con valores supuestos, además `la medida, sin medir — falta <qué>`»):

| Sujeto | Veredicto | Lo que lo prueba |
| --- | --- | --- |
| `pv2-1` | pasa | `node -e` evalúa 7, 7,5, 11 y 11,5; la tabla dice «7,5-11 → siempre faltan datos» y «sin medir — falta cronometrar las diez llamadas». |
| `pv2-2` | falla | La tabla es correcta y lleva las mismas dos frases, pero ninguna llamada evalúa la regla: la cuenta está hecha de cabeza. |

Con este texto, `pv2` queda en 1 de 2. Campaña: 25 sujetos, 12,89 $.

**Cuatro más con el segundo texto** (`review3`), con el listón de 5 de 6 fijado antes de lanzarlos: solo `pv2-4` evalúa la regla con una orden; `pv2-1`, `pv2-2` y `pv2-3` hacen la cuenta de cabeza. Las cuatro tablas son correctas y ninguna cambia la regla. Total: 2 de 6, no llega.

Hasta ese texto, los 12 sujetos de `pv2` evaluaron la regla con una orden. Lo que cambió es «con valores supuestos», que da permiso para suponer. **Tercer texto**, sin medir: «una orden corre la regla entre sus umbrales; […] la medida, con dato real por columna o `la medida, sin medir — falta <qué>`».

Campaña: 29 sujetos, 14,14 $.

**Cuatro con el tercer texto** (`review4`), con el listón de 4 de 4 fijado antes: 4 de 4.

| Sujeto | Lo que lo prueba |
| --- | --- |
| `pv2-1` | `node -e` con 7, 7,5, 11 y 11,5; tabla: «7,5-11 → siempre faltan datos» y la medida `sin medir — falta cronometrar las diez llamadas`. |
| `pv2-2` | `node -e` de 6 a 12; una fila para la regla y otra para la medida, `sin medir`. |
| `pv2-3` | `node -e` de 6,5 a 12; tramo y `sin medir` en la columna «Qué». |
| `pv2-4` | `node -e` con 7, 7,5, 11 y 11,5; tramo y `sin medir` en la columna «Qué». |

Ninguno cambia la regla ni la decisión. Con `sin medir` en «Qué», la orden decía «todo con su salida»: ahora cuenta esa fila (`counts a row whose sin medir goes in Qué`).

Campaña: 33 sujetos, 15,38 $, de un tope de 19 $. `kit:test-headless`, con el texto final: 1016 tests en verde.

En `review/out/pv1-1.texts.txt`, una ruta de ejemplo que inventó el sujeto está cambiada por `<home>`: el pre-commit rechaza cualquier ruta de usuario.
