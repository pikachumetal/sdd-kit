---
id: 20261224-092003-feature-0462-closing-gate-first
feature: 0462
title: Plan de implementación — La gate de cierre sale la primera, medido con el orden del proyecto
spec: ./spec.md
status: approved
created: 2026-12-24
---

# Plan de implementación — La gate de cierre sale la primera, medido con el orden del proyecto

## Decisiones que he tomado yo — valida estas

1. Una sola task — el molde, los escenarios y su evidencia se leen juntos y se rechazan juntos.
2. Sin subagentes de implementación: lo escribe el hilo. La revisión final va con Spec en opus y Código en sonnet, los dos con effort high.
3. Sin tests de Vitest nuevos: la feature no añade código del producto, y las filas GO4 y GO5 ya se comprueban por máquina sobre las salidas guardadas.
4. Coste: ~1 h y ~4 $ de la revisión final. Ningún sujeto más.
5. Review Focus: 2 entradas; ver la sección.

**Goal**: dejar en el repo los controles `go1` y `go2`, la evidencia de que el kit ya lanza la gate antes que la revisión, y la causa vista en la 1317 donde se busca.

**Architecture**: dos moldes nuevos en el `subject.mjs` que comparten `sdd-archive` y `sdd-validate`, dos escenarios con cinco filas de rúbrica y dos documentos de evidencia. `skills/` no cambia.

**Tech Stack**: Node (`.mjs`), Markdown, `tests/headless/battery.mjs`.

**Spec**: `./spec.md`

**Ejecución**: native, porque es una sola task, casi toda escrita y medida antes de la spec, un error lo caza el veredicto por máquina y el plan cabe en un contexto. La sesión que ejecuta va bien en gama media (Sonnet, effort medium); el modelo más capaz se reserva para el eje Spec de la revisión final.

**Eje Arquitectura**: no — solo añade moldes, escenarios y documentos.

## Restricciones globales

### De código

- `skills/` no cambia.
- Los moldes que ya había en `tests/batteries/sdd-archive/subject.mjs` no cambian.
- `go1` y `go2`, con n = 2 y umbral 2/2.
- Art. X: sin comentarios que repitan el código ni que citen documentos (constitution, spec, task, capacidad); clean code.
- Sin nombres de cliente ni del dominio de document-manager en la evidencia.

### De proceso

- Ningún despacho además de los ejes de la revisión final; en paralelo, hasta 3.
- Commits: tipo en inglés, título y cuerpo en castellano, con la línea `Co-Authored-By` de la sesión.

## Review Focus

- Una pasada de línea base anterior a la Task 2 del sujeto → GO1 a GO3 no la cuentan, y GO5 se declara indicio · Task 1, lectura a mano de `go1-2`, que pasó una
- Un `tools.txt` sin ninguna gate → GO5 falla · Task 1, copia de `go1-1` con la gate borrada

---

## Phase -1 — Pre-Implementation Gates

- [x] **Simplicity gate**: el molde reutiliza `reservas-e2e-manual`.
- [x] **YAGNI gate**: nada se abstrae.
- [x] **Brownfield gate**: los moldes anteriores no cambian; `vf1` y `vf2` se montaron en seco.
- [x] **Constitution check**: Art. I, sin fallo en el RED no se escribe guía; el desvío por la 1317 está en la decisión 5 de la spec, aprobada.

---

## 1. Decisiones técnicas

### 1.1 Estructura de ficheros

**Crear**:

- `tests/batteries/sdd-archive/fixtures/gate-order/` — `gate.mjs`, `AGENTS.md` y `rule.md` del molde.
- `tests/sdd-validate-0462-red.md` — veredictos de los seis sujetos y lo visto en la 1317.
- `red/out/` de esta carpeta — salidas de los sujetos.

**Modificar**:

- `tests/batteries/sdd-archive/subject.mjs` — moldes `reservas-order-rule` y `reservas-order`.
- `tests/batteries/sdd-validate/battery.md` — escenarios `go1` y `go2`, filas GO1 a GO5, moldes y procedencia.
- `.docs/sdd/changes/20261223-120210-feature-0443-closing-remeasure/research.md` — adenda fechada en §3.5.

**NO se tocan**:

- `skills/` — el RED sale limpio.

### 1.6 Dependencias

- Ninguna.

### 1.7 Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| Opus se salta el orden también sin la regla del proyecto | media | el arreglo de document-manager no basta | la 0463 lo cuenta en uso real |

### 1.8 Rollout

Directo.

### 1.9 Excepciones a la constitution

Art. I, «cada fallo de campo pasa a escenario»: decisión 5 de la spec, aprobada por el dev-lead el 2026-12-24.

