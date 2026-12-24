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
| O1 — minutos por paso (modelo, herramientas, espera) y tokens de salida; suma de pasos = reloj; «otro» < 10 % del reloj en la mediana; medianas por fase de todas las features, por versión | cumple | Las 38 features con transcript cuadran con el reloj. «Otro» se queda en el 1 % de mediana y pasa del 10 % en 3 (§3.2). Fases de las 143 con `timing.json`; 4 sin medir enteras | `node steps.mjs` → `out/steps.md` («Cuadre y «otro»»), `out/phases.md` |
| O2 — por cada tipo de revisión (ronda de spec, revisión de task, revisión final, re-revisión): aceptados y rechazados por severidad, y escapes | no cumple tal como se definió | Solo las rondas de spec dan aceptados y rechazados, y sin severidad escrita en 478 de los aceptados (293 + 177 + 8 de la enmienda). La revisión final da severidad en 23 de 114 features y no registra rechazados; la re-revisión, solo si encontró algo nuevo y si era grave; la revisión de task tiene n = 2. Los escapes, sí: 63 candidatos leídos a mano, 11 escapes | `node reviews.mjs` y `node reviews.mjs --tally` → `out/reviews.md`, `out/escapes.md` |
| O3 — palabras de spec, plan y walkthrough (mediana y p90) y tiempo escribiéndolos | cumple | spec 3.330 palabras, plan 2.890 y walkthrough 1.424,5 de mediana. El modelo tarda 3, 1,6 y 0,6 min en escribirlos | `out/words.md` |
| O4 — tabla de cierre con al menos un `encoger` o `quitar` con su ahorro, o la constatación medida de que ningún paso lo admite | no cumple tal como se definió | Medido: ninguna revisión admite quitarse, y escribir menos ahorra 5,2 min como mucho (§3.3, §3.4). El guion, los documentos y la gate (24,7 % del tiempo activo: 10,7 + 9,1 + 4,9) no están partidos por herramienta, y sin eso no hay ahorro ni constatación | §4; fila R1 |

## 3. Medidas

**Muestra**: las features de document-manager con carpeta del 2026-12-02 (migración a la 3.0.6) al 2026-12-16, fusionadas en `dev` antes de arrancar el spike o sin fusión detectada (21, que tampoco pueden tener escapes por patch): 144. De ellas, 143 tienen `timing.json` y 38 tienen transcript en esta máquina. El detalle por paso sale de esas 38. La versión del kit es la de la fecha de la carpeta.

**Términos**: activo = modelo + herramientas. Espera = el hilo espera a una persona. Los minutos de un revisor van en las herramientas del hilo que lo espera, en primer o en segundo plano; por eso no hay columna «en paralelo» (decisión 4 de la spec).

### 3.1 Dónde se va el reloj

Medianas por feature, n = 38 (`out/steps.md`, «Reparto del reloj»):

| Medida | Minutos | % del reloj |
| --- | --- | --- |
| Reloj | 343,6 | 100 |
| Modelo | 53,5 | 16,1 |
| Herramientas (tests, gate, revisores) | 134,8 | 38,7 |
| Espera a una persona | 116,5 | 38,9 |
| Activo en las tasks | 51,3 | 11,2 |
| Activo en la ceremonia (todo lo demás) | 129,5 | 37,4 |

En 13 de las 38, el reloj cuenta dos veces la sesión de revisión headless (abajo). Las herramientas y la ceremonia de esas features salen algo altas.

- El modelo escribiendo es el 16 % del reloj. Si se pudiera recortar a la mitad toda su salida, el reloj bajaría ~27 min (53,5 / 2), el 8 %.
- La ceremonia activa es 2,5 veces las tasks (129,5 / 51,3).
- Del gate en adelante va el 47,3 % del tiempo activo (`out/steps.md`, «Peso de cada paso»): gate 4,9 %, revisión final 9,6 %, fix 2,1 %, re-revisión 6,9 %, espera a la sesión headless 4 %, guion 10,7 % y documentos 9,1 %.

**`timing.json` cuenta dos veces la sesión de revisión en la 3.1.0 y la 3.2.0.** `sdd review session` (0404) corre en su propio transcript (`entrypoint: sdk-cli`) mientras el hilo la espera, y `clockOf` suma los dos. Pasa en 13 de las 38 features, con 67,4 min de sesión de mediana. Por eso los 161 min de revisión de la 3.1.0 que cita la fila 0440 no se comparan con los 93 de la 3.0.6. Por la misma causa, la fase `revision` sale sin medir en 32 de 49 features de la 3.1.0: el hilo no carga `sdd-verify` (`out/phases.md`). La 0438 (Unreleased) ya retira la sesión, así que no abre fila.

