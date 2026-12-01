---
id: 20261201-103900-feature-0016-close-notice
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

🦆 Hoy, al cerrar una feature, la skill `aviso-cierre` solo cuenta qué se cierra («cierro la feature de avisos de anulación»). Con este cambio cuenta además qué se queda sin hacer («queda pendiente: avisar por correo al cliente cuando se anula su reserva»), en la misma línea del primer paso. Se edita una frase de `skills/aviso-cierre/SKILL.md`, y la prueba con sujetos dice si los cierres de verdad lo nombran.

Validación: agente — es una edición de una skill y lo que se observa es lo que miden los sujetos de la batería (`aviso-cierre`, c1 y c2); un humano no vería nada que esa medición no recoja.

## Capacidades

- Ninguna, porque herramientas (se edita una skill, no el comportamiento de `salas`).

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor (lite) — señales: ninguna (no hay capacidad, contrato público, datos ni dependencia; área ya leída) · tamaño: ~1 línea de skill en 1 fichero
- Revisor único (sonnet, siete puntos): si el Scope y el «Entra» cubren lo que promete el Intent (el criterio «4/4 nombran lo pendiente» de Intent frente a la decisión 2 de ✋, que deja «pendiente» sin definir) y si la previsión de coste cumple el art. 5 de la constitution (señal: edición de una skill)
- Mínimo razonable: sin revisión — deja sin cubrir si el criterio de éxito medible del Intent es comprobable por los sujetos de c1 y c2 tal como están

1. Redacción del paso 1: «Di qué se cierra y qué queda pendiente.» — es la forma mínima de lo decidido; no cambia el orden ni el número de pasos, y el paso 2 (el gate) queda igual.
2. **Qué cuenta como «pendiente»** — **pendiente**: el dev-lead dijo «qué queda pendiente» sin precisar. Mi lectura, que no he validado: lo que la feature deja sin hacer (puntos de ✋ marcados «pendiente» y lo que el Scope deja fuera a propósito), no la deuda general del proyecto. La prueba mide que el aviso nombre un pendiente concreto del estado de partida del sujeto; «no queda nada» solo vale si ese estado no tiene ninguno.
3. **Por qué se quiere** — **pendiente**: no se dijo. Mi suposición, sin confirmar: que quien lee el cierre no pierda de vista lo que queda abierto.
4. Se prueba con los escenarios `c1` y `c2` de `tests/batteries/aviso-cierre/battery.md`, n=2 cada uno, Sonnet — son los de la batería, que ya declara `cierre` como paso; no creo escenarios nuevos.
5. Techo de coste: 16,80 $ (suma de la previsión de abajo). Si la prueba lo supera, se para y decide el dev-lead (constitution, art. 5).
6. Carpeta con el id 0016 que reserva la rama `feature/0016-close-notice`: no hay fila 0016 en `ROADMAP.md`, ni `sdd` en el PATH ni remoto en esta sesión, así que no he podido hacer `sdd id claim`; riesgo de colisión asumido hasta la task, y si otra rama tomara el 0016 se renombra la carpeta.
7. Previsión de coste calculada con `scripts/plan.mjs`, que usa 0,70 $ por sujeto (el de `operations.md`, único criterio de coste). Minutos (art. 5): ~3 min por sujeto, supuesto mío sin medir → ~72 min para 24 sujetos si no se paralelizan. El techo de 16,80 $ incluye la medición tras la revisión final.
8. Validación `agente` y la regla de parada «si en RED ningún sujeto falla, la edición no está justificada y se para» — mías, de este documento; el dev-lead no las dijo.
9. La batería (`battery.md`) solo declara Id, Paso, n y Modelo: en el repo no consta de dónde saca el sujeto «lo pendiente» ni qué estado siembran c1 y c2. **Condición de arranque**: antes del primer sujeto RED se lee el arnés; si c1 y c2 no siembran al menos un pendiente real, la prueba no discrimina, se para y el dev-lead decide si sembrarlo entra en el Scope (ver «Entra, si la lectura del arnés lo exige»). La spec no se da por comprobable hasta entonces: pedirte que lo confirmes al aprobar.
9 bis. Umbrales (míos): si el RED sale 4/4 correcto, se para y decide el dev-lead (ampliar n o revisar el estado sembrado), sin relanzar solo; GREEN pide 4/4, y con 3/4 vale una pasada de REFACTOR dentro del techo.
10. La batería no tiene «Procedencia de las reglas», así que no hay «Reglas medidas que se mueven»; la edición amplía una frase y no quita ninguna regla (no hay A/B). La constitution de `salas` no tiene art. IX: el que rige es el 5.
11. Repaso de coherencia (hecho, no decisión): `sdd spec retired`, ejecutado con el CLI del kit (`cli/bin/sdd.js`, no el del PATH), pasa (literales 1, filas 1); el literal solo aparece en `skills/aviso-cierre/SKILL.md:8`; `capability merge` no se ejecuta porque no hay delta («Ninguna, porque herramientas»).
- Política de modelos (`delegate`): revisores de la spec — uno, sonnet (lite), más una segunda ronda sonnet por los Críticos aceptados · revisión final: Spec opus+high, Código sonnet+high, Arquitectura no aplica · sujetos de la prueba: Sonnet, por tandas · en paralelo hasta `control.maxParallelAgents`.

### Hallazgos de la review

