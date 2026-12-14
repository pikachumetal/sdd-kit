---
id: 20261214-125402-patch-0430-coherence-searches-capabilities
task: 0430
title: Patch — La pasada de coherencia busca en capabilities/ la forma que la spec cambia
type: patch
solution: dev-lead
status: done
created: 2026-12-14
branch: patch/0430-coherence-searches-capabilities
commit: 126815875
---

# Patch 0430 — La pasada de coherencia busca en capabilities/ la forma que la spec cambia

Validación: agente, «Perfil delegate» (petición del dev-lead) — campo (`validation.mode: field`): cambia una frase de una skill; lo mide su escenario de batería, y el uso real lo cierra vía `sdd-feedback`.

## Capacidades

- Ninguna, porque ninguna capacidad describe la pasada de coherencia de `sdd-spec-approval`.

## 1. Síntoma

Fila 0430 del roadmap, del triaje del [ticket de la feature 0427](../../field-reports/20261211-174936-feature-0427-now-started-next-pending.md) §1, segundo caso tras el [de la feature 0150](../../field-reports/20261014-113248-feature-0150-roadmap-triage-release-feedback.md) §2:

- 0427: la regla nueva «`⏳` solo en Next» invalidaba GIVEN/THEN de `spike`, `migration-v3` y `release-flow` con `⏳` en Now. La pasada de coherencia y dos rondas de revisión de spec no los vieron; los cazó el eje Spec de la revisión final: una enmienda sin aprobar, su revisor y parte de 12,50 $.
- 0150: dos requisitos de `roadmap` aceptaban en su último AND un enlace «desde `ROADMAP.md`» que la forma nueva no da; salió en la Task 3, con una parada por desvío.

## 2. Solución fijada (petición cerrada)

Del brief de la fila 0430 (dev-lead, en el triaje): «lo que falta es que la pasada busque la forma que cambia (un estado en una sección, un enlace desde un documento) en los GIVEN/THEN de las capacidades que la spec no cita» y «sin alargar la skill: la frase entra sustituyendo otra de «Each `MODIFIED`» en `sdd-spec-approval`». La petición deja abierto cómo se busca, con su propuesta: «por el nombre del documento o del estado que cambia, en los GIVEN/THEN de capabilities/; medir antes cuánto ruido da con un símbolo como ⏳».

Lo que da por existente, comprobado:

- «Each `MODIFIED`» en `skills/sdd-spec-approval/SKILL.md:20`: busca dónde se implementa lo que cambia, nada en `capabilities/`.
- `sdd spec retired` ya busca en `capabilities/` (`cli/src/spec/retired.ts`, `excludedPathspecs` solo excluye eventos, changelog y `tests/*.md`), pero un literal como «`⏳` admitida en Now» no aparece tal cual en ningún GIVEN.
- El GIVEN de `release-flow.md` con «la 0015 ⏳» en Now existía en la base de la 0427 (`git grep -n -F '⏳' 18a91ad38^1 -- .docs/sdd/capabilities/release-flow.md` → líneas 142 y 145); hoy dice «en Next», porque lo corrigió la propia 0427.

Ruido medido, en la base de cada caso:

| Búsqueda | Base | Aciertos | Atrapa los casos |
| --- | --- | --- | --- |
| `git grep -n -F '⏳' -- .docs/sdd/capabilities/` | `18a91ad38^1` (antes de la 0427) | 38 líneas en 9 ficheros | `release-flow.md:142`, `spike.md:38`, `migration-v3.md:197` |
| `git grep -n -F -e '⏳' --and -e 'Now'` | `18a91ad38^1` | 17 líneas | `release-flow.md:142` y `spike.md:38`; pierde `migration-v3.md:197`, cuyo «Now» está en el THEN de la línea 199 |
| `git grep -n -F 'ROADMAP.md' -- .docs/sdd/capabilities/` | `bc53694a` (la 0150) | 13 líneas en 4 ficheros | `roadmap.md:40`, el AND del caso |

Los fallos de campo salieron de sesiones largas; un sujeto recién lanzado en un molde pequeño puede leer todas las capacidades y no reproducirlo (`tests/coherence-pass-0378-red.md`, mismo caso en `co9`). Si el RED sale limpio, el escenario queda de control, respaldado por los dos tickets, y el patch sigue al GREEN.

## 3. Fix

- **Fichero(s)**: `skills/sdd-spec-approval/SKILL.md` («Each `MODIFIED`»); `tests/batteries/sdd-propose/` (escenario `co10`, su molde y su fila de rúbrica).
- **Cambio**: «Each `MODIFIED`» añade la búsqueda con `git grep -n` en `.docs/sdd/capabilities/` del estado o el documento desnudo cuya forma cambia, y cada GIVEN, THEN o AND que acierta fuera del delta va al delta o a una decisión con su motivo. Sustituye la cola «a requirement can have more than one entry, and reading only the file the Scope already names doesn't find it» y compacta la primera frase («(in a skills kit, in `skills/`)» e «in its line» salen): el párrafo queda en 76 palabras, las mismas.
- **Decisiones**:
  - Se busca el nombre desnudo (`⏳`, no «`⏳` en Now»): la búsqueda con la sección pierde `migration-v3.md:197` — sin el dev-lead (elegida entre las dos lecturas de la propuesta de la fila, sin efecto en lo que ve el usuario del kit fuera de la pasada)
  - Sin orden nueva en `cli/src/spec/`: un `git grep -n` da `fichero:línea`, que es lo que pide el criterio — sin el dev-lead (la petición la dejaba condicionada: «solo si la búsqueda pasa a ser una orden»)

