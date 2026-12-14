# Tasks — feature 0411

Revisión final: Spec opus+high, con fixes · Código sonnet+high, lista · Arquitectura no (lite, sin señales), sobre 6d35723d4
Pasada de fix: en el commit de cierre, 1 hallazgo, sin RED→GREEN (texto de evidencia; suite 3037/3053)
Re-revisión: 6d35723d4 y la pasada de fix (hoy en el commit de cierre), sdd-kit:effort-high + opus, todo resuelto, sin roturas nuevas

## Rulings

Task 1: Ruling: base limpia — la fila 0411 no cambió en origin/develop y ningún fichero de la tarea se cruza con la base
  — si me equivoco, choque al fusionar
Task 1: Ruling: m9 corre en el molde salas-0013 (el de m1, m4 y m8, con la 0013 y su brief) y no en salas-3 como decía
  la decisión 5 — es el molde de «dame el prompt de la 0013» — si me equivoco, la rúbrica mide otro brief
Task 1: Ruling: fila M9-M (mold: sdd-kit.json en pair) añadida tras la copia RED, porque battery.mjs no lanza un
  escenario nuevo sin s.leave ni fila mold: — si me equivoco, un molde en pair pasaría sin la regla
Task 1: Ruling: RUNS_DIR en .temp/r411 y no en el scratchpad, porque battery.mjs rechaza rutas de más de 100 caracteres
  (operations.md, feature 0230) — se borra al acabar
Task 1: Ruling: GREEN costó 1,42 $ frente a 0,99 $ previstos, dentro del techo de 4,95 $ — m9 sin precio medido se
  previó a 0,13 $ por sujeto
Final: Ruling: la puerta corre aunque la rama solo toca .docs/ y *.md — en este repo los .md de skills/ son inputs de
  cli:test (word-budget, measured-rules) y de kit:test-headless — si me equivoco, ~2 min de máquina
Final: Ruling: m9 en salas-0013 y la decisión 5 dice salas-3 — el GIVEN del ADDED es el de salas-0013; la decisión 5 es
  un desliz de redacción, cambiarla sería un desvío — si me equivoco, la spec queda con un molde equivocado en una
  decisión del agente
Final: Ruling: feature-flow.md:298,303 llama «la forma de la plantilla» a iq5 y ss1, con las líneas viejas — son
  entradas a mano y siguen siendo prompts válidos; feature-flow queda fuera de las Capacidades de la spec — si me
  equivoco, una capacidad describe con poca precisión dos entradas de batería
Final: Ruling: sin escenario de la rama positiva de «Salda» — lo excluye la decisión 5 aprobada, con su porqué — si me
  equivoco, una regresión que la quite siempre pasa la batería
Final: Ruling: la ayuda de Perfil no nombra el «Perfil de control:» de ROADMAP.md — con ese perfil distinto del de
  sdd-kit.json, la línea sale redundante pero correcta; el texto es el del Approach aprobado — si me equivoco, una línea
  de más en el prompt
Final: Ruling: tests/launch-prompt-0411.md apunta a green/out de la carpeta de la spec — es la práctica de las demás
  evidencias y el cierre no borra changes/ — si me equivoco, la evidencia pierde su fuente
Final: Ruling: el THEN del MODIFIED de routing pide «fuera de alcance» y E2 da 0/2 en esa cláusula — fallo anterior a la
  0411 (0161 y 0357), que la 0411 no toca; va al walkthrough y al ticket como tercer caso — si me equivoco, un THEN del
  delta queda sin verde
Final: Ruling: la fila de procedencia 0411 de sdd-explore/battery.md no avisa de E2 0/2 — el GREEN al que remite lo dice
  — si me equivoco, quien lea solo la batería no lo ve
