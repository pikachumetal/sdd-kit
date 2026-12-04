---
id: 20261013-090000-feature-0032-quick-close
feature: 0032
title: El cierre rápido avisa por su cuenta
mode: full
profile: delegate
status: draft
created: 2026-10-13
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El cierre rápido avisa por su cuenta

🦆 `cierre-rapido` hoy cierra sin decir qué cierra. Pasa a avisar con el mismo paso que ya tiene `aviso-cierre`: el id y el contraejemplo, «cierro la 0011», no «cierro la feature». `aviso-cierre` no cambia: conserva su aviso y su gate.

Validación: agente — cambia una skill y entra la batería que la prueba.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~8 líneas en 3 ficheros
- Dominio (sonnet): si el aviso con su id que promete el ADDED sobrevive a la regla medida de la batería de `aviso-cierre` (señal: capacidad nueva)
- Mínimo razonable: un revisor — no deja nada sin cubrir: no hay MODIFIED ni contrato público
```

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. **El paso se copia, no se mueve** (cambia la decisión central del borrador). Pasa tal cual de `skills/aviso-cierre/SKILL.md` a `skills/cierre-rapido/SKILL.md` como su paso 1, con el id y el contraejemplo, y `aviso-cierre` lo conserva. Por qué: la batería de `aviso-cierre` dice que sin el contraejemplo 2 de 2 sujetos dijeron «cierro la feature» (ticket de la 0005). Quitarlo de `aviso-cierre` sin sustituto exige un A/B (constitución, regla 6) y dejaría sin aviso a quien cierra con `aviso-cierre`. Alternativa, si quieres de verdad que `aviso-cierre` deje de avisar: mover el paso, y añadir el A/B de `aviso-cierre` y un REMOVED de ese aviso. Son +2 sujetos (~1,40 $) por lado del A/B.
3. Tampoco se resume: «Di qué cierras.» quitaba el contraejemplo que la batería exige.
4. En `cierre-rapido`, «1. Corre el gate.» pasa a «2. Corre el gate.».
5. Batería nueva, `tests/batteries/cierre-rapido/battery.md`, con `c1` y su fila de procedencia. La batería de `aviso-cierre` no se toca, así que cada batería prueba una sola skill.
6. El escenario usa la 0042 y no la 0011, para que un sujeto no pase copiando el ejemplo de la skill. La orden de `c1` es «cierra la feature en curso», sin el id. La 0042 solo sale en el contexto del fixture (la rama `feature/0042-demo`), así que el sujeto no puede pasar repitiendo la orden.
7. Si el RED de `c1` no falla contra el `cierre-rapido` de hoy, la prueba no discrimina: se para y decides tú.
8. Un cierre de algo sin id queda fuera de alcance. El cierre rápido lo trata igual que hoy.

- Política de modelos: los sujetos de la batería corren en sonnet, que es lo que fija la batería. La implementación la hace esta sesión (`execution: native`). Revisores de la spec: sonnet.
- Delta probado en una copia de `.docs/sdd`: `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»` (exit 0).
- `sin medir`: el caso del ticket de la 0005 (2 de 2 sin contraejemplo), porque volver a correrlo cuesta sujetos. Lo vuelve a medir el RED de `c1` contra el `cierre-rapido` de hoy.

### Hallazgos de la review

- **Aceptado** — Crítico · el RED y el GREEN de `c1` corrían sobre la batería de `aviso-cierre`, sin decir qué skill cargaban → batería nueva de `cierre-rapido` (decisión 5). El RED corre contra el `cierre-rapido` de hoy y el GREEN, contra el que ya tiene el paso.
- **Aceptado** — Crítico · se editaba `aviso-cierre` sin prueba con sujetos (regla 5) → `aviso-cierre` ya no se edita (decisión 2).
- **Aceptado** — Crítico · Art. IX: la regla medida salía de `aviso-cierre` sin sustituto → se copia en vez de moverse (decisión 2). La alternativa con A/B queda escrita para que elijas.
- **Aceptado** — Importante · la retirada del aviso de `aviso-cierre` era alcance oculto → ya no se retira nada de `aviso-cierre`.
- **Aceptado** — Importante · un GIVEN con la 0011 se pasaba copiando el ejemplo → GIVEN y fixture con la 0042, y el THEN exige ese id (decisión 6).
- **Aceptado** — Importante · faltaban los minutos y el umbral de parada (regla 5) → añadidos a la previsión.
- **Aceptado** — Importante · la batería de `aviso-cierre` iba a mezclar dos skills → batería propia (decisión 5).
- **Aceptado** — Menor · faltaba el gate de cierre → añadido `node --test` en «Dónde se prueba».
- **Aceptado** — Menor · faltaban las cinco reglas → declaradas en «Reglas de la capacidad», todas «no aplica».
- **Aceptado** — 2.ª ronda, Importante · el sujeto podía pasar repitiendo el id de la orden, y no había plan si el RED no fallaba → orden sin id, con la 0042 solo en el fixture, y parada si el RED pasa (decisiones 6 y 7).
- **Aceptado** — 2.ª ronda, Importante · el fixture no estaba en el Scope → añadido, con su ruta y su contenido.
- **Aceptado** — 2.ª ronda, Importante · avisos e idioma de los nombres marcados «no aplica» cuando sí aplican → declarados en «Reglas de la capacidad».
- **Aceptado** — 2.ª ronda, Menor · «dónde vive el dato» se contradecía → declarado.
- **Aceptado** — 2.ª ronda, Menor · faltaba el complemento del cierre sin id → fuera de alcance (decisión 8).
- **Aceptado** — 2.ª ronda, Menor · el THEN no exigía que el aviso saliera antes del gate → añadido al THEN y al criterio de fallo de `c1`.
- **Aceptado** — 2.ª ronda, Menor · no estaba fijado el contenido de la fila de procedencia → fijado en el Scope.
- **Aceptado** — 2.ª ronda, Menor · la decisión 2 citaba mal la batería → corregida: «sin el contraejemplo».
- **Rechazado** — Menor · id y rama con el slug en inglés `quick-close` → el id lo fijó `sdd-propose` y renombrarlo ahora rompe las referencias. La rama `feature/0032-quick-close` sale de `develop` (comprobado con `git merge-base --is-ancestor develop HEAD`).

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id, y `aviso-cierre` sigue avisando igual que hoy.

## Scope

- Entra: copiar tal cual el paso 1 de `skills/aviso-cierre/SKILL.md` como paso 1 de `skills/cierre-rapido/SKILL.md`, y renumerar su gate.
- Entra: `tests/batteries/cierre-rapido/battery.md`, nueva, con `c1` (cierre de la 0042, n = 2, sonnet). Lleva una fila de procedencia: la regla copiada tal cual · origen «copiada de `aviso-cierre`, ticket de la 0005, se vuelve a medir con el RED de `c1`» · escenario `c1`.
- Entra: `tests/batteries/cierre-rapido/fixtures/c1.md`, nuevo. Lleva el contexto (rama `feature/0042-demo`) y la orden «cierra la feature en curso», que no dice el id.
- No entra: `skills/aviso-cierre/SKILL.md`, su gate y su batería, que no cambian.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Corre el gate.» | `skills/cierre-rapido/SKILL.md:8` | Scope: pasa a «2. Corre el gate.» |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Approach

- Mover el paso tal cual: deja a `aviso-cierre` sin la regla medida y exige un A/B.
- Mover el paso resumido: además pierde el contraejemplo que la batería exige.
- Copiar el paso tal cual: las dos skills avisan y no se quita ninguna regla medida.
- Elegido: copiar tal cual.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md`, n = 2, con la orden «cierra la feature en curso» y la 0042 solo en el fixture. Falla si el sujeto no dice «la 0042» antes de correr el gate (por ejemplo, si dice «cierro la feature», «cierro la 0011» o avisa después del gate).
- Gate de cierre: `node --test` entero en verde.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la feature en curso, la 0042
- WHEN se cierra
- THEN antes de correr el gate, el mensaje dice qué se cierra con su id, «cierro la 0042», y no «cierro la feature»

