---
id: 20261229-130307-feature-0486-fix-findings-during-gate
feature: 0486
title: Spike — arreglar los hallazgos de la revisión mientras corre la gate
mode: spike
profile: delegate
status: approved
created: 2026-12-29
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-29
---

# Spec — Spike: arreglar los hallazgos de la revisión mientras corre la gate

🦆 Al cerrar una feature, el agente recibe los fallos que ha visto la revisión y espera a que acabe la gate antes de arreglarlos. Este spike calcula cuántos minutos ganaría si los arreglase en otra carpeta mientras la gate sigue. Por ejemplo, si la espera es de 11 min y arreglar cuesta 7, se ganan 7 como mucho, y a eso se le resta lo que cueste preparar la otra carpeta. Con 5 min o más de mediana, sale una fila para cambiar la skill; con menos, se descarta.

Validación: agente — la salida es un documento con recuentos que mide un script. Con `validation.mode: field`, se verifica con las tablas, los casos extremos leídos en su transcript y el comando de origen de cada cifra.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril.

1. **Enfoque: A, un script nuevo que importa los de la 0463, frente a B y C (ver Approach).**
2. **Muestra**: las 8 features con gate corta de la 0463: 0824, 0842, 0912, 1303, 1318, 1325, 1326 y 1351. Tienen una pasada cada una, así que son 8 pasadas. El patch 0875 queda fuera porque no lleva revisión final.
3. **Ganancia de una pasada** = el menor de dos tiempos, menos lo que cuesta adelantar:
   - la ventana: desde que vuelve la última revisión lanzada durante la gate hasta que acaba la gate, sin los minutos en los que el hilo hacía otra cosa;
   - el arreglo: los minutos que el hilo dedicó, acabada la gate, a arreglar los hallazgos de esa revisión, sin esperas al dev;
   - el coste: preparar el worktree, traer los commits a la rama y repetir lo que no se repetiría hoy.
4. **Extremo bajo y extremo alto.** El bajo solo adelanta los hallazgos cuyo arreglo se comprueba sin la aplicación en marcha y deja para después de la gate las comprobaciones que ya se pasan hoy tras arreglar. El alto adelanta todos los hallazgos y también esas comprobaciones.
5. **Una pasada es medible** si el transcript da la vuelta de la última revisión, el fin de la gate, y el principio y el fin del arreglo. Si falta uno, queda fuera, con su motivo. Una pasada sin nada que adelantar cuenta como 0, no como fuera.
6. **Una ganancia negativa cuenta como negativa.** No se redondea a 0.
7. **Qué obliga a repetir la gate**, hallazgo a hallazgo, en tres grupos: nada (solo documentos o textos), comprobaciones parciales, o la gate entera. Se clasifica dos veces: por lo que se hizo de verdad en cada feature y por lo que pide «Running a gate» de `sdd-verify`, porque document-manager tiene su propia regla de una sola pasada.
8. **El coste de preparar el worktree** sale de los transcripts de document-manager: lo que tardó en instalar las dependencias en worktrees de verdad. Si no hay ninguno medible, la fila dice `no medido` y el veredicto lo avisa.
9. **Lo que el cálculo no ve**, y la research lo dice: si editar y pasar tests a la vez hace más lenta la gate, y si el arreglo choca con un rojo de la gate. Las features cuya gate acabó en rojo van marcadas.
10. **Los valores extremos se leen en su transcript antes de escribir su causa**: el 0, el máximo y todo negativo (ticket de la 0463, §1).
11. **La research anota el commit de la CLI con el que se midió** (ticket de la 0463, §3).
12. **Si sale «sí»**, la fila nueva cambia `sdd-validate`, y su brief lleva la prueba en vivo del mecanismo. Si sale «no» o «faltan datos», no se abre fila.
- Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: los scripts y `research.md` los hace esta sesión, en Native · revisión final: eje Spec, opus+high, el único que lleva un spike · re-revisión de sus arreglos, si los hay: opus+high la primera y sonnet+high las siguientes.

### Decisiones tomadas con el dev-lead

- Los arreglos van a otro worktree y la gate se queda en el suyo — «1» (opción «Los arreglos van a otro worktree y la gate se queda donde está», 2026-12-29).
- Decide el extremo bajo, con 5 min — «1» (opción «Cuenta el extremo bajo», 2026-12-29).
- Sin prueba en vivo aquí: va en la fila que cambie la skill — «1» (opción «Este spike solo calcula», 2026-12-29).
- Salidas sin nombres del dominio, document-manager en solo lectura, sin cambiar ninguna skill y sin repetir la medida del cierre — prompt de arranque, 2026-12-29.

## Forma spike

- **Pregunta**: ¿cuántos minutos por pasada se ganan si el agente arregla los hallazgos de la revisión final mientras la gate corre?
- **Objetivos**:
  - O1: la mediana de minutos ganados por pasada, en su extremo bajo y en el alto, con una fila por feature que enseñe ventana, arreglo y coste.
  - O2: el veredicto, con el extremo bajo. Cada resultado cae en una sola salida:
    - «faltan datos»: menos de 6 de las 8 pasadas son medibles;
    - «sí»: 6 o más medibles y mediana de 5 min o más;
    - «no»: 6 o más medibles y mediana de menos de 5 min.
  - O3: cuántos hallazgos no obligan a repetir nada, cuántos obligan a comprobaciones parciales y cuántos a la gate entera, con las dos lecturas de la decisión 7.
  - O4: qué pasadas quedan fuera y por qué.
  - O5: cómo se aislarían la gate y los arreglos: qué necesita el segundo worktree, cuánto cuesta prepararlo y cuántos hallazgos necesitan la aplicación en marcha y no se pueden adelantar.
- **Decisión que desbloquea**: abrir una fila que cambie `sdd-validate`, o descartar la idea.

## Approach

- A: un script nuevo en esta carpeta, que importa la muestra y los avisos de los scripts de la 0463, más una tabla de hallazgos clasificada a mano desde los transcripts y los commits. No duplica código y parte de las mismas pasadas. La clasificación a mano pide citar la evidencia de cada hallazgo.
- B: copiar los scripts de la 0463, como ella hizo con los de la 0443. Son hasta 891 líneas repetidas, y aquí no cambia ni la muestra ni la definición de la gate.
- C: leer los 8 transcripts a mano, sin script. Es lo más corto, pero nadie podría repetir las cifras.
- Elegido: A.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0486 → `ROADMAP.md` (su estado lo marca el cierre).
- Una pieza entra, otra sale (Art. I): no entra ni sale nada de las skills.

## Términos y ADR

- Términos resueltos: ninguno que salga de este spike.
- ADR candidatas: ninguna.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-29 | aprobada (opción «Apruebo») |
