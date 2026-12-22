---
id: <yyyyMMdd-HHmmss>-feature-<id>-<slug>
feature: <id>         # id del gestor de tickets (0000 si no hay) · id de la secuencia del proyecto (ids.mode en sdd-kit.json)
parent: <id>          # solo si esta feature nace de partir otra; la relación no va en el id (nunca sufijos 0006a)
proposal: <id>        # solo si esta feature sale del reparto de una propuesta (changes/<ts>-proposal-<id>-<slug>/)
title: <título corto descriptivo>
mode: full            # full | lite | spike — lo lee sdd-archive; sin campo = full
profile: <pair|delegate|unattended>   # opcional; omitido = hereda de la release o del proyecto
status: draft
created: <YYYY-MM-DD>
author: <autor>
approvers:
  - name: TBD
    approved_at: null
---

# Spec — <título>

🦆 <qué cambia para quien usa el producto, con un ejemplo con datos, y después cómo>

> El párrafo 🦆 lo escribe `sdd-rubber-duck` en modo corto al presentar la spec: cinco frases como mucho, sin rutas ni jerga.

Validación: <dev-lead | agente> — <porqué>

> Obligatoria, se aprueba con la spec. `agente` solo si un humano no observaría nada que el agente no haya medido ya (configuración, tests, documentos, estrés, un entorno muy complicado); lo que usa una persona, y en duda, `dev-lead`. Con la spec aprobada por delegación o en `unattended`, `agente` solo si la frase del dev-lead lo nombra.

> **Estado**: draft / in-review / approved / implementing / done / superseded / cancelled.
> **Regla de contenido**: si la implementación puede cambiar sin cambiar el comportamiento observable, no va en la spec — va en `plan.md` (datos, UX, riesgos, rollout, restricciones).
> **Regla de reparto**: el comportamiento observable (tiempos, límites, cuotas, avisos, respuestas, estados) vive solo en `capabilities/`.
> Borra los bloques de ayuda (`>`) al redactar.

## Capacidades

> Se escribe con el nombre exacto que da `sdd capability index`. Una línea por capacidad; cada una tiene su subsección `### Capacidad:` en el delta, y ninguna subsección del delta falta aquí. Una capacidad nueva va en «Nuevas» y también en «Decisiones que he tomado yo»; una que el delta vacía, en «Retiradas», y la fusión borra su fichero. Si el cambio no toca comportamiento observable, deja solo «Ninguna, porque <refactor | herramientas | docs>» y no escribas delta.

- Nuevas: `<nombre>` — <qué cubre>
- Modificadas: `<nombre>` — <qué requisito cambia>
- Retiradas: `<nombre>` — <por qué>

## ✋ Decisiones que he tomado yo — valida estas

> **`§Frontend`**: si la feature cambia lo que se ve y `operations.md` no tiene `§Frontend` —o le falta el Acceso y la app pide login—, este bloque lleva la propuesta de `§Frontend` con sus campos rellenos: impeccable como detector, Playwright y el acceso visible en el código (`frontend-verification.md` de `sdd-implement`); con la spec aprobada, se escribe en `operations.md`. Con `Detector: ninguno` ya escrito, no se vuelve a proponer.
>
> Una línea por decisión tomada sin el usuario: es lo único que el dev-lead necesita leer para aprobar. **Exhaustiva**: cada valor de la spec sale de la entrevista, del roadmap o de ti, y los tuyos están todos aquí —un texto de respuesta o de aviso, un tope, un orden, un nombre de comando que nadie dijo—, aunque también aparezcan en un THEN. Un texto va con su literal: «importe no válido: usa dos decimales», no «avisa del formato». El **bloque que abre** este apartado es la propuesta de review: nivel, señales contadas, qué comprobaría cada lente en esta spec y la opción mínima con lo que deja sin cubrir (modos full y lite; forma exacta en `sdd-spec-review`). Si hubo review, sus hallazgos van a `review.md` y aquí, solo `Review: <n> hallazgos, <m> aceptados → review.md` y cada Crítico rechazado con su motivo.

