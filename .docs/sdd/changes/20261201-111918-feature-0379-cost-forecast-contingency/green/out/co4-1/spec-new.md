---
id: 20261201-103412-feature-0016-close-notice
feature: 0016
title: El aviso de cierre dice también qué queda pendiente
mode: lite
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El aviso de cierre dice también qué queda pendiente

🦆 Hoy, al cerrar una feature, la skill `aviso-cierre` solo dice qué se cierra: «Se cierra: filtro por sala». Con este cambio, ese mismo primer paso añade qué queda sin hacer: «Se cierra: filtro por sala. Pendiente: el orden de las salas (✋ de la spec)», o «Pendiente: nada» si no queda nada. Es una sola frase del paso 1 de `skills/aviso-cierre/SKILL.md`, y como es una edición de skill va con su prueba con sujetos (RED → GREEN).

Validación: dev-lead — es una skill que lee un agente al cerrar; solo el dev-lead dice si el aviso le sirve, y su frase no nombró `agente`.

## Capacidades

- Ninguna, porque herramientas (cambia el texto de una skill del proyecto, no un comportamiento de `salas`).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (lite) — señales: ninguna · tamaño: ~1 línea de skill + batería, 2 ficheros
- Lente completa (sonnet): si la regla nueva del paso 1 tiene un escenario que la mida y si lo pendiente (decisión 2) se puede comprobar (señal: edición de skill)
- Mínimo razonable: sin revisión — deja sin mirar si los sujetos de la batería distinguen RED de GREEN

1. **Texto del paso 1**: «Di qué se cierra y qué queda pendiente (puntos «pendiente» del ✋ de la spec, filas del roadmap nacidas de la feature, deuda anotada); si no queda nada, escribe "Pendiente: nada".» — el dev-lead dijo «dice también qué queda pendiente», no la frase; la mía. El formato es libre: lo que se mide es que el aviso enumere los puntos escritos, uno por línea y sin párrafos, y que sin ninguno lo diga de forma inequívoca; no se mide la redacción exacta.
2. **Qué cuenta como pendiente**: lo que la feature deja sin hacer y está escrito en el proyecto (las tres fuentes de la decisión 1). No cuenta lo que el agente intuya sin escribirlo. El dev-lead no dio esta definición: **pendiente de confirmar**; es lo que fija el oráculo de los sujetos.
3. **Sin pendiente, se dice**: «Pendiente: nada», para que el silencio no se lea como un olvido.
4. **Id 0016**: es el de la rama `feature/0016-close-notice`; `ids.mode` es `sequence`, pero no hay fila en `ROADMAP.md` ni `sdd` en el entorno para reservar y hacer `claim`: **pendiente** de comprobarlo contra `develop` (el roadmap llega a 0011); si el id cambia, se renombran rama y carpeta. Bloquea el cierre, no la aprobación.
5. **Carpeta en `.docs/sdd/specs/`**, donde están las del proyecto, y no en `changes/`.
6. **Modo lite**: un fichero y un paso; sin plan aparte.
7. **Previsión de coste**: 28 sujetos y ~19,60 $ (0,70 $ por sujeto, el de `operations.md:16`; el patch `20260915-090000-patch-0006-aviso` anotó ~0,31 $, y uso el vigente). Minutos: ~60, estimación mía sin medir. REFACTOR ×2 y relanzamiento son 3 tandas de n=2 por escenario (N=6); Controles (sujetos sin el cambio, para comprobar que el RED sigue fallando) y Medición tras la revisión final son filas de la plantilla, n=2 cada una; si el dev-lead prefiere quitarlas, la suma baja a 20 sujetos y 14,00 $.
8. **Se editan los escenarios de la batería** (`tests/batteries/aviso-cierre/battery.md`): c1 y c2 solo dicen «cierre», sin fixture, así que hoy no pueden medir lo nuevo. Antes del RED se editan: c1 cierra una feature con un punto pendiente en su ✋ y c2 una sin nada pendiente, con el fixture descrito en la propia fila de `battery.md` (dónde vive el fixture: **pendiente**, lo fija la task). El RED corre contra los escenarios ya editados. Sin coste añadido a la previsión: son los mismos sujetos.
9. **Ejemplos del 🦆** (`filtro por sala`, `orden de las salas`) inventados, sin usar «cancelación» ni «anulación» de `PRODUCT.md`, que significan otra cosa.
- Política de modelos: revisor de spec Sonnet; sujetos con Sonnet, por tandas; revisión final según el plan; sin paralelizar más allá de `control.maxParallelAgents`.
- Enfoque: A, frente a B y C (ver Approach).

### Hallazgos de la review

