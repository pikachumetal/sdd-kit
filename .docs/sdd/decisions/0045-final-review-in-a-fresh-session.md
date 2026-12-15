---
status: superseded by 0047
date: 2026-12-09
rutas:
  - skills/sdd-validate/**
  - skills/sdd-verify/**
  - cli/src/review/**
  - cli/src/merge/verbs.ts
---

# La revisión final corre en una sesión nueva que abre el hilo

## Contexto y problema

Al acabar las tasks, el mismo hilo que implementó hacía la revisión final: el gate, el guion, los ejes, la pasada de fix y la re-revisión. La hacía cargando todo lo que había leído, unos 400 k por turno, con una mediana de 5,53 $ del hilo y 9,02 $ de la fase (feature 0398, §3.3). La fase no necesita ese contexto. Le basta con la spec, el plan, el ledger y el paquete de revisión.

## Opciones consideradas

- Seguir en el hilo y heredar su contexto (descartada: es el coste medido de la 0398, −1,08 $ por feature si se evita).
- El comando `claude -p` literal en `sdd-validate`, que el hilo rellena en cada feature (descartada: unas 150 palabras más en la skill y un encargo compuesto a mano, lo que la 0398 midió como caro).
- Un verbo `sdd review session` que abre `claude -p` con un encargo fijo, mide el arranque y el coste y devuelve un informe; el hilo valida y cierra (elegida).

## Decisión

En una feature o un spike sin línea `Revisión final:` en `tasks.md`, `sdd-validate` abre, antes del paso 1, la sesión de revisión con `sdd review session`. La sesión corre los pasos 1 a 3, despacha los ejes y la re-revisión en primer plano, porque en `claude -p` un despacho en segundo plano termina la sesión, y deja sus líneas en `tasks.md`, que crea si no existe. No registra la validación, no cierra, no fusiona ni hace push. `sdd merge` se niega con `SDD_REVIEW_SESSION` fijada, y el verbo sale con 3 dentro de la sesión.

El hilo sigue en el paso 4 con el informe. Si el verbo sale con 1, el hilo hace los pasos 1 a 3 él mismo y lo deja en el ledger. En `delegate`, la `Política de modelos:` aprobada confirma abrir la sesión sin preguntar.

### Consecuencias

- La revisión de la 0404 arrancó con 51 k de contexto, muy por debajo del umbral de 193 k, y costó 9,71 $, en línea con la mediana de la fase (9,02 $). El hilo no cargó la revisión.
- Un desvío, una pregunta o un freno de alcance llegan en el informe, y el hilo los presenta como antes.
- El verbo depende del `claude` del `PATH` y del flujo `stream-json`. Sin `claude`, o si la sesión falla, el respaldo en el hilo cuesta lo de antes.

### Confirmación

`cli/test/review/session.test.ts` (salidas 0, 1 y 3, el encargo y el tope de tiempo), `cli/test/merge/usage.test.ts` (la negativa de `sdd merge`) y la batería de `sdd-validate` (`vf11`–`vf13`: la sesión se abre, el respaldo y el primer plano) con `mp1` de `sdd-verify` (`tests/sdd-validate-0404-green.md`).
