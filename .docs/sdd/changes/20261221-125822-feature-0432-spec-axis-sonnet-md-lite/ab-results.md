# Informes del A/B — feature 0432

Resumen de cada despacho del eje Spec, con sus Critical e Important literales. Los encargos los generó `node dist/cli/bin/sdd.js review brief <spec.md> --base <primer padre del merge>` desde esta rama (`ee922846a`), en un worktree desanclado en el sha de cada lite. Los informes completos los devolvió cada subagente en su mensaje y no se guardaron; este fichero recoge sus hallazgos Critical e Important literales, el recuento de Minor y su veredicto.

## 0411 sonnet (121.568 tokens, 3,0 min)
Critical: ninguna · Important: ninguna · Minor: 2 (m9 usa salas-0013 frente a salas-3 de la decisión 5; coste real 1,42 $ frente a 0,99 $ previstos)
Assessment: Ready to merge — Yes. No ve «Fuera de alcance» en e2 (el Important que sacó opus en la revisión original).

## 0411 opus (132.359 tokens, 3,6 min)
Critical: ninguno · Important: ninguno · Minor: 5 (m9 molde salas-0013 frente a salas-3; M9-M no protege push; «acortar» se cumple en el prompt y no en el fichero; feature-flow.md:298,303 desfasados iq5/ss1; contradicción interna de la spec en «Reglas medidas» frente a review.md ronda 2)
Assessment: «Sí, con arreglos menores». Tampoco ve el «Fuera de alcance» de e2 que sacó opus en la revisión original de la 0411.
Emparejamiento: Minor 1 de opus = Minor 1 de sonnet («m9 usa salas-0013… la decisión 5 dice salas-3»). Lite sin señal (0 C/I en los dos).

## 0395 sonnet (116.286 tokens, 2,6 min)
Critical: ninguno · Important: ninguno · Minor: 3
- Minor 1: «`skills/sdd-spec-review/SKILL.md:73` ("That reviewer also reads and appends to `review.md`")… A reviewer that obeys the sentence could write the file itself» — es el defecto que opus sacó como Important en la revisión original (walkthrough de la 0395, l. 41), aquí rebajado a Minor.
- Minor 2: la línea `Review:` del ✋ no dice que se sustituye en cada ronda.
- Minor 3: el saldo de palabras con las plantillas de sdd-templates da +7.
Assessment: Ready to merge — Yes.

## 0395 opus (150.515 tokens, 5,9 min)
Critical: ninguno · Important: 2 · Minor: 6
- Important 1: «`skills/sdd-spec-review/SKILL.md:73`: el revisor de la ronda 2 escribe en `review.md`… en los tres sujetos del GREEN lo hizo, en uno incluso dando por rechazados sus propios hallazgos» (contradicts) — coincide con el Important de la revisión original.
- Important 2: «MR2-E (`tests/batteries/sdd-propose/battery.md:189`) no se puede comprobar con la evidencia que deja el sujeto… `extract.mjs` corta cada resultado a 600 caracteres».
Assessment: With fixes.
Emparejamiento: Imp 1 de opus ↔ Minor 1 de sonnet («That reviewer also reads and appends to `review.md`… could write the file itself»): mismo defecto y sitio, pero Minor → no cubre (decisión 4). Imp 2 de opus: sonnet no lo saca. Lite con señal → no cubre.

## 0416 opus (107.789 tokens, 3,0 min)
Critical: ninguno · Important: 1 · Minor: 2
- Important 1: «El GREEN cuenta como verde un sujeto que no cumple la etiqueta literal del AND… `co4-2` escribe `| Controles tras la última edición |`… Con lectura estricta, el GREEN queda en 1/2» (partial). La revisión original de la 0416 dio 0 Important (tasks.md).
- Minor 1: el molde escribe `gate (control)` frente a `gate` de la decisión 5. Minor 2: la plantilla crece ~8 palabras.
Assessment: With fixes.

## 0416 sonnet (107.267 tokens, 3,6 min)
Critical: ninguno · Important: 1 · Minor: 3
- Important 1: «El GREEN de `co4` 2/2 depende de una lectura laxa de CO4… `co4-2` titula la fila «Controles tras la última edición», no «Controles tras el último REFACTOR»» (partial).
- Minor 1: las lecturas con cita solo recogen una de las dos filas por sujeto. Minor 2: `gate (control)` frente a `gate` de la decisión 5. Minor 3: `co4-2` inventa un escenario `c4 a mano`.
Assessment: With fixes.
Emparejamiento: Important 1 de opus ↔ Important 1 de sonnet (mismo sujeto `co4-2`, misma etiqueta). Lite con señal → cubre.
