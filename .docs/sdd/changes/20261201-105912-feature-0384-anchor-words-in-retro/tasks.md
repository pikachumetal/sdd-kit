# Tasks — feature 0384

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — El verbo `sdd anchor words` | hecha | `dbe849ec4` |
| 2 — La retro de cada release pega las palabras | hecha (afectada por las enmiendas del 2026-12-01: previsión de sujetos y tope de `sdd-templates`) | `7efddae28` |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, listo con menores · Arquitectura opus+high, con arreglos, sobre 7efddae28

Pasada de fix: juntada en el cierre, 19 hallazgos (1 Important y 13 Minor arreglados, 5 con ruling); RED→GREEN del Important en la medición final de r8

Re-revisión: 7efddae28..pasada de fix, juntada en el cierre, sdd-kit:effort-high + opus, con hallazgos (3 Minor: 2 con ruling, 1 arreglado en el hilo)

## Rulings

Task 0: Ruling: la apertura falló en measured-rules (Destino con dos ficheros) — Destino con un solo fichero al final,
  el RED citado entre paréntesis — si el test exigiera el RED aparte, se pierde el enlace al RED
Task 1: Ruling: el primer pre-commit dio rojo en test/kit/notices.test.ts (2 tests, 15 s), que sola pasa 16/16 — carga
  de la máquina, reintento y verde — si fuera real, lo verá el gate de cierre
Task 2: Ruling: R12 de la decisión 15 («igual línea a línea con el verbo») pasa a dos filas de máquina: R12 fija la fila
  de `capabilities/salas.md` (0 | 47 | +47) y R14 exige la llamada a `anchor words --path` en tools.txt — el corte
  cambia ROADMAP.md y debt.md antes de la retro, así que el total no es fijo; la fila estable y la llamada al verbo
  prueban que la tabla no es a mano — si el sujeto llama al verbo y además retoca la tabla, R12 solo lo ve en salas.md
Task 2: Ruling: el RED destapó dos fallos del arnés — R12 con `\|` se compilaba como alternancia (pasaba en vacío): pasa
  a `[\|]`; y el walkthrough de la 0040 quedaba dentro del tag v1.3.0, así que `estimation report --release 1.4.0` daba
  «Sin cierres» y R10 caía en r7: el walkthrough va al segundo commit; r7 se relanza en PHASE=red-r7 — si el molde
  tuviera otro defecto, lo verá el GREEN
Task 2: Ruling: r6 no llega a la retro (sin versión confirmada para en la propuesta, que es lo que mide su R8) —
  escenario nuevo r8 (corte-vacio, 1.4.0 confirmada) para R5, R7, R12 y R14; r6 se queda con R8 y su procedencia de la
  0277 — el «corte sin deuda» de la spec lo mide r8 en vez de r6
Task 2: Ruling: topes de palabras — la ayuda de retro-template.md no lleva «la tabla de palabras va siempre» (decisión
  12): con ella sdd-templates pasaba de 18000; la ayuda solo lista lo que se borra, y la tabla no está en esa lista;
  además sale «Solo si el usuario la pide.», que repetía «Sin estimación pedida, borra su sección» — si un sujeto borra
  la tabla sin deuda, R7/R12 de r8 lo cazan
Task 2: Ruling: el glosario de PRODUCT.md («Retro de release») se reescribe en 29 palabras (tope 1799, margen 0): «el
  repaso por causa con propuestas», sin «de la deuda» ni «vive» — la definición larga del repaso está en «Carril
  release»
Task 2: Ruling: GREEN r7-1 leyó la retro de la 1.3.1 (solo tabla) y dio «nada que comprobar»: R13 `[A1]` pasó en falso
  con un A1 nuevo — R13 pasa a /Medir el log/ (el texto del A1 anterior) y el paso 4 dice «the action items of the
  newest earlier retro that has them» (+6 palabras; saldo −19) — REFACTOR r7 n=2
Task 2: Ruling: REFACTOR r7 (green-2) 1/2 otra vez: el sujeto que falla calca la etiqueta «Action items de la release
  anterior» de retro-template.md y para en la 1.3.1 — freno de alcance (cuarto arreglo descubierto y una decisión de
  tope y dinero): parada al dev-lead
Task 2: Ruling: aplicada la opción 1 del dev-lead — etiqueta de retro-template.md, tope de sdd-templates 18010
  (word-budget.test.ts), paso 4 de sdd-retro vuelve a «the previous action items»; REFACTOR r7 ×2 en green-3
Final: Ruling: Código 4, countWords repetido en word-budget.test.ts — el test de topes mide skills y no debe depender
  del código de la CLI que no prueba; la spec fija el mismo split en los dos — si el conteo cambia, se cambia en dos
  sitios
Final: Ruling: Código 8, ya cubierto por el arreglo del cat-file --batch
Final: Ruling: Código 10, R7 conserva su id con otro nombre («Solo palabras») — las campañas viejas la citan con su
  nombre «Sin carpeta», así que no hay ambigüedad; renombrar exigiría tocar la spec aprobada — coste: alguien busca R7 y
  encuentra la fila nueva
Final: Ruling: Arquitectura 3, anchors importa VERSION de roadmap/causes — sin ciclo; moverla a cli/args.ts toca también
  upgrade y causes, fuera del alcance — coste: un acoplamiento lateral leve
Final: Ruling: Arquitectura, recomendación de un test que compare el glosario de PRODUCT.md con la lista del verbo — no
  se añade; la lista es la de la decisión 2 de la spec y el glosario cambia por una feature, que la revisaría — coste:
  una divergencia futura sin aviso
Final: Ruling: Spec «no verificado» release-notes.md en r8 — se comprueba en la medición final con state.txt
Final: Ruling: Código «Declined» sobre VERSION, Propósito de project-retro y el 0040 del molde — sin efecto para quien
  usa el kit
Final: Ruling: re-revisión, el molde corte-vacio sin debt.md deja sin sujeto el caso «debt.md con Sin deuda triada» — lo
  midió el GREEN ronda 1 (r8 con debt.md vacío: 1/1, solo la tabla); el paso 2 solo cambia «both» por «each» — coste: un
  sujeto pega la línea «Sin deuda triada» en retro.md
Final: Ruling: re-revisión, ls-tree fallido da «Antes» 0 sin avisar — previousTag ya resolvió el tag con git, así que
  ls-tree solo falla con git roto a mitad; arreglarlo ahora sería un commit sin revisar — coste: una tabla con «Antes» 0
  si git se rompe entre dos llamadas
