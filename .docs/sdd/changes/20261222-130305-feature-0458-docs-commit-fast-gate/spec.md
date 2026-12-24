---
id: 20261222-130305-feature-0458-docs-commit-fast-gate
feature: 0458
title: Un commit que solo toca documentación corre solo los tests que leen documentación
mode: lite
status: approved
created: 2026-12-22
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-22
---

# Spec — Un commit que solo toca documentación corre solo los tests que leen documentación

🦆 Hoy, commitear un ticket en `.docs/sdd/field-reports/` tarda 100 s, porque el pre-commit corre la comprobación de tipos y todos los tests. Con el cambio, ese commit corre solo los tests que leen documentación y las comprobaciones rápidas, y debe quedar por debajo de 20 s. Si el commit lleva además cualquier fichero que no sea documentación, corre todo como hoy. Y si mañana un test nuevo lee documentación y nadie lo apunta en ese grupo, la suite sale roja y lo dice.

Validación: agente — es herramienta de este repo y todo lo observable (qué corre, cuánto tarda, qué bloquea) lo mide el agente; además el repo valida en campo (`validation.mode: field`).

## Capacidades

- Modificadas: `kit-distribution` — qué corre el pre-commit de este repo en un commit que solo toca documentación

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (lite) — señales: ninguna de la rúbrica · tamaño: ~150 líneas en 7 ficheros
- Único (sonnet): si «documentación» deja fuera algo que el commit rápido puede romper, y si la vigilancia de `cli/test/docs-tests.ts` cubre lo que promete el delta
- Mínimo razonable: un revisor — no hay nivel más bajo

Review: 10 hallazgos, 10 aceptados → [review.md](review.md)

Fusión del delta probada en una copia: `kit-distribution.md: añadido «Un commit que solo toca documentación corre los tests que leen documentación»`.

1. Un commit de documentación deja de correr solo `cli:typecheck` y la `cli:test` entera. `kit:roadmap`, `kit:own` y `kit:skill-size` corren como hoy (1-4 s, en paralelo), y `kit:copies` sigue igual.
2. Los ficheros del commit se listan con `--no-renames`: mover `cli/x.ts` a `.docs/x.ts` corre la suite entera.
3. Un commit sin ficheros (`--allow-empty`) corre la suite entera, como hoy.
4. El código que vive dentro de `.docs/` (moldes `.ts` y `.mjs` de las campañas) cuenta como documentación.
5. La lista del grupo vive en `cli/test/docs-tests.ts`; la tarea se llama `cli:test-docs`, sin caché y sin `inputs`, porque calcular la huella de todo el repo cuesta ~26 s.
6. La vigilancia es un fichero de setup de vitest que anota, en el proceso de cada test, las lecturas, los listados y las comprobaciones de existencia (`existsSync`, `statSync`, `access`) de `node:fs` y `node:fs/promises`. Solo cuentan rutas bajo la raíz de este repo, no las de repos de juguete en temporales; listar la raíz no cuenta y listar `.docs/` sí. No ve lo que lee un proceso hijo.
7. El rojo de la vigilancia dice: «`<test>` lee `<fichero>`, que es documentación, y no está en `cli/test/docs-tests.ts`: añádelo».
8. Un nombre de la lista que no existe como fichero también es rojo, porque vitest lo ignoraría en silencio.
9. Los `*.slow.test.ts` no entran en el grupo ni se vigilan: el pre-commit no los corre hoy.
10. Los 20 s se miden sin otra suite en la máquina. `roadmap publish` e `id claim` se miden y se registran, sin objetivo propio.
11. Las «Reglas de la capacidad» de `kit-distribution` no cambian: son de lo que se distribuye, y esto es herramienta de este repo; el aviso y el límite van en los escenarios.
- Política de modelos (solo en `delegate`): revisor de la spec sonnet (hecho) · ejes de la revisión final: Spec opus+high, Código sonnet+high · sin sujetos · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- Documentación es `.docs/` entero y los `.md` de la raíz — «1», a la opción 1️⃣ de «¿Qué cuenta como documentación?»
- El grupo se vigila por la lectura real, no buscando en el texto — «1»
- Un merge corre lo mismo que hoy — «1»
- Un commit con algún fichero que no sea documentación corre lo mismo que hoy; `kit:roadmap` en todo commit y `kit:critical-path` en el de cierre; el RED de un patch va en `.temp/<id>/` — del prompt de arranque

## Intent

El pre-commit corre `cli:typecheck` y la `cli:test` entera en cualquier commit. Medido el 2026-12-22, antes del cambio: commit de un ticket 100 s, `sdd roadmap publish` 61 s, `sdd id claim` 67 s. Un commit de documentación debe pasar en menos de 20 s sin dejar de bloquear lo que la documentación puede romper.

## Scope