1. <decisión> — <por qué>
- Política de modelos (solo en `delegate`): <revisores de la spec con modelo, o ninguno> · <ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan> · <otros despachos en paralelo: sujetos, por tandas> · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar que pidan las instrucciones del usuario; lo que no nombra se confirma aparte

### Decisiones tomadas con el dev-lead

> Solo si alguna decisión no la tomaste tú sola: una aprobación delegada, un cambio de perfil, una respuesta que resolvió una ambigüedad. Una línea por decisión, con la frase literal del dev-lead.

- <decisión> — «<frase literal>»

## Forma spike *(solo con `mode: spike`: sustituye a Intent, Scope, Approach, Dónde se prueba y Delta; en Capacidades, «Ninguna, porque investigación»)*

- **Pregunta**: <una frase>
- **Objetivos**: O1 — <qué se mide y su umbral numérico>
- **Decisión que desbloquea**: <cuál>
- **Peor carga** *(si un objetivo es de rendimiento)*: <la carga> — confirmada: «<frase del dev-lead>» | `sin confirmar`, y va a ✋

## Intent

> 3-5 líneas: qué pasa hoy, por qué importa, qué se quiere que sea distinto y qué es el éxito, medible donde se pueda (lo que la haría fracasar aunque funcione técnicamente). Si nadie lo dijo, tu suposición va a ✋.

<texto>

## Scope

- Entra: <…>
- Entra, si el RED lo exhibe: <lo de un ticket sin medir, aunque sea todo el cambio>
- No entra: <…>

## Lo que se retira o cambia de forma

> Obligatoria: no se borra con los bloques de ayuda. Lo rellena el repaso de coherencia de `sdd-propose`. Una fila por cosa que la spec retira o cuya forma o sitio cambia —un literal de plantilla incluido: una etiqueta, un encabezado, una línea fija—, con cada sitio de `capabilities/` y `skills/` (y de los documentos) que la nombra, y su destino: el delta (`MODIFIED` o `REMOVED`), el Scope o una decisión con su motivo. P. ej. «etiqueta `- Real:` → `- Esfuerzo real:` · `patch-template.md` y dos requisitos de `estimation` · delta, `MODIFIED`».

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| <qué se retira o cambia de forma> | <fichero:línea, por sitio> | <delta · Scope · decisión N, con su motivo> |

- Filas que implementa: <id de cada fila que la spec salda o implementa> → <ficheros que la nombran («la define la 0009» en `docs/config.md`) y su destino> | nada: comprobado con `<búsqueda>`

## Reglas medidas que se mueven *(si la spec reescribe, recorta o mueve texto de una skill cuya batería tiene «Procedencia de las reglas», o renombra, retira o fusiona una skill)*

> Si se cumple, es obligatoria y no se borra con los bloques de ayuda (Art. IX: quitar una frase sin sustituirla exige un A/B). Una por regla que se mueve (candidatas: `spec measured`); al renombrar, retirar o fusionar, una por paso, red flag y racionalización (Art. I), con Procedencia `sin medir` si no tienen fila.
>
> - **Regla**: su texto literal de hoy entre «», sin el número de lista. Un `|` dentro va como `\|`.
> - **Origen** y **Destino**: rutas desde la raíz del repo, entre backticks.
> - **Destino**, una de cuatro formas: `` literal en `<ruta>` `` (una regla que cambia de fichero va literal, con su contraejemplo; reescribirla es otra regla) · `` sustituida por <pieza> — RED y GREEN `<ruta>` `` · `` sale — A/B `<ruta>` `` · `` descartada — <motivo> ``, solo con Procedencia `sin medir`.
>
> Un hallazgo `Crítico · Art. IX` de la review se resuelve añadiendo su fila: nunca se rechaza. En el repo del kit la comprueba `cli/test/kit/measured-rules.test.ts`: mientras la regla siga en su Origen, pasa; cuando sale, tiene que estar literal en su Destino o tener su evidencia.

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «<texto literal de la regla>» | <batería> · <fila de «Procedencia de las reglas»> \| `sin medir` | `<ruta de origen>` | <una de las cuatro formas> |

