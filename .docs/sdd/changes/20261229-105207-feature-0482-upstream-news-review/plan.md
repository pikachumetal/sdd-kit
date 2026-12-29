---
id: 20261229-105207-feature-0482-upstream-news-review
feature: 0482
title: Plan de implementación — Spike: qué traen de nuevo las fuentes del kit y qué nos sirve
spec: ./spec.md
status: approved
created: 2026-12-29
---

# Plan de implementación — Spike: qué traen de nuevo las fuentes del kit y qué nos sirve

## Decisiones que he tomado yo — valida estas

1. **La unidad de impeccable es el commit de primera línea** (`git log --first-parent`, 202 en el rango): el repo no trae changelog, solo un enlace a su web. Cumple la «entrada de changelog» de O1, y `research.md` lo dice.
2. **La cobertura la comprueba un script**, `coverage.mjs`: saca las entradas de los tags y falla si una no tiene fila, si una fila no existe o si una ruta citada no está en su tag.
3. Modelo: las tres tasks las hace esta sesión (Native, spike), sin subagentes.
4. Revisión final: eje Spec (`sdd-kit:effort-high` + `opus`) y eje Código (`sdd-kit:effort-high` + `sonnet`). Sin eje Arquitectura.
5. Coste estimado: 1 h de sesión; revisión final, ~3 $.
6. Review Focus: 4 entradas; ver la sección.

**Goal**: una `research.md` con una fila por función nueva de las cuatro fuentes, 5 propuestas como mucho y la respuesta sobre la 0382.

**Architecture**: `coverage.mjs extract` lee los clones por tag y escribe `out/entries.tsv`. Cada entrada se clasifica a mano en `out/classified.tsv` con el id de su fila. `coverage.mjs check` cruza los dos ficheros con `research.md`.

**Tech Stack**: Node (`.mjs`, solo `node:*`) y git.

**Spec**: `./spec.md`

**Ejecución**: native, porque es un spike (el carril lo fija). La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para el eje Spec de la revisión final.

**Eje Arquitectura**: no — solo un script y documentos en la carpeta del spike.

## Restricciones globales

### De código

- Los clones de `SDD_UPSTREAM_DIR` solo se leen, y siempre por tag (`git show <tag>:<ruta>`): ni `checkout` ni `pull`.
- Rangos: OpenSpec 2.3.0 a 2.5.0; Spec Kit, de después de la 1.2.6 a la 1.5.1; impeccable, de después de `skill-v4.13.15` a `skill-v4.13.22`; Wondel, `harness-audit` y `hillclimb` en `v1.11.0`.
- `verify-change.ts` de OpenSpec 2.5.0 no se vuelve a leer.
- Veredictos, solo tres: `se trae`, `ya lo tenemos`, `se descarta`; cada uno con su motivo.
- Toda cifra de `research.md` sale de un fichero de `out/` o de una orden escrita junto a ella.
- Lo que no se midió se llama hipótesis, también en los descartes.
- Art. X: sin comentarios que repitan el código ni que citen documentos; nombres en inglés; funciones ≤ 20 líneas y ≤ 3 parámetros; early returns; texto humano en castellano con tildes.

### De proceso

- Commits: tipo/scope en inglés, título y cuerpo en castellano; apertura, uno por task y cierre.
- Política de modelos: decisiones 3 y 4.

## Review Focus

- Una entrada de Spec Kit mezcla un arreglo y una función nueva → lleva la fila de la función, no la de mantenimiento · Task 1, lectura de las entradas `fix` que nombran una orden u opción nueva.
- Una función entra en una versión y se retira en otra del mismo rango → la fila lo dice y no se propone · Tasks 1 y 2, las rutas citadas se comprueban en el último tag del rango.
- «Ya lo tenemos» porque el nombre se parece → la fila cita el fichero del kit que lo hace · Task 3, `coverage.mjs check` exige que la ruta exista.
- El problema que resuelve una propuesta ya está cerrado → se comprueba que la fila sigue en `debt.md` o en `ROADMAP.md` · Task 3, `coverage.mjs check`.

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: un script, sin dependencias.
- [x] **YAGNI gate**: nada abstraído.
- [x] **Constitution check**: Art. V (no se copia nada), Art. X y Art. XI (todo en la carpeta del evento).

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear** (en la carpeta del spike): `coverage.mjs`, `out/entries.tsv`, `out/classified.tsv`, `research.md`, `tasks.md`.

**NO se tocan**: `skills/`, `dist/`, `cli/`, `upstream.json`, los clones.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El título de una entrada no dice que trae una función | media | función sin fila | se lee el cuerpo de toda entrada `feat` y de todo `Minor Changes`; los títulos dudosos, en su commit |
| Un motivo de descarte afirma algo no comprobado | media | research falsa | el descarte dice si se apoya solo en el changelog |

### 1.9 Excepciones a la constitution

Ninguna.

---

## 2. Tasks