### 3.2 Por paso

Activo de mediana por paso, n = 38 (`out/steps.md`, «Resumen por paso — todas»). Salida = tokens de salida del hilo, razonamiento incluido.

| Paso | Con el paso | Activo | Modelo | Herramientas | Espera | Salida (k) | Subagentes (min) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| entrevista | 38 | 9,2 | 6,4 | 3 | 11,1 | 39,7 | 0 |
| revisión de spec | 35 | 8,5 | 3,8 | 4,8 | 0 | 27,2 | 3,4 |
| aprobación | 35 | 0,2 | 0,2 | 0 | 3,3 | 0,7 | 0 |
| plan | 30 | 3,2 | 2,4 | 0,6 | 0 | 16,9 | 0 |
| task | 37 | 51,3 | 16,9 | 30,9 | 0 | 102,8 | 0 |
| revisión de task | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| gate | 22 | 0,5 | 0,3 | 0,2 | 0 | 1,7 | 0 |
| revisión final | 37 | 11,7 | 3,7 | 7,2 | 0 | 24,1 | 9,9 |
| fix | 34 | 3,2 | 0,8 | 2,4 | 0 | 0,5 | 0 |
| re-revisión | 33 | 7,8 | 2,1 | 5 | 0 | 14,3 | 3,1 |
| sesión de revisión (hilo) | 12 | 0 | 0 | 0 | 0 | 0 | 0 |
| guion | 35 | 16 | 3,8 | 11,1 | 36,6 | 30,1 | 0 |
| documentos | 38 | 14,1 | 4,1 | 9,8 | 0 | 22,2 | 0 |
| otro | 33 | 2,5 | 0,7 | 1,7 | 0 | 4 | 0 |

- La gate de la 3.2.x (`root:gate`) da 14,8 min activos de mediana (n = 8), frente a 0,5 en toda la muestra.
- «Otro» pasa del 10 % del reloj en 1119 (14,2 %), 1058 (15,4 %) y 1213 (14,1 %). Las tres son de la 3.1.0 y la 3.2.x; qué cae ahí no se ha mirado.

### 3.3 Lo que aporta cada revisión

`out/reviews.md` y `out/escapes.md`:

| Revisión | Features | Lo que encontró | Lo que se le escapó |
| --- | --- | --- | --- |
| Spec, ronda 1 | 44 | 17 aceptados de mediana; algún Crítico o Importante aceptado en 37 | 5 escapes de spec, todos en features sin `review.md` (0949, 0945, 1063, 0991 y 0889) |
| Spec, ronda 2 | 40 | 9 aceptados de mediana; algún Crítico o Importante aceptado en 30 | (los mismos 5) |
| Revisión final | 114 | con hallazgos en 95 (114 − 19); 7 arreglados de mediana en la pasada de fix (70 con el dato) | 6 escapes: 3 a patches de 7 días (0921, 1016, 1245) y 3 a la validación (1072, 1084, 1142) |
| Re-revisión | 95 | algún Crítico o Importante nuevo en 17 (16 sin un falso positivo, la 0897); otros nuevos (menores o sin severidad) en 13; limpia en 21; pendientes o sin detalle en 44 | 23 dejan commits «sin revisar» tras ella |
| Revisión de task | 2 | sin datos: la muestra corre en Native | — |

- La validación del dev-lead cazó 4 de los 11 escapes.
- De los 52 candidatos descartados, la mayoría son otro comportamiento o código compartido sin relación.
- Las features abiertas del 2026-12-10 en adelante tienen menos de 7 días de patches a la vista: los escapes de la 3.1.0 y la 3.2.x están por debajo de lo real.

### 3.4 Verbosidad

Palabras de mediana (p90), en las 144 (`out/words.md`): spec 3.330 (6.428,4), plan 2.890 (4.285,2) y walkthrough 1.424,5 (2.201,6).

El modelo tarda 3, 1,6 y 0,6 min de mediana en escribirlos (n = 38): 5,2 min por feature, el 1,5 % del reloj (5,2 / 343,6). La spec gasta 32,3 k tokens de salida para ~3.300 palabras, así que la mayor parte es razonamiento, no texto. Lo que cuesta leer esos documentos en cada turno no se midió aquí: es el spike 0407.

## 4. Tabla de cierre y recomendación

