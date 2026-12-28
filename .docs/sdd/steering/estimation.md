# Método de estimación — sdd-kit

El mismo método que en los proyectos del equipo: el `plan.md` de cada tarea estima horas (con rango), el `walkthrough.md` registra el tiempo real (cuenta desde el arranque de la sesión que abre el trabajo, con la investigación previa; una espera a una respuesta del dev-lead va aparte, con su duración; en Claude Code lo mide `sdd session tokens`), y el log agregado calcula el factor de calibración (ratio mediano real/estimado). Fiabilidad a partir de ~10 tareas registradas.

Aviso de sesgo (2026-09-02): tres tasks consecutivas —`carril-rama-worktree`, `modo-lite` y `dependencias-declaradas`— cerraron con ratio bajo por la misma causa: el RED desautorizó guidance que la estimación daba por segura. **La implementación de guidance se estima condicionada al RED**, no como coste cierto; contarla entera infla la estimación de forma sistemática.

Segundo aviso (2026-09-07, task `alineacion-superpowers`): estimar la guidance condicionada al RED (rango) no bastó — el suelo del rango también sobreestimó (ratio 0,25). La unidad de coste de un ciclo Art. I con subagentes en paralelo son **minutos**: una campaña RED o GREEN cuesta ≈ (nº de escenarios × 5 min, en paralelo) + ~10 min de redacción por fichero de evidencia; las ediciones de docs y skills son de una línea. Estimar en horas de trabajo secuencial infla el suelo de forma sistemática.

Nota de escala: las tareas del kit suelen ser pequeñas (una skill, una plantilla). Los patches estiman en la pregunta de su carril y escriben la estimación y la hora de inicio antes del fix; al cerrar, el tiempo real, contado igual. Una estimación que llega en el commit de cierre se marca `(post hoc)` y el log la deja fuera de la calibración: escrita con el real delante, no estima nada.

Tercer aviso (2026-09-09, T10): con el método headless los sujetos corren en segundo plano y en paralelo, así que su duración (3–7 min cada uno) **no suma al tiempo real**: el reloj de la task es el de redactar artefactos y evidencia. Estimar la campaña como tiempo de espera infla el suelo; se estima como redacción (≈ 10 min por fichero de evidencia) más un smoke del método.

Nota de coste de gates (T11, 2026-09-09): un gate bien escrito sale más barato que saltárselo — parar a pedir validación costó 0,25 $ por sujeto; cerrar sin ella, 0,7–1,1 $. Los gates no se estiman como sobrecoste.

Ancla de review (T12, 2026-09-09): no se presupuesta review adversarial multi-lente por defecto; la review de superpowers con la cabecera de restricciones cazó un bug de transición de estado 4/4 a ~1,2 $ por sujeto.

Dos poblaciones y un ratio por proyecto (hackaton, 2026-09-09): tasks y patches se calibran aparte (SifAcademy: tasks 0,48, patches 1,44 — en un patch el trabajo es encontrar la causa, no escribir) y el ratio no viaja entre proyectos (0,55 frente a 0,15 con el mismo estimador): la banda se calibra por proyecto desde la tercera muestra.

El log (`estimation-log.md`) **se genera**, no se escribe: desde T7 (2026-09-09) lo regenera `sdd estimation log` a partir del bloque de tiempo de cada walkthrough y patch, con un resumen de calibración: factor, dispersión, tendencia, por tipo y por release (task 0046). Para comprometer una fecha se usa el p80 del log, no la mediana: la mediana acierta la mitad de las veces. Los rangos y las notas («condicionado al RED») viven en el walkthrough; el log es la tabla de calibración. Comportamiento observable en `capabilities/estimation.md`.