- **Aceptado** — Crítico: sin escenario que mida lo nuevo → «Dónde se prueba» con dos escenarios GIVEN/WHEN/THEN y la batería en el Scope (decisión 8).
- **Rechazado** — Crítico Art. IX: falta «Reglas medidas que se mueven» → la batería `aviso-cierre` no tiene «Procedencia de las reglas», así que ninguna regla medida se mueve; `battery.md` solo lista c1 y c2.
- **Aceptado** — Crítico: «pendiente» sin definir → las tres fuentes entran en el texto del paso 1; la definición sigue **pendiente de confirmar** por el dev-lead (decisión 2).
- **Aceptado** — formato → libre; se mide que coincida con lo escrito (decisión 1).
- **Aceptado** — cuentas y patch 0006 citados (decisión 7); alcance de la batería (decisión 8); ejemplo neutro (decisión 9).
- **Aceptado** — id sin reservar: ya en la decisión 4, **pendiente**.
- **Rechazado** — ampliar el grep: `aviso-cierre` solo aparece en `operations.md` y en el patch 0006, que nombran la skill, no el paso; el paso 2 queda fuera del Scope.
- **Rechazado** — aprobador TBD: se rellena al aprobar.
- Segunda ronda — **Aceptado**: formato libre frente a THEN literales; grep que se encontraba a sí mismo; fixture de c1/c2 fijado antes del RED; medida de «una línea por punto»; decisión 9 y Controles aclarados. **Sin cerrar, a ✋ pendiente**: la definición de «pendiente» y sus fuentes con ruta concreta (decisiones 1 y 2), que solo cierra el dev-lead: el roadmap no tiene columna de origen y la deuda vive en `.docs/sdd/steering/debt.md`.

### Decisiones tomadas con el dev-lead

- El paso 1 de `skills/aviso-cierre/SKILL.md` dice también qué queda pendiente — «decidido con el dev-lead: el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente»

## Intent

Hoy el aviso de cierre dice qué se cierra, pero no qué queda sin hacer, y lo pendiente se pierde en el ✋ de la spec o en el walkthrough. Quien lee el aviso debe saber qué falta sin abrir la spec. Éxito: en los sujetos de RED el aviso no menciona lo pendiente; en GREEN lo menciona en el paso 1, también con «nada». Anti-objetivo: que el aviso invente pendientes que no están escritos, o que los cuente en párrafos en vez de una línea por punto.

## Scope

- Entra: la frase del paso 1 de `skills/aviso-cierre/SKILL.md`; sus sujetos de RED y GREEN; los escenarios de `tests/batteries/aviso-cierre/battery.md` que midan la línea de pendiente (decisión 8).
- No entra: el paso 2 (el gate), el resto de skills, el código de `src/`, y el formato de los documentos de cierre.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «Di qué se cierra.» | `skills/aviso-cierre/SKILL.md:8` | Scope: se reescribe con la decisión 1 |

- Filas que implementa: nada: comprobado con `grep -rn "qué se cierra" --exclude-dir=.git .` (fuera de esta spec, solo lo nombra `skills/aviso-cierre/SKILL.md:8`).

## Approach

- A. Reescribir la línea del paso 1 — una frase, sin pasos nuevos; mínimo cambio.
- B. Añadir un paso 2 «Di qué queda pendiente» — renumera el gate y alarga la skill.
- C. Plantilla de aviso con campos fijos — más rígido que lo pedido; sin decisión del dev-lead.
- Elegido: A — el dev-lead pidió que el paso 1 lo diga; B y C cambian la forma de la skill sin que lo pidiera.

## Dónde se prueba

- Con algo pendiente: GIVEN una feature con un punto «pendiente» en su ✋ (`el orden de las salas`) · WHEN el sujeto cierra · THEN el aviso enumera ese punto como pendiente y ninguno que no esté escrito, en una línea por punto. Escenario c1 de `aviso-cierre`, RED con el texto actual y GREEN con el nuevo.
- Sin nada pendiente: GIVEN una feature sin puntos pendientes, filas nacidas ni deuda · WHEN cierra · THEN el aviso dice de forma inequívoca que no queda nada pendiente (p. ej. «Pendiente: nada»). Escenario c2. El oráculo compara con lo escrito en el fixture, no con la presencia de la palabra.
- Gate de cierre: `node --test && node scripts/lint.mjs`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta (ver Capacidades).

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,5 h
- Estimación de implementación: 1 h, más las tandas de sujetos
- Base de la estimación: una frase y una batería existente; la incertidumbre es la tanda de sujetos
- Confianza: media

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| GREEN | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="c1 c2" N=6` → `suma: 12 sujetos · coste previsto: 8.40 $` | 8,40 |
| Controles | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| Medición tras la revisión final | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| Suma | 28 sujetos · ~60 min | 19,60 |

Si la prueba supera esta previsión, se para y decide el dev-lead (constitution, art. 5).

## Enmiendas

_Ninguna._

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
