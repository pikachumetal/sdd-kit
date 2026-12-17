# Tasks — Spike: auditoría de tiempo del flujo en document-manager

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — `steps.mjs`: tiempo y tokens por paso, fases de las 134 y verbosidad | hecha | `f194318` |
| 2 — `reviews.mjs`: lo que aporta cada revisión y lo que se escapó | hecha | `05e2f62` |
| 3 — `research.md`: tabla por paso y filas `R` | hecha | `d42b2c4` |

Revisión final: Spec opus+high, con arreglos (4 Important, 9 Minor) · Código no (spike) · Arquitectura no (plan), sobre d42b2c4
Pasada de fix: juntada en el cierre, 13 hallazgos (12 corregidos, M5 mantenido con ruling); sin test por hallazgo: la verificación son `steps.mjs` (pasos = reloj 38/38) y `reviews.mjs --tally` (sin veredicto: 0)
Re-revisión: d42b2c4..pasada de fix (juntada en el cierre), sdd-kit:effort-high + opus, I1–I4 resueltos, M8 a medias y 4 Minor nuevos → arreglados en research.md (revisado en el hilo) o con ruling

## Rulings

Task 1: Ruling: la integración de document-manager es `dev`, no `develop` (merge.into de su sdd-kit.json) — el plan lo
  daba por `develop` — ninguno
Task 1: Ruling: la gate de cada feature es la de `operations.md` en la base de su merge (backend:test-unit hasta
  2026-11, root:critical-path hasta 2026-12-12, root:gate después), no `isGateCall` con la de hoy — con la de hoy, 3 de
  38 tenían gate — una gate lanzada con otra forma cae en «otro» (1 % de mediana)
Task 1: Ruling: la sesión de revisión headless (transcript con `entrypoint: sdk-cli`, de `sdd review session` en 3.1.0+)
  cuenta sus pasos dentro de ella, y la espera del hilo mientras corre va a «sesión de revisión (hilo)» — `clockOf` suma
  los dos transcripts: el reloj de timing.json de 3.1.0+ cuenta dos veces esa sesión (mediana 67 min en 13 features), y
  la tabla de pared lo muestra — si la sesión deja su trabajo en otro sitio, sus pasos salen cortos
Task 1: Ruling: el titular por paso es «activo» = modelo + herramientas, con espera e inactivo (> 1 h, de clock.ts) en
  columnas aparte — con el reloj entero, una noche de inactividad pasaba a la cabeza (guion 824 min de p90) — ninguno:
  las cuatro columnas están
Task 1: Ruling: el papel de cada subagente sale de su `description` (spec, final/eje/re-revisión, task + revis); sin
  columna «en paralelo»: los minutos del subagente ya están en las herramientas del hilo que lo espera — un subagente
  con descripción ambigua cae en «other» y no abre ronda
Task 1: Ruling: el tiempo de escribir un documento va desde la última entrada que no es de la misma respuesta; los
  tokens de salida incluyen el razonamiento — con la entrada anterior sin más, el tiempo salía corto — ninguno
Task 2: Ruling: la muestra se fija en las carpetas de 20261202 a 20261216 (145 features, 144 con timing.json, 39 con
  transcript), no en las 134 del recuento de la fila — document-manager sigue creando carpetas; sin tope, cada pasada
  daba otra n — las cifras de la fila (134) y las de la research difieren en 11 features del 2026-12-16
Task 2: Ruling: cada patch va a una sola feature: la que cita y, si no cita ninguna, la más reciente con la que comparte
  código (sin .docs/, *.md, manifiestos ni lockfiles) — con todas las parejas salían 177 candidatos, sobre todo por
  `code.js` compartido — un patch que arregla dos features cuenta solo para una
Task 2: Ruling: los fallos del dev-lead salen de las líneas «Validado:» del walkthrough (con sus continuaciones) que
  nombran un fallo, no de §4.3, que en 3.0.6 es «Residuales» — con §4.3 salía 1 candidato de 145 — una validación que no
  usa «Validado:» no entra
