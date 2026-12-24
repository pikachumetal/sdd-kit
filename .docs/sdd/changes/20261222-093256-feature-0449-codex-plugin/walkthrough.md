---
id: 20261222-093256-feature-0449-codex-plugin
feature: 0449
title: Walkthrough — El kit como plugin de Codex
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-22
---

# Walkthrough — El kit como plugin de Codex

## 1. Cambios realizados

- `research.md`: los cinco puntos del alcance medidos con Codex 0.179.0, la recomendación y las filas que salen (`af3b35c40`, `3f390199f`, `9dc9dfb6e` y el commit de cierre).
- `build.mjs`, `capture.mjs`, `run.mjs`, `score.mjs`, `codex.mjs` y `project.mjs`: instalan cada variante del kit en un Codex aislado, guardan la petición que recibe el modelo, lanzan las sesiones y las puntúan.
- `variants/`, `project/` y `out/`: las variantes probadas, el proyecto de prueba y las salidas en bruto.
- `ROADMAP.md`: la fila de la 0449 y las dos que salen de ella.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 1h
- Esfuerzo real: 1,30 h — reloj de la sesión 1,56 h desde 2026-12-22T09:19Z, sin 16 min de espera al dev-lead (5 esperas)
- Desviación: +0,10 h (+8 %) frente a 1,2 h, con la revisión
- Compactación: sí, en la Task 1 → Native
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 25.689.459 — claude-opus-5-6 25.689.459
- Tokens de subagentes: 2.951.828 en 3 despachos — Leer documentación de Codex claude-sonnet-5-6 362.752 / 1 min; Revisión final 0449, eje Spec claude-opus-5-6 1.514.162 / 6 min; Re-revisión 0449 claude-opus-5-6 1.074.914 / 3 min
- Coste de la sesión: sin precio (modelos sin precio: claude-opus-5-6, claude-sonnet-5-6)
- Coste de sujetos: 36 sesiones de Codex con `gpt-6-luna`, a cuenta de la suscripción del dev-lead
- Review de spec: no (spike)

## 3. Desviaciones del plan

- O3 se midió antes que O2 y sin gastar cuota, con un servidor local que hace de modelo.
- La limpieza del scratchpad, prevista en la Task 3, se hizo tres veces: hubo que reinstalar Codex para guardar el registro del hook, que no estaba en `out/`, y para medir la opción mínima que pidió la revisión.
- La recomendación cambió con la revisión final: de un manifiesto propio para Codex a cambiar solo `hooks.json`, que cumple igual sin ficheros nuevos.

### Decisiones tomadas sin el dev-lead

- Añadir `codex.mjs`, `project.mjs` y `capture.mjs`, que el plan no nombra — dan O1 y casi todo O3 sin gastar cuota — si está mal, sobran tres scripts.
- Medir O3 antes que O2 — la CLI necesita la cuenta y los hooks no — si está mal, solo cambia el orden de los commits.
- Medir «sin hook» con los nombres de las skills solos — Codex 0.179.0 no enseña las descripciones por defecto, y eso es lo que ve un compañero — si está mal, hay que repetir O4 con la opción apagada.
- Dejar que se cuelen las 8 skills personales de `~/.agents/skills` y decirlo — Codex las lee aunque la carpeta de usuario esté aislada — si está mal, puede restar aciertos de entrada.
- Correr las sesiones con `windows.sandbox="unelevated"` y sin el `pwsh` de la Store — sin eso el sandbox rechaza toda orden — si está mal, el dato vale solo para ese montaje.
- Añadir 3 sesiones con petición natural (`cli-natural`) — enseñan que el agente no lanza la CLI si no se le pide — si está mal, 3 sesiones de cuota de más.
- Anotar como visto una vez, sin causa, que el kit desapareció de la configuración tras iniciar sesión — dos reinstalaciones no lo repitieron — si está mal, un compañero lo sufre con menos aviso del debido.
- Medir O3 con capturas de la petición y no preguntando los códigos al modelo — enseñan el texto entero que recibe — si está mal, faltaría ver que el modelo lo lee, y `entry-hook` lo enseña.
- Añadir 3 sesiones con las descripciones encendidas y la variante `codex-manifest` — dicen si hay salida sin hook y si se puede dejar intacto el de Claude Code — si está mal, 3 sesiones de más.
- Añadir una sesión de subagentes sin modelo de Claude — dice si basta traducir el despacho — si está mal, una sesión de más.
- Seguir en Native tras la compactación, en las tres tasks — un spike va siempre en Native y no quedaba ninguna sin empezar — si está mal, faltó una revisión por task.
- Dar por aclarado el cambio de fecha de `~/.codex` — borré `~/.codex/tmp`, que creó mi primera orden de Codex sin aislar; `sessions/` no se tocó — si está mal, falta una carpeta temporal.
- Dar por hecho el `codex logout` — la salida fue «Successfully logged out» y las copias de `auth.json` están borradas — si está mal, queda una sesión abierta que se cierra desde la cuenta.
- No guardar las 5 sesiones de montaje — no sostienen ninguna fila y `research.md` lo dice — si está mal, no se pueden repasar.