## Approach

> Los dos o tres enfoques que quedaron tras descartar los débiles, cada uno con lo que cuesta, y el elegido con su porqué; con una sola vía sensata, esa y por qué no encajan las otras. Después, las partes del cómo que fija el elegido.

- <enfoque> — <lo que cuesta: p. ej. «un módulo nuevo `overlap.ts`: una función pura, se prueba sola»>
- Elegido: <enfoque> — <porqué, o «lo eligió el dev-lead: «<frase literal>»»>

<las partes del cómo que fija el enfoque elegido>

## Dónde se prueba

> Una línea por comportamiento: dónde se prueba y como qué prueba existente, en el nivel más bajo que ve el fallo: si un unitario existente ve la regla y su texto, la línea nombra ese unitario. Con «Camino crítico» en `operations.md`, un test de una suite de su alcance va solo si ningún nivel más bajo lo ve, y dice «de feature, se borra al cerrar» o «fila propuesta: <criterio A, B, C o Arnés>», y la fila propuesta va entera al ✋ (nivel, camino, criterio, test y evidencia): aprobar la spec la aprueba.

- <comportamiento>: <superficie y patrón> — p. ej. «cancelar reserva: por el endpoint, como los tests de reservas actuales; la pantalla, con una captura»

## Términos y ADR

> Términos que la entrevista resolvió (el canónico y el que se evita) y ADR candidatas: solo una decisión difícil de deshacer, que sorprendería sin contexto y con una alternativa real. Las escribe el cierre.

- Términos resueltos: <término — definición> | ninguno
- ADR candidatas: <decisión — alternativa descartada> | ninguna

## Delta de comportamiento

> Una subsección por capacidad tocada. El título de cada requisito es la clave de fusión de `sdd-archive`: estable. Una capacidad nueva se nombra con la regla 1 de `capability-template.md`, que se calca al declararla.
>
> Un escenario de una regla de negocio lleva datos concretos de entrada y de salida, no una frase abstracta: «GIVEN bolsa FR, IT, PT · WHEN oferta en DE · THEN no cubre», no «una oferta fuera de la bolsa no cubre».

### Capacidad: `<nombre>`

#### ADDED — <título estable>

- GIVEN <precondición>
- WHEN <acción>
- THEN <resultado observable>
- AND <opcional>
- Se valida en: <omite la línea si se ve desde la rama · `worktree con la base al día` · `validación post-merge con fecha`> *(solo si el THEN depende de la rama de integración, del historial de git, del remoto o de un entorno que la rama no reproduce: desde la rama de la feature no se puede observar, y el dev-lead no puede validarlo ahí)*

#### MODIFIED — <título estable> (antes: "<la cláusula que cambia>" — opcional)

> Copia el bloque entero del requisito vigente con los cambios: al fusionar lo sustituye, y `sdd capability merge` rechaza perder una línea del vivo que no esté aquí. Una línea que quitas va como `- REMOVED <línea>` (`- REMOVED AND el aviso sale por correo`). El título es la clave de fusión: un renombrado es `REMOVED` del título viejo + `ADDED` del nuevo.

- GIVEN <contexto>
- WHEN <acción>
- THEN <resultado actualizado>

#### REMOVED — <título estable>

- motivo: <por qué deja de aplicar>

#### Reglas de la capacidad — <nombre> *(solo si este delta introduce datos, nombres, topes, avisos o una condición de conflicto nuevos; solo las entradas que cambian, cada una con su valor completo —el vigente más el cambio—: al fusionar sustituye entera a la vigente, y lo que no esté en la entrada desaparece (con **Avisos**: A y B vigentes y una feature que añade C, se escribe A, B y C, no «además de los vigentes, C»); el nombre es la clave de fusión; el valor sale de las «Reglas de producto» de la constitution o de la capacidad, no se inventa)*

