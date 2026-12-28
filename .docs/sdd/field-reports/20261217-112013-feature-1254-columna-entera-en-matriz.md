---
kit_version: 3.2.0
lane: feature
id: 20261217-112013-feature-1254-columna-entera-en-matriz
task: 1254
mode: full
date: 2026-12-17
---

# Ticket para el kit — feature 1254: merge parado por avance de la base y revisión final sin paralelo en unattended

## Contexto

- Carril y modo: feature full, perfil `unattended`, Native
- Skills del kit usadas: sdd-propose, sdd-spec-writing, sdd-grilling, sdd-spec-approval, sdd-spec-review,
  sdd-parallel-agents, sdd-plan-writing, sdd-implement, sdd-implement-native, sdd-worktrees, sdd-tdd, sdd-validate,
  sdd-verify, sdd-archive, sdd-retro, sdd-feedback
- Proyecto: aplicación web con backend .NET y frontend React, parches de texto sobre un motor de terceros; varias
  personas y varias ramas abiertas a la vez
- Modelo del hilo: Opus 5.5
- Modelos de los subagentes: Opus 5.5 y Sonnet 5.5
- Coste en reloj: 3,48 h frente a 11 h estimadas
- Coste en tokens: hilo 134.109.535; subagentes 18.674.259 en 7 despachos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. Entre `sdd merge --sync` y `sdd merge` la base avanzó y el merge paró sin decir que tocaba otro `--sync`

- **Qué pasó**: tras el `--sync` y su gate (unos 12 min), `sdd merge --project-root <worktree> --verified-at <sha>`
  en PowerShell acabó con `merge: conflicto en <19 ficheros>`: otra feature había entrado en la base en ese hueco,
  sobre la misma cadena de parches. Hubo que repetir `--sync`, resolver otra vez, pasar el revisor de la resolución y
  la gate entera.
- **Fuente**: salida de `sdd merge` en la sesión; `git log --first-parent` de la base entre los dos intentos.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 7 y `references/merge-recipe.md` («The merge is a script»):
  la tabla de mensajes cubre `'<into>' cambió durante la verificación` solo con `--verify`.
- **Por qué el kit no lo evitó**: sin `--verify`, `merge: conflicto en` no remite al paso 6 ni dice que el siguiente
  paso es otro `--sync`; se deduce leyendo la receta.
- **Coste**: unos 60 min de reloj (segundo `--sync`, resolución, revisor y gate); respaldo: commits de merge de la rama
  y `walkthrough.md` §4.1.
- **Propuesta**: que `sdd merge`, al dar `merge: conflicto en`, imprima `vuelve al paso 6: sdd merge --sync` y que la
  tabla de la receta tenga esa fila; y, opcionalmente, que `--sync` avise si la base avanzó mientras corría la gate.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una rama sincronizada con la base WHEN la base recibe otro merge que choca y se
  corre `sdd merge` sin `--verify` THEN la salida nombra `sdd merge --sync` como siguiente paso.

### 2. La revisión final en ejes pide paralelo, y en `unattended` nadie puede confirmar la regla del usuario

- **Qué pasó**: las instrucciones del usuario piden confirmación antes de paralelizar subagentes; con el dev-lead
  ausente, los tres ejes salieron de uno en uno (unos 25 min de reloj en vez de unos 11).
- **Fuente**: duraciones de los despachos en `sdd session tokens` (eje Spec 9 min, Arquitectura 11 min, Código 5 min).
- **Dónde en el kit**: `skills/sdd-verify/SKILL.md` («Final review», «The axes»): la línea `Política de modelos:` vale
  como confirmación solo en `delegate`.
- **Por qué el kit no lo evitó**: `unattended` no tiene equivalente a esa línea.
- **Coste**: unos 14 min de reloj; sin coste en tokens.
- **Propuesta**: que la aprobación de la spec en `unattended` deje también la línea `Política de modelos:` y que valga
  como confirmación igual que en `delegate`.
- **Verificada**: sí — contrastado con `skills/sdd-verify/SKILL.md`, párrafo «The axes»
- **Criterio de aceptación**: GIVEN perfil `unattended` y una instrucción de usuario que pide confirmar el paralelo
  WHEN la spec aprobada lleva `Política de modelos:` con los ejes THEN `sdd-verify` los despacha en paralelo sin preguntar.

## Lo que hice por iniciativa propia

- Recalcular los sha de la cadena de parches con un script desde el fichero original del motor en vez de a mano;
  funcionó en los tres recálculos.
- Separar la carga de un fallo real en un E2E repitiéndolo con el interruptor apagado y encendido; funcionó.

## Funcionó, no tocar

- La revisión final por ejes cazó un fallo de equivalencia que la batería de tests no cubría.
- El revisor de la resolución del merge (`--remerge-diff`) encontró un fallo de lint que el merge no marcaba.

## Menores

- `sdd ledger rulings` devuelve líneas partidas que hay que convertir a lista a mano para `## Rulings` de `tasks.md` —
  `skills/sdd-implement-native/SKILL.md`, «Finish»
