---
id: 20261209-182002-feature-0415-measured-rules-listing
title: Tasks — El repaso de coherencia lista las reglas medidas que la spec toca
spec: ./spec.md
plan: ./plan.md
created: 2026-12-10
---

# Tasks — El repaso de coherencia lista las reglas medidas que la spec toca (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0415-measured-rules-listing`

## Estado de las tasks

Status: `pending` → `in_progress` → `done` (o `blocked` / `skipped`). Una task cerrada que cambia por una enmienda no se reabre: lleva en «Notas» `afectada por enmienda <fecha> → Task N`, y la Task N nueva hace el trabajo; si la enmienda solo cambia la task en curso, sigue en ella con la nota.

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El verbo `sdd spec measured` | done | f4e9b53 | afectada por enmienda 2026-12-10 → Task 3 |
| 2 | La plantilla, el repaso de coherencia y el catálogo | done | — | saldo conjunto −1 (sdd-spec-approval +7, sdd-templates −8); controles tras la Task 3 |
| 3 | enmienda 2026-12-10: la señal suma las líneas `- Entra:` del Scope | done | — | sobre la spec lista `co9` (measured-output.txt) |
| 4 | fallo de validación: §1 dice qué hacer con la salida de `spec measured` | done | 912ead1, 0fa0f17 | `mr2-2` de `control-fix` sin la fila; saldo conjunto −1 (sdd-spec-approval +7, sdd-templates −8) |

## Verificación por task

- [ ] Task 1 — los comandos de su campo «Verificación» del plan
- [ ] Task 2 — los comandos de su campo «Verificación» del plan, más la lenta (controles)
- [ ] Task 3 — los comandos de su campo «Verificación» del plan

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Revisión final

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 906/906 · cli:typecheck: corrió (sin errores) · cli:test: corrió 2927/2943 (16 omitidos)
Revisión final: Spec opus+high, con arreglos · Código sonnet+high, lista · Arquitectura no (plan), sobre 760c442
Pasada de fix: aa587fd, 5 hallazgos RED→GREEN
Re-revisión de la Task 4: 912ead1, sdd-kit:effort-high + sonnet, 3 hallazgos: 2 aceptados (arreglo sin revisar, ver ✋ del cierre), 1 sin cambio
Gate tras la Task 4: `moon run kit:test-headless cli:typecheck cli:test --affected --base 760c442` → kit:test-headless 906/906 · cli:typecheck sin errores · cli:test 2936/2952, sobre 0fa0f17
Re-revisión: 760c442..aa587fd, sdd-kit:effort-high + opus, 14 de 16 resueltos; los dos desvíos, aprobados por el dev-lead (Spec I1: enmienda de `feature-flow` en `spec.md`; Spec I4: MR2-A queda como está, desvío en el walkthrough)

## Rulings

Ruling: ninguno en el scan.
Task 1: Ruling: dist/ reconstruido con moon run kit:build dentro del commit de la task — el pre-commit (dist.test.ts) lo
  exige — coste si es erróneo: ninguno, es salida del build
Task 2: Ruling: frase de la plantilla «Una por candidata de `spec measured` que se mueve» y en §1 solo la orden del
  verbo — saldo conjunto ≤ 0 (regla 6) — coste si es erróneo: el sujeto no sabe qué hacer con la salida en §1 (lo miden
  mr2/co9)
Task 2: Ruling: la verificación lenta (controles) pasa a después de la Task 3 — mide el verbo final, no el de la Task 1
  — coste si es erróneo: ninguno, mismos sujetos
Task 3: Ruling: un fichero citado por ruta y por basename cuenta una vez (test nuevo «matches a file named both by its
  path and by its basename») — sin eso, el Scope de esta spec apagaba las candidatas de spec-template.md — coste si es
  erróneo: una candidata de más
Task 3: Ruling: capability merge re-verificado sobre una copia de cli.md de la base (solo capabilities/), no de
  .docs/sdd entera — la copia entera tarda >120 s por red/ — coste si es erróneo: ninguno, merge solo lee capabilities/
Ruling: controles mr2 co9 co7 co8 t1 ×2 → 10/10 puerta verde, 9,59 $ (previsión 7,47 $) — kit de la rama en 45a50bc —
  coste si es erróneo: ninguno
Ruling: MR2-A de la batería sdd-propose nombra la segunda salida correcta (fila puesta en el repaso tras spec measured,
  antes del revisor), commit 7ecc194 — operations.md regla de la 0173; mr2-2 lo muestra — coste si es erróneo: un
  revisor que no ve el Art. IX pasa si la fila ya estaba (MR2-B sigue exigiendo la fila)
Ruling: fila L sin leer en co8-2, co9-1, t1-1, t1-2 (narración en inglés entre llamadas) — preexistente (0404: 5/35 con
  el kit anterior), la feature no añade texto en inglés — coste si es erróneo: un rojo de idioma sin atribuir; va al
  ticket
