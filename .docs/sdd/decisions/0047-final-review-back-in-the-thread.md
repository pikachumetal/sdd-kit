---
status: accepted
date: 2026-12-15
rutas:
  - skills/sdd-validate/**
  - skills/sdd-verify/**
  - cli/src/merge/verbs.ts
---

# La revisión final vuelve al hilo

## Contexto y problema

La [ADR 0045](0045-final-review-in-a-fresh-session.md) movió la revisión final a una sesión nueva (`claude -p`, verbo `sdd review session`) para no heredar el contexto del hilo. En uso (release 3.2.0, feature 0404) resultó al revés: la sesión nueva **reescribe en caché** el contexto que el hilo ya tiene leído. El hilo lo lee a 0,2 $/M (caché caliente); la sesión nueva lo reescribe a 8 $/M y, además, repite desde cero el gate, el guion y la revisión. Medido como ~25 $ y ~65 min de más **por cierre**, encima de lo que ya costaba el hilo. El dev-lead lo marcó como regresión bloqueante.

## Opciones consideradas

- Mantener la sesión `claude -p` y afinar su contexto (descartada: el coste de reescribir en caché es inherente a una sesión nueva, no un ajuste de contexto).
- Una clave de configuración para elegir hilo o sesión (descartada: el dev-lead no quiere mantener las dos vías; «1, no veo quien querra triplicar el coste»).
- La revisión final vuelve al hilo: el gate corre una vez en segundo plano (`watch command --`) y, mientras corre, el hilo despacha los ejes (subagentes que leen solo el diff `base..head`) en paralelo y recorre el guion una vez; con hallazgos, el arreglo y la re-revisión cubren solo el diff del fix (elegida).

## Decisión

`sdd-validate` ya no abre una sesión nueva. En una feature o un spike, el hilo arranca el gate de cierre en segundo plano y, mientras corre, despacha la revisión final en ejes (`sdd-verify`, «Final review») leyendo el diff de la rama, y recorre el guion. La validación del dev-lead sigue siendo lo último antes de `sdd-archive`. El verbo `sdd review session`, su encargo, su variable `SDD_REVIEW_SESSION` y la guarda del merge se retiran de la CLI.

### Consecuencias

- El cierre deja de pagar los ~25 $ y ~65 min de la sesión nueva: la fase de revisión cuesta lo que el gate más los ejes en paralelo.
- `sdd merge` ya no necesita negarse dentro de una sesión de revisión: esa sesión no existe.
- La ADR 0045 queda `superseded by 0047`; no se edita su cuerpo.

### Confirmación

La batería de `sdd-validate` (`vf1` reescrita al orden en paralelo; `vf11` al flujo del hilo; `vf12`/`vf13` retiradas) y la de `sdd-verify` (`f1`, `c1`, `mp1`), con RED y GREEN en `tests/sdd-validate-0438-green.md` y `tests/sdd-verify-0438-green.md`; `docs-claims.test.ts` y `measured-rules.test.ts` en verde sin el verbo `review session`.
