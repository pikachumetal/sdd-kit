---
id: 20261217-080135-feature-0440-time-audit
title: Research — qué paso del flujo tarda cuánto en document-manager, qué aporta y qué sobra
spec: ./spec.md
status: done
created: 2026-12-17
timeboxed: 2h
---

# Research — qué paso del flujo tarda cuánto en document-manager, qué aporta y qué sobra

## 1. Pregunta a resolver

¿Qué paso del flujo del kit se lleva cuánto tiempo de una feature de document-manager, qué aporta y cuál se puede encoger o quitar sin perder calidad?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — minutos por paso (modelo, herramientas, espera) y tokens de salida; suma de pasos = reloj; «otro» < 10 % del reloj en la mediana; medianas por fase de todas las features por versión | cumple | 39 features con transcript: los pasos cuadran con el reloj en las 39, y «otro» se queda en el 0,9 % de mediana. Fases de las 144 con `timing.json` | `node steps.mjs` → `out/steps.md`, `out/phases.md` |
| O2 — hallazgos aceptados y rechazados por severidad y tipo de revisión, y escapes | cumple | 46 `review.md` y 115 líneas `Revisión final:`. De 64 candidatos a escape leídos a mano, 10 son escapes: 4 de la spec y 6 de la revisión final | `node reviews.mjs` y `node reviews.mjs --tally` → `out/reviews.md`, `out/escapes.md` |
| O3 — palabras de spec, plan y walkthrough (mediana y p90) y tiempo escribiéndolos | cumple | spec 3.332 palabras, plan 2.903,5 y walkthrough 1.432 de mediana. El modelo tarda 3, 1,6 y 0,6 min en escribirlos | `out/words.md` |
| O4 — tabla de cierre con al menos un `encoger` o `quitar` con su ahorro, o la constatación medida de que ningún paso lo admite | no cumple tal como se definió | Ninguna revisión admite quitarse con lo medido, y escribir menos ahorra 5 min como mucho (§3.4). El cierre (guion, documentos y gate: 27 % del tiempo activo) no está partido por herramienta: sin partirlo no hay ahorro que dar ni constatación | §4; fila R1 |

## 3. Medidas

Muestra: las features de document-manager con carpeta del 2026-12-02 (migración a la 3.0.6) al 2026-12-16. Son 145; 144 tienen `timing.json` y 39 tienen transcript en esta máquina. El detalle por paso sale de esas 39. La versión del kit es la de la fecha de la carpeta. Activo = modelo + herramientas. Espera = el hilo espera a una persona.

### 3.1 Dónde se va el reloj

Medianas por feature (n = 39, `out/steps.md`, «Reparto del reloj»):

| Medida | Minutos | % del reloj |
| --- | --- | --- |
| Reloj | 363,4 | 100 |
| Modelo | 53,9 | 15,2 |
| Herramientas (tests, gates, revisores en primer plano) | 138,1 | 38,3 |
| Espera a una persona | 115,2 | 36,5 |
| Activo en las tasks | 48,9 | 9,5 |
| Activo en la ceremonia (todo lo demás) | 136,1 | 37,6 |

- El modelo escribiendo es el 15 % del reloj. Si se pudiera recortar a la mitad toda su salida, el reloj bajaría ~27 min (53,9 / 2), el 7 %.
- La ceremonia activa triplica a las tasks (136,1 frente a 48,9 min).
- Del gate en adelante se va el 49,5 % del tiempo activo: gate 7,1 %, revisión final 9,6 %, fix 2,3 %, re-revisión 6,7 %, espera a la sesión headless 3,8 %, guion 10,7 % y documentos 9,3 % (`out/steps.md`, «Peso de cada paso»).

**La medida de `timing.json` cuenta dos veces la sesión de revisión de la 3.1.0 y la 3.2.0.** `sdd review session` (0404) corre en su propio transcript (`entrypoint: sdk-cli`) mientras el hilo la espera, y `clockOf` suma los dos. Pasa en 13 de las 39 features, con 67,4 min de sesión de mediana. Por eso los 161 min de revisión de la 3.1.0 (fila 0440) no se comparan con los 93 de la 3.0.6. Por la misma causa, la fase `revision` sale sin medir en 32 de 49 features de la 3.1.0: el hilo no carga `sdd-verify` (`out/phases.md`). La 0438 (Unreleased) ya retira la sesión, así que no abre fila.

### 3.2 Por paso

Activo de mediana por paso, n = 39 (`out/steps.md`, «Resumen por paso — todas»). Salida = tokens de salida del hilo, razonamiento incluido.

| Paso | Con el paso | Activo | Modelo | Herramientas | Espera | Salida (k) | Subagentes (min) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| entrevista | 39 | 9,2 | 6,5 | 3,1 | 10,6 | 40,5 | 0 |
| revisión de spec | 36 | 8,5 | 3,8 | 4,7 | 0 | 27,3 | 3,4 |
| aprobación | 36 | 0,2 | 0,2 | 0 | 3,2 | 0,7 | 0 |
| plan | 31 | 3,2 | 2,4 | 0,5 | 0 | 17 | 0 |
| task | 38 | 48,9 | 16,2 | 30,5 | 0 | 100,6 | 0 |
| revisión de task | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| gate | 24 | 1,6 | 0,6 | 1 | 0 | 5,4 | 0 |
| revisión final | 38 | 12,4 | 3,7 | 7,4 | 0 | 26 | 10,2 |
| fix | 35 | 3,3 | 0,8 | 2,8 | 0 | 0,5 | 0 |
| re-revisión | 34 | 7,8 | 2,1 | 5,4 | 0 | 14,3 | 3,1 |
| guion | 35 | 15 | 3,9 | 10,7 | 34,8 | 29,9 | 0 |
| documentos | 39 | 14,5 | 4,1 | 9,9 | 0 | 22,5 | 0 |

