---
status: accepted
date: 2026-12-14
rutas:
  - cli/src/merge/**
  - cli/src/session/**
---

# El último commit que crea `sdd merge` lleva el coste remedido

## Contexto y problema

`timing.json` se escribe en el cierre, antes del commit de cierre. Todo lo que el cierre gasta después (walkthrough, commit, `sdd merge`) no entra en su coste. La research de la 0383 (§3.2) midió que el cierre es el 16 % del dinero de una feature con 0 min de reloj. Para medir ese coste hay que tomarlo cuando el cierre ya casi ha acabado: al fusionar. En ese momento la rama ya tiene su commit de cierre, y la historia de la rama del Art. IV no admite otro.

## Opciones consideradas

- Un commit propio en la rama tras el de cierre (descartada: rompe la historia de la rama del Art. IV, apertura, una por task y cierre).
- Remedir en `sdd merge --sync` (descartada: no crea commit si la base ya está al día).
- Enmendar siempre el commit de merge, antes del commit de limpieza de registros (descartada: mete la remedición en `mergeAndClean`, el flujo común de `--sync` y de la integración de la base).
- Medir al arrancar `sdd merge`, fuera del cerrojo, y enmendar el último commit que crea en el destino, el de merge o, si lo añade, su commit de limpieza de registros (elegida).

## Decisión

`sdd merge` mide el coste por fase al arrancar, fuera del cerrojo, y tras crear el commit de merge sustituye `cost` en el `timing.json` de la carpeta de la rama, en el destino, y enmienda con el hook el último commit que ha creado. Solo lo hace si ese merge crea un commit de merge con padres el destino de antes y la punta de la rama. Solo sustituye `cost`: el reloj se queda como lo dejó el cierre. Si la medida o la enmienda fallan, el merge sigue sin enmendar y avisa con `timing: no remedido (<motivo>)`.

### Consecuencias

- El commit que llega a `develop` ya no es solo la unión de sus padres: lleva el `cost` remedido. Con limpieza de registros, el commit de merge conserva el `timing.json` del cierre y el de limpieza lleva el remedido.
- La enmienda repite el pre-commit dentro del cerrojo de merge, unos segundos o minutos más con el cerrojo cogido (sin medir en un `sdd merge` real).
- La rama no gana commits, y lo posterior al arranque de `sdd merge` (la verificación, el ticket, el aviso a `develop`) sigue fuera.
- `estimation-log.md` no se regenera en el merge: la fila se pone al día en el siguiente cierre.

### Confirmación

El requisito «El merge del cierre vuelve a medir el coste de timing.json» de `capabilities/closing-merge.md`, y la revisión de cualquier cambio de `cli/src/merge/cost.ts`.