Task 2: Ruling: la revisión final se lee de `tasks.md` y del walkthrough (115 features), no solo del walkthrough (30) —
  la línea vive en tasks.md desde la 3.0.6 — sus formatos varían y las severidades solo se cuentan en 23
Task 2: Ruling: un hallazgo de review.md sin severidad escrita cuenta como «sin severidad» (449 de 1.067 aceptados) — en
  document-manager muchas rondas no la escriben — la columna «con algún Crítico o Importante» infravalora esas rondas
Task 2: Ruling: out/escapes.md no lleva títulos de patch ni citas de validación, solo ids, días, por qué es candidato y
  veredicto — llevaban nombres de clientes y personas y el user.name, y el repo es público (el pre-commit lo paró en
  subject-output-privacy) — para releer un veredicto hay que abrir el patch.md o el walkthrough en document-manager
Task 3: Ruling: steps.mjs añade el reparto del reloj por feature y el peso de cada paso en el activo, y reviews.mjs
  parte la re-revisión en «hallazgos nuevos / limpia / pendientes» — research.md solo cita cifras de out/, y sin esas
  tablas sus totales salían de un script del scratchpad — la clasificación de la re-revisión es por palabras («nuevo»,
  «rotura» sin «sin» delante) y puede errar en una línea ambigua
Task 3: Ruling: la doble cuenta de timing.json en 3.1.0–3.2.0 no abre fila — la 0438 (Unreleased) retira `sdd review
  session` — si la 0438 no saliera, la fila haría falta
Task 3: Ruling: O4 queda «no cumple tal como se definió»: ninguna revisión admite quitarse y escribir menos ahorra 5,2
  min, pero el cierre (27 % del activo) no está partido; sale R1 (spike) — ninguno: lo dice la research
Final: Ruling: M5 la gate se reconoce con una regex propia (`moon run <tarea>` al inicio, tras `;`, `&`, `|` o `--`), no
  con `isGateCall` — `isGateCall` exige que el segmento empiece por `moon` y no ve `sdd watch command -- moon run …` —
  una gate lanzada con otra forma cae en «otro» (1 % de mediana)
Final: Ruling: declinado «entrevista empieza antes de sdd-propose» — el tiempo previo a la carga es de la misma
  conversación y la spec no lo separa — si es grande, la entrevista sale alta
Final: Ruling: declinado «fix solo edita o corre tests» — es la regla de la 0398 que fija la decisión 3 — ninguno
Final: Ruling: declinado «pausas de días en la espera (0953, 0936)» — semántica de clock.ts (decisión 4); el titular es
  activo — ninguno
Final: Ruling: declinado «nombre del dev-lead en Aprobaciones de la spec» — lo exige la plantilla y está en 235 specs —
  ninguno
Final: Ruling: declinado «gco en rutas» — ya está en 166 ficheros — ninguno
Final: Ruling: no verificado «los 64 veredictos manuales» — son lectura mía, uno a uno con su motivo en out/escapes.md,
  y la research lo dice — un veredicto mal puesto mueve 1 de 11 escapes
Final: Ruling: no verificado «si Workiva, HFM y EuroOffice son clientes» — quitados de los ficheros del spike igual —
  ninguno
Final: Ruling: el falso positivo de la 0897 («sin rotura nueva Crítica…») se queda en reviews.mjs y la research da 17
  con «16 sin la 0897» — arreglar la regex tras la re-revisión dejaría un commit de código sin revisar — el veredicto
  `mantener` no cambia con 16
Final: Ruling: la cabecera de out/escapes.md no nombra Dockerfile ni patch-parity.json entre lo filtrado, y el
  comentario de rereviewOutcome no nombra «0 … nuevos» — Minor de redacción en código, tras la re-revisión — ninguno en
  las cifras
Final: Ruling: la espera del guion en 3.2.x (mediana 417,6, n = 8) es bimodal y la research no la usa — ninguno