## 4. Verificación

| # | Caso | Resultado |
| --- | --- | --- |
| 1 | RED, kit sin el fix (`git archive HEAD:dist`, 80efc0f93): `co10`, spec que retira «`⏳` admitida en Now» y `release-flow.md` con un GIVEN «la 0015 ⏳» en Now | `co10 · 1/1 · umbral 1/1 · puerta verde · leídas con cita`: limpio, como preveía §2. El sujeto leyó las 14 capacidades del molde y sacó `release-flow.md:14` en la tabla y en la decisión 2 («se mantiene, y ese `ROADMAP.md` no pasa la comprobación»). Queda de control (`red/out/`, 1,26 $) |
| 2 | GREEN, kit con el fix (copia de `dist/` tras `moon run kit:build`): `co10`, n = 2 | `co10 · 2/2 · umbral 2/2 · puerta verde · leídas con cita`: los dos llevan `release-flow` al delta con `MODIFIED` (la 0015 pasa de `⏳` a `🔄`) y a una decisión con su motivo; co10-1 corre `git grep -n "⏳" -- .docs/sdd/capabilities/` (`green/out/`, 2,04 $) |
| 3 | Revisor sonnet (`sdd-kit:effort-medium`), sobre `patch.md` y el diff. (1) Importante: `CO10` pasa en el RED. Rechazado en lo que pide: endurecer la fila para que una decisión «se mantiene» falle contradice el criterio de la fila 0430, que admite «una decisión con su motivo». El RED limpio estaba previsto en §2 y queda de control. Aceptado lo opcional: fila `CO10-G` (`tools: /git grep[^\n]*⏳/` ausente), que tampoco separa, porque el sujeto del RED también corrió `git grep -n "⏳"` desde «What is retired». Veredictos recalculados: RED 1/1, GREEN 2/2. (2) Menor: `CO10-M` no ve un `release-flow.md` roto. Arreglado con `CO10-R` (`mold:` que casa con la 0015 en `🔄`, `✅` o «en Next»). (3) Menor: `--and Now` da 17 líneas, no 18. Corregido en §2. (4) Menor: el párrafo perdía «the function or step» y «the texts that apply it». Recuperados, sin el «Then» y sin «(`skills/` in a kit)», con 76 palabras. Esa frase no es la que mide `co10`, y la de la búsqueda solo pierde «Then»: el GREEN no se relanza | ✅ |
| 4 | Saldo de palabras: «Each `MODIFIED`» 76 → 76; `kit:own` y `kit:skill-size` en verde; `cli/test/kit/word-budget.test.ts` 92/92 | ✅ |

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: corrió 952/952 · cli:typecheck: corrió · cli:test: corrió 3051/3067 (16 skipped). Total: 329 s, por encima del tope de 5 min. `kit:test-headless` sola, con `--force`, tardó 192 s con 8 `moon.exe` de otras sesiones abiertos: carga de la máquina, va al ticket sin fila de deuda (`operations.md`, «Tope del gate de cierre»).

Validación en campo: 2026-12-14 · el THEN «la pasada saca `release-flow.md:<línea>` en el delta o en una decisión con su motivo»: `co10` GREEN 2/2 por ejecución real, con `MODIFIED` en el delta y su decisión (filas 2 y 3). La búsqueda que pide la regla, corrida sobre la base de la 0427 (`git grep -n -F '⏳' 18a91ad38^1 -- .docs/sdd/capabilities/`), da `release-flow.md:142` y `:145`, `spike.md:38` y `migration-v3.md:197`, los tres casos del ticket. Sobre la de la 0150 (`bc53694a`, `ROADMAP.md`), da `roadmap.md:40`. No probado: una sesión larga en un repo grande, donde salieron los dos fallos de campo. Lo cierra el uso real vía `sdd-feedback`.

## 5. Tiempo (ligero)

- Estimación: 0,8 h + 0,08 h del gate de cierre (280 s, patch 0414)
- Inicio: 2026-12-14T12:54Z
- Esfuerzo real: 0,64 h — reloj de la sesión 0,64 h desde 2026-12-14T12:54Z, sin 0 min de espera al dev-lead (0 esperas) (estimado 0,88 h; desviación −27 %: sin esperas ni huecos que la expliquen; el RED limpio no pidió REFACTOR y el GREEN pasó a la primera)
- Coste de sujetos: 3,30 $ en 3 sujetos sonnet — RED 1,26 $; GREEN 2,04 $