- Entra: elegir en `.githooks/pre-commit` qué corre según los ficheros; la tarea `cli:test-docs`; la lista del grupo y su vigilancia; los tests del hook; las dos frases de `operations.md` §Testing («El pre-commit de este repo corre el conjunto rápido» y «El RED de un patch se lanza con `SPEC_DIR` en el scratchpad», que pasa a `.temp/<id>/`); las frases de `steering/architecture.md` que describen qué corren `pre-commit` y `pre-merge-commit` y las tareas de moon; medir después los tres tiempos.
- No entra: el gate de cierre, la CI, los `*.slow.test.ts`, el pre-commit de los proyectos que usan el kit y acelerar el commit de código.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «el pre-commit corre el conjunto rápido» en todo commit | `.docs/sdd/steering/operations.md:50` · `.docs/sdd/steering/architecture.md:106` y `:112` | Scope: se reescriben |
| «`SPEC_DIR` en el scratchpad» del RED de un patch | `.docs/sdd/steering/operations.md:234` | Scope: `.temp/<id>/` |
| La tanda fija del hook («corre `kit:own` y `kit:skill-size` además de `cli:typecheck`») | `capabilities/kit-distribution.md`, «Las comprobaciones de las skills corren en el commit y en la CI» | sigue cierta, porque su caso toca `skills/`, y las dos comprobaciones de skills siguen en todo commit; delta, `ADDED` |

- Filas que implementa: 0458 → `ROADMAP.md`

## Approach

- Lista de ficheros de test en el hook, a mano y sin vigilancia: lo más corto, y el primer test nuevo que lea documentación queda fuera sin aviso.
- Búsqueda de texto como vigilancia: sencilla, con una excepción a mano por cada test que nombra `.docs/` en un molde.
- Elegido: lista más vigilancia de la lectura real — lo eligió el dev-lead: «1».

La lista inicial sale de medir: en una copia se cambian o quitan `.docs/` y los `.md` de la raíz y se anota qué tests se ponen rojos, y se suma lo que la vigilancia vea. La medida cubre los procesos hijos (`git ls-files`), que la vigilancia no ve. Candidatos de hoy: 14 ficheros, 508 tests, 13,3 s; con `moon` y `kit:roadmap`, 10 s en una tarea de prueba sin `inputs`.

## Dónde se prueba

- Qué corre el hook según los ficheros (solo documentación, mixto, renombrado desde código, vacío, cierre, merge limpio con `git merge --no-ff` que solo trae `.docs/` y merge con conflicto resuelto): `cli/test/kit/hooks.slow.test.ts`, con el repo de juguete que ya monta.
- Vigilancia y nombres de la lista: un unitario nuevo en `cli/test/kit/`, como los de `root-docs-links.test.ts`, con un caso por import con nombre, lectura asíncrona, listado, existencia y ruta `.docs/` de un temporal.
- Enlace roto en `README.md` y `THIRD_PARTY_NOTICES.md` editado a mano bloquean: a mano sobre este repo, porque `root-docs-links.test.ts` y `notices.test.ts` ya ven la regla.
- Tiempos: medidos a mano antes y después (ticket, `roadmap publish`, `id claim`); el `id claim` de «después», en un clon con remoto local.

## Términos y ADR

- Términos resueltos: documentación (en el pre-commit) — `.docs/` entero y los `.md` de la raíz
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `kit-distribution`

#### ADDED — Un commit que solo toca documentación corre los tests que leen documentación

- GIVEN un clon con `core.hooksPath` en `.githooks` y staged solo `.docs/sdd/field-reports/x.md`
- WHEN se ejecuta `git commit`
- THEN el pre-commit corre `cli:test-docs`, `kit:roadmap`, `kit:own` y `kit:skill-size`, y no `cli:typecheck` ni `cli:test`, y sin otra suite en la máquina tarda menos de 20 s
- AND con un enlace roto staged en `README.md` o con `THIRD_PARTY_NOTICES.md` editado a mano, el commit no entra
- AND con `ROADMAP.md` y `cli/src/x.ts` staged, con un `.ts` movido a `.docs/`, sin ficheros, o en un merge con conflicto o sin él que solo traiga `.docs/`, corre lo mismo que un commit de código
- AND un commit de cierre corre además `kit:critical-path`
- AND con un test que lee, lista o comprueba si existe `PRODUCT.md` y no está en `cli/test/docs-tests.ts`, `cli:test` falla con «`<test>` lee `<fichero>`, que es documentación, y no está en `cli/test/docs-tests.ts`: añádelo»
- AND un test que lee el `.docs/` de un repo de juguete en un temporal no da ese rojo
- AND con `kit/no-existe.test.ts` en la lista, `cli:test` falla y lo nombra

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,7h
- Estimación de implementación: 1h
- Base de la estimación: un hook de ~40 líneas, una tarea de moon y un setup de vitest; la incertidumbre está en interceptar las lecturas asíncronas y en la medida de la lista
- Confianza: media

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-22 | aprobada: «1» (Apruebo) |
