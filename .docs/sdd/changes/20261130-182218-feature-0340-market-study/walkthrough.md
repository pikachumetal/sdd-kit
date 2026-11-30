---
id: 20261130-182218-feature-0340-market-study
feature: 0340
title: Walkthrough — Spike: estudio del mercado y si la base del kit sigue siendo la correcta
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-11-30
---

# Walkthrough — Spike: estudio del mercado y si la base del kit sigue siendo la correcta

## 1. Cambios realizados

- **Apertura** (`3715ae5a0`): spec del spike con una pregunta al dev-lead (qué se mide: diez features en dos columnas, lectura y evidencia) y plan de dos tasks en Native.
- **Task 1** (`ed09a0d7c`): `measure.mjs` mide desde git en `092623c68` las diez últimas features cerradas y el crecimiento de los documentos de anclaje; escribe `out/tables.md`.
- **Task 2** (`4c76717f6`): `research.md` con una sección por fuente (elephant-goldfish-model, documentation sprawl, OpenSpec, Hindsight-driven development), la comparación con los diez últimos cambios del repo de OpenSpec y la respuesta: la base se mantiene con cambios; tres filas `R` en §5.
- **Pasada de fix** (juntada en el cierre): 2 Important y 6 Minor del eje Spec. El principal: el reparto real de `upstream.json`, porque de superpowers vienen también la entrevista de la spec y el plan, con una tabla por pieza en §4.
- **Minors de la re-revisión** (juntados en el cierre): cita literal del radar sobre greenfield, la inferencia marcada como opinión, `cli/src/tasks/` en la fila de ejecución y `openSpecTable` dentro del tope de 20 líneas.
- Sin ADR candidatas.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 1,5h
- Esfuerzo real: 1,00 h — reloj de la sesión 2,14 h desde 2026-11-30T18:18Z, sin 68 min de espera al dev-lead (2 esperas)
- Desviación: −0,5h (−33 %)
- Causa de la desviación: 18:20Z 1 min; 18:23Z 67 min (fuera del esfuerzo real); el resto, menos trabajo del previsto: las páginas se leyeron con agentes en paralelo
- Compactación: no
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 22.952.144 — claude-opus-5-5 22.952.144
- Tokens de subagentes: 3.374.749 en 5 despachos — Leer radar sprawl Thoughtworks claude-sonnet-5-5 13.605 / 0 min; Final review — Spec axis claude-opus-5-5 2.002.141 / 7 min; Leer radar OpenSpec Thoughtworks claude-sonnet-5-5 14.703 / 0 min; Re-review final 0340 claude-opus-5-5 1.318.663 / 5 min; Leer Hindsight-driven development claude-sonnet-5-5 25.637 / 0 min
- Coste de la sesión: 11,97 $ (hilo 9,40 $ + subagentes 2,57 $)
- Coste de sujetos: no aplica
- Review de spec: no (carril spike)

## 3. Desviaciones del plan

- `measure.mjs` mide dos tablas que el plan no nombraba: «Lectura por documento» y «OpenSpec, para comparar» (los diez últimos cambios archivados del repo de OpenSpec y su estado vivo). Sin una referencia externa, el recuento no decía si era mucho o poco. La revisión final lo aceptó.
- `research.md` usa §3 «Fuentes y recuento» en lugar de «Aguante» de la plantilla: no hay objetivo de rendimiento, y §5 «Lo que sale», que lee el cierre, se conserva.

### Decisiones tomadas sin el dev-lead

- Los 3 `web-fetch` se lanzaron antes de la Task 1 — no dependían de ella — solo cambia el orden.
- Las dos tablas extra y la numeración de §3, arriba.
- Declinados de la revisión final, sin cambio: otros kits (Spec Kit, BMAD, Kiro), porque las fuentes las fija la fila; los umbrales de R2 y R3, que mide su fila; la gate, porque la rama solo toca `.docs/`.
- No verificados de la revisión final:
  - Las citas de Thoughtworks y Hackernoon las leyó un `web-fetch` en Sonnet con citas literales y no se guardaron. Una cita mal transcrita no cambia ninguna fila `R`.
  - El rango de los patches (434 – 1.295 palabras) se midió a mano y se dice así.
  - Que ningún paso compara `capabilities/` con el código lo dice un grep de `drift` y `diverg` en `skills/` y `cli/src` sin aciertos. Si existe, R1 se funde con él.
