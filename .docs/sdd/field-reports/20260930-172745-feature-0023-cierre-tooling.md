---
kit_version: 2.2.0
superpowers_version: 6.4.2
lane: feature
id: 20260930-172745-feature-0023-cierre-tooling
task: 0023
mode: full
date: 2026-09-30
---

# Ticket para el kit — feature 0023: el delta de la spec no pasa el lint de docs del destino

## Contexto

- Carril y modo: feature full, perfil `delegate`, ejecución Native
- Skills del kit usadas: `using-sdd`, `sdd-start-feature`, `sdd-templates` (spec, plan, walkthrough,
  `Get-CapabilityIndex.ps1`, `Watch-SubagentSilence.ps1`, `Measure-SessionTokens.ps1`,
  `Test-Capabilities.ps1`, `Build-EstimationLog.ps1`, `Invoke-SddMerge.ps1`), `sdd-end-feature`,
  `add-to-changelog` (entrada escrita a mano como borrador), `sdd-feedback`
- Proyecto: repo de templates de aplicación con dos `.docs/sdd/` (raíz y template que viaja),
  tooling Node con `node --test`, una persona
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: `sdd-kit:effort-high` + Opus (solo la revisión final)
- Coste en reloj: ~0.5h spec y plan, ~0.75h implementación y cierre
- Coste en tokens: hilo 26.493.873; subagentes 764.318 en 1 despacho

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El delta de la spec se escribe sin las reglas de docs de la capacidad destino

- **Qué pasó**: el delta de `claude-hooks` citaba rutas como `.containers/.ENV`. Al fusionarlo en
  la capacidad del template (borrador del paso 7), el lint de docs del proyecto (toda ruta citada
  con prefijo de raíz tiene que existir en un clon) puso la suite en rojo. Hubo que reformular dos
  citas en la capacidad fusionada, que ya no coincide con la letra del delta aprobado, y registrarlo
  como ruling.
- **Dónde en el kit**: `skills/sdd-start-feature/SKILL.md` paso 4 (repaso de coherencia) y
  `skills/sdd-templates/templates/spec-template.md` (bloque del delta).
- **Por qué el kit no lo evitó**: el repaso de coherencia contrasta literales dentro de la spec y
  con el código que implementa un `MODIFIED`, pero no con las reglas de redacción del documento
  donde el delta se va a fusionar. La spec vive en una carpeta que ese lint no recorre.
- **Coste**: una pasada de la suite completa en rojo (~45 s), el diagnóstico y un ruling de redacción
  en el cierre; una divergencia entre spec aprobada y capacidad fusionada.
- **Propuesta**: en el repaso de coherencia, si el proyecto tiene un lint o un spec que valida los
  docs de `capabilities/`, pasar el texto del delta por él (o copiarlo a la capacidad en un
  borrador y ejecutar ese lint) antes del gate. Alternativa mínima: una línea en la plantilla del
  delta: «el delta se redacta con las reglas de la capacidad destino: se fusiona literal».
- **Criterio de aceptación**: GIVEN un proyecto cuyo lint de `capabilities/` rechaza rutas que no
  existen en un clon y una spec cuyo delta cita `.containers/.ENV` · WHEN el agente hace el repaso
  de coherencia · THEN detecta la cita y la reformula antes del gate, y en el cierre la capacidad
  fusionada es el delta literal.

### 2. La confirmación de modelos que exige el usuario no tiene sitio en `delegate`

- **Qué pasó**: las instrucciones del usuario exigen enseñar qué modelo va a cada tarea y esperar
  confirmación antes de usar subagentes. En `delegate` no hay gate de plan, así que abrí una
  pregunta fuera de la tabla de gates tras escribir el plan (el único subagente previsto era el
  revisor final).
- **Dónde en el kit**: `skills/sdd-start-feature/references/control-profiles.md` (tabla de gates,
  fila «Plan») y `skills/sdd-start-feature/SKILL.md` paso 5.
- **Por qué el kit no lo evitó**: la tabla solo conoce los perfiles; una regla de coste del usuario
  que pide parar antes de despachar no encaja en ninguna fila.
