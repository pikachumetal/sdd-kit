# Escapes — lo que la revisión no vio

Origen: `reviews.mjs`. Candidatos: un patch fusionado en `dev` ≤ 7 días después de la feature que cita su id en `patch.md` o comparte un fichero de código de su diff (sin `.docs/`, `*.md`, manifiestos ni lockfiles), y cada validación del dev-lead (§4.3 del walkthrough) con un fallo u observación. El «Veredicto» lo escribo a mano tras leer el síntoma y la causa en `patch.md`, o el texto de la validación: `escape (spec)`, `escape (revisión final)` o `no — <motivo>`. Sin títulos ni citas: llevan nombres de clientes y personas, y este repo es público.

| Feature | Patch o validación | Días | Por qué es candidato | Veredicto |
| --- | --- | --- | --- | --- |
| 0389 | 0929 | 0,0 | comparte 2: `code.js`, `code.js` | no — otro flujo («Pegar vínculo»), salió en la validación de la 0892 |
| 0389 | 0958 | 0,0 | comparte 1: `code.js` | no — sondeo de comentarios anterior, medido en PRO |
| 0389 | 0957 | 0,1 | cita la feature; comparte 4: `code.js`, `sections-panel.js` | no — sondeo de presencia con «Apartados», no el botón derecho |
| 0946 | 0962 | 0,0 | cita la feature | no — el reintento sin recoger es de la 0948; la 0946 solo lo destapó |
| 0955 | 0978 | 5,0 | cita la feature | no — arreglo que propuso el propio spike |
| 0942 | 0982 | 0,8 | comparte 1: `docman-perf.test.js` | no — el doble pegado es de la 0856 |
| 0945 | 0987 | 0,1 | cita la feature; comparte 9: `Dockerfile`, `sdkjs-patches.mjs` | no — relectura concurrente tras publicar el origen, fuera del Scope de la 0945 |
| 0949 | 0998 | 0,2 | cita la feature; comparte 13: `LinkTracesTests.cs`, `ReplaceFileContentCommandHandler.cs` | escape (spec) — reimportar documentos importados antes de la 0949 no estaba en la spec |
| 0952 | 1006 | 0,4 | cita la feature | no — caché de conversiones del Document Server |
| 0949 | 1011 | 4,9 | comparte 1: `WorkivaNumberFormat.cs` | no — formato «General» del oculto, otro comportamiento |
| 1007 | 1014 | 0,0 | cita la feature; comparte 2: `code.js`, `code.js` | no — registro pedido por el dev-lead |
| 0994 | 1015 | 4,7 | comparte 1: `docman-slide-copies.test.js` | no — duplicar diapositiva, fuera del Scope |
| 1001 | 0834 | 4,6 | comparte 1: `Dockerfile` | no — texto en la caché externa (0590) |
| 0943 | 1020 | 5,7 | cita la feature | no — test con CRLF en Windows, de la 0929 |
| 0921 | 1027 | 4,3 | cita la feature | escape (revisión final) — la sonda de la 0921 hashea columnas que cambian sin cambiar nada |
| 1019 | 1018 | 0,1 | cita la feature | no — memoria compartida de PostgreSQL |
| 1001 | 1036 | 4,8 | comparte 1: `Dockerfile` | no — fórmula empezada en otro libro, ajena |
| 1028 | 1037 | 0,1 | cita la feature | no — arreglo que propuso el propio spike |
| 1001 | 1049 | 4,9 | comparte 1: `Dockerfile` | no — marco de plugin retirado, ajeno |
| 1000 | 1051 | 4,9 | comparte 1: `api.ts` | no — mensaje de error de red, de la revisión de la 1042 |
| 1000 | 1052 | 5,4 | comparte 1: `SaveEditedFileCommandHandler.cs` | no — cierre sin cambios de la 0953 |
| 1035 | 1045 | 0,3 | cita la feature | no — arreglo que propuso el propio spike |
| 1007 | 1059 | 1,1 | comparte 1: `FilesEndpoints.cs` | no — piezas de la 9.4 fuera de esquema, descarga normal |
| 0977 | 1082 | 0,4 | comparte 1: `Dockerfile` | no — fuentes pedidas por el cliente |
| 1063 | 1106 | 0,1 | cita la feature; comparte 2: `DownloadSchemaRepairTests.cs`, `DownloadSchemaRepair.cs` | escape (spec) — un tipo de gráfico que el reparador de la 1063 no cubría |
| 1088 | 1117 | 0,7 | comparte 4: `EditorConfigurationBuilderTests.cs`, `EditorConfigurationBuilder.cs` | no — petición nueva del dev-lead |
| 1016 | 1120 | 2,0 | cita la feature; comparte 1: `docman-chart-removed.test.js` | escape (revisión final) — la guarda de la 1016 da por borradas las etiquetas de un gráfico nuevo |
| 1072 | 1130 | 0,0 | comparte 1: `patch-parity.json` | no — referencias circulares del motor |
| 1140 | 1158 | 0,2 | cita la feature; comparte 1: `code.js` | no — carrera del E2E de HFM, ajena |
| 1143 | 1155 | 0,2 | cita la feature | no — tests inestables |
| 1167 | 1194 | 1,1 | comparte 1: `code.js` | no — ocultas de la diapositiva duplicada, otro comportamiento |
| 1152 | 1193 | 1,8 | cita la feature | no — el propio patch dice que no es de la lista virtual (1182) |
| 1123 | 1196 | 0,2 | comparte 2: `FileEditor.connection.test.tsx`, `FileEditor.tsx` | no — arranque fallido sin fin de reintentos, anterior a la 1123 |
| 1123 | 1199 | 0,1 | comparte 1: `DependencyInjection.cs` | no — recálculo repetido al publicar |
| 0991 | 1198 | 5,2 | cita la feature | escape (spec) — el plazo desde el clic que fijó la 0991 corta la copia mientras publica |
| 1210 | 1205 | 0,3 | comparte 1: `DependencyInjection.cs` | no — rendimiento de la publicación, otro paso |
| 1191 | 1206 | 0,0 | cita la feature; comparte 8: `ReproEventContractTests.cs`, `ReproEventContract.cs` | no — amplía el registro a la hoja |
| 1142 | 1207 | 0,1 | cita la feature; comparte 1: `presentation-undo-stale.spec.ts` | no — tiempo del E2E, no del producto |
| 1109 | 1220 | 3,1 | comparte 1: `patch-parity.json` | no — enlaces del PDF del motor |
| 1195 | 1223 | 1,1 | cita la feature | no — fallo de la 9.4 al borrar, no del cambio de la 1195 |
| 1191 | 1242 | 1,5 | comparte 6: `ReproEventContractTests.cs`, `ReproEventContract.cs` | no — el botón derecho de la hoja, otro comportamiento |
| 1033 | 1244 | 5,9 | comparte 1: `code.js` | no — el editor al soltar un dibujo, ajeno al vínculo |
| 1174 | 1249 | 3,6 | comparte 2: `overlay.js`, `docman-overlay-v32.test.js` | no — `paintBlock` de la v31, anterior a la 1174 |
| 1055 | 1255 | 0,0 | cita la feature | no — dos tests del banco en Windows; la gate corrió en macOS |
| 1245 | 1269 | 0,0 | cita la feature | escape (revisión final) — faltó la fila de paridad con EuroOffice y `dev` quedó en rojo |
| 1167 | 1270 | 3,5 | cita la feature | no — script del banco |
| 1245 | 1271 | 0,1 | comparte 3: `Dockerfile`, `sdkjs-patches.mjs` | no — colores del motor, ajenos |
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
