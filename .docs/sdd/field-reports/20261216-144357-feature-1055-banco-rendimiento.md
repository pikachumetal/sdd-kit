---
kit_version: 3.2.0
lane: feature
id: 20261216-144357-feature-1055-banco-rendimiento
task: 1055
mode: full
date: 2026-12-16
---

# Ticket para el kit — feature 1055: cierre de una herramienta de medida con base integrada a mitad

## Contexto

- Carril y modo: feature full, perfil delegate, `Validación: agente`
- Skills del kit usadas: sdd-validate, sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con backend .NET y frontend React, equipo pequeño; la rama solo toca una herramienta Node
  de medida
- Modelo del hilo: claude-opus-5-5
- Modelos de los subagentes: opus (eje Spec), sonnet (eje Código y re-revisión)
- Coste en reloj: 48,04 h frente a 14–20 h estimadas
- Coste en tokens: hilo 1.010.872.246; subagentes 13.869.084

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. `sdd session tokens` cuenta dos veces las mismas sesiones

- **Qué pasó**: sin `--projects-root`, la medida dio 4 sesiones y 96,07 h; con `--projects-root` apuntando a la única
  carpeta de transcripts, 2 sesiones y 48,04 h. Los despachos de subagentes salían repetidos con el mismo nombre y
  tokens.
- **Fuente**: `node sdd.js session tokens --path . --branch <rama> --artifact <carpeta>` → «Esfuerzo real: 96,07 h —
  reloj de 4 sesiones»; el mismo con `--projects-root <carpeta de transcripts>` → «Esfuerzo real: 48,04 h — reloj de 2
  sesiones».
- **Dónde en el kit**: `cli`, verbo `session tokens`; `skills/sdd-archive/SKILL.md` paso 2, «Real time».
- **Por qué el kit no lo evitó**: el verbo junta las carpetas de transcripts que encuentra sin quitar duplicados por
  id de sesión.
- **Coste**: ~10 min de comprobar y repetir; sin la segunda medida, el walkthrough y el estimation-log habrían llevado
  el doble de esfuerzo.
- **Propuesta**: deduplicar por id de sesión (y de subagente) antes de sumar.
- **Verificada**: sí — reproducido con los dos comandos de arriba en zsh.
- **Criterio de aceptación**: GIVEN dos carpetas de transcripts con la misma sesión WHEN `session tokens` sin
  `--projects-root` THEN cuenta la sesión una vez.

### 2. El paso 5 de sdd-archive (aplastar el cierre) choca con una base integrada antes de la gate

- **Qué pasó**: la regla del proyecto manda mergear la base en la rama antes de la gate de cierre; los arreglos de la
  revisión final y el cierre quedaron después de ese merge. Aplastar «desde el commit de la última task» metería el
  merge de la base en el rango, que el paso 6 dice que rompe la historia. Se dejaron tres commits (arreglo, docs,
  cierre) sin aplastar.
- **Fuente**: `skills/sdd-archive/SKILL.md` pasos 5 y 6; `git log` de la rama: merge de la base y después tres commits
  del cierre.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 5.
- **Por qué el kit no lo evitó**: el paso 5 supone que la base se integra después del commit de cierre (paso 6), y
  `sdd-validate` no pide integrar antes.
- **Coste**: ~5 min de decidir; sin respaldo de más coste.
- **Propuesta**: si hay un merge de la base en el rango, aplastar solo desde ese merge, o decir que no se aplasta.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN una rama con un merge de la base posterior a la última task WHEN se cierra THEN el
  paso 5 dice qué rango aplastar sin cruzar el merge.

## Lo que hice por iniciativa propia

- Ante un rojo de un test que la rama no toca y que también falla en la base, busqué la causa: un `grep` del harness
  en el PATH que falla al leer de una tubería. Con el PATH del sistema el test pasa. Funcionó: evitó parar el cierre
  por un rojo ajeno.

## Funcionó, no tocar

- La gate corta por diff (sin la app) y el contraste del rojo en un worktree de la base.
- Los dos ejes de la revisión final en paralelo encontraron cosas distintas (contrato de la spec y fugas de procesos).

## Menores

- El paquete de revisión tenía 29.635 líneas; los revisores lo leyeron, pero no hay aviso de tamaño.