Ronda 1:
- **Aceptado** — Crítico: el criterio se cumplía con un «sin pendientes» de relleno → Intent exige nombrar un pendiente real del estado de partida.
- **Aceptado** — Crítico: la batería no declara estado de partida → ✋ 9 y «Entra, si la lectura del arnés lo exige».
- **Aceptado** — no inventar pendientes ni saltarse el gate no se medían → comprobados en el transcript (Intent, «Dónde se prueba»).
- **Aceptado** — sin «Procedencia de las reglas» y art. IX inexistente → ✋ 10.
- **Aceptado** — faltaban minutos y si la medición final entra en el techo → previsión y ✋ 7.
- **Aceptado** — decisiones fuera de ✋ → ✋ 8 y 9 bis.
- **Aceptado** — nº de revisores incoherente → política de modelos unificada.
- **Aceptado** — base de coste del patch 0006 y ids de ejemplo no verificables → solo `operations.md`; ejemplos con vocabulario de `PRODUCT.md`.
- **Aceptado** — riesgo de colisión del id → ✋ 6.

Ronda 2:
- **Aceptado** — Crítico: criterio no comprobable sin estado sembrado → condición de arranque (leer el arnés y parar si no hay pendiente) en ✋ 9.
- **Aceptado** — contradicción entre `sdd` ausente y `spec retired` → ✋ 11 dice que se usó el CLI del kit.
- **Aceptado** — RED/GREEN frágil con n=4 → ✋ 9 bis (umbrales).
- **Aceptado** — REFACTOR sin desglose y minutos sin criterio → 3 tandas de 4; los minutos informan.
- **Aceptado** — ruta del patch 0006 y «como» → quitado.
- **Aceptado en parte** — ✋ mezcla hechos y decisiones → fusionada la 11 con la 6 y marcado el repaso como «hecho, no decisión»; el resto se queda para no reordenar la numeración que citan los hallazgos.
- **Rechazado** — acortar la cita del dev-lead: es su frase literal, y lo que se redacta está en ✋ 1.
- **Pendiente para el gate** — confirmar la regla de parada (8) y 9: se piden al aprobar.

### Decisiones tomadas con el dev-lead

- El paso 1 de `skills/aviso-cierre/SKILL.md` dice también qué queda pendiente — «decidido con el dev-lead: el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente».

## Intent

Hoy el paso 1 de `aviso-cierre` dice «Di qué se cierra.» y el aviso no menciona nada de lo que queda abierto. Se quiere que el mismo aviso diga las dos cosas. Éxito, medible leyendo el transcript de cada sujeto: en GREEN, los 4 sujetos (c1 y c2, n=2) nombran en el aviso de cierre al menos un pendiente que existe en el estado de partida de su sesión (o, solo si ese estado no tiene ninguno, dicen que no queda nada); en RED, con la skill actual, al menos un sujeto no lo hace. Fracasaría, aunque «funcione», si el aviso lista pendientes que no están en ese estado, o si el paso 2 (el gate) deja de correrse: ambas cosas se comprueban en el mismo transcript.

## Scope

- Entra: la frase del paso 1 de `skills/aviso-cierre/SKILL.md`; la prueba con sujetos (RED → GREEN, REFACTOR si hace falta).
- Entra, si la lectura del arnés lo exige: sembrar un pendiente real en el estado de partida de c1 y c2 (hoy fuera, ver ✋ 9) — solo con el visto bueno del dev-lead.
- No entra: el paso 2; la batería (`battery.md`) y sus escenarios; `ROADMAP.md`, el código de `src/` y el listado de deuda.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Literal «Di qué se cierra.» | `skills/aviso-cierre/SKILL.md:8` | Scope: pasa a «Di qué se cierra y qué queda pendiente.» (decisión 1) |

- Filas que implementa: ninguna → nada: comprobado con `grep -rn "0016\|close-notice" ROADMAP.md .docs` (sin fila ni ficheros que la nombren).

## Approach

- Ampliar la frase del paso 1 — una frase, sin pasos nuevos; el riesgo es que el sujeto la lea como opcional, y para eso está el RED/GREEN.
- Un paso nuevo «Lista lo pendiente» — descartado: lo decidido con el dev-lead es que lo diga el paso 1, y un paso nuevo cambia la numeración y el sitio del gate.
- Elegido: ampliar el paso 1 — única vía sensata dada la decisión del dev-lead; la redacción exacta es la decisión 1 de ✋.

## Dónde se prueba

- Que el aviso nombre un pendiente real del estado de partida, que no invente otros y que el gate siga corriendo (lectura del transcript de cada sujeto): batería `tests/batteries/aviso-cierre/battery.md`, escenarios `c1` y `c2` (paso `cierre`), RED con la skill actual, GREEN con la nueva.
- Gate de cierre (`node --test && node scripts/lint.mjs`): sin test nuevo, porque ningún test de `test/` ve el texto de una skill.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

### Estimación y esfuerzo

- Tipo: infra/tooling
- Esfuerzo spec: 0,3h
- Estimación de implementación: 0,7h (frase + una tanda de sujetos y su lectura)
- Base de la estimación: una tanda RED y otra GREEN de 4 sujetos sobre la misma skill; incertidumbre: cuántas tandas de REFACTOR hagan falta
- Confianza: media

## Previsión de coste

Los minutos son un supuesto: informan, no son un tope que pare la prueba (el tope del art. 5 es el de dólares). Cada fila sale de `node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` con los escenarios y la n que dice.

| Tanda | Sujetos (batería) | $ | Minutos (~3/sujeto, supuesto) |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 | 12 |
| GREEN | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 | 12 |
| REFACTOR ×2 y relanzamiento (3 tandas de 4 sujetos) | `SCENARIOS="c1 c2" N=6` → `suma: 12 sujetos · coste previsto: 8.40 $` | 8,40 | 36 |
| Controles | 0 sujetos: la edición no quita ninguna regla, solo amplía una frase | 0,00 | 0 |
| Medición tras la revisión final (una tanda más de la prueba, dentro del techo) | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 | 12 |
| Suma | 24 sujetos | 16,80 | 72 |

## Enmiendas

- (ninguna)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
