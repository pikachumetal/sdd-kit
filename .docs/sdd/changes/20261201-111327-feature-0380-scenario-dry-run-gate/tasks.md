# Tasks — feature 0380, battery.mjs run frena sin pasada en seco

| Task | Nombre | Estado | Commit |
| --- | --- | --- | --- |
| 1 | En seco, lib.mjs guarda la salida de s.leave | complete | 9467a5e51 |
| 2 | battery.mjs run frena sin pasada en seco con la huella actual | complete | 851ec8388, pasada de fix juntada en el cierre |

Revisión final: Spec opus+high, With fixes, 3 sin verificar · Código sonnet+high, With fixes · Arquitectura no (plan), sobre 851ec8388
Pasada de fix: juntada en el cierre, 14 hallazgos (4 RED→GREEN, 2 tests que fijan lo ya hecho, el resto con la suite), 10 adjudicados por ruling
Re-revisión: 851ec8388..pasada de fix, juntada en el cierre, sdd-kit:effort-high + opus, quedan 3 abiertos (arreglados después, juntados en el cierre)
sin revisar: commit de cierre — huella por etiqueta en la pasada en seco reanudada, punto (8) en 58 palabras y cabecera

## Rulings
Task 2: Ruling: el test «cambiar %s vuelve a frenar» esperaba solo r1 al cambiar subject.mjs o un fichero del molde; la
  huella es de la carpeta entera y ahí frenan r1 y r2 — se corrige lo esperado por caso (desvía de la copia RED) — si se
  quisiera huella por molde, sería otra decisión
Task 2: Ruling: deps.git(args, cwd) corre en la carpeta de la batería con origin/develop:./battery.md, no desde
  REPO_ROOT como decía el plan — así una batería en memoria o fuera del repo cae en «base ilegible» sin calcular rutas —
  si git cambia la sintaxis ./ la base sería siempre ilegible y la regla de nuevos no aplicaría (aviso visible)
Task 2: Ruling: helper moldRowsOf con las filas crudas, en vez de pasar fs a moldChecks (que devuelve regex compiladas,
  no la celda) — ninguno
Task 2: Ruling: los tests de --resume van en el describe nuevo del freno, no en describe('run --resume') — ninguno
Validate: Ruling: gate 1.ª pasada rojo intermitente en mold-commands («un comando que no termina … no deja vivo el
  proceso», isAlive true justo tras el tope, con cli:test en paralelo); solo 3/3 verde y 2.ª pasada del gate verde (136
  s) — al ticket, un caso — si se repite, fila de deuda
Final: Ruling: Código I2 (ocultos solo en la raíz) — es la enmienda aprobada de la decisión 2 («1») — ninguno
Final: Ruling: Código M2 (tools.txt viejo si el sujeto muere antes de prepareRun) — clearDry lo borra antes de cada
  pasada en seco — ninguno
Final: Ruling: Código M4 (aviso de base ilegible también en real) — la tanda real usa la base para elegir el texto del
  freno; una línea de log — ruido
Final: Ruling: Código M7 (real-deps.git sin test con git real) — lo ejercitan las dos pasadas de punta a punta (batería
  en .temp/ del worktree, base legible y ausente) — un cambio de git lo vería solo el uso
Final: Ruling: Código M8 (ruta dry/<phase> recalculada) — en real config.out es la de SPEC_DIR, la de seco hay que
  calcularla — ninguno
Final: Ruling: Spec M7 (pista de git fetch en el mensaje) — el mensaje es literal de la decisión 12; el riesgo va al
  ticket — un escenario fusionado con origin/develop sin fetch pide declarar sin pista
Final: Ruling: Spec M9 (texto «no declara» con salidas viejas) — la pasada en seco repetida las borra (clearDry) y lo
  recalcula — el texto puede ser viejo hasta repetir la pasada
Final: Ruling: no verificado Spec — punta a punta corrido dos veces (Task 2 y tras la pasada de fix: 4 → seco → lanza;
  cambio de molde → 4 → seco otra vez → lanza; nuevo sin declarar → 4 con su texto); EISDIR de readFileSync sobre
  carpeta es el mismo en Linux, macOS y Windows (Node); ./ desde .temp/ resuelto en la batería de juguete
Final: Ruling: Declined Código (n fuera de la huella; fila mold: sobre fichero ausente; huella sin KIT_DIR) — decisiones
  2 y 12 de la spec y límites declarados — un cambio de kit o de n no pide pasada en seco
Final: Ruling: re-revisión Minor 3 (ids repetidos entre baterías con el mismo RUNS_DIR y PHASE: la pasada en seco de una
  borra las salidas en seco de la otra) — sin falso verde (la huella difiere y la tanda real frena); dicho en la
  cabecera — se pierde la salida de s.leave de la otra batería hasta repetir su pasada
Final: Ruling: re-revisión Minor (cat-file que falla por otra causa da «todos nuevos») — cat-file -e no distingue sus
  fallos; el freno lo dice por escenario — una batería vieja pediría declarar
