# Tasks — Spike: en qué órdenes se van el guion, los documentos y la gate en document-manager

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — `orders.mjs`: órdenes por paso, repeticiones y gate | hecha | `dd9b44d` |
| 2 — `research.md`: tablas por paso y candidatos | hecha | `379d9ec` |

Revisión final: Spec opus+high, With fixes (6 Important, 8 Minor) · Código no (spike) · Arquitectura no (plan), sobre `379d9ec`
Pasada de fix: juntada en el cierre, 6 hallazgos (spike: evidencia relanzada con `orders.mjs`, sin RED/GREEN)
Re-revisión: 379d9ec..cierre (la pasada de fix, juntada en el cierre), sdd-kit:effort-high + opus, los 6 Important resueltos, 3 Minor nuevos (2 cerrados en el cierre, revisado en el hilo; 1 con ruling)

## Rulings

Setup: Ruling: worktree ya existente (feature/0441-closing-tools-split), `pnpm install --frozen-lockfile` hecho en
  sdd-propose; línea base sin correr — el cambio solo toca `.docs/`, y por Step 3 de sdd-worktrees todas las tareas de
  la gate quedan saltadas (fuera del Scope) — si algo de `cli/` estuviera roto en la base, lo verá la gate de cierre.
Task 1: Ruling: la muestra da 9 en 3.2.x y 3 en 3.2.1, no ~14 y 5 como la spec — 1145, 1230, 1251 y 1254 no están
  fusionadas en dev al arrancar, y la 1229 tiene su transcript en el checkout de dev, no en su worktree (el mismo límite
  de la 0440) — la regla de la muestra no cambia; las medianas de la 3.2.1 son indicio, con n = 3
Task 1: Ruling: si corren varias órdenes a la vez, el minuto de herramientas se reparte a partes iguales; las de primer
  plano tienen prioridad sobre las de segundo plano, y una de segundo plano sin aviso no se lleva minutos — sin reparto
  la suma pasaba del paso — una orden que de verdad dominaba el minuto sale con menos
Task 1: Ruling: la clave de un comando es la primera herramienta reconocida al principio de una sentencia (moon, sdd,
  dotnet, pnpm/npx, git, node), y si no hay ninguna, una categoría (bucle de sondeo, edición, lectura, procesos y
  puertos, HTTP), no la primera palabra de la decisión 4 de la spec — la primera palabra salía
  `$deadline=(Get-Date)...`, ilegible y con riesgo de dominio — un comando que encadena edición y orden cuenta como la
  orden
Task 1: Ruling: la gate que cae fuera de su paso sale por paso donde cae («cae en documentos») y fuera del 90 % — sin
  eso sus minutos se contaban dos veces — ninguno
Task 1: Ruling: secciones añadidas al plan: por grupo, por feature y grupo e integración de la base (proyectos de la
  base y de la rama en el merge de sincronización) — son las cuentas de los candidatos — ninguno
Task 1: Ruling: steps.mjs exporta además DM_WORKTREES, agentRole, gateOf y kindAt (solo la palabra export) — orders.mjs
  repite su etiquetado sin copiarlo — ninguno: su última línea no cambia (38 · 143 · pasos = reloj: sí · otro: 1 %)
Task 1: Ruling: relanzar steps.mjs reescribió out/ de la 0440 con LF; se devolvió CRLF y el contenido es el mismo (git
  diff vacío) — ninguno
Task 1: Ruling: orders.mjs --raw <regex> imprime los comandos en bruto por stdout para afinar claves; no escribe en out/
  — saca nombres del dominio a la terminal, nunca a un fichero
Task 2: Ruling: research.md comprobado sin nombres del dominio (slugs de changes/ y proyectos de apps/); el único
  acierto, «architecture», es architecture.md del kit en la spec — ninguno
Final: minor (deferred): «sin cierre» no está en la línea de resumen de orders.mjs (está en «Cuadre», 11)
Final: minor (deferred): la clave sale por prioridad de patrón, no por la primera orden de la cadena; fila vacía «gate:
  moon run (cae en documentos)»
Final: minor (deferred): solo se lee el primer <tool-use-id> de cada entrada
Final: minor (deferred): el reparto por órdenes concurrentes y las categorías de shell no están en Enmiendas de la spec
  (van al walkthrough §3)
Final: minor (deferred): R1 sin decir que el bug de la clave sigue
Final: minor (deferred): datos de research sin fila en out/orders.md (4 y 12 pasadas del lint, rutas de los bucles):
  vienen de --raw
Final: minor (deferred): la 3.2.x incluye la 3.2.1; una porción solo 3.2.0 aislaría el efecto de la 0438
Final: minor (deferred): la comprobación sin dominio no mira slugs < 8 caracteres ni ids de moon que no son carpeta (0
  aciertos hoy)
Final: Ruling: «no verificado» de los bucles de la 1133 — verificado con --raw: esperaban logs del banco en el paso gate
  y la gate tras --sync en documentos — n/a
Final: Ruling: «no verificado» de los 6,7 min de la 0749 — verificado con --raw: tras el --sync corre la suite con watch
  command, que closing-suite pide — n/a
Final: Ruling: «Declined to judge» (duplicación de la segmentación, --raw en terminal, secciones extra, 90 % sobre el
  total, Art. X) — se quedan: no cambian ninguna cifra de la research ni escriben dominio en ficheros — si una cifra
  dependiera de ellas, R1 la volvería a medir
Final: Ruling: la espera de una orden en segundo plano sin aviso sale 0 por construcción (activeOrders exige aviso) — la
  research ya no da causa medida y dice que esa espera no está medida; solo afecta a la 1133 (†), y la recomendación
  cita las pasadas con aviso — si esa pasada tuviera espera real, el O3 de la 1133 se queda corto, no el de la 1139 ni
  la 1248
