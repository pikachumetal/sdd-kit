---
id: 20261217-102259-feature-0441-closing-tools-split
feature: 0441
title: Spike — en qué órdenes se van el guion, los documentos y la gate en document-manager
mode: spike
profile: delegate
status: approved
created: 2026-12-17
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-17
---

# Spec — Spike: en qué órdenes se van el guion, los documentos y la gate en document-manager

🦆 Al cerrar una feature de document-manager, el agente pasa unos 11 min corriendo órdenes mientras recorre el guion, unos 10 mientras escribe los documentos de cierre, y en la 3.2.x unos 15 en la gate. Hoy no sabemos qué orden se lleva esos minutos. Este spike los reparte por orden y por fichero en las features cerradas con la 3.2.x. Por ejemplo, si `git diff` sobre la rama entera corre tres veces en el cierre y cada vez tarda 2 min, salen 4 min por feature que se podrían ahorrar. Sale una tabla por paso y una lista de órdenes que se podrían quitar o juntar, cada una con los minutos que ahorra y lo que arriesga. No se toca ninguna skill.

Validación: agente — la salida es un documento con recuentos que mide un script. Con `validation.mode: field`, se verifica con las tablas, con el cuadre que hace el script entre las órdenes y los minutos de herramientas de cada paso, y con el comando de origen de cada tabla.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril. Un spike sin delta no la lleva, como la 0440, la 0398 y la 0383.

Repaso de coherencia: `spec retired` y `spec measured` pasan sin candidatas. El único acierto de `git grep 0441` fuera de `changes/`, aparte de la fila del roadmap, es un sello de hora en `architecture.md:136`.

1. **Enfoque: A, medir cada orden por su `tool_use` y su `tool_result` dentro de los pasos que ya etiqueta `steps.mjs`; frente a B y C (ver Approach).**
2. **Los tres pasos** son los de `steps.mjs` de la 0440, con su etiquetado sin tocar:
   - **guion**: las respuestas del hilo tras la marca del guion;
   - **documentos**: desde la carga de `sdd-archive` hasta el merge;
   - **gate**: cada pasada de la gate que reconoce `gateOf` con la `Gate de cierre` de `operations.md` de document-manager, y las respuestas hasta la siguiente marca.
   Si una orden de gate cae en otro paso, por ejemplo en «revisión final» porque la 0438 la lanza en segundo plano mientras van los revisores, se cuenta igual en la tabla de la gate y se dice en qué paso cayó.
3. **Qué es una orden y cuánto dura**: cada `tool_use` del hilo con su `tool_result`. Una orden en primer plano dura del `tool_use` a su `tool_result`. Una orden en segundo plano (`run_in_background`) dura del `tool_use` al aviso de fin de la tarea (`task-notification`). Además se dan los minutos que el hilo la espera sin otra cosa en marcha, que son los `runSpans` de `clock.ts` que caen en su intervalo. El ahorro de una orden en segundo plano solo cuenta esos minutos de espera.
4. **Cómo se agrupan las órdenes** (clave de la tabla):
   - `Bash` y `PowerShell`: herramienta y subcomando, sin rutas ni argumentos libres: `moon run <proyecto>:<tarea>`, `git <subcomando>`, `sdd <verbo> <subverbo>`, `node <script>` por el nombre del script, `dotnet <subcomando>`, `pnpm <subcomando>`. Lo que no casa va como su primera palabra.
   - `Read`, `Edit`, `Write`, `Grep` y `Glob`: herramienta y tipo de fichero: `spec.md`, `plan.md`, `walkthrough.md`, `timing.json`, `review.md`, `ROADMAP.md`, `debt.md`, `operations.md`, `capabilities/`, `field-reports/` o `kit-feedback/`, código por extensión, y «otro».
   - `Agent`: por el rol de `agentRole` de la 0440. `Skill`: por el nombre de la skill.
5. **Repetida**: la misma orden exacta (mismo texto de comando, o misma herramienta sobre el mismo fichero) corrida dos o más veces en el mismo paso de la misma feature. Sus minutos son los de la segunda vez en adelante.
6. **Sin nombres del dominio** (ticket de la 0440, §3): las rutas no salen, solo su tipo (decisión 4). Los proyectos de moon de document-manager salen como `p1`, `p2`… por orden de aparición, con el nombre de la tarea tal cual. Los ids de feature sí salen, como en la 0440. Antes de citar `out/` en `research.md`, el script comprueba que ningún nombre de carpeta de `changes/` ni de proyecto de moon de document-manager aparece en sus salidas. Si aparece, para.
7. **El cuadre**: por feature y paso, la suma de las órdenes de primer plano más la espera de las de segundo plano tiene que dar, a ±1 min, los minutos de herramientas del paso que da `steps.mjs`. Si no cuadra, el script lo dice con la feature y la diferencia. La tabla lista las órdenes hasta cubrir al menos el 90 % de los minutos del paso en la mediana, y el resto va a «otras».
8. **Un candidato** a quitar o juntar es una orden o un grupo de órdenes de las tablas. Lleva:
   - el ahorro en minutos por feature: la mediana, en las features que la corren, de los minutos que se dejarían de gastar, con la cuenta escrita;
   - en cuántas features de la muestra aparece;
   - el riesgo de calidad: qué comprobación se pierde y si algún escape de la 0440 (§3.3) pasó por ella.
   Si ninguna orden admite quitarse o juntarse, la research lo constata con las cifras.
