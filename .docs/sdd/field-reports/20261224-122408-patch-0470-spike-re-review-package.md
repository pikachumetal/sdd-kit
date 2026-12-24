---
kit_version: 3.2.1
lane: patch
id: 20261224-122408-patch-0470-spike-re-review-package
task: 0470
mode:
date: 2026-12-24
---

# Ticket para el kit — patch 0470: la re-revisión de un spike ya trae su arreglo, y tres paradas del hook de los heredoc

## Contexto

- Carril y modo: patch de fallo, con el carril en la petición
- Skills del kit usadas: `sdd-propose`, `sdd-implement`, `sdd-debugging`, `sdd-tdd`, `sdd-archive`, `sdd-feedback`; `sdd-validate` y `sdd-worktrees`, leídas de `dist/skills/` sin invocarlas
- Proyecto: el propio kit
- Modelo del hilo: Opus 5.6
- Modelos de los subagentes: Sonnet 5.6 (un revisor)
- Coste en reloj: 0,32 h hasta el gate del merge de sincronización, frente a 0,38 h estimadas
- Coste en tokens: 5.453.198 en el hilo y 365.893 en un subagente; 3,63 $

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El hook de los heredoc paró tres escrituras de la misma sesión (segundo caso)

- **Qué pasó**: en Git Bash, el hook paró dos `cat > <fichero> <<'EOF'` (un `.test.ts` y un `.mjs`) y un `node -e` con `writeFileSync`. Los mensajes: «en Git Bash pierde barras invertidas y rompe escapes. Escríbelo con la herramienta Write (para un cambio, Edit)» y «Este Bash escribe un fichero con node -e y un script con escapes». Cada bloqueo tiró también las demás órdenes de esa llamada.
- **Fuente**: los tres mensajes del hook en la sesión; el ticket del patch 0468 §1 trae el mismo caso
- **Dónde en el kit**: `.claude/hooks/heredoc-guard.mjs` y `.docs/sdd/steering/operations.md`, «Cómo se testean las skills», los dos solo de este repo
- **Por qué el kit no lo evitó**: la regla existía y no la apliqué, tampoco tras el primer mensaje
- **Coste**: tres turnos repetidos, menos de dos minutos. No se escribió nada mal.
- **Propuesta**: nada. El hook corta el error antes de que cueste.
- **Verificada**: sí — los tres bloqueos están en la sesión
- **Criterio de aceptación**: GIVEN una sesión de este repo que va a escribir un `.ts` o un `.mjs` · WHEN lo escribe · THEN usa `Write` o `Edit` a la primera y el hook no salta

## Lo que hice por iniciativa propia

- Repetí la re-revisión real de la 0407 con la CLI nueva en un worktree temporal: el paquete trae los 3 ficheros de su pasada de fix, 92.570 bytes. Es la única medida de cuánto pesa `out/` entero.

## Funcionó, no tocar

- Lanzar a la vez el revisor, el gate y el caso real, sobre el mismo árbol sin commitear.

## Menores

- `merge --check` dio `destino sacado:` mientras otra sesión cerraba su merge; con repetirlo en menos de dos minutos salió limpio. El texto manda parar y no dice que puede ser un merge en curso — `skills/sdd-archive/SKILL.md` paso 0.2
- Metí `merge --check` y `capability merge` en la misma llamada, así que el delta se escribió antes de leer que el destino estaba sucio; la regla del orden existía y no la apliqué — `skills/sdd-archive/SKILL.md` paso 0
- `prepare.test.ts` lleva `timeout: 60_000` propio, que sobra desde que el patch 0467 subió el tope general a 60 s; entró en la base con la rama ya en la CI — `cli/test/review/prepare.test.ts`
- En la re-revisión de un spike, si la rama integra la base por medio, entra también el `out/` de otras carpetas; sin caso — `cli/src/review/prepare.ts`, `pathspecs()`
