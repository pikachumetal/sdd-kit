---
kit_version: 3.2.1
lane: patch
id: 20261224-112850-patch-0468-dotnet-compiler-leftover
task: 0468
mode:
date: 2026-12-24
---

# Ticket para el kit — patch 0468: el compilador de .NET que deja un molde, y dos paradas del mismo hook

## Contexto

- Carril y modo: patch de fallo, con el carril en la petición
- Skills del kit usadas: `sdd-propose`, `sdd-implement`, `sdd-worktrees`, `sdd-debugging`, `sdd-tdd`, `sdd-validate`, `sdd-archive`, `sdd-feedback`
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (un revisor)
- Coste en reloj: 0,25 h hasta el merge frente a 0,4 h estimadas, más el gate
- Coste en tokens: 5.926.758 en el hilo y 262.309 en un subagente; 3,52 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El hook de los heredoc paró dos escrituras seguidas de la misma sesión

- **Qué pasó**: en Git Bash, un `cat > "$SP/probe.mjs" <<'EOF'` lo paró el hook con «en Git Bash pierde barras invertidas y rompe escapes. Escríbelo con la herramienta Write (para un cambio, Edit)». El cambio siguiente al mismo fichero fue un `node -e` con `fs.writeFileSync`, y lo paró otra vez: «Este Bash escribe un fichero con node -e y un script con escapes».
- **Fuente**: los dos mensajes del hook en la sesión; los tickets de los patches 0464, 0465 y 0466 traen el mismo hook
- **Dónde en el kit**: `.claude/hooks/heredoc-guard.mjs` y `.docs/sdd/steering/operations.md:32`, los dos solo de este repo
- **Por qué el kit no lo evitó**: la regla existía, y el primer mensaje ya decía que un cambio va con `Edit`; no la apliqué
- **Coste**: dos turnos repetidos, menos de un minuto. No se escribió nada mal.
- **Propuesta**: nada. El hook corta el error antes de que cueste.
- **Verificada**: sí — los dos bloqueos están en la sesión
- **Criterio de aceptación**: GIVEN una sesión de este repo que va a escribir un `.mjs` · WHEN lo escribe · THEN usa `Write` o `Edit` a la primera y el hook no salta

## Funcionó, no tocar

- Pedir reproducir antes de arreglar precisó la causa de la fila: `cs1` solo deja el proceso, pero su carpeta se borra. El bloqueo llega cuando otro proyecto con analizadores de NuGet compila con ese compilador.

## Menores

- `moon run kit:test-headless -- -t "<nombre>"` deja tres carpetas vacías en `.temp/` por pasada (`mc-…` y dos sin prefijo); la suite entera no deja ninguna. No miré qué fichero las crea — `cli/test/kit/headless/`
- `kit:test-headless` tardó 3 min 55 s en el gate, y `operations.md` §Suites le da ~60 s; con otras sesiones abiertas y sin medir la carga. Cuarto caso, tras los patches 0464, 0465 y 0466 — `.docs/sdd/steering/operations.md:15`