## 4. Verificación

### 4.1 Builds

- Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → kit:test-headless: saltada (la rama no cambia ninguno de sus inputs) · cli:typecheck: corrió (sin errores) · cli:test: corrió 3105/3120, 15 saltados por el propio test · 2 min 28 s · configuración: la del gate · sobre el commit de cierre

### 4.2 Smoke / tests

- Validación en campo: 2026-12-22 · gate en verde, `cli:test` 3105/3120 con 15 saltados · 5 de 5 objetivos con su evidencia en `out/` · revisión final del eje Spec, 3 importantes y 6 menores, arreglados; la re-revisión da por resueltos los 3 importantes y deja 4 menores, arreglados y revisados en el hilo

| Objetivo | Evidencia | Resultado |
| --- | --- | --- |
| O1 — instalación y skills | ejecución real: `out/load-*.txt` | cumple: 29 de 29 y 0 marcas |
| O2 — CLI | ejecución real: `out/cli-*.jsonl` | no cumple: 2 de 3 |
| O3 — hooks | ejecución real: `out/capture-*.txt` | cumple: 3 de 3 con todo en `command`, 0 de 3 con `args` |
| O4 — entrada por la puerta | ejecución real: `out/entry-*.jsonl` | no cumple: 0 de 9 sin hook, 6 de 9 con él |
| O5 — subagentes | ejecución real: `out/agents-*.jsonl` | no cumple: 0 de 3 con `sonnet`; 1 de 1 con solo el effort |
| La app de Codex | no probado | no está instalada en esta máquina |

### 4.3 Residuales / deuda generada

- El kit funciona instalado en Codex → fila 0456.
- Despachos del kit fuera de Claude Code → fila 0457.

## 5. Aprendizajes

- Qué carga y qué ignora Codex de un plugin de Claude Code → `research.md` §2, que enlaza la fila 0456; no pasa a `architecture.md` porque el kit aún no se distribuye para Codex.
- Un servidor local que responde como proveedor del modelo enseña la petición entera sin gastar cuota → `capture.mjs`, que reutiliza la fila 0456.

Retro: documento o skill desmentido → ticket del kit: tras compactar, `sdd task done` propone pasar a SDD las tasks sin empezar también en un spike, y `sdd-plan-writing` dice que un spike va siempre en Native
Retro: error que cazaría un chequeo → ticket del kit: el plan de un spike borra el montaje en su última task, antes de la revisión final; dos medidas que faltaban en `out/` obligaron a reinstalarlo todo

## 6. Adendas

- 2026-12-22 — al integrar `develop`, la 0428 trae en `hooks/hooks.json` un `PreToolUse` con el campo `if`, posterior a las medidas. Qué hace Codex con él está sin medir: puede hacer mejor la alternativa (hook propio para Codex) que la recomendada. Va en la fila 0456 — el agente, en el cierre.