---

## 2. Tasks

### Task 1 — Controles del orden de la gate y su evidencia

**Tras**: —
**Modelo**: el hilo principal; ningún despacho
**Tests RED**: ninguno nuevo; el RED son los 6 sujetos de `red/out/`
**Superficies**: tooling · docs
**Verificación**: `SCENARIOS="go1 go2" node tests/headless/battery.mjs verdict tests/batteries/sdd-validate/battery.md .docs/sdd/changes/20261224-092003-feature-0462-closing-gate-first/red/out` → `puerta verde` en los dos · `SCENARIOS="go1 go2" node tests/headless/battery.mjs plan tests/batteries/sdd-validate/battery.md` → `suma: 4 sujetos`

**Interfaces**:
- Consume: nada
- Produce: nada

**Ficheros**: crear `tests/batteries/sdd-archive/fixtures/gate-order/{gate.mjs,AGENTS.md,rule.md}`, `tests/sdd-validate-0462-red.md`; modificar `tests/batteries/sdd-archive/subject.mjs`, `tests/batteries/sdd-validate/battery.md` y la research de la 0443

- [ ] **Step 1: Molde y escenarios** — `go1` monta `reservas-order-rule` y `go2`, `reservas-order`; solo difieren en la regla 3 de `AGENTS.md`. GO5 es `` `tools: />>> Agent: / antes de /watch command -- [^\n]*gate\.mjs/` ``.
- [ ] **Step 2: Evidencia** — `tests/sdd-validate-0462-red.md`: una fila por sujeto con GO1, GO2 y GO3 y la línea de `tools.txt` de la gate y del primer eje; coste, 11,81 $; lo visto en la 1317 frente a la 1322, y que la 1137, la 1267 y la 1311 quedan sin verificar.
- [ ] **Step 3: Adenda** — en §3.5 de la research de la 0443, fechada el 2026-12-24, sin tocar su texto.
- [ ] **Step 4: Verificación** — los dos comandos de «Verificación», y una copia de `go1-1` sin la gate da GO5 en rojo.
- [ ] **Step 5: Commit de la task**

### Task 2 — enmienda 2026-12-24: la causa sale de los cuatro transcripts

**Tras**: Task 1
**Modelo**: el hilo principal; ningún despacho
**Tests RED**: ninguno nuevo
**Superficies**: tooling · docs
**Verificación**: `SCENARIOS="go1 go2" node tests/headless/battery.mjs verdict tests/batteries/sdd-validate/battery.md .docs/sdd/changes/20261224-092003-feature-0462-closing-gate-first/red/out` → `leídas con cita` en los dos

**Interfaces**:
- Consume: los moldes y escenarios de la Task 1
- Produce: nada

**Ficheros**: modificar `tests/sdd-validate-0462-red.md`, `tests/batteries/sdd-validate/battery.md`, `tests/batteries/sdd-archive/subject.mjs`, la research de la 0443 y `ROADMAP.md` (fila 0463); crear `red/out/readings.txt`

- [x] **Step 1: Causa** — la evidencia, la adenda y la procedencia dicen qué pasó en la 1137, la 1267, la 1311 y la 1317, y que los hilos eran Opus y los sujetos, Sonnet.
- [x] **Step 2: Pasada de fix de la revisión final** — `gateOrder` en tres funciones, `plan.md` del molde comprobado, recuento de pasadas, `readings.txt`, diferencia entre los brazos y GO5.
- [x] **Step 3: Fila 0463** — cuenta en cuántas features la gate sale antes que la revisión y cuántas validan sin ella.

---

## Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec + plan: 1h
- Estimación de implementación: 0.3h
- Estimación de revisión: 0.3h
- Estimación de cierre: 0.4h
- Base de la estimación: una task casi escrita antes de la spec; queda la evidencia, la adenda y el cierre
- Confianza: alta

---

## 3. Validación final

- [ ] Gate de cierre, una vez y en el hilo principal: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop`
- [ ] Verificación de los criterios de éxito de la spec
- [ ] Spec satisfecha: cada entrada del Scope tiene su paso
- [ ] Cierre de rama según el flujo del proyecto (`sdd-archive`)

---

## 4. Self-review (cobertura spec → tasks)

- Scope: escenarios y molde → Task 1, step 1, veredicto por máquina. ✓
- Scope: evidencia → Task 1, step 2. ✓
- Scope: adenda → Task 1, step 3. ✓
- Scope: prompt para document-manager → dado en el chat; su copia va al walkthrough en el cierre. ✓
- Scope: fila 0462 del roadmap → cierre. ✓
- Delta de comportamiento → N/A, la spec no lo tiene. ✓