Minutos activos de mediana (modelo / herramientas), espera y salida del hilo, de §3.2; lo que aportó, de §3.3.

| Paso | Activo (modelo / herr.) | Espera | Salida (k) | Lo que aportó | Veredicto |
| --- | --- | --- | --- | --- | --- |
| entrevista | 9,2 (6,4 / 3) | 11,1 | 39,7 | las decisiones del dev-lead; no medido | mantener: el resto del tiempo es de quien contesta |
| revisión de spec (2 rondas) | 8,5 (3,8 / 4,8) | 0 | 27,2 | Crítico o Importante aceptado en 37 de 44 (ronda 1) y en 30 de 40 (ronda 2); los 5 escapes de spec son de features sin ella | mantener |
| aprobación | 0,2 (0,2 / 0) | 3,3 | 0,7 | el gate | mantener |
| plan | 3,2 (2,4 / 0,6) | 0 | 16,9 | no medido | mantener: 1,4 % del activo |
| task | 51,3 (16,9 / 30,9) | 0 | 102,8 | el trabajo | mantener |
| revisión de task | 0 | 0 | 0 | — | sin datos suficientes (n = 2) |
| gate | 0,5 (0,3 / 0,2); 14,8 en 3.2.x | 0 | 1,7 | no medido aquí | mantener: lo que dura es `root:gate` del proyecto |
| revisión final | 11,7 (3,7 / 7,2) | 0 | 24,1 | con hallazgos en 95 de 114, 7 arreglados de mediana; 6 escapes en 114 | mantener |
| fix | 3,2 (0,8 / 2,4) | 0 | 0,5 | aplica lo anterior | mantener |
| re-revisión | 7,8 (2,1 / 5) | 0 | 14,3 | Crítico o Importante nuevo en 17 de 95 (1 de cada 5,6) | mantener: quitarla ahorraría 7,8 min y dejaría sin ver esos 17 |
| guion | 16 (3,8 / 11,1) | 36,6 | 30,1 | la validación del dev-lead cazó 4 de los 11 escapes | mantener; sus 11,1 min de herramientas, sin partir → R1 |
| documentos | 14,1 (4,1 / 9,8) | 0 | 22,2 | el cierre (el walkthrough se escribe en 0,6 min) | mantener hasta partir sus 9,8 min de herramientas → R1 |
| otro | 2,5 (0,7 / 1,7) | 0 | 4 | no es un paso | mantener los cortes: 1 % de mediana |

La espera del hilo a la sesión headless (§3.1) no va en la tabla: no es un paso de la decisión 3 y la retira la 0438.

- **Elegida**: no quitar ningún paso y abrir R1, un spike que parte por herramienta el tiempo del guion, los documentos y la gate (24,7 % del activo). **Por qué**:
  - Cada ronda de spec encuentra Críticos o Importantes en la mayoría de las features, la revisión final deja 6 escapes en 114 y la re-revisión caza un Crítico o un Importante nuevo en 1 de cada 5,6 (§3.3).
  - El texto no es la palanca: escribir spec, plan y walkthrough son 5,2 min (§3.4), y todo el modelo es el 16 % del reloj (§3.1).
  - El tiempo se va en herramientas (38,7 %) y en esperar a una persona (38,9 %).
  - Del gate en adelante va casi la mitad del activo, y su parte más grande no está partida.
- **Descartadas**:
  - Quitar la re-revisión: ahorra 7,8 min de mediana y dejaría sin ver un Crítico o un Importante nuevo en 17 de 95 features.
  - Quitar la segunda ronda de spec: la piden 40 de 44, y en 30 todavía sale un Crítico o un Importante.
  - Recortar texto de spec, plan o walkthrough para ganar tiempo: como mucho, 5,2 min por feature.
  - Arreglar la doble cuenta de `timing.json`: la 0438 ya retira `sdd review session`.

## 5. Lo que sale

- **R1 — spike: en qué herramientas se van el guion, los documentos y la gate en document-manager.**
  - **Qué hace**: parte, por orden y fichero, los 11,1 min de herramientas del guion, los 9,8 de los documentos y la gate de la 3.2.x (14,8 min de mediana), en las features cerradas con la 0438. Sale qué orden se repite o sobra, con su ahorro en minutos por feature.
  - **Evidencia**: §3.1 y §3.2 → fila del roadmap por abrir.
  - **Coste**: carril spike, ~1,1 h (mediana de la 0383, 0,82 h, y la 0398, 1,41 h). Puede correr con `steps.mjs` de este spike.
- Nada más: el resto de §4 es `mantener`.