La gate de la 3.2.x (`root:gate`) da 18,4 min activos de mediana, frente a 1,6 en toda la muestra.

### 3.3 Lo que aporta cada revisión

`out/reviews.md` y `out/escapes.md`:

| Revisión | Features | Lo que encontró | Lo que se le escapó |
| --- | --- | --- | --- |
| Spec, ronda 1 | 45 | 16 aceptados de mediana; algún Crítico o Importante aceptado en 34 | 4 escapes de spec en 145 features (0949→0998, 1063→1106, 0991→1198, 0889 en la validación) |
| Spec, ronda 2 | 41 | 9 aceptados de mediana; algún Crítico o Importante aceptado en 28 | (los mismos 4) |
| Revisión final | 115 | sin hallazgos en 19; 7 arreglados de mediana en la pasada de fix (71 con el dato) | 6 escapes: 3 a patches de 7 días (0921, 1016, 1245) y 3 a la validación (1072, 1084, 1142) |
| Re-revisión | 96 | hallazgos nuevos (casi siempre de la pasada de fix) en 31; limpia en 21; pendientes o sin detalle en 44 | 23 dejan commits «sin revisar» tras ella |
| Revisión de task | 2 | sin datos: la muestra corre en Native | — |

La validación del dev-lead cazó 4 de los 10 escapes. De los 54 candidatos descartados, la mayoría son otro comportamiento o código compartido (`code.js`) sin relación.

### 3.4 Verbosidad

Palabras de mediana (p90), en las 145 (`out/words.md`): spec 3.332 (6.422,2), plan 2.903,5 (4.282,5), walkthrough 1.432 (2.200,8). El modelo tarda 3, 1,6 y 0,6 min de mediana en escribirlos, en las 39: 5,2 min por feature, el 1,4 % del reloj. La spec gasta 30,8 k tokens de salida para ~3.300 palabras: la mayor parte es razonamiento, no texto. Lo que cuesta leer esos documentos en cada turno no se midió aquí; es el spike 0407.

## 4. Tabla de cierre y recomendación

| Paso | Activo (min, mediana) | Lo que aportó | Veredicto |
| --- | --- | --- | --- |
| entrevista | 9,2 (+10,6 de espera) | las decisiones del dev-lead; no medido | mantener — el modelo es 6,5 min; lo demás lo pone quien contesta |
| revisión de spec (2 rondas) | 8,5 | Crítico o Importante aceptado en 34 de 45 (ronda 1) y en 28 de 41 (ronda 2); 4 escapes de spec en 145 | mantener |
| aprobación | 0,2 | el gate | mantener |
| plan | 3,2 | no medido | mantener — 1,4 % del activo |
| task | 48,9 | el trabajo | mantener |
| revisión de task | 0 | — | sin datos suficientes (n = 2) |
| gate | 1,6 (18,4 en 3.2.x) | no medido aquí | mantener — la duración es la de `root:gate` del proyecto |
| revisión final | 12,4 | 96 de 115 con hallazgos, 7 arreglados de mediana; 6 escapes en 115 | mantener |
| fix | 3,3 | aplica lo anterior | mantener |
| re-revisión | 7,8 | hallazgos nuevos en 31 de 96, casi siempre traídos por la pasada de fix | mantener — quitarla ahorraría 7,8 min y dejaría sin ver los fallos de la pasada de fix en 1 de cada 3 features |
| guion | 15 (+34,8 de espera) | la validación del dev-lead cazó 4 de los 10 escapes | mantener; sus 10,7 min de herramientas sin partir → R1 |
| documentos | 14,5 | el cierre (walkthrough en 0,6 min) | mantener hasta partir sus 9,9 min de herramientas → R1 |
| otro | 2,6 | — | — |

- **Elegida**: no quitar ningún paso y abrir R1, un spike que parte por herramienta el tiempo de guion, documentos y gate (27 % del activo). **Por qué**: cada revisión encuentra Críticos o Importantes en la mayoría de las features y deja pocos escapes (§3.3). El texto no es la palanca: escribir spec, plan y walkthrough son 5,2 min (§3.4), y todo el modelo es el 15 % del reloj (§3.1). El tiempo se va en herramientas (38 %) y en esperar a una persona (36,5 %). Dentro del activo, la mitad es del gate en adelante, y es lo único sin partir.
- **Descartadas**:
  - Quitar la re-revisión: ahorra 7,8 min de mediana, pero en 31 de 96 features caza fallos nuevos.
  - Quitar la segunda ronda de spec: la piden 41 de 45, y en 28 aún sale un Crítico o un Importante.
  - Recortar texto de spec, plan o walkthrough por tiempo: como mucho, 5,2 min por feature.
  - Arreglar la doble cuenta de `timing.json`: la 0438 ya retira `sdd review session`.

## 5. Lo que sale

- **R1 — spike: en qué herramientas se van el guion, los documentos y el gate en document-manager.** Parte, por orden y fichero, los 10,7 min de herramientas del guion, los 9,9 de los documentos y la gate de la 3.2.x (18,4 min de mediana). La muestra son las features cerradas con la 0438. Sale qué orden se repite o sobra, con su ahorro en minutos por feature.
  - **Evidencia**: §3.1 y §3.2 → fila del roadmap por abrir.
  - **Coste**: carril spike, ~1 h (mediana de carril spike de la 0383 y la 0398). Puede correr con `steps.mjs` de este spike.
- Nada más: lo demás de §4 es `mantener`.