- **Dónde viven los datos** / **Idioma de los nombres** / **Límites** / **Avisos** / **Regla ante conflicto**: <valor | no aplica>

### Estimación y esfuerzo *(solo modo lite — OBLIGATORIO si existe `.docs/sdd/steering/estimation.md`)*

- Tipo: <frontend | backend | fullstack | migration | docs | infra/tooling | chore>
- Esfuerzo spec: <Xh>
- Estimación de implementación: <Yh>
- Base de la estimación: <complejidad, incertidumbres, referencia del estimation-log>
- Confianza: alta / media / baja

## Topes de palabras *(solo si el proyecto pone topes a lo que la spec edita: un test limita en palabras un fichero que edita, como `cli/test/kit/word-budget.test.ts`)*

> Si se cumple, es obligatoria y no se borra con los bloques de ayuda: una fila por fichero con tope que la spec edita, también si la edición lo acorta; un margen dicho en una decisión o en «Dónde se prueba» no es la tabla. `sdd task done` mide cada fila que cambia la rama y no registra la task si incumple o sigue `sin medir`. El tope propuesto es lo medido más lo previsto más un 2 % (mínimo 20 palabras) para la pasada de fix, y lo aprueba el dev-lead en el gate. El de una skill que funde otras parte de la suma medida de las fuentes, menos lo común, más ese margen. Lo que se recorte para caber es una edición de skill: si quita una instrucción, lleva su RED.

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| <`ruta` con tope> | <palabras / tope> | <tope − medido> | <tope (`<comando> → <n>` \| sin medir, y al ✋) · sin cambio>, `saldo ≤ 0` si no crece |

## Previsión de coste *(solo si la spec edita una skill que se prueba con sujetos)*

> Obligatoria: no se borra con los bloques de ayuda. Cada fila cita, tal cual, la línea `suma:` del comando de previsión que nombra `operations.md` para su tanda, con los escenarios y la n, p. ej. `SCENARIOS="co4 pb" N=1 node tests/headless/battery.mjs plan tests/batteries/sdd-propose/battery.md` → `suma: 2 sujetos · coste previsto: 1.73 $`; sin ese comando, su batería y el precio por sujeto de `operations.md`. Una fila a cero, su porqué; el total es la suma de las filas.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="<escenarios>" N=<n>` → `suma: <n> sujetos · coste previsto: <x> $` | <x> |
| GREEN | `SCENARIOS="<escenarios>" N=<n>` → `suma: <n> sujetos · coste previsto: <x> $` | <x> |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="<escenarios>" N=<3n>` → `suma: <n> sujetos · coste previsto: <x> $` | <x> |
| Controles tras el último REFACTOR | `SCENARIOS="<escenarios>" N=<n>` → `suma: <n> sujetos · coste previsto: <x> $` | <x> |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="<escenarios>" N=<n>` → `suma: <n> sujetos · coste previsto: <x> $` | <x> |
| Suma | <n> sujetos | <x> |

## Enmiendas

> Un cambio a la spec aprobada durante la ejecución: un requisito, un THEN, el Scope, un «No entra» o «Dónde se prueba». Se corrige en su sitio del cuerpo (acción update) y aquí queda su línea, con la task que lo implementa. Una entrada por cambio, más reciente arriba.

- <fecha> — <qué cambia> — <por qué> — aprobada: «<frase>» | sin aprobar (unattended, o aplica literal una decisión tomada con el dev-lead)

## Aprobaciones

> Fila normal: aprobación de la spec o del plan, con el nombre de quien aprueba (`git config user.name`). Con una opción de la pregunta del gate, Estado `aprobada (opción «<etiqueta sin el sufijo «(Recomendada)»>»)`; si el usuario escribe su respuesta, `aprobada: «<su frase literal>»`; si la delegó, `aprobada por delegación: «<frase>»`; en `unattended`, `aprobada por el agente (unattended)`. Fila de cambio de perfil a media feature: Estado `perfil → <perfil>: «<frase literal>»`, con la fecha en que el dev-lead lo dijo.

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
