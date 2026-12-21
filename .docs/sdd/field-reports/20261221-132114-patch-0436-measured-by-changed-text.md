---
kit_version: 3.2.1
lane: patch
id: 20261221-125637-patch-0436-measured-by-changed-text
task: 0436
mode:
date: 2026-12-21
---

# Ticket para el kit — patch 0436: `sdd spec measured` lee el párrafo que el Scope reescribe

## Contexto

- Carril y modo: patch (fallo determinista)
- Skills del kit usadas: `sdd-propose`, `sdd-implement` (`patch-flow.md`), `sdd-debugging`, `sdd-tdd`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit (plugin de Claude Code, CLI en TypeScript con Vitest y moon), una persona
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: claude-sonnet-5-5 (un revisor del patch)
- Coste en reloj: 0,22 h frente a 0,6 h estimadas (−63 %), con el reloj desde el `Inicio` de `patch.md`
- Coste en tokens: 7.364.132 del hilo y 267.193 de subagentes, 2,95 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La solución que proponía la fila 0436 no podía funcionar: las filas de «Procedencia» están en castellano y las skills en inglés

- **Qué pasó**: la fila 0436 y el prompt de arranque dejaban abierto «cómo se casa el texto del párrafo con la fila de «Procedencia» (palabras compartidas, frase literal, umbral)». Al reproducirlo, el párrafo «Get them describing» de `skills/sdd-spec-writing/SKILL.md` está en inglés y la fila «Descubrimiento abierto, sin recomendación, hipótesis ni menú» de `tests/batteries/sdd-grilling/battery.md` está en castellano: no comparten ninguna palabra ni frase. Lo único que los une es que el párrafo nombra `` `sdd-grilling` ``. Paré para preguntar al dev-lead, porque la regla que quedaba listaba la batería entera de `sdd-grilling` (19 filas), y su frase pedía «sin listar media batería». Eligió esa regla.
- **Fuente**: `ROADMAP.md`, fila 0436 («Solución por confirmar: que `spec measured` lea el texto de los párrafos que el Scope toca y lo case con las filas de «Procedencia» de todas las baterías»); `skills/sdd-spec-writing/SKILL.md:62`; `tests/batteries/sdd-grilling/battery.md:85`; `patch.md` del patch 0436, §2 y §3
- **Dónde en el kit**: `skills/sdd-roadmap/SKILL.md`, el triaje que escribe la «Solución» de una fila de deuda; Art. III de la constitution (las skills en inglés y el texto humano, también las baterías, en castellano)
- **Por qué el kit no lo evitó**: el triaje escribe una solución propuesta sin comprobar que los dos textos que quiere casar están en el mismo idioma; nada le pide probarla sobre el caso de la fila
- **Coste**: una parada del dev-lead antes de abrir el patch (sin respaldo en minutos: fue antes del `Inicio` de `patch.md`)
- **Propuesta**: que una fila cuya solución casa texto de skills con texto de baterías nombre en el triaje el idioma de cada lado; o que `sdd spec measured` lo documente en «Límites» de la capacidad `cli` (ya lo hace este patch: solo une el nombre de la skill)
- **Verificada**: sí — contrastado con `skills/sdd-spec-writing/SKILL.md:62` y `tests/batteries/sdd-grilling/battery.md:85`
- **Criterio de aceptación**: GIVEN una fila de deuda cuya solución casa texto de una skill con una fila de «Procedencia» WHEN `sdd-roadmap` la tría THEN la «Solución» dice qué une los dos textos en idiomas distintos, o la deja «por medir»

### 2. El reloj de un patch empieza en el `Inicio` de `patch.md` y deja fuera la reproducción de `sdd-propose`

- **Qué pasó**: reproduje los dos casos, medí cuántas skills nombra el fichero y paré con la pregunta del dev-lead dentro de `sdd-propose`, antes de abrir `patch.md`. El `Inicio` se escribe en el paso 3 de `patch-flow.md`, y `sdd session tokens` midió «0,22 h — reloj de la sesión 0,22 h desde 2026-12-21T12:56Z»: la desviación queda en −63 % sin contar esa parte. La 0442 cerró con −54 % por una causa parecida («la causa ya venía reproducida en la fila y en el brief»).
- **Fuente**: `patch.md` del patch 0436, §5; `sdd session tokens --path <worktree> --branch patch/0436-measured-by-changed-text --artifact <carpeta>` → «Esfuerzo real: 0,22 h — reloj de la sesión 0,22 h desde 2026-12-21T12:56Z»; `patch.md` del patch 0442, §5, «Desviación: −54 %»
- **Dónde en el kit**: `skills/sdd-implement/references/patch-flow.md`, paso 3 (`- Inicio:` con la hora UTC de apertura)
- **Por qué el kit no lo evitó**: el paso fija el `Inicio` al abrir `patch.md`, y en un fallo la investigación de `sdd-propose` («reproduce a reported failure») va antes
- **Coste**: la calibración de patches recibe un ratio de 0,37 que no incluye la investigación (sin respaldo de cuántos minutos fueron)
- **Propuesta**: que el `Inicio` de un patch sea el arranque de la sesión que lo abre, o el de `sdd-propose`, y no la creación de `patch.md`
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN un patch cuyo `sdd-propose` reproduce el fallo y para con una pregunta antes de abrir `patch.md` WHEN el cierre corre `sdd session tokens` THEN el reloj incluye el tiempo desde el arranque de `sdd-propose`

## Lo que hice por iniciativa propia

- Pasé la spec real de la 0435 por el verbo después del fix para comprobar que sigue sin listar esas filas (no cita el párrafo con «literal»), y lo dejé en `patch.md` §4 como caso 5. Así el dev-lead sabe que el arreglo exige que el Scope cite el párrafo.

## Funcionó, no tocar

- El revisor sonnet del patch encontró la lectura fuera de la raíz (`../`) con una reproducción concreta, en 1 min.
- `sdd merge --sync` dijo «base: al día» y el merge con `--verified-at` no repitió el gate.

## Menores

- En la pregunta del carril conté 17 filas de `sdd-grilling` en vez de 19, porque mi `grep` excluía las filas que empiezan por «R». Está corregido en `patch.md` §3 — no localizado.
- `sdd id claim` esperó más de 2 min el cerrojo de merge de otra rama, y mi `| tail` ocultó la línea «Esperando el cerrojo de merge» hasta el final — no localizado (el verbo sí la escribe).