Las tasks se ejecutan en orden, sin paralelo; `Tras` dice de cuál depende cada una.

### Task 1 — OpenSpec y Spec Kit, clasificados

**Tras**: —
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 · `out/entries.tsv` y `out/classified.tsv` · filas OS y SK de `research.md` §3.
**Superficies**: docs (script de investigación).
**Verificación**: `node coverage.mjs check --source OpenSpec,SpecKit` → `sin clasificar: 0`, código 0.

**Interfaces**:
- Consume: nada.
- Produce: `coverage.mjs extract` escribe `out/entries.tsv` (`source`, `version`, `ref`, `title`); `out/classified.tsv` (`source`, `ref`, `row`), con `row` igual al id de una fila (`OS-1`, `SK-1`) o a la de mantenimiento (`OS-M`, `SK-M`); `coverage.mjs check [--source a,b]` imprime recuentos por fuente y `sin clasificar: <n>`, y sale con 1 si algo no cuadra.

**Ficheros**: crear `coverage.mjs`, `out/entries.tsv`, `out/classified.tsv`, `research.md` (§3, tablas OS y SK).

- [ ] **Step 1**: `extract` para las cuatro fuentes; el recuento de Spec Kit es 321 menos lo que no sea entrada.
- [ ] **Step 2**: leer enteras las entradas de OpenSpec y las de Spec Kit; en las funciones candidatas, su fichero en `v2.5.0` o `v1.5.1`.
- [ ] **Step 3**: contar las palabras de las skills de OpenSpec entre `v2.3.0` y `v2.5.0`, y ver qué quitaron.
- [ ] **Step 4**: clasificar, escribir las filas y correr la verificación. Commit.

### Task 2 — impeccable y Wondel, clasificados

**Tras**: Task 1
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O1 · los mismos ficheros · filas IM y WO de `research.md` §3.
**Superficies**: docs.
**Verificación**: `node coverage.mjs check` → `sin clasificar: 0` en las cuatro fuentes, código 0.

**Interfaces**:
- Consume: `coverage.mjs` y `out/classified.tsv` de la Task 1.
- Produce: filas `IM-1`… con `IM-M` (mantenimiento) e `IM-X` (fuera de verificar pantallas), y `WO-1` y `WO-2`.

**Ficheros**: modificar `out/classified.tsv`, `research.md`.

- [ ] **Step 1**: leer los 202 títulos de primera línea; en los que tocan el detector, las capturas, las medidas o la crítica, su diff o su skill en `skill-v4.13.22`.
- [ ] **Step 2**: leer `harness-audit/SKILL.md` y `hillclimb/SKILL.md` en `v1.11.0`.
- [ ] **Step 3**: clasificar, escribir las filas y correr la verificación. Commit.

### Task 3 — Propuestas, la 0382 y la recomendación

**Tras**: Task 2
**Modelo**: esta sesión (Native); effort: el de la sesión.
**Evidencia**: O2 y O3 · `research.md` §2, §4 y §5.
**Superficies**: docs.
**Verificación**: `node coverage.mjs check` → `propuestas: <n ≤ 5>`, `rutas rotas: 0`, código 0.

**Interfaces**:
- Consume: las filas de §3.
- Produce: §5 con una línea por propuesta: `- R<n> — <cambio> · resuelve: <enlace a la fila de deuda, el ticket o la fila de Next> · fuente: <fuente>@<tag>:<ruta> → <fila del roadmap por abrir | enfoque para la 0382>`.

**Ficheros**: modificar `coverage.mjs` (rutas citadas y tope de 5) y `research.md`.

- [ ] **Step 1**: contrastar cada candidata con el kit (`skills/`, `cli/src/`) y con `debt.md`, `ROADMAP.md` y `field-reports/`.
- [ ] **Step 2**: responder a la 0382 con sí o no, y con la cita o la lista de lo mirado.
- [ ] **Step 3**: `coverage.mjs check` comprueba las rutas `<fuente>@<tag>:<ruta>`, los enlaces locales y el tope de propuestas; verde y commit.

---

## Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec + plan: 0,3 h
- Estimación de implementación: 0,6 h
- Estimación de revisión: 0,3 h
- Estimación de cierre: 0,3 h
- Base de la estimación: 3 tasks de lectura; la 0398 (spike, docs) costó 1,41 h en total
- Confianza: media

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los objetivos de la spec
- [ ] Spec satisfecha: cada objetivo tiene su task (ver Self-review)
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- O1, cobertura del 100 % → Tasks 1 y 2, `sin clasificar: 0` de `coverage.mjs check`. ✓
- O2, 5 propuestas como mucho → Task 3, `propuestas: <n>`. ✓
- O2, cada una con su problema y su fichero en el tag → Task 3, `rutas rotas: 0` y el campo `resuelve:`. ✓
- O3, sí o no sobre la 0382 con cita o lista → Task 3, Step 2, fila O3 de `research.md`. ✓
- Review Focus, 4 líneas → la comprobación que nombra cada una. ✓
