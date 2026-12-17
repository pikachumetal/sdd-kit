# Tasks — 0396 aviso de tamaño de spec y plan

Registro vivo. Estado y commit por task.

| Task | Estado | Commits |
| --- | --- | --- |
| 1 — `sdd spec size` y `size.ts` | hecha | 015eb27fe |
| 2 — `sdd plan size` y `noun` `plan` | hecha | a9907b151 |
| 3 — las dos skills llaman a los verbos | hecha | 41d8fa850 |

## Revisión final

Revisión final: Spec opus+high, Yes · Código sonnet+high, Yes · Arquitectura opus+high, Yes, juntada en el cierre

Pasada de fix: juntada en el cierre, 5 hallazgos (todos Minor): split de `parse`, constantes `DECISION_MAX`/`PLAN_MAX`, comentario recortado, tests de frontera, temporales en `afterEach`. suite cli:test 3083/3083.

Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, All findings addressed (0 abiertas, 0 roturas).

Validación en campo: gate verde (`cli:typecheck` · `cli:test` 3083/3083 · `kit:test-headless` 948/948); verificación en campo sobre la muestra 0383 con los verbos reales — 4/10 specs y 4/7 planes avisan (criterio de éxito de la spec); revisión final limpia (Spec/Código/Arquitectura Yes) + pasada de fix de 5 Minor + re-revisión All addressed. 0 sin revisar, 0 «no verificado» abierto.

## Rulings

- Línea base al HEAD limpio (84afa89) en el propio árbol, no en worktree detached — árbol limpio, sin RED aún; equivalente y más barato. Coste: un rojo ajeno se atribuiría a la rama; lo descarta el CI de la base.
- Task 1: tests en `cli/test/spec/size.test.ts`, no `cli/test/kit/` — patrón de retired/words/measured. Coste: solo ubicación.
- Task 1: API de `size.ts` = `parse`/`decisionItems`/`specSizeReport`/`planSizeReport`/`readArtifact` (el plan nombró otros) — más claros y cohesivos. Coste: Task 2 consume `planSizeReport`.
- Task 1: `readArtifact` (lee contenido) en `size.ts`, compartido; `existingArtifact` de `spec/verbs.ts` intacto; el string «no existe el artefacto:» queda en dos helpers (registro de Avisos = fuente única). Coste: divergencia del texto, lo pinan los tests.
- Task 1: `--help lista spec size` añadido a `cli.test.ts` (verde al añadir) para pinar el MODIFIED del `--help`.
- Task 1: fixtures de `size.test.ts` corregidos en aritmética (cabecera ✋ = 10 palabras, decisión repartida = 70); aserciones de salida sin cambio.
- Task 2: `planSizeReport` ya nació en Task 1 (módulo entero); Task 2 solo añade `planSizeVerb`, registra el `noun` `plan` e importa `size.ts` desde `cli/src/plan/verbs.ts`. Coste: ninguno, división de tarea.
- Task 3: la marca `sustituye` de plan-writing cita solo las dos frases («Compare…not a plan.»); la tercera (code blocks) se reescribe verbatim en el bloque y kit:copies la acepta. Coste: kit:copies rojo, ya verde.
- Task 3: saldo combinado −11 + 10 = −1 ≤ 0; recortada la reescritura de plan-writing para cumplir ✋ 6. Coste: rompería la promesa de saldo.
- Task 3: celda de spec-approval en «Topes» = 1180; el disco mide 1190 (< tope 1250). No toco la spec aprobada. Coste: celda desfasada, sin efecto (compara base↔disco).
- Final: ternario de 3 estados del fence no se extrae — un helper para una expresión queda superficial (code-style: módulos profundos). Coste: legibilidad menor.
- Final: `readArtifact` repite «no existe el artefacto:» (4ª copia) y mezcla fs/args — fuente única del literal es el registro de Avisos; unificar acoplaría `size.ts` a `spec/verbs.ts`. Coste: una copia de más.
- Final: `--artifact` a un directorio lanza EISDIR — hueco preexistente en todos los verbos, fuera del alcance. Coste: traza fea en un caso que nadie da hoy.
- Final: nombre `spec/size.ts` asimétrico (sirve a plan) — ambos ejes piden dejarlo hasta un tercer consumidor; carpeta nueva para ~120 líneas no compensa. Coste: lectura futura plan→spec como acoplamiento.
- Final: tie-break explícito de `topThree` no se quita — codifica «empate por aparición» del spec; el sort estable de Node lo dejaría implícito. Coste: una línea de más.
- Final: celda `spec.md:141` 1180 sin refrescar a 1190 — dato de medición en tabla de la spec aprobada; cambiar solo el número deja margen/«sin cambio» incoherentes, efecto nulo. Coste: baseline desfasado, sin efecto funcional.