- Las *lifecycle actions* de OpenSpec (sin publicar) no abren fila: son la misma idea que el enganche de la research de la 0355, que espera la decisión del dev-lead.
- `openSpecTable` pasaba del tope de 20 líneas del Art. X. Un ruling previo nombraba por error `anchorTable`. Se extrajo el acceso al clon de OpenSpec y las tablas quedan idénticas.
- ✋ sin revisar: el commit tras la re-revisión, juntado en el cierre — los dos Minor de la re-revisión (cita literal del radar, inferencia marcada como opinión, `cli/src/tasks/`) y la extracción en `measure.mjs`. Son 23 líneas, por encima del tope de 20 que se revisa en el hilo, y no se abre otra re-revisión.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → no corre: la rama solo toca `.docs/` («Running a gate», punto 1). El pre-commit de cada commit corrió `kit:skill-size`, `kit:own`, `kit:roadmap`, `cli:typecheck` y `cli:test` (95 ficheros, 2671 passed, 15 skipped).
- `node measure.mjs` → `features: 10 · cuadra: sí`, con el contraste de palabras por blobs. Una copia con el contraste descuadrado en +1 sale con «no cuadran las palabras de …» y código 1. Con `SAMPLE = 500`, sale con código 1 y nombra las carpetas.

### 4.2 Smoke / tests

- Validación en campo: 2026-11-30 · 4/4 objetivos con su evidencia (`measure.mjs` → `cuadra: sí`; comprobación estructural de `research.md`: 4 fuentes, 16 partes, 3 filas `R`) · revisión final Spec sobre 4c76717f6 con arreglos (2 Important, 6 Minor), re-revisión de la pasada de fix (juntada en el cierre) limpia, con 2 Minor arreglados · 1 sin revisar: el arreglo de esos 2 Minor, juntado en el cierre · sin suite: la rama solo toca `.docs/`

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| O1 — una sección por fuente con sus cuatro partes; nada sin fila `R` ni descarte sin porqué | ejecución real | comprobación de `sdd task done` de la Task 2: `fuentes: 4 partes: 16 filas R: 3 respuesta: true` |
| O2 — diez features en dos columnas, mediana y total, sumas comprobadas | ejecución real | `features: 10 · cuadra: sí`; lectura, mediana 9.231,5 palabras; evidencia, mediana 13.904 |
| O3 — crecimiento del anclaje | ejecución real | de 149.080 a 154.011 palabras (+4.931, +3,3 %) |
| O4 — respuesta sobre la base | ejecución real | «se mantiene con cambios», con la tabla por pieza de `upstream.json` en §4 |

### 4.3 Residuales / deuda generada

- Tres filas abiertas en Now desde §5 de `research.md`: 0382 (R1, detector de drift), 0383 (R2, la spec y el plan más cortos, spike) y 0384 (R3, el tamaño del anclaje en la retro de release); la 0340 queda `✅ → 0382, 0383, 0384`.

## 5. Aprendizajes

- El resumen de una fila del roadmap («superpowers para ejecutar, OpenSpec para especificar») se coló como premisa de la respuesta, y solo la revisión final la contrastó con `upstream.json`. Una pregunta sobre qué tomó el kit de una fuente se contesta desde `upstream.json`, no desde la fila → este walkthrough. Es un caso único y no hay documento de anclaje que lo pida.

Retro: documento o skill desmentido → corregida la premisa de la fila 0340 («de superpowers la ejecución»), que `upstream.json` desmiente (ROADMAP.md)

## 6. Adendas
