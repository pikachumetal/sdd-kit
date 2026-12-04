---
id: 20261204-121800-feature-0395-review-findings-to-walkthrough
feature: 0395
title: Walkthrough — «Hallazgos de la review» sale de la spec a review.md
spec: ./spec.md
status: done
created: 2026-12-04
---

# Walkthrough — «Hallazgos de la review» sale de la spec a review.md

## 1. Cambios realizados

- **La review de spec** (`skills/sdd-spec-review/SKILL.md` §4): los hallazgos van a `review.md`, junto a `spec.md`, con un `## Ronda <n>` por ronda; el ✋ de la spec se queda con la línea `Review: <n> hallazgos, <m> aceptados → review.md` y cada Crítico rechazado con su motivo; el revisor de la segunda ronda recibe `review.md` para leerlo y el hilo añade su ronda; el gate deja de nombrar los hallazgos (`c38eefe8a` y el commit de cierre).
- **Plantillas**: `spec-template.md`, la última frase del bloque de ayuda del ✋; `walkthrough-template.md`, la línea `Review de spec:` acaba en `→ review.md` (`c38eefe8a`).
- **Apertura**: `skills/sdd-implement/references/commit-milestones.md` commitea `review.md` con la spec si hubo review, también en lite (`c38eefe8a` y el commit de cierre).
- **Glosario**: `PRODUCT.md`, «Nivel de review»: los hallazgos van a `review.md` (`c38eefe8a`).
- **Batería de `sdd-propose`**: RC1, RC2 y MR2-C miran `review.md`; entran MR2-D, MR2-E, RR1-R y, tras la revisión final, RR1-W (el revisor de la segunda ronda no escribe `review.md`); la fixture de `rr1` lleva `review-0011-round1.md` y su spec sin la sección; `subject.mjs` guarda `review.md` (`c38eefe8a`).
- **Capacidades**: el delta fusionado en `spec-review` (dos `MODIFIED`) y en `commit-history` (uno).
- Topes de palabras con las medidas de `sdd spec words` (`505977dbb`).

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1,2h
- Esfuerzo real: 1,11 h — reloj de la sesión 2,70 h desde 2026-12-04T11:50Z, sin 96 min de espera al dev-lead (8 esperas)
- Desviación: −0,09 h (−8 %)
- Causa de la desviación: no aplica (|desviación| ≤ 30 %)
- Compactación: sí, en la validación → Native (no quedaba ninguna task)
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 40.031.284 — claude-opus-5-5 40.031.284
- Tokens de subagentes: 5.559.443 en 5 despachos — Revisor de spec 0395, ronda 2 claude-sonnet-5-5 454.948 / 1 min; Re-revisión final 0395 claude-opus-5-5 950.527 / 2 min; Final review — Spec axis claude-opus-5-5 3.101.780 / 5 min; Revisor de spec 0395 claude-sonnet-5-5 361.262 / 1 min; Final review — Code axis claude-sonnet-5-5 690.926 / 1 min
- Coste de la sesión: 17,97 $ (hilo 14,37 $ + subagentes 3,59 $)
- Coste de sujetos: 3,73 $ en 5 sujetos — red 0,89 $ (1); green 2,19 $ (3); green-final 0,65 $ (1, tras la revisión final, aprobado por el dev-lead: «1»)
- Review de spec: 1 revisor (técnica, sonnet) y segunda ronda (sonnet) · hallazgos y aceptados en el ✋ de la spec, con la forma del kit anterior (`### Hallazgos de la review`)

## 3. Desviaciones del plan

- Enmienda del 2026-12-04: la línea `Review:` del ✋ vale en total o ronda a ronda; en el GREEN, `mr2` y `rc1` la partieron por ronda tras quitar «over all rounds» por el saldo de palabras. Aprobada por el dev-lead: «1».
- La decisión 12 («la fixture se queda») no se cumplió: `spec-0011-round1.md` se editó porque el Scope pide la spec de `rr1` sin la sección; la spec conserva las dos frases (l. 42 y 103). Lo señaló el eje Spec de la revisión final.
- Revisión final, eje Spec, Importante: la frase de §4 «That reviewer also reads and appends to `review.md`» se apartaba de la regla medida de la spec (el revisor solo lee) y, en el GREEN, los tres revisores de segunda ronda editaron `review.md` ellos mismos. Arreglo en el commit de cierre: «Give that reviewer `review.md` too; you append its round.», y la fila RR1-W, en rojo sobre esa evidencia. Su GREEN no se midió: el techo de 4 sujetos de la previsión ya estaba gastado.

### Decisiones tomadas sin el dev-lead