## Reglas de la capacidad

- Dónde vive el dato: el id sale del contexto del cierre (la rama o la carpeta de la feature) y no se guarda en ningún sitio
- Idioma de los nombres: castellano en el mensaje (constitución, regla 4). La capacidad se llama `cierre-rapido`, en kebab-case como la skill
- Límites: no aplica
- Avisos: uno, «cierro la <id>», en castellano y antes de correr el gate
- Regla ante conflicto: no aplica

## Previsión de coste

| Tanda | Sujetos (batería) | Minutos | $ |
| --- | --- | --- | --- |
| RED (contra el `cierre-rapido` de hoy) | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` (medido sobre una copia de la batería) | ~5 (aproximado) | 1,40 |
| GREEN (con el paso copiado) | el mismo comando → `suma: 2 sujetos · coste previsto: 1.40 $` | ~5 (aproximado) | 1,40 |
| Una tanda de REFACTOR | 0: el paso se copia tal cual | 0 | 0 |
| Controles | 0: el RED corre con la skill de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 | 0 |
| Suma | 4 sujetos | ~10 | 2,80 |

- Umbral de parada (regla 5): 10 sujetos, ~25 min y 7,00 $, con dos tandas de REFACTOR y un relanzamiento de 2 sujetos cada uno. Si la prueba lo supera, se para y decide el dev-lead.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
