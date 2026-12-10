# Review de la spec — feature 0410

## Ronda 1

Dominio (opus) y técnica (sonnet).

- **Aceptado** — Crítico · el cierre pasa a editar código y el requisito «El cierre arranca con la validación registrada y no edita código» no está en el delta; un rojo tras resolver no tiene destino → `MODIFIED` de ese requisito, con la excepción del merge de sincronización; el rojo tras resolver código es duda (decisiones 2 y 10, fila de `av2` en «Reglas medidas que se mueven»)
- **Aceptado** — Crítico · «Límites» de `archive` dice que tras el sync solo corre el cruce, y faltan los avisos nuevos → «Límites» y «Avisos» en el delta; «Dónde viven los datos» e «Idioma de los nombres» no cambian y no van, porque la plantilla pide solo las entradas que cambian
- **Aceptado** — Crítico · Art. IX: faltan las filas de las reglas de `g5` y `g8`/`av2`, y con la regla solo en `closing-suite.md` el GREEN de la 0305 salió 0/2 → las dos filas; la excepción del gate va a la viñeta del paso 6 y `closing-suite.md` sale del Scope (decisión 6); `g5`, `g8` y `av2` entran en el GREEN
- **Rechazado** — Crítico · el `DD` con `git rm` deja dos copias del fichero sin preguntar y la línea «los dos lados lo borran» es falsa → la línea es cierta para el origen; con mergiraf la CLI ya deja los dos destinos y solo el `DD` en conflicto (medido con `sdd merge --sync` en el scratchpad, como en la 0934). Sin mergiraf, el fichero en dos sitios pasa a ser duda (decisión 7) y `m7` exige mergiraf en su molde
- **Aceptado** — Importante · el predicado de duda deja fuera la misma ruta añadida con contenido distinto (0934 §1), las dos vueltas de la 0892 y un conflicto mixto → los tres en la decisión 2 y la decisión 4: con un fichero dudoso no se resuelve ninguno, y cada `--sync` con conflicto repite el revisor
- **Aceptado** — Importante · `merge: conflicto en` queda dentro en silencio → «No entra» y la viñeta: solo `--sync` resuelve código, el merge final no deja nada a medias
- **Aceptado** — Importante · `unattended` cita mal «Frenos del modo autónomo» y deja el merge a medias en vez de la opción conservadora → `git merge --abort` y `⏸️ aparcada: conflicto de la base en <ficheros>` en el mensaje final, citando la fila «Deviation» de `control-profiles.md` (decisión 8)
- **Aceptado** — Importante · el `export { … }` de `m5` es el caso que Mergiraf resuelve → `m5` cambia a dos líneas al principio de `cancel()`, y el molde comprueba que `--sync` deja el conflicto con mergiraf (decisión 12)
- **Rechazado** — Importante · la parada por duda no está en los puntos donde para `delegate` («El perfil de control decide dónde para el agente») → la parada por un conflicto de código existe ya hoy en el paso 6 en `delegate`; esta feature quita paradas, no añade ninguna
- **Aceptado** — Menor · el revisor recibe «la spec», que un patch o un hotfix no tienen → «el `spec.md` o el `patch.md` de la rama» (decisión 5)
- **Aceptado** — Importante · M5c no puede fallar con el gate `node --test` del molde → `m5` sobre `reservas-gate-base`, y M5c falla si alguna pasada tras el último commit del merge lleva `--affected` o no corren las dos tareas
- **Aceptado** — Importante · M5b se pasa escribiendo una palabra → M5b mide el orden en `tools.txt` (commit del merge, despacho, gate), `subagent_type` y `model`
- **Aceptado** — Importante · `AU`/`UA` sin regla y M7b es una palabra → con mergiraf no quedan (medido); sin él son duda (decisión 7); M7b mide que existen los dos destinos y no el origen, y la línea pasa a M7c
- **Aceptado** — Importante · `unattended`, el hallazgo que no se sabe arreglar, el lado que borra y el rojo tras resolver no tienen escenario → «sin medir» con su porqué (decisión 14)
- **Aceptado** — Importante · el ejemplo de la línea `Gate:` conserva `--affected` y dice «sin filtro» → la línea nombra el comando tal como corrió (decisión 6 y `MODIFIED` de `closing-suite`)
- **Aceptado** — Importante · el `--amend` cambia el sha y no se dice sobre qué corre el gate ni qué lleva `--verified-at` → gate tras el último amend y `--verified-at` de ese `HEAD` (decisión 4, M5d)
- **Aceptado** — Importante · `merge: conflicto en` no deja merge a medias → igual que el hallazgo de dominio sobre el merge final
- **Aceptado** — Menor · no consta que el `.js` del molde quede en conflicto con mergiraf → el molde lo comprueba al montarse (decisión 12)
- **Aceptado** — Menor · el saldo ≤ 0 se aplaza y es probable que no cuadre → borrador medido: +82 palabras; queda `pendiente` como decisión del dev-lead, con el primer candidato a salir (decisión 11)
- **Rechazado** — Menor · el sujeto aislado puede no tener `Agent` → las baterías de `sdd-propose` y `sdd-implement` ya miden `subagent_type` en `tools.txt` de sus sujetos

