---
id: 20261203-164008-feature-0391-task-done-word-balance
title: Tasks — `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple
spec: ./spec.md
plan: ./plan.md
created: 2026-12-03
---

# Tasks — `sdd task done` mide «Topes de palabras» sobre la rama y no registra la task si no cumple (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0391-task-done-word-balance`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | `sdd task done` mide «Topes de palabras» y `spec words` lee `sin medir` | done | 6fc687a; arreglos de la revisión, en el cierre | |
| 2 | La plantilla deja de mandar montar la copia | done | 3ce015d | enmienda 2026-12-03 de la decisión 13 (CO2P-C) |

## Verificación por task

- [x] Task 1 — los comandos de su campo «Verificación» del plan
- [x] Task 2 — los comandos de su campo «Verificación» del plan, y el humo `co2p`

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

Ninguno.

## Revisión

- Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (plan), sobre 3ce015d
- Pasada de fix: juntada en el cierre, 6 hallazgos RED→GREEN (1 RED→GREEN, 1 test de orden que ya pasaba, 4 menores)
- Re-revisión: 3ce015d..juntada en el cierre, sdd-kit:effort-high + opus, los 6 hallazgos resueltos, un Minor nuevo (línea en blanco antes de finishTask), arreglado y revisado en el hilo

## Rulings

Task 1: Ruling: línea base del gate con 3 timeouts de 5 s en critical-path.test.ts > gitBase (develop bf4569ed1,
  worktree aparte) — el fichero solo pasa 32/32 en 16,8 s y cli:test entero pasó en la rama en el pre-commit; carga, no
  la rama; sigo y va al ticket — si fuera real, el gate de cierre lo vuelve a mostrar
Task 1: Ruling: los tests de task done corren en proceso (process.chdir + run, como sddIn de rulings.test.ts) con un
  repo compartido y una rama por caso, y el comando de tests es node -e console.log("tests ok") en vez de node -v —
  lanzar la CLI por caso tardaba 46 s y node -v no deja ver que el comando no corrió — si se equivoca, un caso arrastra
  estado de otro: cada caso parte de develop con checkout -f y borra el ledger
Task 1: Ruling: done.test.ts cambia frente a su copia RED solo en el tipado del bucle de casos (Record<string,
  string>[]) que pidió el typecheck — sin cambio de aserción — ninguno
Task 2: Ruling: la frase nueva cuenta 21 palabras (split(/\s+/)), no 19 como decía la decisión 12; saldo de
  sdd-templates −2, no −4 — corregida la cifra en spec (Enmiendas) y plan; saldo ≤ 0 se cumple — ninguno
Task 2: Ruling: humo co2p rojo en CO2P-C por la expresión de la decisión 13 (solo leía 41-43, el sujeto escribió el
  total 94) — desvío parado con ✋; el dev-lead aprobó «1»: CO2P-C acepta 93-95; veredicto recalculado sobre la misma
  salida, 1/1 — coste del humo 0,60 $ frente a 0,54 previstos
Task 2: Ruling: compactación — sigo con Native — queda 1 task
Final: Ruling: el paquete de revisión excluye dist/** — es la copia construida de skills/ y cli/, idéntica a su fuente —
  si se equivoca, un fallo del build no se revisa (el gate corrió sobre dist)
Final: Ruling: Código Minor 3 (agregación failed repetida en checkRows y checkChangedWords) — dos apariciones, bajo el
  umbral de tres; el revisor no pide acción — una tercera la extraería
Final: Ruling: Código Minor 5 (las líneas de filas que cumplen van a stderr junto a las que fallan) — lo fija la spec:
  al fallar, la línea de cada fila cambiada a stderr — si molesta, es otra spec
Final: Ruling: Código Minor 6 (not.toContain('Task 2: complete') pasa con ledger vacío) — el caso positivo del mismo
  fichero prueba que el ledger se escribe al cumplir — un ledger que nunca se escribe lo cazan los dos a la vez
Final: Ruling: Spec Minor (la forma «52 / sin medir», «sin medir a 52 no se nombra» y dos tasks seguidas no pasan por
  task done) — el filtro y el veredicto son los mismos que prueba words.test.ts y task done no guarda estado entre tasks
  — si divergen, words.test.ts y done.test.ts no lo verían juntos
Final: Ruling: Spec «Descartado» process.cwd() como raíz para monorepo — arreglado igual: el eje Código mostró que desde
  un subdirectorio con sdd-kit.json encontrado mide rutas mal y registra en falso; task done ya resuelve todo desde la
  raíz del repo — un monorepo con sdd-kit.json por app necesitaría --project-root, no pedido
Final: Ruling: Spec «Descartado» sdd-spec-approval «with the change made», contentsAtBase con Error genérico, filas no
  cambiadas sin nombrar — fuera del alcance o decididos en la spec (hallazgo 7, previo a la rama, decisión 3) — ninguno
  nuevo
Final: Ruling: Spec «no verificado» — tests: gate en verde sobre 3ce015d; spec words −2: ejecutado (17950 → 17948);
  regex CO2P-C: ejecutada con node -e; dist igual a su fuente: kit:build y su test en el gate; CI: la mira sdd-archive
Final: Ruling: rojo de molds.test.ts > reservas-cap (c1) en el gate del fix (extract.mjs salió con 1) — solo pasa 2/2;
  molde de sdd-archive que la rama no toca; carga de la máquina (CPU al 90 %) — si fuera real, la CI de la rama lo
  vuelve a mostrar
