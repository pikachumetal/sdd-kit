# Tasks — Spike: en qué se van los dólares del hilo en la revisión

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — `review.mjs`: tramos de la revisión, pausas y cuadre | hecha | `2d1de36` |
| 2 — `research.md`: reparto, recorte y ahorro | hecha | `e8024f4` |

Revisión final: Spec opus+high, con arreglos (2 Important, 8 Minor) · Código no (spike) · Arquitectura no (plan), sobre e8024f4
Pasada de fix: juntada en el cierre, 10 hallazgos (8 corregidos, m7 mantenido con ruling, m8 de registro)
Re-revisión: de la pasada de fix sobre e8024f4, sdd-kit:effort-high + opus, hallazgos abiertos (m4 en parte; Important nuevo: R1 con cifra interpolada) → arreglados en el hilo

## Rulings

Task 1: Ruling: la ronda se cierra con el último mensaje del transcript de cada subagente (spans de `subagents/agent-*.jsonl` que empiezan hasta 120 s tras su despacho), no con su `tool_result` — los ejes van en segundo plano y su `tool_result` llega al instante — si un subagente ajeno arranca en esa ventana, alarga la espera
Task 1: Ruling: fix por comando = `sed -i`, `vitest`, `moon run` o `pnpm|npm test`, no cualquier «test» — «test» suelto casaba con `grep test` — un test lanzado de otra forma cae en plegado
Task 1: Ruling: registro = escribe `walkthrough.md` o `timing.json` tras la última vuelta; sin la cláusula «toca la carpeta del cambio», que metía el plegado del ledger — el registro hecho con otro fichero cae en plegado (2 % del $, no cambia el reparto)
Task 1: Ruling: `out/review.md` lleva, además de las cuatro tablas del plan, qué hace cada turno (preparar encargos, vigilancia, sin herramienta), el contexto a lo largo de la rama, el ahorro de arrancar la revisión de cero y el precio en Sonnet 5.5 — son la evidencia de O3 — las marcas por regex son heurísticas y la research lo dice
Task 2: Ruling: la verificación cifra a cifra de research.md contra out/review.md se hizo en el hilo (lectura 39,87/61,53 = 65 %, preparar encargos 71 turnos y 8,29 $, R1 0,78 − 2 × 0,13 = 0,52 $); el comando de task done relanza review.mjs para comprobar que la fuente sigue cuadrando — un error de transcripción en research.md no lo caza ningún comando: lo mira el eje Spec
Task 2: Ruling: el pre-commit salió rojo dos veces por timeouts de 5 s (notices.test.ts, critical-path.test.ts) con 8 procesos moon de otras sesiones; solos, otro test distinto por timeout; tercer intento en verde — fila de deuda L50 (carga), al ticket
Final: Ruling: m7 «carril feature» se queda — feature es el carril de sdd-propose (spike, config, patch, lite, feature) y full su modo; la research ya dice «feature (modo full)» — ninguno
Final: Ruling: declinados del eje Spec (ediciones fuera del repo como fix, pausas en el borde de la ventana, moon run de build como fix, Art. X) — ninguno se da en la muestra o es de otro eje — una muestra distinta podría clasificarlos mal
Final: Ruling: no verificado «grep -o con huecos» — research §3.2 ya no cita el patrón literal, solo «busca sus huecos con grep» — ninguno
Final: Ruling: spanOf sin transcript abre una ronda falsa en un turno con varios Agent — no pasa en la muestra (columna Rondas sin cambios) — en otra muestra, una ronda de más
Final: Ruling: decisión 3 del plan nombraba un eje Código; la skill manda solo Spec en un spike y se siguió la skill — ninguno
