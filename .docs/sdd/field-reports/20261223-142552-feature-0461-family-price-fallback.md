---
kit_version: 3.2.1
lane: feature
id: 20261223-142552-feature-0461-family-price-fallback
task: 0461
mode: lite
date: 2026-12-23
---

# Ticket para el kit — feature 0461: precio de la familia para un modelo sin fila en `pricing`

## Contexto

- Carril y modo: feature lite, perfil `delegate`, ejecución Native.
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review, sdd-implement, sdd-implement-native, sdd-tdd, sdd-validate, sdd-verify, sdd-parallel-agents, sdd-archive, sdd-retro y sdd-feedback.
- Proyecto: este repo del kit.
- Modelo del hilo: Opus 5.6, effort no registrado.
- Modelos de los subagentes: Sonnet 5.6 (revisión de la spec y eje Código) y Opus 5.6 (eje Spec y segunda revisión).
- Coste en reloj: 0,66 h frente a 0,4 h de implementación estimadas, hasta el cierre.
- Coste en tokens: 9.443.189 en el hilo y 1.926.219 en 4 subagentes; 7,21 $ en total, hasta el cierre.

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Un test de `kit:test-headless` agota sus 30 s con la máquina cargada, y el gate entero se repite

- **Qué pasó**: `node dist/cli/bin/sdd.js watch command -- moon run kit:test-headless cli:typecheck cli:test --affected --base develop` (Git Bash) salió con 1: `run.test.ts › lanza, cuenta e informa con un sujeto en node`, `Error: Test timed out in 30000ms.`. Solo, el fichero pasó en la rama (7/7, 10 s) y en `origin/develop` (7/7, 22 s). Al mirar la máquina, poco después, la CPU iba al 94 %, con 6 procesos `moon` y 51 `node` de varias sesiones. Es el segundo caso: el primero está en el ticket de la 0432.
- **Fuente**: la salida del gate y las dos pasadas sueltas, en el walkthrough de la 0461, §4.1; `20261221-141637-feature-0432-spec-axis-sonnet-md-lite.md:76`; `cli/test/kit/headless/run.test.ts:98` (`timeout: 30_000`); `moon.yml:9` (`--test-timeout 120000`).
- **Dónde en el kit**: `cli/test/kit/headless/run.test.ts`, el tope propio del test. Gana al de 120 s que `moon.yml` da a la tarea.
- **Por qué el kit no lo evitó**: la tarea ya tiene un tope pensado para la carga, pero este test fija uno menor.
- **Coste**: 5 min 47 s de la pasada roja y 4 min 49 s de la repetida.
- **Propuesta**: quitar el `{ timeout: 30_000 }` de ese test, para que valga el de la tarea.
- **Verificada**: sin verificar; el tope menor está contrastado en los dos ficheros, pero no se ha repetido el gate con carga.
- **Criterio de aceptación**: GIVEN la máquina con varias suites a la vez y ese test tardando 37 s. WHEN corre `kit:test-headless`. THEN el test pasa.
- Ya tiene fila en `debt.md`, «Por triar», desde el cierre de la 0461.

## Lo que hice por iniciativa propia

- Medí la propia sesión con la tabla de precios real y con una copia sin las filas 5.6. Dio 3,64 $ en las dos, y la segunda con el aviso: una prueba real barata para un cambio en `sdd session tokens`.

## Funcionó, no tocar

- Preguntar los puntos de «Abierto» uno a uno: el primero cambió la regla. La propuesta del prompt contaba un modelo antiguo a casi la mitad de su precio real, y se vio con la página de precios delante.
- El revisor de la spec pidió casos que distinguieran «la anterior más cercana» de «la más reciente»; los ejemplos que había pasaban con las dos reglas.

## Menores

- El primer commit de la task falló tras 2 min 29 s de `cli:test`, porque no había reconstruido `dist/` tras editar `cli/src/`: `dist/ no es lo que sale del build: ejecuta moon run kit:build` — `cli/test/kit/dist.test.ts` lo caza, pero al final de la suite.
- `sdd spec retired` pidió 17 sitios de «sin precio», un literal que la spec citaba sin retirarlo; se arregló citando solo la frase que cambia — `skills/sdd-spec-approval/SKILL.md`, §1.
- `timing.json` da `gateSeconds: 0` en todas las fases, con dos pasadas del gate lanzadas en segundo plano con `sdd watch command --`; causa sin comprobar — `cli/src/session/`.