Final: Ruling: Código C5, MeasuredResult con la forma de RetiredResult — se queda: la coincidencia de forma es casual y
  cada verbo nombra su resultado — coste si es erróneo: un tipo de 4 líneas
Final: Ruling: Código C8 (SKILL.md suelto con un solo SKILL.md tocado) — se queda: lista de más, que es seguro
  (decisión 4) — coste si es erróneo: una candidata de ruido
Final: Ruling: Spec M1 (§1 solo manda correr el verbo) — se queda: el saldo (regla 6) y la plantilla dice qué hacer con
  la salida; mr2 2/2 llena la fila — coste si es erróneo: un repaso que corre el verbo sin usar su salida
Final: Ruling: Spec M6, --project-root sin tests/batteries da «sin reglas medidas candidatas» y 0 — se queda: es lo
  correcto en un proyecto consumidor sin baterías, y la decisión 6 fija 0 — coste si es erróneo: un root mal escrito
  pasa sin aviso
Final: Ruling: «no verificado» saldo y topes — verificado: spec words 2 filas cumplen (+7, −8)
Final: Ruling: «no verificado» docs-claims, capability check y gate — verificado: gate y suite en esta sesión,
  capability check 0
Final: Ruling: «no verificado» calificación de los 10 controles — se queda sin releer: verdict.md con lecturas citadas
  en out/readings.txt — coste si es erróneo: un verde mal calificado
Final: Ruling: «no verificado» glob y ruta del lado de la batería — lo fija describe('isNamed') de retired.test.ts
  (ruta, glob, basename no único)
Final: Ruling: Declined (Spec) tocar sdd-spec-approval no lista la batería de sdd-propose — se queda: diseño de la
  decisión 7; el Scope lo cubre tras la enmienda — coste si es erróneo: una candidata menos
Final: Ruling: Declined (Spec) ruta completa en batería frente a basename suelto en la spec — se queda: decisión 4 del
  plan — coste si es erróneo: una candidata menos
Final: Ruling: Declined (Spec) nombres de skill de una letra en fixtures — se queda: las skills reales tienen nombres
  largos — coste: ninguno
Final: Ruling: Declined (Spec) calidad del código — la cubrió el eje Código
Final: Ruling: Declined (Código) redacción de §1 y de la plantilla — la cubrió el eje Spec (I3, M1)
Final: Ruling: Declined (Código) saldo de palabras — medido: spec words cumple
Final: Ruling: Declined (Código) MR2-A — es I4 del eje Spec: pregunta al dev-lead
Final: Ruling: Declined (Código) frontera measured.ts → retired.ts — sin eje Arquitectura (plan no); 6 símbolos de un
  hermano de la misma carpeta — coste si es erróneo: acoplamiento entre dos verbos de spec
Final: Ruling: Declined (Código) catálogo de cli.md — revisado por el eje Spec; ampliado en la pasada
Final: Ruling: Declined (Código) dist/ — salida de kit:build, mismo blob que la fuente
Final: Ruling: Declined (Código) falsos positivos de «» comunes o palabras con punto en Entra — reducido: ya solo cuenta
  lo entrecomillado; el resto, lista de más (decisión 4)
Final: Ruling: re-revisión, sectionLines de retired.ts con el mismo nombre que la de capabilities/sections.ts — se
  queda: módulos distintos, import explícito y firmas distintas que el typecheck separa — coste si es erróneo: un import
  equivocado que tsc rechaza
Final: Ruling: re-revisión, un sub-bullet sangrado bajo una línea Entra se pega a ella — se queda: lista de más, que es
  seguro (decisión 4); los Scope de la plantilla son planos — coste si es erróneo: una candidata de ruido
Task 4: Ruling: sale «The reviewers read the spec after this pass, not instead of it.» de §1 para compensar la frase
  nueva — el Overview ya fija el orden (pasada, review, gate) y ninguna batería la mide — coste si es erróneo: un hilo
  que lanza la review antes de acabar el repaso
Task 4: Ruling: re-revisión 912ead1 (sdd-kit:effort-high + sonnet), 2 hallazgos aceptados — la fila va por cada regla
  que se mueve, la liste el verbo o no (AND de feature-flow), en frase propia al final del párrafo para que «that table»
  no cambie de antecedente; sale también «Its message opens with the phase notice.» de §1, que el include phase-notice
  del Overview ya dice — coste si es erróneo: mr2 de control-fix2 midió la redacción de 912ead1, no esta; para el caso
  listado dicen lo mismo
Task 4: Ruling: hallazgo 3 de la re-revisión (frase de los revisores quitada) — sin cambio: la regla sigue en el
  Overview, §2 y la tabla de racionalizaciones
Task 4: Ruling: compactación — sigo con Native — queda 1 task
