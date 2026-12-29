---
id: 20261229-105207-feature-0482-upstream-news-review
title: Research — qué traen de nuevo las fuentes del kit y qué nos sirve
spec: ./spec.md
status: draft
created: 2026-12-29
timeboxed: 2h
---

# Research — qué traen de nuevo las fuentes del kit y qué nos sirve

## 1. Pregunta a resolver

¿Qué función nueva de OpenSpec, Spec Kit, impeccable y Wondel resuelve un problema que el kit ya tiene apuntado?

## 2. Objetivos

| Objetivo | Estado | Detalle | Evidencia |
| --- | --- | --- | --- |
| O1 — el 100 % de las entradas del rango, en una fila con veredicto o en la de mantenimiento | cumple | 554 de 554: OpenSpec 29, Spec Kit 321, impeccable 202 (commits: no lleva changelog) y Wondel 2 | `out/entries.tsv`, `out/classified.tsv`, `node coverage.mjs check` |
| O2 — 5 propuestas como mucho, cada una con su problema apuntado y su fichero leído en el tag | cumple | 3 propuestas; las dos que faltan hasta 5 no se rellenan, porque nada más de lo leído resuelve algo apuntado | §5, `node coverage.mjs check` |
| O3 — sí o no a si algo da enfoque a la 0382 | cumple | Sí: comparar claves exactas (SK-1). Probado sobre nuestras capacidades, encuentra un requisito de una orden que ya no existe | §4.1, `out/literal-keys.txt` |

## 3. Funciones nuevas, una por fila

Una ruta `<fuente>@<tag>:<ruta>` se leyó en ese tag; las que empiezan por `kit` son de este repo. «Solo changelog» quiere decir que el descarte se apoya en el título o el texto de la entrada, sin abrir su código. Cada entrada y su fila están en `out/classified.tsv`; el recuento lo da `node coverage.mjs check`.

### 3.1 OpenSpec, 2.3.0 a 2.5.0 (29 entradas)

