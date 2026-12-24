---
kit_version: 3.2.1
lane: feature
id: 20261223-131204-feature-0443-closing-remeasure
task: 0443
mode: spike
date: 2026-12-23
---

# Ticket para el kit — feature 0443: spike que vuelve a medir el cierre de un proyecto consumidor

## Contexto

- Carril y modo: feature, carril spike, perfil `delegate`, ejecución Native.
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-rubber-duck, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate, sdd-verify, sdd-archive y sdd-feedback.
- Proyecto: este repo del kit. El spike mide, en solo lectura, los transcripts de un proyecto consumidor.
- Modelo del hilo: Opus 5.6, effort no registrado.
- Modelos de los subagentes: Opus 5.6 con `sdd-kit:effort-high` en el eje Spec y en la re-revisión.
- Coste en reloj: 0,60 h frente a 0,8 h estimadas, hasta el commit de cierre.
- Coste en tokens: 12.821.908 en el hilo y 3.009.476 en 2 subagentes; 11,62 $ en total, hasta el commit de cierre.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. La research salió con una causa sin comprobar y cifras sin comando de origen

- **Qué pasó**: la primera versión de la research atribuía la espera solo a la gate más larga y descartaba un cambio del kit porque «los revisores ya salen al principio de la gate». En 4 de las 19 features nuevas no era cierto. Además, dos recuentos eran falsos y varias cifras venían de scripts temporales sin commitear. El eje Spec lo devolvió en 5 Important.
- **Fuente**: `research.md` de la 0443, §3.4, §4 y §5 en `3affa311b` frente a `21cdbeaad`. El walkthrough de la 0443, §4.2.
- **Dónde en el kit**: `skills/sdd-templates/templates/research-template.md`, §4 (Recomendación).
- **Por qué el kit no lo evitó**: el bloque de ayuda de §4 pide «solo cita filas medidas», y la regla no se aplicó en «Descartadas». La plantilla no nombra las descartadas ni pide el comando de cada cifra.
- **Coste**: 5 Important, una pasada de fix con un script nuevo y la re-revisión (956.195 tokens). Los minutos van sin respaldo.
- **Propuesta**: que la ayuda de §4 diga «cada opción, elegida o descartada, cita la fila medida que la sostiene; una cifra sin comando que la saque no entra». Sustituye a «Solo cita filas medidas». Va en la plantilla (ADR 0014).
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una research que descarta una opción con «X ya ocurre». WHEN ninguna fila mide X. THEN el agente la mide o quita la frase antes de la revisión final.

### 2. El plan de un spike vuelve a nombrar el eje Código

- **Qué pasó**: el plan decía «eje Spec y eje Código»; `sdd-validate` da a un spike solo el eje Spec. Se siguió la skill, con un `Ruling:`. Es el segundo caso: el primero está en los menores del ticket de la 0398.
- **Fuente**: `plan.md` de la 0443, decisión 2. `skills/sdd-validate/SKILL.md`, «Order» («3 has the Spec axis alone»). `.docs/sdd/field-reports/20261204-111058-feature-0398-review-cost-spike.md:64`.
- **Dónde en el kit**: `skills/sdd-templates/templates/spec-template.md`, la línea «Política de modelos», que pone «Spec opus+high, Código sonnet+high» sin distinguir el spike.
- **Por qué el kit no lo evitó**: quien escribe la spec y el plan ve los dos ejes en la plantilla; la excepción solo está en `sdd-validate`, que se lee al final.
- **Coste**: un ruling. Los minutos van sin respaldo, y no costó dinero.
- **Propuesta**: en esa línea de la plantilla, «Código sonnet+high (no en un spike)».
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN un spike en `delegate`. WHEN se escriben la spec y el plan. THEN los ejes nombrados son solo Spec.

## Lo que hice por iniciativa propia

- Calibrar el script del veredicto con la muestra vieja antes de mirar la nueva. Desmintió la definición de un umbral ya aprobado y permitió enmendarla sin conocer el resultado. Funcionó, aunque costó una parada del dev-lead. La definición enmendada tampoco ve las gates lanzadas después del guion; se dice en la research.

## Funcionó, no tocar

- El eje Spec contrastó las cifras con los transcripts, no solo con el texto, y encontró la segunda causa. De ahí sale la fila 0462. Tardó 8 min.
- La re-revisión vio que el patrón que reconoce las revisiones finales no lee «Re-review … fix pass».

## Menores

- `sdd session tokens` da «sin precio» si el `sdd-kit.json` de la rama es anterior al precio del modelo; calculé el coste a mano con el de `develop`. La fila 0461, en marcha, cubre el modelo sin precio. — `cli/`, verbo `session tokens`
- `sdd ledger ruling` sin `--write` imprime la spec y no anota; hay que repetir la orden entera. — `cli/src/tasks/rulings.ts`