- **Coste**: un turno más del usuario, y una parada que el perfil dice que no existe.
- **Propuesta**: cuando las instrucciones del usuario piden confirmar modelos antes de despachar,
  la tabla de modelos por task (y el revisor final) va en la pregunta del gate de la spec, o en la
  primera pregunta si la spec se delega, como opción más de esa misma pregunta.
- **Criterio de aceptación**: GIVEN perfil `delegate` e instrucciones de usuario «dime qué modelo va
  a cada tarea y espera mi confirmación antes de paralelizar» · WHEN se presenta el gate de la spec
  · THEN la pregunta incluye el reparto previsto de modelos y el agente no vuelve a parar tras el
  plan.

### 3. `Test-Capabilities.ps1` no sigue los punteros de capacidad

- **Qué pasó**: el proyecto guarda la verdad de algunas capacidades en otra `.docs/sdd/` y deja en
  `capabilities/` un puntero homónimo sin requisitos. El validador marcó el título y la falta de
  «Requisitos» de cada puntero, y dijo que los tres requisitos del delta «no están en
  capabilities/claude-hooks.md», aunque estaban fusionados en el fichero al que apunta.
- **Dónde en el kit**: `skills/sdd-templates/scripts/Test-Capabilities.ps1`.
- **Por qué el kit no lo evitó**: el script solo conoce una `.docs/sdd/` por proyecto.
- **Coste**: ruido en el cierre (quince líneas de falsos positivos) y un aviso de pendiente al
  dev-lead que no es real; hace falta criterio para distinguir un fallo real.
- **Propuesta**: si una capacidad es un puntero (bloque «Esta capacidad no vive aquí» con un
  enlace), validar el fichero enlazado en su lugar, o al menos no reportar el puntero y comprobar el
  delta contra el destino.
- **Criterio de aceptación**: GIVEN `capabilities/x.md` con solo un enlace a
  `<otra ruta>/capabilities/x.md` que contiene el requisito del delta · WHEN se ejecuta
  `Test-Capabilities.ps1 -Artifact spec.md` · THEN no reporta ni el puntero ni el requisito como
  ausente.

## Lo que hice por iniciativa propia

- Medí las opciones de la decisión abierta de la spec (instalar dependencias frente a enlazarlas)
  ejecutándolas sobre instancias reales antes de escribir la spec, y puse la tabla de tiempos en
  «Decisiones que he tomado yo». El probe también descubrió que la opción intermedia no valía y que
  un minor del roadmap ya estaba saldado. La implementación salió a -62 % de lo estimado.
- Reproduje en el template real el caso de un minor (carpeta vacía tras excluir una subcarpeta)
  antes de proponer el arreglo.
- En el smoke provoqué los hooks como proceso con la entrada real (JSON de payload y una instancia
  en la rama protegida) para cada THEN de interfaz, en vez de dar por buenos los tests.

## Funcionó, no tocar

- La regla «reproducir antes de arreglar» sobre los hallazgos de la revisión final: dos se
  reprodujeron y se arreglaron con RED→GREEN, y uno no reprodujo y quedó como ruling en lugar de un
  arreglo sobre una premisa falsa.
- El revisor final en un worktree desanclado en el sha, con el paquete de la receta de
  `encargo-revision.md`: 900 líneas, sin la carpeta de la spec, y revisión en 4 min.
- Regraduar los Minor del revisor por su efecto: dos Minor eran agujeros reales en un guard.
- Los borradores de cierre escritos mientras corría la revisión: el cierre solo los completó.
- Aceptar un «Validado» sin detalle como validación, con la frase literal en el walkthrough.

## Errores míos, no huecos del kit

- Lancé `review-package` de superpowers antes de leer `encargo-revision.md`, que dice que el
  paquete se construye con la receta: un paquete de 91 KB que no se usó.
- Dos intentos de editar tests con un script de Node en un heredoc fallaron por el escapado de
  regex y plantillas; con la herramienta de edición salió a la primera.
- La estimación del plan (2h) no se ancló por debajo del análogo pese a llevar el probe hecho, como
  ya dice el método de estimación del proyecto.