| Id | Versión | Función | Veredicto | Motivo |
| --- | --- | --- | --- | --- |
| OS-1 | 2.4.2, 2.5.0 | Ocho skills recortadas: de 21.302 a 10.337 palabras en `SKILL.md`, con 4.685 en `references/` que se leen solo en casos raros (`out/openspec-words.txt`) | se descarta | Las referencias por caso y el criterio ya los tenemos: quitar la línea que el agente cumpliría sin que se la digan (`kit:skills/sdd-agent-writing/SKILL.md`, `kit:skills/sdd-agent-writing/references/discovery.md`). Lo que aporta OpenSpec es haberlo aplicado a ocho skills ya escritas, comparando la vieja con la nueva (`OpenSpec@v2.5.0:openspec/changes/archive/2026-12-28-shorten-remaining-skills/design.md`, decisiones 3 y 8, para las cinco últimas). Ninguna fila de deuda, ticket ni fila de Next lo pide; la única que encaja es la 0337, en Later, y le sirve de referencia. Aviso: al recortar Explore se perdieron salvaguardas, repuestas en la 2.5.0 (#2478), y la prueba de Sync, Archive y Verify fue de una ejecución por escenario (decisión 9) |
| OS-2 | 2.5.0 | `instructions apply --json` nombra los ficheros de tasks, y el avance se confirma con la CLI una vez al acabar, no tras cada task | se descarta | En el kit, `sdd task done` corre la verificación de cada task y escribe el registro que permite seguir tras una compactación (`kit:skills/sdd-implement-native/SKILL.md`); confirmar al final lo quitaría |
| OS-3 | 2.4.0 | Presets: el mismo esquema, contexto y reglas en muchos proyectos, enlazados desde un repo | se descarta | Solo changelog. El kit ya reparte sus reglas como plugin, y ninguna fila pide una configuración común a varios proyectos |
| OS-4 | 2.4.0 | Un checkout del almacén de specs por worktree, para no escribir en los mismos ficheros | ya lo tenemos | En el kit las specs viven en el repo, así que cada worktree tiene las suyas (`OpenSpec@v2.5.0:CHANGELOG.md`; `kit:skills/sdd-worktrees/SKILL.md`) |
| OS-5 | 2.3.0 | *Lifecycle actions*: instrucciones del proyecto enganchadas a crear, aplicar y archivar | se descarta | No se propone otra vez: es el enganche que la [0340](../20261130-182218-feature-0340-market-study/research.md) §3.3 dejó a la espera del dev-lead |
| OS-6 | 2.4.1 | Guía para separar en `config.yaml` lo que ata a todo de lo que ata a un artefacto | ya lo tenemos | Restricciones «De código» y «De proceso» del plan, y las claves de cada fichero de configuración (`OpenSpec@v2.5.0:skills/openspec/references/project-config.md`; `kit:skills/sdd-templates/templates/plan-template.md`, `kit:skills/sdd-config/SKILL.md`) |
| OS-7 | 2.3.0 | La fusión automática de specs queda en mantenimiento; estudian que fusione el agente ([#2033](https://github.com/Fission-AI/OpenSpec/issues/2033), leído el 2026-12-29) | se descarta | Sus fallos silenciosos (escenarios perdidos) los corta en el kit la propia fusión, que rechaza un `MODIFIED` con menos líneas que el requisito vivo (`kit:cli/src/capabilities/merge.ts`). Es una pregunta abierta, sin nada que traer |
| OS-8 | 2.3.0 | Si falta la skill que pide el paso, la entrada lo dice y para, en vez de improvisar | se descarta | Solo changelog. El kit se instala entero como plugin: no hay skills sueltas que falten |
| OS-9 | 2.4.0, 2.4.1 | `update` avisa antes de pisar cambios locales en las skills, y dice si va a preguntar | se descarta | Solo changelog. El proyecto no lleva copia de las skills del kit, así que no hay nada que pisar |
| OS-10 | 2.4.1 | `init` guarda dónde se instalan las skills para no volver a preguntarlo | se descarta | Solo changelog. El kit no tiene esa pregunta: el ámbito lo pone el plugin |
| OS-M | 2.3.0 a 2.5.0 | Mantenimiento: 7 entradas de arreglos, arranque más rápido y dependencias | se descarta | Son de su instalador, sus presets y su CLI |

`verify-change.ts` y la skill Verify que sale de él no se releyeron, por el alcance; su recorte sí cuenta en OS-1.

### 3.2 Spec Kit, de después de la 1.2.6 a la 1.5.1 (321 entradas)

| Id | Versión | Función | Veredicto | Motivo |
| --- | --- | --- | --- | --- |
| SK-1 | 1.4.2 | Las tasks citan cada campo por su clave exacta (`Entidad.campo`) en vez de copiar su regla, y `analyze` busca campos sin cita y contradicciones | se trae | Es el enfoque para la 0382: comparar por clave exacta, con los dos sitios a la vista y sin contar una coincidencia de palabras (`SpecKit@v1.5.1:templates/commands/analyze.md`, `SpecKit@v1.5.1:templates/commands/tasks.md`). Ver §4.1 |
| SK-2 | 1.3.3, 1.4.0 | Esfuerzo de razonamiento y tamaño de contexto por paso, traducidos a cada herramienta | ya lo tenemos | El plan fija modelo y effort por task y el despacho los aplica (`SpecKit@v1.5.1:src/specify_cli/integrations/claude/__init__.py`; `kit:agents/effort-high.md`, `kit:skills/sdd-templates/templates/plan-template.md`). El tamaño de contexto no lo tenemos, y Spec Kit tampoco lo aplica en Claude Code: nada que traer |
| SK-3 | 1.3.0, 1.4.0, 1.4.1, 1.4.7 | Motor de workflows: filtros propios, gramática de expresiones, codificación de la salida y veredictos de revisión como entrada | se descarta | Solo changelog y mensaje de commit. El kit no tiene motor de workflows: el flujo lo llevan las skills |
| SK-4 | 1.4.3 | Un preset sustituye una sección de una plantilla sin copiarla entera | se descarta | Solo changelog y mensaje de commit. Las plantillas viven solo en el kit y los proyectos no las cambian (`kit:skills/sdd-templates/SKILL.md`) |
| SK-5 | 1.4.2 | Cada skill generada lleva la versión de la que salió | ya lo tenemos | La versión del kit va en `sdd-kit.json` y decide las migraciones pendientes (`SpecKit@v1.5.1:src/specify_cli/integrations/base.py`; `kit:skills/sdd-upgrade/SKILL.md`) |
| SK-6 | 1.4.3 | Las extensiones copian sus ficheros de apoyo dentro de la skill | ya lo tenemos | Las skills del kit llevan su `references/` en el paquete (`SpecKit@v1.5.1:src/specify_cli/extensions/__init__.py`; `kit:build/dist.ts`) |
| SK-7 | 1.4.7, 1.5.0 | Windows PowerShell 5.1 queda obsoleto | se descarta | Solo changelog. La CLI del kit es Node |
| SK-8 | 1.3.0 | `taskstoissues` sale del núcleo | se descarta | Solo changelog. Quita una función que el kit no copió |
| SK-9 | 1.3.0, 1.4.2 | Ganchos y opciones de sus integraciones, como `--configure-ignore-file` para que OpenCode vea los ficheros ocultos | se descarta | Solo changelog y mensaje de commit. Son de su instalador, que no usamos |
| SK-10 | 1.4.3, 1.4.6, 1.4.7 | Directorios con buscador de lo que publica la comunidad | se descarta | Solo changelog. Es su web |
| SK-11 | 1.5.0, 1.5.1 | El checklist exige la spec y el plan enlaza la suya | ya lo tenemos | El plan enlaza su spec y no se escribe sin una aprobada (`SpecKit@v1.5.1:templates/plan-template.md`; `kit:skills/sdd-templates/templates/plan-template.md`, `kit:skills/sdd-plan-writing/SKILL.md`) |
| SK-12 | 1.4.3 | Utilidad pública para leer y reescribir ficheros | se descarta | Solo changelog. Es una pieza interna de su CLI |
| SK-13 | 1.3.0 a 1.5.1 | Altas en el catálogo de la comunidad (40 entradas) | se descarta | Son proyectos de terceros y su código no está en el clon: solo se leyó su descripción en `SpecKit@v1.5.1:extensions/catalog.community.json`. Dos tocan la 0382: Checkwright («dangling citations», comprobaciones que no usan IA) y Elephant-Goldfish, que la fila ya cita |
| SK-14 | 1.3.0 a 1.5.1 | Subidas de versión de ese catálogo (55 entradas) | se descarta | Solo changelog. DocGuard anuncia «drift validation»; sin leer, por lo mismo que SK-13 |
| SK-M | 1.3.0 a 1.5.1 | Mantenimiento: 199 entradas de arreglos, documentación, dependencias, CI y releases | se descarta | Son de su CLI en Python, sus scripts y su documentación |

### 3.3 impeccable, de después de la 4.13.15 a la 4.13.22 (202 entradas)

El repo no lleva changelog, así que la entrada es el commit de su rama principal. Solo llevan fila propia las funciones que sirven para verificar pantallas.

| Id | Versión | Función | Veredicto | Motivo |
| --- | --- | --- | --- | --- |
| IM-1 | 4.13.19 | El detector escanea en cuanto el HTML está cargado, sin esperar a que la red se calme | se trae | Se trae la precaución, no el cambio. Una pantalla que pide sus datos y tarda 1,5 s sale limpia (código 0) con la 4.13.22, y con dos fallos en la 4.13.15; escanear con `--cdp` la página ya pintada los encuentra (`out/detector.txt`, 3 de 3 cada vez; `impeccable@skill-v4.13.22:docs/CLI-CONTRACT.md`). Ver §4.2 |
| IM-2 | 4.13.19 | `detect --element <selector>` mide un elemento: tamaño, contraste y foco visible | se trae | Da el número y el elemento que el detector no da (`impeccable@skill-v4.13.22:crates/detect/src/element_measure.rs`). Ver §4.2 |
| IM-3 | 4.13.20, 4.13.21 | Critique y polish miden la alineación con `measure align` y solo conservan el fallo que su recorte confirma | se trae | La herramienta ya existía en la 4.13.15; lo nuevo es cómo usarla sin falsos positivos (`impeccable@skill-v4.13.22:skill/reference/critique.md`). Ver §4.2 |
| IM-4 | 4.13.20, 4.13.22 | Capturas de critique a página completa, con las imágenes diferidas cargadas y una caja por hallazgo | se descarta | Solo mensaje de commit. Son las capturas de su critique; el kit las hace con Playwright, que ya saca la página completa |
| IM-5 | 4.13.20 | `--gitlab`: informe de calidad para GitLab | se descarta | Solo mensaje de commit. El kit lee el código de salida y los hallazgos |
| IM-6 | 4.13.16 a 4.13.22 | Ocho mejoras de precisión: capas y anidado de CSS, zonas tapadas, configuración por carpeta | se descarta | Solo mensaje de commit. Llegan al subir la versión en `§Frontend` de cada proyecto; no piden nada al kit. Al subirla se aplica lo de IM-1 |
| IM-7 | 4.13.22 | Critique y audit no dan «Good» con un fallo grave abierto | ya lo tenemos | El detector no se cierra con un hallazgo abierto y sin justificar (`impeccable@skill-v4.13.22:skill/reference/audit.md`; `kit:skills/sdd-implement/references/frontend-verification.md`) |
| IM-8 | 4.13.17, 4.13.20 | Pruebas a ojo de la extensión de Chrome: mapa de calor, entrecerrar los ojos, Slop check | se descarta | Solo mensaje de commit. Las usa una persona en su navegador; el agente no las puede correr |
| IM-9 | 4.13.16 a 4.13.22 | *Journeys* y paseos: un agente recorre la web como un usuario | se descarta | Solo mensaje de commit. Dependen de la cuenta y la extensión de impeccable; el kit recorre el flujo con Playwright (paso «Hands» de `kit:skills/sdd-implement/references/frontend-verification.md`) |
| IM-X | 4.13.16 a 4.13.22 | Fuera de verificar pantallas: cuentas, Loop, Studio, World Builder, MCP e instalación (73 entradas) | se descarta | Por la decisión 3 de la spec. Solo título del commit |
| IM-M | 4.13.16 a 4.13.22 | Mantenimiento: 37 entradas de releases, CI, dependencias y pruebas | se descarta | No cambian lo que hace la herramienta |

### 3.4 Wondel, 1.11.0 (2 skills nuevas desde la 1.8.0)

| Id | Versión | Función | Veredicto | Motivo |
| --- | --- | --- | --- | --- |
| WO-1 | 1.9.0 | `harness-audit`: audita instrucciones, permisos, hooks y MCP de un repo | se descarta | Interesante, sin problema nuestro detrás: ninguna fila pide auditar la configuración del agente. Quien la quiera la tiene como skill suelta (`Wondel@v1.11.0:harness-audit/SKILL.md`) |
| WO-2 | 1.9.0 | `hillclimb`: puntúa un documento o una pantalla con una rúbrica fija y lo mejora por rondas | se descarta | Añade rondas, y la prioridad es acortar la feature. Lo que aporta, un juez que no es el autor, ya lo hace la revisión final (`Wondel@v1.11.0:hillclimb/SKILL.md`; `kit:skills/sdd-verify/SKILL.md`) |

## 4. Recomendación

- **Elegida**: abrir dos filas para la verificación de pantallas y arrancar la 0382 por las claves exactas · **Por qué**: SK-1, IM-1, IM-2 e IM-3, las únicas filas «se trae».
- **Descartadas**: recortar las skills como OpenSpec (OS-1): es lo que más se parece a acortar una feature, pero nadie lo tiene apuntado como problema, y la fuente perdió salvaguardas al hacerlo; la 0337 la puede usar de referencia. Las auditorías de Wondel (WO-1, WO-2): sin problema nuestro detrás.

Ninguna de las tres propuestas acorta una feature por sí sola. Las de pantallas evitan validar una pantalla rota y quitan scripts a mano; cuánto tiempo ahorran está sin medir.

### 4.1 La 0382: empezar por lo que se compara sin interpretar

**Sí, hay enfoque.** `analyze` de Spec Kit hace un inventario de claves exactas, apunta dónde se define cada una y solo informa de la que no casa. No adivina alias, no cuenta como cita que dos palabras aparezcan juntas y no marca una frase que dice lo mismo de otra forma (`SpecKit@v1.5.1:templates/commands/analyze.md`). Compara documentos entre sí, no con el código: ese salto lo ponemos nosotros. Para comparar con el código ya existía `converge`, que limita la búsqueda a las rutas que nombra el plan (`SpecKit@v1.5.1:templates/commands/converge.md`); no cambió en este rango.

Lo probé con `literal-keys.mjs`: saca de `capabilities/` lo que va entre acentos graves y busca si existe en el código.

| Tipo de clave | Cuántas | Sin rastro | Qué son |
| --- | --- | --- | --- |
| Orden (`sdd merge`) | 229 | 4 | 3 son del requisito de `sdd validation serve`; la otra es una frase que empieza por «sdd» |
| Opción (`--steps`) | 92 | 3 | 1 es de ese mismo requisito; 2 son de ejemplos |
| Clave de configuración | 83 | 1 | un ejemplo |
| Fichero | 698 | 135 | en su mayoría, nombres inventados de los ejemplos; no los revisé uno a uno |

El hallazgo es real: `capabilities/cli.md` describe `sdd validation serve` con todo detalle, y la CLI contesta `comando desconocido: «validation»`. El patch 0351 quitó el código el 2026-11-18 y declaró retirar el requisito, pero sigue ahí. En ese `patch.md` el nombre de la orden aparece sustituido por un trozo de una tabla, así que el requisito que nombra no es el que hay que quitar; que esa sea la causa no está comprobado.

- **Primer corte para la 0382**: órdenes y opciones. Sin IA, 4 de 7 avisos eran ciertos.
- **Ficheros**: tal cual, no sirven; hace falta separar antes los nombres de los ejemplos.
- **Lo que no ve**: una orden de segundo nivel retirada, porque la prueba solo mira el primer verbo; una opción que otro fichero siga nombrando; un valor que cambió o una conducta distinta con los mismos nombres. Esa parte pide leer el código con un modelo, acotada como hace `converge`.

### 4.2 Pantallas: escanear lo que ya se ve, y medir en vez de mirar

El detector abre su propia página, y de ahí salen dos problemas: no espera a los datos y no llega a un diálogo. La sesión ya está resuelta con la URL de entrada del campo Acceso (`kit:skills/sdd-implement/references/frontend-verification.md`).

| Versión | Página ya completa | Datos a los 0,2 s | Datos a los 1,5 s |
| --- | --- | --- | --- |
| 4.13.15 | 2 fallos | 2 fallos | 2 fallos |
| 4.13.22 | 2 fallos | 2 fallos | **0, sale limpia** |
| 4.13.22 con `--cdp`, ya pintada | — | — | 2 fallos |

Cada celda se repitió tres veces, siempre igual (`out/detector.txt`). El cambio entra en la 4.13.19. Un proyecto que suba la versión puede dar por buena una pantalla vacía.

`--cdp <puerto>`, que ya existía en la 4.13.15 y el kit no usa, escanea una página que ya está abierta en un Chrome lanzado con puerto de depuración: el agente abre el diálogo, espera y escanea. Límites: no admite `--viewport`, así que el tamaño se pone en la ventana; con varias pestañas pide `--target`; con la ventana oculta se salta el contraste por píxeles; y solo se probó con la página lenta, no con un diálogo.

Para un criterio con número, `detect --element` da el contraste con su color y el tamaño del elemento, y `measure align` los descuadres. Hoy el agente escribe un script para cada caso.

## 5. Lo que sale

- R1 — Escanear la página ya abierta y pintada (`--cdp`) en vez de la URL, cuando la pantalla carga datos o es un diálogo · resuelve: el detector que no alcanza un diálogo ([ticket de la 0035](../../field-reports/20260930-114135-feature-0035-pegar-vinculo.md)) y la pantalla lenta que sale limpia (medida aquí) · fuente: `impeccable@skill-v4.13.22:docs/CLI-CONTRACT.md` → fila del roadmap por abrir
- R2 — Medir con `detect --element` y `measure align` los criterios que fijan un valor · resuelve: el centrado medido con un script a mano ([ticket de la 0038](../../field-reports/20260930-115335-feature-0038-estado-vacio-explorador.md)) y el contraste localizado a mano ([ticket de la 0039](../../field-reports/20260930-124355-feature-0039-buscador-ficheros.md)) · fuente: `impeccable@skill-v4.13.22:crates/detect/src/element_measure.rs` → fila del roadmap por abrir
- R3 — Empezar el detector por las órdenes y las opciones que la capacidad nombra y el código no tiene, enseñando los dos sitios · resuelve: [0382](../../../../ROADMAP.md) · fuente: `SpecKit@v1.5.1:templates/commands/analyze.md` → enfoque para la 0382

Los problemas de R1 y R2 salen de tickets de campo, sin fila en `debt.md` ni en `ROADMAP.md`.

Aparte, encontrado al probar R3 y no traído de ninguna fuente: el requisito de `sdd validation serve` sobra en `capabilities/cli.md` → fila del roadmap por abrir (patch).
