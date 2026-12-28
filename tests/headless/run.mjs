// Lanzador de referencia de una campaña de sujetos headless: las campañas lo usan, no lo copian.
// Uso: SPEC_DIR=<carpeta de la spec> PHASE=<red|green|refactor|ab> SUBJECT_SH=<subject.mjs de la campaña> \
//      KIT_DIR=<copia limpia del kit> RUNS_DIR=<carpeta en el scratchpad o en .temp/ del repo> SCENARIOS="p1 p2" SUBJECT=<n> \
//      [SUBJECT_CAP=<sujetos>] COST_CAP=<$> [SUBJECT_COST=<$>] [MAX_PARALLEL=<n>] node tests/headless/run.mjs
// El techo de sujetos es la fila Suma de «Previsión de coste» en SPEC_DIR/spec.md: superarlo lo decide el dev-lead, y subirlo exige enmendar la spec.
// SUBJECT_CAP solo la aprieta; sin la spec o sin un número en Suma, es el techo y lo avisa. COST_CAP es el de la previsión. Los dos cuentan todas las fases de SPEC_DIR.
// Con DRY_RUN=1 las salidas van a RUNS_DIR/dry/<fase>/out, ningún techo frena y el final no lleva importes: no se ha medido nada.
// Cada sujeto lanzado deja su PID en RUNS_DIR/live/<fase>.<etiqueta> (en seco, RUNS_DIR/dry/live/) mientras corre: con el proceso vivo está en curso,
// y si muere sin dejar <etiqueta>.tools.txt queda cortado y cuenta como SUBJECT_COST, no en el techo de sujetos.
// Por escenario: espera mientras haya MAX_PARALLEL (5) sujetos en curso bajo RUNS_DIR, de esta fase o de otra; no lanza
// una etiqueta que ya tiene tools.txt en su fase o está en curso («ya existe <etiqueta>: sube SUBJECT»); y no lanza más
// si existe RUNS_DIR/stop («parada a petición»), si se llega al techo de sujetos o si lo gastado más
// (en curso + 1) × SUBJECT_COST, redondeado a céntimos, pasa de COST_CAP. Sin SUBJECT_COST, battery.mjs run lo pasa con el precio que da plan
// al escenario más caro de la tanda, y sin precio medido, o lanzado desde aquí, es COST_CAP / techo de sujetos.
// Cada sujeto: SUBJECT_SH <kit> <escenario>-<n> <escenario> <salida>, un .mjs sobre tests/headless/lib.mjs que lanza node;
// KIT_DIR va en ruta absoluta, y sin cli/bin/sdd.js en la copia no lanza.
// Al acabar imprime el coste por carpeta de salida (red, green, green-premature…) y los cortados.
// Sale con 3 si esta ejecución no midió nada: no lanzó ningún sujeto («sin sujetos: <etiquetas>») o uno no dejó RESULTADO («sin RESULTADO: <etiquetas>»).
// El RED de un patch se lanza con SPEC_DIR en .temp/<id>/ del repo hasta que reproduce: el scratchpad pasa del tope
// de ruta de las salidas. Solo entonces se reserva el id y se copia red/ a la carpeta del patch.
// Al acabar cada sujeto se paran los procesos cuya línea de órdenes nombra su carpeta; sin ninguno en curso, también
// los que nombran la CLI de la copia del kit, y se borran las carpetas que quedaron (salvo KEEP_MOLD=1). Con Ctrl-C o
// una señal de parada, también el árbol de cada sujeto en curso.
import { CampaignError, readConfig, runCampaign } from './campaign.mjs';
import { realDeps, stopOnSignal } from './real-deps.mjs';

const deps = realDeps();

try {
  const config = readConfig(process.env, process.cwd(), deps.fs);
  stopOnSignal(config, deps);
  process.exitCode = await runCampaign(config, deps);
} catch (error) {
  if (!(error instanceof CampaignError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