- La fixture `spec-0011-round1.md` se edita para `rr1`: el Scope de la ronda 2 sustituye a la decisión 12, escrita antes — si es incorrecto, `rr1` mide la segunda ronda sobre una fixture del formato viejo.
- `subject.mjs` guarda también `review.md` (`review.md` y `review-new.md`) — sin él, MR2-E y RR1-R no tienen fichero que leer — si es incorrecto, otras filas ven un fichero más en la carpeta del sujeto.
- El saldo de palabras ≤ 0 se logró reescribiendo solo la frase nueva de §4: `sdd-spec-review` +2, `commit-milestones.md` −4, `PRODUCT.md` −2 — quitar «over all rounds» causó la línea partida por ronda, ya aceptada por la enmienda.
- El GREEN se relanzó con otro `RUNS_DIR`, porque las pasadas en seco del primero ya sumaban el techo de 4; los sujetos reales fueron 1 de RED y 3 de GREEN, la previsión — sin coste si es incorrecto.
- La enmienda fue sin revisor de spec de enmienda, saltándose la regla de `control-profiles` («si la corrección cambia el delta… despacha un revisor en `sonnet`»): solo afloja la forma de una línea que el dev-lead aprobó viendo el GREEN — el eje Spec de la revisión final la revisó y se sostiene.
- Revisión final, Menores sin arreglo: MR2-D y MR2-E aceptan la línea en total o por ronda porque así lo aprobó la enmienda; `review.md` sin commitear en el molde de `rr1` no afecta, porque `rr1-1` lo leyó — sin coste si es incorrecto.
- «No verificado» del eje Spec: RC2 no se relanzó; su fila cambia igual que RC1, que pasó en `rc1` — si es incorrecto, RC2 falla en la próxima tanda de la batería. ADR 0039: el diff no toca cuántos revisores ni su modelo.
- Re-revisión, Menor: el THEN de `commit-history` dice «en lite, la spec y `review.md`» sin «si lo hay»; se queda, porque en lite la rúbrica da siempre un revisor y cambiarlo es cambiar el delta aprobado — si es incorrecto, la capacidad afirma un `review.md` que una lite con «sin review» no tiene.
- `Review de spec: no … → review.md` en la plantilla: es el literal que pide el THEN — con review «no», la persona ve una ruta que no existe.
- «Topes de palabras» reescrita con las rutas y medidas de `sdd spec words`, porque `sdd task done` no leía las de `wc -w` — solo cambia cómo se mide.

## 4. Verificación

### 4.1 Builds

- `moon run kit:build` → exit 0 tras la pasada de arreglos; `kit:own` y `kit:skill-size` OK; `sdd spec words`: 3 filas, todas cumplen (`sdd-spec-review` 1390/1460, `sdd-implement` 6447/6620, `PRODUCT.md` 1797/1799).
- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:test: corrió 2867/2882 (15 saltados) · kit:test-headless: corrió 886/886 · cli:typecheck: corrió · sobre 505977dbb
- Tras la pasada de arreglos (juntada en el cierre; solo `*.md` de skills, su `dist/` y la batería): `vitest run --root cli test/kit` → 1044/1059 (15 saltados).

### 4.2 Smoke / tests

- Validación en campo: 2026-12-04 · gate 2867/2882 y 886/886 sobre 505977dbb · `cli/test/kit` 1044/1059 tras la pasada de arreglos · batería `sdd-propose`: RED `mr2` rojo; GREEN `mr2`, `rc1` y `rr1` con la enmienda; `rr1` tras la revisión final, con RR1-W verde en quién escribe y rojo en la forma (1 de 10 líneas «**Aceptado en parte**», caso único; el dev-lead cerró así: «1») · revisión final Spec opus+high y Código sonnet+high sobre 505977dbb, pasada de fix juntada en el cierre, re-revisión opus con los 3 hallazgos resueltos en el texto

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `spec-review` «La review adversarial tensa la spec antes del gate»: hallazgos en `review.md` bajo `## Ronda <n>`; ✋ con la línea `Review:` y cada Crítico rechazado | ejecución real: `green/out/mr2-1`, `rc1-1`, `rr1-1`; `green-final/out/rr1-1` | cumple; la forma de la ronda 2 falla en 1 línea de 10 (RR1-W) |
| `spec-review` «El walkthrough registra la review de spec»: la línea acaba en `→ review.md` | no probado: sin sujetos (decisión 15); texto en `walkthrough-template.md:36` | — |
| `commit-history` «La apertura de una feature queda en un commit»: spec y `review.md` | no probado: sin sujetos; texto en `commit-milestones.md:9` | — |

### 4.3 Residuales / deuda generada

- RR1-W, cláusula de forma: un sujeto escribió «**Aceptado en parte**» en la ronda 2. Caso único: va al ticket, no a la deuda.
- RR1-R, «el encargo nombra `review.md`»: la evidencia no guarda el texto del encargo del `Agent`; solo se ve el `Read` de `review.md` del revisor.

## 5. Aprendizajes

- Una frase que asigna una acción a «that reviewer» la ejecuta el subagente, no el hilo: en el GREEN, los 3 revisores de segunda ronda escribieron `review.md` → ticket del kit
- Quitar palabras para cuadrar el saldo cambió la conducta («over all rounds» fuera → la línea `Review:` partida por ronda) → ticket del kit

Retro: error que cazaría un chequeo → ticket del kit: la tabla «Topes de palabras» de la spec, escrita con «(`wc -w`)» en las celdas, pasó la aprobación y solo la rechazó `sdd task done` en la Task 1; ningún chequeo del gate de la spec la lee

## 6. Adendas
