# Ticket para el kit — feature 0947: el spike se alargó con dos rondas de investigación y `roadmap publish` dejó `dev` local sin subir

## Contexto

- Kit: 3.0.6 (`.docs/sdd/sdd-kit.json:2`), `ids.mode: sequence`, perfil `delegate`, carril spike, ejecución Native.
- Desviación del tiempo: estimado ~4 h, real 8,30 h (+108 %), según el walkthrough del cambio, §2.

## Cómo leer este ticket

Un hallazgo del kit (el publicado del roadmap) y una nota de coste sin causa del kit.

## Hallazgos

### 1. `sdd roadmap publish` deja el commit en la rama de integración local sin subirla

- **Qué pasó**: dos veces en la sesión, `node <kit>/cli/bin/sdd.js roadmap publish --project-root . --message "<…>" ROADMAP.md`
  (zsh) terminó sin error y sin salida; `git log origin/dev -1` seguía en el commit anterior y el commit estaba solo en
  `dev` local. La segunda vez `origin/dev` ya iba un commit por delante, `dev` local divergió, y hubo que reaplicar el
  commit sobre `origin/dev` en un worktree temporal, subirlo a mano y mover `dev` local con `reset --keep`. Después,
  `sdd merge` sobre ese `dev` arrancó un merge que quedó a medias al morir el proceso (exit 137), con el cerrojo
  `sdd-merge.lock` huérfano.
- **Fuente**: salidas de `git log origin/dev -1` y `git merge-base --is-ancestor origin/dev dev` → `diverged` en la sesión;
  `skills/sdd-roadmap/SKILL.md:44` («It commits only those files in the integration branch»).
- **Dónde en el kit**: `cli/bin/sdd.js` verbo `roadmap publish`; `skills/sdd-roadmap/SKILL.md` paso 6.
- **Por qué el kit no lo evitó**: el paso dice que publica la reserva para los demás worktrees, pero no sube al remoto ni
  avisa de que no lo hizo; tampoco parte de `origin/<integración>` cuando el local va por detrás.
- **Coste**: ~15 min de reparación manual y un merge a medias en otro worktree.
- **Propuesta**: `roadmap publish` hace `fetch`, compone el commit sobre `origin/<integración>` y lo sube (con
  reintentos), o imprime «publicado en local, sin subir» con el motivo; y `sdd merge` libera el cerrojo si su proceso ya
  no existe.
- **Verificada**: sin verificar.
- **Criterio de aceptación**: GIVEN `origin/dev` un commit por delante de `dev` local WHEN `sdd roadmap publish ROADMAP.md`
  THEN `git merge-base --is-ancestor origin/dev dev` es cierto y `origin/dev` contiene el commit publicado.

## Lo que hice por iniciativa propia

- Una Task 5 añadida tras la validación (medir la conversión) cuando el dev-lead lo pidió: el kit no dice cómo un spike
  validado acepta una medida más; la registré como task con su evidencia y la marqué «sin revisar».

## Funcionó, no tocar

- `sdd merge --sync` y el cerrojo de merge evitaron pisar `dev` con otras sesiones abiertas.

## Menores

- La desviación de +108 % sale de dos rondas de investigación que pidió el dev-lead, fuera del plan (sin respaldo en la
  spec: solo el walkthrough la nombra).