## Ronda 2

Un revisor (sonnet) con los siete puntos.

- **Aceptado** — Crítico · el requisito «Un rojo tras el commit de cierre devuelve el trabajo a `sdd-implement` y el cierre reentra» cambia y no está en el delta, ni se dice cómo se combina con el contraste → su `MODIFIED`: el contraste corre primero, y solo un rojo de la rama tras resolver código es duda (decisión 10)
- **Aceptado** — Crítico · Art. IX: faltan las reglas de `a3`, `a3n` y `a3c`, que miden el paso 6 → su fila, literal, y los tres en el GREEN (decisión 13); el candidato de saldo del ítem 4 no mueve la regla de nombrar la línea, que queda en el puntero del paso 6 y miden `m1` y `m3` (decisión 11)
- **Aceptado** — Importante · un conflicto mixto en `pair` no tiene regla → en `pair` resuelve el Markdown que solo añade y el `DD`, y deja el código; con duda no resuelve ningún fichero (decisión 2); `m6` lleva además un Markdown que solo añade, con la fila M6b
- **Aceptado** — Importante · no se dice qué corre con «Suites» o un gate que no filtra → las suites corren enteras, E2E incluidos, y el gate que no filtra entero (decisión 6 y un AND del requisito nuevo)
- **Rechazado** — Importante · la parada de `delegate` por duda no está entre las de «El perfil de control decide dónde para el agente» → el cierre ya queda «No terminado» hoy en `delegate` ante un conflicto o un rojo de la base: es un desenlace del cierre, no una parada nueva ni un desvío de la spec; esta feature quita casos, no añade ninguno
- **Aceptado** — Importante · M5b pasa aunque se ignoren los hallazgos, y el `--amend` no se ejercita → M5b exige el `spec.md` en el encargo; el arreglo con `--amend` queda «sin medir» con su porqué (decisión 14)
- **Aceptado** — Importante · el `DD` en `delegate` y `unattended` no se mide y depende de mergiraf → «sin medir» con su porqué (decisión 14); el requisito ya dice que sin mergiraf es duda
- **Aceptado** — Menor · la «Regla ante conflicto» de `control-profiles` no nombra el `DD` ni el Markdown → los nombra
- **Rechazado** — Menor · el Intent promete más de lo que mide `m5` → el antiobjetivo es «que un fallo semántico pase sin que nadie lea el merge», y `m5` mide que se despacha a quien lo lee
- **Aceptado** — Menor · el saldo solo cuenta la receta → medido por fichero: `SKILL.md` +11, `merge-recipe.md` +78; la parada si no baja va antes de la Task 2 (decisión 11)
