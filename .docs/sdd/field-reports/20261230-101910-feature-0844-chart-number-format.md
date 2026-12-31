---
kit_version: 3.3.2
lane: feature
id: 20261230-101910-feature-0844-chart-number-format
task: "0844"
mode: full
date: 2026-12-30
---

<!-- markdownlint-disable MD013 -->

# Ticket para el kit — feature 0844: un ruling que no se anota acaba en verde

## Contexto

- Carril y modo: feature full
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-parallel-agents, sdd-upgrade, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web interna, .NET y React con PostgreSQL, repositorio grande, dos o tres personas
- Modelo del hilo: claude-opus-5-6
- Modelos de los subagentes: claude-opus-5-6 y claude-sonnet-5-6
- Coste en reloj: 8,39 h de esfuerzo real frente a 14 h estimadas (−40 %)
- Coste en tokens: 103.244.329 del hilo y 15.259.379 de nueve despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd ledger ruling` sin `--write` no anota nada y sale con 0

- **Qué pasó**: el hilo anotó dos decisiones de la revisión con `sdd ledger ruling <plan> '<decisión>' | tail -1`, en Bash. La orden solo imprimió las líneas de la spec que hay que comprobar y la orden con `--write`, y salió con 0. Las dos decisiones no estaban en el ledger; se vio en el cierre, al contar los rulings, y faltaban en la lista de decisiones que lee el dev-lead.
- **Fuente**: `sdd ledger ruling <plan> '<decisión>'` → sin línea nueva en el ledger, `exit 0`; con `--write`, `anotado en …`
- **Dónde en el kit**: `cli`, verbo `ledger ruling`, y `skills/sdd-implement-native/SKILL.md`, «Rulings, not stalls»
- **Por qué el kit no lo evitó**: la skill dice «then its printed line», pero la primera orden acaba igual que una que ha escrito, y el recorte de la salida, que la misma skill pide para las órdenes largas, quita la línea que lo aclara. El error fue del hilo; la regla no lo sostuvo
- **Coste**: menos de 10 min, y dos decisiones a punto de no llegar al dev-lead
- **Propuesta**: que sin `--write` la última línea sea `sin anotar: repite con --write` y el código de salida no sea 0
- **Verificada**: sí — reproducido con `sdd ledger ruling <plan> '<decisión>'` en Bash
- **Criterio de aceptación**: GIVEN un ledger con 3 rulings, WHEN se ejecuta `sdd ledger ruling <plan> 'X — Y — Z'` sin `--write`, THEN el ledger sigue con 3, la última línea dice que no se ha anotado y el código de salida no es 0

## Lo que hice por iniciativa propia

- Avisar a las otras sesiones del equipo antes y después de cada pasada pesada, y aplazar las propias mientras otra medía. Funcionó: ninguna medida ajena se repitió por la carga de esta.

## Funcionó, no tocar

- Recorrer el guion entero en la aplicación antes de darlo: encontró un fallo real que no vieron los tests ni las cuatro revisiones.
- La copia de los tests RED fuera del repositorio.

## Menores

- Cada compactación pide su propia línea de ruling aunque el método no pueda cambiar; en una sesión larga son seis líneas iguales — `cli`, verbo `task done`
- `sdd estimation log` imprime más de 50 avisos de carpetas antiguas y tapa el de la propia — `cli`, verbo `estimation log`
