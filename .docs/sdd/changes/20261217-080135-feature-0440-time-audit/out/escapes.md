# Escapes — lo que la revisión no vio

Origen: `reviews.mjs`. Candidatos: un patch fusionado en `dev` ≤ 7 días después de la feature que cita su id en `patch.md` o comparte un fichero de código de su diff (sin `.docs/`, `*.md`, manifiestos ni lockfiles), y cada validación del dev-lead (§4.3 del walkthrough) con un fallo u observación. El «Veredicto» lo escribo a mano tras leer el síntoma y la causa en `patch.md`, o el texto de la validación: `escape (spec)`, `escape (revisión final)` o `no — <motivo>`. Sin títulos ni citas: llevan nombres de clientes y personas, y este repo es público.

| Feature | Patch o validación | Días | Por qué es candidato | Veredicto |
| --- | --- | --- | --- | --- |
| 0389 | 0929 | 0,0 | comparte 2 fichero(s) de código | no — otro flujo («Pegar vínculo»), salió en la validación de la 0892 |
| 0389 | 0958 | 0,0 | comparte 1 fichero(s) de código | no — sondeo de comentarios anterior, medido en PRO |
| 0389 | 0957 | 0,1 | cita la feature; comparte 4 fichero(s) de código | no — sondeo de presencia con «Apartados», no el botón derecho |
| 0946 | 0962 | 0,0 | cita la feature | no — el reintento sin recoger es de la 0948; la 0946 solo lo destapó |
| 0955 | 0978 | 5,0 | cita la feature | no — arreglo que propuso el propio spike |
| 0942 | 0982 | 0,8 | comparte 1 fichero(s) de código | no — el doble pegado es de la 0856 |
| 0945 | 0987 | 0,1 | cita la feature; comparte 8 fichero(s) de código | no — relectura concurrente tras publicar el origen, fuera del Scope de la 0945 |
| 0949 | 0998 | 0,2 | cita la feature; comparte 13 fichero(s) de código | escape (spec) — reimportar documentos importados antes de la 0949 no estaba en la spec |
| 0952 | 1006 | 0,4 | cita la feature | no — caché de conversiones del Document Server |
| 0949 | 1011 | 4,9 | comparte 1 fichero(s) de código | no — formato «General» del oculto, otro comportamiento |
| 1007 | 1014 | 0,0 | cita la feature; comparte 2 fichero(s) de código | no — registro pedido por el dev-lead |
| 0994 | 1015 | 4,7 | comparte 1 fichero(s) de código | no — duplicar diapositiva, fuera del Scope |
| 0945 | 0834 | 5,1 | comparte 8 fichero(s) de código | no — texto en la caché externa (0590) |
| 0943 | 1020 | 5,7 | cita la feature | no — test con CRLF en Windows, de la 0929 |
| 0921 | 1027 | 4,3 | cita la feature | escape (revisión final) — la sonda de la 0921 hashea columnas que cambian sin cambiar nada |
| 1019 | 1018 | 0,1 | cita la feature | no — memoria compartida de PostgreSQL |
| 0945 | 1036 | 5,3 | comparte 8 fichero(s) de código | escape (spec) — otro camino de la caída con fórmulas entre libros que la spec de la 0945 no cubría |
| 1028 | 1037 | 0,1 | cita la feature | no — arreglo que propuso el propio spike |
| 0945 | 1049 | 5,4 | comparte 3 fichero(s) de código | no — marco de plugin retirado, ajeno |
| 1000 | 1051 | 4,9 | comparte 1 fichero(s) de código | no — mensaje de error de red, de la revisión de la 1042 |
| 1000 | 1052 | 5,4 | comparte 1 fichero(s) de código | no — cierre sin cambios de la 0953 |
| 1035 | 1045 | 0,3 | cita la feature | no — arreglo que propuso el propio spike |
| 1007 | 1059 | 1,1 | comparte 1 fichero(s) de código | no — piezas de la 9.4 fuera de esquema, descarga normal |
| 1063 | 1106 | 0,1 | cita la feature; comparte 2 fichero(s) de código | escape (spec) — un tipo de gráfico que el reparador de la 1063 no cubría |
| 1088 | 1117 | 0,7 | comparte 4 fichero(s) de código | no — petición nueva del dev-lead |
| 1016 | 1120 | 2,0 | cita la feature; comparte 1 fichero(s) de código | escape (revisión final) — la guarda de la 1016 da por borradas las etiquetas de un gráfico nuevo |
| 1086 | 1130 | 0,4 | comparte 3 fichero(s) de código | no — referencias circulares del motor |
| 1140 | 1158 | 0,2 | cita la feature; comparte 1 fichero(s) de código | no — carrera de un E2E de una integración, ajena |
| 1143 | 1155 | 0,2 | cita la feature | no — tests inestables |
| 1167 | 1194 | 1,1 | comparte 1 fichero(s) de código | no — ocultas de la diapositiva duplicada, otro comportamiento |
| 1152 | 1193 | 1,8 | cita la feature | no — el propio patch dice que no es de la lista virtual (1182) |
| 1123 | 1196 | 0,2 | comparte 2 fichero(s) de código | no — arranque fallido sin fin de reintentos, anterior a la 1123 |
| 1123 | 1199 | 0,1 | comparte 1 fichero(s) de código | no — recálculo repetido al publicar |
| 0991 | 1198 | 5,2 | cita la feature | escape (spec) — el plazo desde el clic que fijó la 0991 corta la copia mientras publica |
| 1210 | 1205 | 0,3 | comparte 1 fichero(s) de código | no — rendimiento de la publicación, otro paso |
| 1191 | 1206 | 0,0 | cita la feature; comparte 8 fichero(s) de código | no — amplía el registro a la hoja |
| 1142 | 1207 | 0,1 | cita la feature; comparte 1 fichero(s) de código | no — tiempo del E2E, no del producto |
| 1086 | 1220 | 4,4 | comparte 4 fichero(s) de código | no — enlaces del PDF del motor |
| 1195 | 1223 | 1,1 | cita la feature | no — fallo de la 9.4 al borrar, no del cambio de la 1195 |
| 1191 | 1242 | 1,5 | comparte 6 fichero(s) de código | no — el botón derecho de la hoja, otro comportamiento |
| 1033 | 1244 | 5,9 | comparte 1 fichero(s) de código | no — el editor al soltar un dibujo, ajeno al vínculo |
| 1174 | 1249 | 3,6 | comparte 2 fichero(s) de código | no — `paintBlock` de la v31, anterior a la 1174 |
| 1055 | 1255 | 0,0 | cita la feature | no — dos tests del banco en Windows; la gate corrió en macOS |
| 1245 | 1269 | 0,0 | cita la feature | escape (revisión final) — faltó la fila de paridad con el motor alternativo y `dev` quedó en rojo |
| 1167 | 1270 | 3,5 | cita la feature | no — script del banco |
| 1245 | 1271 | 0,1 | comparte 2 fichero(s) de código | no — colores del motor, ajenos |
| 0892 | validación | — | «Validado:» con un fallo o una observación | no — 8/8 |
| 0895 | validación | — | «Validado:» con un fallo o una observación | no — validado sin fallos |
| 0889 | validación | — | «Validado:» con un fallo o una observación | escape (spec) — lo quitado no se puede volver a poner; va a la 0900 |
| 0943 | validación | — | «Validado:» con un fallo o una observación | no — 8/8 |
| 0945 | validación | — | «Validado:» con un fallo o una observación | no — un paso del guion sin sentido, no un fallo del producto |
| 0942 | validación | — | «Validado:» con un fallo o una observación | no — validado sin fallos |
| 0977 | validación | — | «Validado:» con un fallo o una observación | no — validado sobre el recorrido del agente |
| 0991 | validación | — | «Validado:» con un fallo o una observación | no — validado sobre las pruebas del agente |
| 1009 | validación | — | «Validado:» con un fallo o una observación | no — spike: el dev-lead pide el arreglo |
| 1038 | validación | — | «Validado:» con un fallo o una observación | no — 4 pasos bien, 0 fallos |
| 1063 | validación | — | «Validado:» con un fallo o una observación | no — validado sin fallos |
| 1084 | validación | — | «Validado:» con un fallo o una observación | escape (revisión final) — validado «tras el arreglo de la serie» |
| 1072 | validación | — | «Validado:» con un fallo o una observación | escape (revisión final) — dos fallos en la primera vuelta del guion |
| 1142 | validación | — | «Validado:» con un fallo o una observación | escape (revisión final) — falló el paso 25; arreglado en las tasks 6 y 7 |
| 1197 | validación | — | «Validado:» con un fallo o una observación | no — spike validado |
| 1202 | validación | — | «Validado:» con un fallo o una observación | no — opinión de UX, no un fallo |
| 1210 | validación | — | «Validado:» con un fallo o una observación | no — observaciones fuera del cambio o del diseño aprobado |