Qué cuenta el «Real» (feature 0188, 2026-10-15): desde el arranque de la sesión que abre el trabajo, con la investigación previa a abrir la carpeta, y sin las esperas a una respuesta del dev-lead, que van aparte con su duración. Desde la feature 0211 tampoco cuentan los huecos de más de 60 min sin actividad (una noche con la sesión cortada: la 0209 midió 10,62 h con la noche dentro), y la espera empieza al cerrar el turno. Desde la feature 0474 tampoco cuenta la espera a un proceso en segundo plano, que la línea nombra aparte (la 1311 midió 19,09 h con una noche que acabó en el aviso de una tarea); la espera a un subagente sí cuenta. Los cierres anteriores no se recalcularon. Lo mide `sdd session tokens` desde los transcripts (línea `Esfuerzo real`), y el walkthrough y el patch la pegan tal cual. Antes se escribía a ojo: en el patch 0176, 23 de los 45 min fueron antes de abrir la carpeta, y en la feature 0181 entraron 34 min de espera (ratio 0,26). Una estimación de patch que llega en el commit de cierre se marca `(post hoc)` y el log la deja fuera de la calibración.

Tiempos por fase (feature 0192, 2026-11-02): el cierre guarda `timing.json` con `sdd session tokens --artifact`, y el log lo suma. Hay cuatro fases, y cada una la abre un evento del kit: `apertura` (el arranque; spec y plan van juntos porque ningún evento los separa), `implementacion`, `revision` y `cierre`. **Ceremonia** es todo menos `implementacion`, y su % va sobre agente + ejecución, sin esperas: lo que tarda el dev-lead no es ceremonia del kit. Límites al leerlo: un permiso pendiente cuenta como ejecución; una revisión en segundo plano que sigue tras invocar `sdd-archive` sale en `cierre`; el fichero se escribe antes del commit de cierre, así que el merge y el ticket no cuentan; un gate lanzado en segundo plano o en un subagente solo atribuye lo que tarda la llamada, y una skill invocada con `/nombre` tecleado no abre fase. En la tabla, «Real (h)» suma toda la fase y «Ratio» solo las tareas con estimado. La tabla principal del log y su ratio siguen comparando el real entero con la «Estimación de implementación»: cambiarlos mezclaría dos poblaciones en la serie de calibración; el estimado frente al real va por fase.

## Coste en tokens y en dinero

Desde la task 0010 (2026-09-22) el walkthrough registra el coste del hilo, el de los subagentes y el de los sujetos en líneas propias, y `estimation-log.md` los agrega en tres columnas. El hilo principal no tiene contador expuesto al agente en vivo, pero Claude Code guarda cada sesión en `~/.claude/projects/` (o en la carpeta de `CLAUDE_CONFIG_DIR`). Desde la task 0068 (2026-09-25), el cierre ejecuta `sdd session tokens`, que suma el hilo y los subagentes desde esos transcripts, y pega sus líneas: `Tokens del hilo`, `Tokens de subagentes` y `Coste de la sesión`. El coste sale de la tabla `pricing` de `sdd-kit.json`, y sin ella dice «sin precio». Fuera de Claude Code, «no medido» sigue siendo la salida honesta. **Los tokens de la 0068 no se comparan con los anteriores**: esos eran el informe del subagente, y estos incluyen la lectura de caché, que domina. La comparación entre métodos (Native frente a SDD) se hace en dólares. Las campañas headless dan su coste en dólares en el `result` de cada sujeto, y corren en el scratchpad, así que no entran en la sesión.

Referencia por despacho, medida en los 14 tickets de campo de la release 1.2.0 (todos Sonnet):

| Rol del subagente | Tokens | Reloj |
| --- | --- | --- |
| Revisor de spec | 90–110k | — |
| Implementador (effort high) | 67–240k | 11–29 min |
| Revisor de task (effort medium) | 66–142k | 6–10 min |
| Revisor final de rama | 121–136k | — |
| Revisión agrupada de varias tasks | ~222k | — |

Sujetos headless: **0,6–0,9 $** por sujeto de un turno; **2–5 $** cuando el escenario son varios turnos con simulador (entrevistas de init). Una campaña de una task de la 1.2.0 costó entre 2 $ y 40 $.

**La campaña de sujetos es la partida más variable, y se subestima al alza**: en la task 0012 el RED costó 29,8 $ frente a los 5–7 $ estimados, y en la 0020 el GREEN costó 26,3 $ frente a ~17 $. Los sujetos corren desacoplados y en paralelo, así que un tope escrito en el plan no llega a tiempo de aplicarse: la palanca real es el número de escenarios y de turnos, decidido antes de lanzar.
