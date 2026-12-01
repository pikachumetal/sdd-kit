# Tasks — feature 0378

| Task | Estado | Commit |
| --- | --- | --- |
| Task 1 — El verbo `sdd spec retired` | hecha | `24b0121` |
| Task 2 — La frase de `sdd-spec-approval` y el escenario `co9` | hecha | `1133a14` |
| Task 3 — enmienda 2026-11-30: excluir `specs/`, `releases/` y la propia spec | hecha | juntada en el cierre |

- Task 1, Art. VII: `sdd spec retired` sobre esta spec → `Lo que se retira: nombrados todos los aciertos (literales: 7, filas: 7)`, en 4,4 s.
- Task 2:
  - RED de `co9`, 1 sujeto: limpio en la conducta, porque el sujeto encontró los dos sitios a mano; solo falla CO9-V (`tests/coherence-pass-0378-red.md`).
  - GREEN: `co9` 2/2, y de control `co7`, `co8` y `t1` 1/1 (`tests/coherence-pass-0378-green.md`).
  - Campaña: 6 sujetos, 4,32 $ de 4,87 $ previstos.
- Task 3: la enmienda 2026-11-30, aprobada por el dev-lead («Apruebo la enmienda»).

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, lista, sobre 1133a14
Pasada de fix: juntada en el cierre, 13 hallazgos (3 RED→GREEN; el resto, con la suite)
Re-revisión: 1133a14..cierre (pasada de fix y Task 3, juntadas en el cierre), sdd-kit:effort-high + opus, todos resueltos o con su ruling sostenido; 3 Minor nuevos adjudicados

## Rulings

Task 1: Ruling: moon run kit:build entra en la Task 1 — dist/ versiona cli/, y dist.test.ts bloquea el commit sin él —
  si fuera mal, nada: Task 2 vuelve a construir
Task 1: Ruling: check-attr con rutas como argumentos en tandas de 200 y git() en vez de --stdin con gitBatchSync —
  gitBatchSync descarta el stderr y la spec pide «git dijo: <primera línea del stderr>» — si fuera mal: un comando más
  por cada 200 ficheros con acierto
Task 1: Ruling: el test «reports a git failure» fija GIT_CEILING_DIRECTORIES — tmpdir() de la sesión cae en .temp del
  worktree, dentro de un repo — si fuera mal: el test no probaría la carpeta sin repo fuera de esta máquina
Task 2: Ruling: el fixture se llama spec-0033-notice-hours.md (el plan decía spec-0033.md) y vive en changes/, no en
  specs/ — igual que spec-0020-export-dir.md; en specs/ el verbo contaría la propia spec como acierto, porque specs/ no
  es carpeta de eventos — si fuera mal: ninguno, es el nombre de un fixture
Final: Ruling: el paquete de revisión excluye dist/** además de lo que pide la receta — dist/ es la salida de kit:build
  y duplica cli/ y skills/; dist.test.ts ya comprueba que es lo que da el build — si fuera mal: un fallo solo en dist/
  que dist.test.ts no viera
Final: Ruling: Spec I1 releases/, Spec M1 y Código M3 el propio artefacto y specs/ — enmienda 2026-11-30 (Task 3),
  cambia la decisión 4 y un ADDED: desvío, para al dev-lead — si fuera mal: ruido de falsos positivos en campo
Final: Ruling: Código M1 cabecera sin «Qué» o «Dónde aparece» pasa con avisos — cada fila sale como «sin literal»,
  visible; un fallo nuevo sería otro mensaje y otro requisito — si fuera mal: una tabla con la columna renombrada pasa
  con N avisos
Final: Ruling: Código M2 tests/*.md sin prefijo de proyecto en un monorepo — la decisión 4 dice «la raíz tiene skills/»,
  la del repo — si fuera mal: en un monorepo con skills/ en un subproyecto, sus tests/*.md cuentan
Final: Ruling: Código M6 y Arquitectura M3 throw en vez de unión — un throw iría a io.err, y la decisión 6 fija stdout
  salvo el uso — si fuera mal: tres guardas isFailure de más
Final: Ruling: Arquitectura M6 predicado «tiene skills/» frágil — es la decisión 4 aprobada (Art. II) — si fuera mal: un
  plugin ajeno con skills/ excluye sus tests/*.md
Final: Ruling: Spec M2 un sujeto de co8 quitó las comillas a una fila tras un rojo — defendible en ese caso (libres no
  se retira); al ticket, y fila de rúbrica si se repite — si fuera mal: vía de escape del check sin vigilar
Final: Ruling: no verificado kit:own sobre «Qué» — moon run kit:build kit:skill-size kit:own kit:copies salió con 0 en
  la Task 2 y el pre-commit de 1133a14 corrió kit:own — nada
Final: Ruling: no verificado Linux — la CI de la rama (ci.yml) corre antes del merge, regla 7 de CLAUDE.md — si fuera
  mal: un rojo en CI antes de fusionar
Final: Ruling: declinados de los tres ejes (directorio en «Dónde aparece», spans sin cerrar, binarios,
  estimation-log.md, combinar literales, -m 1, isNamed con directorios) — la spec no los pide; ninguno da un pase en
  falso salvo binarios, ya con -I — si fuera mal: ruido en campo
Final: Ruling: re-revisión Minor, grepHits con código 1 y un aviso en stderr da «git dijo:» — va hacia el lado seguro:
  ruido, nunca un pase en falso — si fuera mal: un falso rojo con un aviso de git
Final: Ruling: re-revisión Minor, artifactPathspec descarta un fichero de la raíz que empiece por «..» — caso raro; la
  spec se contaría a sí misma — si fuera mal: un aviso de más en ese caso
Final: Ruling: re-revisión Minor, sin test de la rama «artefacto fuera del repo» — la lectura del código la da por buena
  y el guion la recorrió (spec en .temp, ignorada) — si fuera mal: un error de git con un artefacto fuera del repo
Final: Ruling: «Lo que fija A» de la spec dice check-attr --stdin y el código pasa rutas por argumento en tandas de 8000
  caracteres — git() no acepta stdin y gitBatchSync descarta el stderr que pide «git dijo:» — si fuera mal: más llamadas
  a git con muchos aciertos