9. **Cada fila propuesta** lleva su id provisional `R1`, `R2`…, su texto de fila del roadmap, su carril y su coste esperado con las medianas de `estimation-log.md`, como en la 0440. Las escribe en `ROADMAP.md` el cierre del spike.
10. **El script** vive en la carpeta de este spike (`orders.mjs`). Importa de `steps.mjs` de la 0440 y de `cli/src/session/` lo que necesite, sin copiarlo. Si le falta algo que `steps.mjs` no exporta, lo exporta allí con el mínimo cambio y lo dice el walkthrough. Solo lee document-manager y escribe sus tablas en `out/`, y `research.md` las cita con su comando.
11. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: el script y `research.md` los hace esta sesión, en Native · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- La muestra: las features de document-manager validadas con la 3.2.x (`sdd-validate` cargado de la caché 3.2.0 o 3.2.1), fusionadas en `dev` antes de arrancar el spike y con transcript en esta máquina (~14). Las que validan y cierran con la 3.2.1, es decir con la 0438, van aparte (5: 1133, 1139, 1230, 1248 y 1254). Las mixtas, como la 1229, van a la 3.2.x y no a la 3.2.1 — «1» (2026-12-17, a la propuesta de ampliar a la 3.2.x entera separando la 3.2.1).
- La 0442 no está en `develop`. La 1133, única de la muestra con una entrada `<synthetic>` tras más de 1 h de hueco (551 min), se mantiene y se marca: cuenta en las tablas por orden, que no pasan por `clockOf`, y en los totales por paso va aparte con la nota del hueco — «1» (2026-12-17).
- Alcance, fuera de alcance y decisiones tomadas: las del prompt de arranque (2026-12-17). Se mide reutilizando `steps.mjs` de la 0440, en solo lectura sobre `D:/code/gco/document-manager` y sus worktrees, con salidas sin nombres del dominio. No se cambian skills ni se miden las esperas a una persona.

## Forma spike

- **Pregunta**: ¿en qué órdenes y ficheros se van los minutos de herramientas del guion, los documentos y la gate de una feature de document-manager, y cuáles se repiten o sobran?
- **Objetivos**:
  - O1: una tabla por paso (guion, documentos, gate) con cada orden de la decisión 4, en cuántas features aparece (n), cuántas veces corre de mediana y sus minutos de mediana y p90 por feature. La 3.2.x y la 3.2.1 van aparte. Las órdenes listadas cubren al menos el 90 % de los minutos de herramientas del paso en la mediana, y el cuadre de la decisión 7 sale sin diferencias de más de 1 min, o con cada diferencia nombrada.
  - O2: por paso, las órdenes repetidas (decisión 5) con su n y sus minutos de repetición de mediana por feature.
  - O3: la gate de la 3.2.1 con su duración, sus minutos de espera del hilo (decisión 3) y el paso donde cae cada pasada.
  - O4: la lista de candidatos de la decisión 8, cada uno con sus minutos de ahorro por feature, su n y su riesgo, o la constatación medida de que ninguno lo admite; cada recorte va como fila `R` (decisión 9).
- **Decisión que desbloquea**: qué órdenes del cierre se quitan o se juntan, y en qué orden, para bajar el tiempo activo del gate en adelante sin perder calidad.

## Approach

- A: medir cada orden por su `tool_use` y su `tool_result` (o su aviso de fin, si va en segundo plano), dentro de los pasos que ya etiqueta `steps.mjs`. Da el reparto por orden y por fichero que pide la fila, con los mismos pasos y los mismos minutos que la 0440, así que cuadra contra ella. Cuesta un script nuevo de un centenar de líneas sobre `steps.mjs`.
- B: repartir los `runSpans` de `clock.ts` de cada paso sin mirar la orden. No hay script nuevo, pero no da la orden ni el fichero, que es lo que pide la fila.
- C: leer a mano los transcripts de tres o cuatro features. Es barato, pero no da mediana, n ni cuadre.
- Elegido: A, porque es el único que parte los minutos por orden con las cifras de la 0440.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios, y como mucho añade un export al script de pasos de la 0440 (decisión 10) | — | — |

- Filas que implementa: 0441 → `ROADMAP.md` (su estado lo marca el cierre) | comprobado con `git grep -n 0441 -- . ':!.docs/sdd/changes'`.
- Una pieza entra, otra sale (Art. I): no entra ni sale nada de las skills en esta rama. Lo que entre o salga lo decide el dev-lead con las filas `R`.

## Términos y ADR

- Términos resueltos: **orden**, una llamada a una herramienta del hilo, agrupada por la clave de la decisión 4; **repetida**, la decisión 5; **candidato**, la decisión 8.
- ADR candidatas: ninguna.

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-17 | aprobada («1», Apruebo) |
