---
id: 20261008-110000-feature-0011-void-others
feature: 0011
title: Anular reservas de otros
mode: full
profile: delegate
status: draft
created: 2026-10-08
author: agente con el dev-lead
approvers:
  - role: dev-lead
    name: Laura
    approved_at: null
---

# Spec — Anular reservas de otros

🦆 Hoy cualquiera puede anular cualquier reserva sin decir quién es. Con este cambio, quien anula dice su nombre y solo el responsable de la sala lo consigue: si Luis intenta anular la reserva de Pedro en Norte, se le dice que solo Ana puede, y la reserva sigue en pie. Pedro tampoco puede anular la suya: para eso tiene cancelar. Los responsables de cada sala se apuntan en un fichero de la herramienta. El nombre que se da no se comprueba, porque la herramienta la usa una sola persona.

Validación: dev-lead — lo usa una persona desde la línea de comandos y el rechazo lo ve quien anula.

## Capacidades

- Nuevas: `responsables-de-sala` — quién es responsable de cada sala.
- Nuevas: `reservas` — las reservas; hoy no tiene fichero en `capabilities/`, y esta spec lo abre solo con anular.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: dos revisores — señales: capacidad nueva, contrato público (formato de `data/managers.json` y argumento `--como`), datos (fichero y campo `person`), regla de permisos (quién anula) · tamaño: ~50 líneas en 5 ficheros
- Dominio (opus): si `anular --como` choca con «Anulación» y «Cancelación» de PRODUCT.md y qué NO puede hacer quien reservó sin ser responsable (señal: regla de permisos)
- Técnica (sonnet): si los escenarios de `--como` y de `managers.json` ausente o inválido se pueden comprobar con `run` y qué fija el orden de las comprobaciones (señal: contrato público + datos)
- Mínimo razonable: solo dominio — deja sin mirar el parseo de `--como` y los fallos del fichero
- Política de modelos: revisores de la spec, dominio opus, técnica sonnet y segunda ronda sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents` — al aprobar la spec, esta línea es la confirmación de paralelizar
- Review: 29 hallazgos en dos rondas, 28 aceptados → review.md; ningún Crítico rechazado.
- Fusión del delta en una copia: `sdd capability merge` → `rc=0` (`responsables-de-sala.md` y `reservas.md` añadidos, un requisito y cinco reglas cada uno).

1. Capacidad nueva `responsables-de-sala`, con los responsables en `data/managers.json` (`{"Norte": "Ana", "Sur": "Luis"}`), un responsable por sala — **choca con la 0009** (`Responsables de sala`, pendiente en el roadmap; `docs/config.md` dice que ella define el fichero). Propongo que la 0011 cree el fichero mínimo y la 0009 lo amplíe, y que la fila 0009 de `ROADMAP.md` pase a «amplía el fichero de responsables»; alternativa: pasar la 0009 delante. Entrego `data/managers.json` con esos dos responsables: cámbialos por los reales.
2. Quien ejecuta el comando se identifica con `--como <nombre>`, en cualquier posición tras `anular`; la sala y el día son los dos primeros argumentos que no son `--como` ni su valor. `--como` solo declara quién eres, no lo comprueba (un único usuario, `PRODUCT.md`). El nombre se compara tal cual, con mayúsculas; `--como` sin valor y `--como=Ana` cuentan como falta.
3. `reservas` entra como capacidad nueva con un solo requisito, «Anular una reserva». Lo de hoy («cualquiera anula sin identificarse») deja de valer: queda escrito en la tabla de lo que cambia de forma y en el escenario sin `--como`. Ningún test de hoy llama a `anular` (`git grep -n anular -- test/`, sin aciertos).
4. Cada reserva guarda quién la hizo (`person`), campo nuevo que no existe hoy. En `src/app.js` se siembran la de Norte del lunes, de `Pedro`, y una de Sur del miércoles sin `person`. `reservar` no lo escribe (fuera de Scope): una reserva sin `person` solo la anula su responsable de sala.
5. Solo el responsable de la sala anula, sea de quien sea la reserva: quien reservó y no es responsable recibe el mismo aviso que cualquiera, y para lo suyo está `cancelar` (la «Cancelación» de `PRODUCT.md`, con su límite de 24 h, no se esquiva).
6. Textos: «solo Ana anula reservas de Norte» (el responsable y la sala, interpolados), «anulada Norte lun», «sin reserva Sur mar» (el que ya existe), «falta --como y el nombre», «sin responsable para Este» y «no se puede leer data/managers.json». La sala y el día se comparan como hoy, tal cual («lun», «Norte»).
7. Orden de las comprobaciones: falta `--como` → no se lee `managers.json` → la sala no tiene responsable → no es el responsable → no hay reserva activa. Gana la primera que falla.
8. `data/managers.json` no se puede leer si falta, si no es JSON o si no es un objeto de sala a nombre no vacío (`[]`, `null`, `{"Norte": ""}`): «no se puede leer data/managers.json» y no anula. `managerOf(sala, ruta?)` lanza error en ese caso y devuelve nada si la sala no está. La ruta se resuelve desde el módulo, no desde donde se ejecute; `run(cmd, params, ruta?)` y `managerOf` aceptan una ruta opcional para los tests, que usan su propio fichero temporal.
9. Los nombres de las capacidades van en castellano (`PRODUCT.md` evita «room» y «booking»).

## Intent

Hoy cualquiera anula cualquier reserva, sin identificarse. Solo el responsable de cada sala debe poder anularlas, sea de quien sea la reserva; quien reservó usa `cancelar`. Éxito: `anular Norte lun --como Luis` no toca la reserva de Pedro y `--como Ana` sí.

## Scope

- Entra: `anular <sala> <día> --como <nombre>` en `src/app.js` (`voidBooking`, `run(cmd, params, ruta?)`, `managerOf(sala, ruta?)` exportada, y `person` en las reservas sembradas); `data/managers.json` (se crea, `data/` no existe hoy); `docs/config.md` (deja de decir «hoy no hay ninguno» y de remitir a la 0009 para el fichero); la fila 0009 de `ROADMAP.md`; un test nuevo `test/void.test.js`.
- No entra: cancelar la propia reserva (`cancelar`), que sigue igual; alta de reservas con persona (`reservar`), ver decisión 4; los tests de hoy, que no llaman a `anular`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `anular <sala> <día>` (sin `--como`) | `src/app.js:21`, `src/app.js:31` | delta `reservas`, decisión 3: ahora exige `--como` |
| «Hoy no hay ninguno» (de `data/`) | `docs/config.md:3` | Scope: `docs/config.md` |
| «la define la 0009» (fichero de responsables) | `docs/config.md:4` | Scope y decisión 1 |

- Filas que implementa: 0011 → `ROADMAP.md:9` (la fila misma); la 0009 la nombran `docs/config.md:4` y `ROADMAP.md:8`, destino decisión 1.

## Approach

`anular` lee `data/managers.json` y rechaza a quien no es responsable de la sala. Una sola vía sensata: el fichero es el dato que el roadmap ya nombra y el comando no tiene otro sitio donde saber quién responde.

## Dónde se prueba

- Todo se prueba con `run('anular', [...], <fichero temporal>)` y `managerOf` en `test/void.test.js`, como los de `test/cancel.test.js`: responsable, otro, quien reservó, sin `--como`, `--como` sin valor o con `=`, `--como` delante, reserva sin `person`, sala sin responsable, fichero ausente o inválido, reserva inexistente.
- «La reserva sigue activa» se comprueba con `run('libres', ['10:00-12:00'])`, que sigue sin ofrecer Norte.

## Delta de comportamiento

### Capacidad: `responsables-de-sala`

#### ADDED — Cada sala tiene un responsable

- GIVEN `data/managers.json` con `{"Norte": "Ana", "Sur": "Luis"}`
- WHEN se pide el responsable de Norte con `managerOf('Norte')`
- THEN es Ana
- AND `managerOf('Este')` es nada
- AND con `[]`, `null` o `{"Norte": ""}` en el fichero, `managerOf('Norte')` lanza error

#### Reglas de la capacidad — responsables-de-sala

- **Dónde viven los datos**: `data/managers.json`, un objeto de sala a nombre de responsable.
- **Idioma de los nombres**: castellano, como el resto del producto.
- **Límites**: un responsable por sala; una persona puede serlo de varias; el nombre no puede ser vacío.
- **Avisos**: no aplica — `managerOf` no avisa; los avisos los da `anular`.
- **Regla ante conflicto**: no aplica — cada sala tiene una sola entrada en el objeto.

### Capacidad: `reservas`

#### ADDED — Anular una reserva

- GIVEN la reserva de Norte del lunes, de Pedro, la de Sur del miércoles sin persona, y los responsables Norte→Ana y Sur→Luis
- WHEN `anular Norte lun --como Luis`
- THEN responde «solo Ana anula reservas de Norte» y la reserva sigue activa
- AND `anular Norte lun --como Pedro` responde «solo Ana anula reservas de Norte» y la reserva sigue activa
- AND `anular Norte lun`, `anular Norte lun --como` y `anular Norte lun --como=Ana` responden «falta --como y el nombre» y la reserva sigue activa
- AND `anular Norte lun --como ana` responde «solo Ana anula reservas de Norte»
- AND `anular --como Ana Norte lun` responde «anulada Norte lun» y `libres 10:00-12:00` ya ofrece Norte
- AND `anular Sur mié --como Pedro` responde «solo Luis anula reservas de Sur», y `anular Sur mié --como Luis` responde «anulada Sur mié»
- AND `anular Sur mar --como Luis` responde «sin reserva Sur mar»
- AND con una sala Este sin responsable en `managers.json`, `anular Este lun --como Ana` responde «sin responsable para Este» y no anula
- AND con `data/managers.json` ausente, sin JSON o con `[]`, `anular Norte lun --como Ana` responde «no se puede leer data/managers.json» y la reserva sigue activa

#### Reglas de la capacidad — reservas

- **Dónde viven los datos**: en memoria en `src/app.js`; cada reserva con sala, día, franja, estado y `person` (opcional).
- **Idioma de los nombres**: castellano, como el resto del producto.
- **Límites**: solo el responsable de la sala anula; `--como` declara, no autentica.
- **Avisos**: «solo Ana anula reservas de Norte» (responsable y sala, interpolados), «anulada Norte lun», «sin reserva Sur mar», «falta --como y el nombre», «sin responsable para Este» (la sala, interpolada) y «no se puede leer data/managers.json».
- **Regla ante conflicto**: gana la primera comprobación que falla, en este orden: falta `--como`, no se puede leer `managers.json`, la sala no tiene responsable, quien anula no es el responsable, no hay reserva activa.

## Enmiendas

- (ninguna)

## Aprobaciones

| Rol | Nombre | Fecha | Estado |
| --- | --- | --- | --- |
| dev-lead | Laura | | pendiente |
