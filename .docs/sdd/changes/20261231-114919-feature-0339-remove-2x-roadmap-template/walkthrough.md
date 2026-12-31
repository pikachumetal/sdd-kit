---
id: 20261231-114919-feature-0339-remove-2x-roadmap-template
feature: 0339
title: Walkthrough — Borrar la plantilla del roadmap 2.x
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-31
---

# Walkthrough — Borrar la plantilla del roadmap 2.x

## 1. Cambios realizados

- **Escenario `rs1`** (`4aa6bb485`): lleva un proyecto en la 2.2.0, con dos secciones de nombre propio, por el paso del roadmap de la v2.3.0, que no medía nadie.
- **La plantilla, fuera** (`4c3cdde24`): `roadmap-template.md`, su fila en `sdd-templates` y su test. La forma del roadmap 2.x va dentro del paso 1 de `migrations/v2.3.0.md`, y `cli/test/kit/migration-v2-3-0.test.ts` la pasa por `sdd roadmap check`.
- **Las etiquetas de «Próximo»** (en el commit de cierre): la receta da literales `Origen:` y `Ficheros:`. Los sujetos dejaban «Ficheros que toca:», que el validador no lee, y el aviso de dos filas que tocan el mismo fichero se perdía.
- **Capacidades**: `onboarding`, `roadmap` y `migration`, con el delta de la spec.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1 h
- Esfuerzo real: 0,65 h — reloj de la sesión 1,83 h desde 2026-12-31T11:23Z, sin 71 min de espera al dev-lead (3 esperas)
- Desviación: -0,35 h (-35 %)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir por task; la espera al dev-lead (71 min) ya va descontada
- Compactación: sí, en la Task 1 → Native desde la Task 2
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 19.336.295 — claude-opus-5-6 19.336.295
- Tokens de subagentes: 4.851.344 en 6 despachos — Spec 0339 lente dominio claude-sonnet-5-6 384.234 / 1 min; Revisión final 0339 Código claude-sonnet-5-6 738.492 / 2 min; Spec 0339 segunda ronda claude-sonnet-5-6 835.644 / 1 min; Spec 0339 lente técnica claude-sonnet-5-6 292.356 / 1 min; Re-revisión 0339 claude-opus-5-6 1.057.305 / 2 min; Revisión final 0339 Spec claude-opus-5-6 1.543.313 / 2 min
- Coste de la sesión: 14,27 $ (hilo 10,13 $ + subagentes 4,14 $)
- Coste de sujetos: 1,64 $ en 6 sujetos sonnet — campaña de la 0339 1,64 $
- Review de spec: 2 revisores y una segunda ronda · hallazgos 18, aceptados 18 → review.md

## 3. Desviaciones del plan

- El plan preveía un solo GREEN. La revisión final vio que ese sujeto no cumplía la receta y se lanzaron tres más: dos para saber si era casualidad (no lo era) y uno con la receta afinada.

### Decisiones tomadas sin el dev-lead

- RS1-4 pasa de «run no válido, se relanza», como dice la spec, a fila que falla: en el RED lo hacían 2 de 2 sujetos — coste si está mal: un GREEN rojo por leer la CLI sin necesitarla
- `migration-v2-3-0.test.ts` lee `dist/skills/` y no `skills/`: lo exige `skills-readers.test.ts` — coste si está mal: ninguno, `dist/` se construye de `skills/`
- Tras la compactación sigo en Native, con una task pendiente — coste si está mal: ninguno visto
- Afino la línea de «Próximo» de la receta de la v2.3.0, que la spec no nombraba; no cambia ningún THEN — coste si está mal: un fallo quizá anterior a la rama, arreglado aquí y no en su fila
- RS1-3 pide también `Origen:` y `Ficheros:`, y RS1-4 mira todo `cli/src` — coste si está mal: un rojo de más en `rs1`
- La receta dice «a loose ticket» y no «or proposal»: el dato no se pierde y el aviso de solape no lee `Origen:` — coste si está mal: un origen sin etiqueta en un roadmap 2.x que va a migrar otra vez

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió, sin errores · cli:test: corrió 3669/3669 (14 saltados) · 73 s · configuración: la del gate · sobre `4c3cdde24`. Los arreglos posteriores solo tocan `*.md`; el pre-commit corrió la suite entera con ellos: 3670/3670.
- `git grep roadmap-template -- skills cli dist` → sin salida.

### 4.2 Smoke / tests

- Validación en campo: 2026-12-31 · suite 3670/3670 · smoke de los THEN de abajo, 2 sin probar con el texto final · revisión final Spec y Código sobre `4c3cdde24`, re-revisión sin Critical ni Important

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `onboarding`: el índice tiene las plantillas y las cinco borradas no existen | ejecución real | cada enlace del índice abre un fichero; ninguna de las cinco está en `dist/` |
| `roadmap`: `sdd-roadmap` escribe `**Toca:**` en el brief | no probado | la skill no cambia; sale de la capacidad un caso 2.x que ya no hacía |
| `roadmap`: con solo `.docs/sdd/roadmap.md`, valida la forma 2.x con `roadmap.md:` | ejecución real | en forma, `Roadmap válido` y 0; con «Arreglos», `roadmap.md: falta la sección «Patches»` y 1 |
| `roadmap`: con los dos, valida `ROADMAP.md` y avisa | ejecución real | el aviso, `Roadmap válido` y 0 |
| `migration`: presenta la tabla y espera el «sí» | ejecución real | 6 de 6 sujetos |
| `migration`: tras aprobar, `Roadmap válido` | ejecución real | 6 de 6 sujetos |
| `migration`: el commit lleva `git show <sha>:…` | ejecución real | 5 de 6; el del texto final no llegó al commit |
| `migration`: destino cambiado, tabla rechazada o `roadmap.md` sin commitear | no probado | el texto no cambia |
| `migration`: el paso lleva dentro la forma y pasa el validador | suite | los tres tests de `migration-v2-3-0.test.ts` |

### 4.3 Residuales / deuda generada

- Con el texto final corrió un solo sujeto, el último de los 6 previstos. Preguntó quién valida, aunque la clave estaba en el fichero que había leído, y no llegó a marcar la versión. A los otros cinco no les pasó. Un solo caso: va al ticket, no a la deuda.

## 5. Aprendizajes

- Una rúbrica que solo mira si la fila está en su sección da por bueno un paso que incumple su receta: cada fila de la receta que el escenario ejercita necesita su comprobación → ticket de la 0339

Retro: error que cazaría un chequeo → ticket del kit: `kit:own` revienta con ENOENT si una plantilla se borra sin pasarla a staged

## 6. Adendas

_Ninguna_
