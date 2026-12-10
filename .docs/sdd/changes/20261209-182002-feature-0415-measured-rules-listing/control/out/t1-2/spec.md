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

🦆 Hoy cualquiera puede anular cualquier reserva. Con este cambio, cada sala tiene un responsable (Ana en Norte, Luis en Sur) y solo esa persona puede anular reservas de su sala. Si Luis intenta anular la reserva del lunes en Norte, la herramienta le responde «solo Ana anula reservas de Norte» y la reserva sigue en pie; si lo hace Ana, queda anulada. Quien anula escribe su nombre en el comando y nadie lo comprueba: es un freno a los despistes, no una contraseña. Cancelar no cambia.

Validación: dev-lead — lo usa una persona desde la terminal: tiene que ver con sus propios ojos los rechazos y la anulación.

## Capacidades

- Nuevas: `room-managers` — quién es responsable de cada sala.
- Nuevas: `bookings` — anular una reserva exige ser responsable de la sala (el proyecto aún no tiene `capabilities/`: la capacidad nace aquí, con solo los requisitos de anular).

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: dos revisores — señales: capacidades nuevas (`room-managers`, `bookings`), contrato público (forma del comando `anular … --como` y formato de `data/managers.json`), datos (fichero nuevo), regla de permiso (solo el responsable anula) · tamaño: ~55 líneas en 4 ficheros
- Dominio (opus): qué NO puede hacer quien no es responsable y si choca con «Anulación» y «Cancelación» de PRODUCT (señal: regla de permiso)
- Técnica (sonnet): si los THEN de «Anular una reserva» fallan sin el comportamiento, y si `data/managers.json` queda declarado como dato y contrato (señal: datos + contrato)
- Mínimo razonable: solo técnica — deja sin mirar el complemento del permiso: quién queda fuera y si contradice el glosario
```

- Review: 30 hallazgos en 2 rondas, 29 aceptados → `review.md`. Ningún Crítico rechazado.

1. Capacidad nueva `room-managers`, con los responsables en `data/managers.json`, contenido entregado `{"Norte": "Ana", "Sur": "Luis"}` — son los nombres del borrador. **Si son personas reales del coworking, dime los que deben ir**; los tests usan sus propios ficheros (decisión 9).
2. Quien ejecuta el comando se identifica con `--como NOMBRE`. **Por confianza, sin autenticación**: cualquiera puede escribir `--como Ana`. Evita errores, no impide abusos.
3. **Esta spec hace la parte «quién es cada uno y su fichero» de la 0009.** `docs/config.md:4` dice que eso «lo define la 0009», y la 0011 no funciona sin ello. La fila 0009 sigue en el roadmap como «qué más puede hacer cada responsable de sala, además de anular». Alternativa: hacer antes la 0009 y poner la 0011 «Tras 0009».
4. Capacidad `bookings` nueva en lugar de `MODIFIED`. Motivo: no existe `capabilities/bookings.md` y `sdd capability merge` rechaza modificar una capacidad sin fichero.
5. **Las reservas no guardan titular en esta feature.** PRODUCT define la Reserva «a nombre de quien la pide», pero `src/app.js` no guarda ese nombre, y con la regla de la decisión 6 ningún comportamiento de esta spec lo necesita. Guardarlo va con la feature que cierre el atajo de la decisión 7.
6. Anular exige ser responsable de la sala siempre, sea de quien sea la reserva. PRODUCT define la Anulación como la que hace el responsable de sala; para la reserva propia está `cancelar`.
7. **`cancelar` sigue sin comprobar quién cancela**: cualquiera puede quitar una reserva ajena con `cancelar Norte lun`. Así queda un atajo que esquiva la regla de `anular`. Cerrarlo es otra feature, con el titular. Alternativa: meterlo aquí, con `--como` también en `cancelar`.
8. Textos míos:
   - Rechazo: «solo NOMBRE anula reservas de SALA».
   - Falta `--como` o va sin valor: «indica quién anula: --como NOMBRE».
   - Sala sin responsable, sala desconocida o responsable `""`: «SALA no tiene responsable».
   - Fichero ausente, JSON mal formado, o algo que no es un objeto con nombres de texto (`[]`, `{"Norte": 1}`): «no puedo leer data/managers.json».

   «anulada SALA DÍA» y «sin reserva SALA DÍA» ya son la salida de hoy (`src/app.js:15`, `src/app.js:24`).
9. `run` acepta un tercer argumento opcional: **la ruta del fichero de responsables**. Si no llega, usa `data/managers.json` relativo a `src/app.js` y no al directorio desde el que se ejecuta. Así los tests escriben sus propios ficheros temporales y no tocan el real.
10. Orden de las comprobaciones de `anular`, del primero al último:
    1. Falta `--como`.
    2. Fichero ilegible.
    3. Sala sin responsable.
    4. No es el responsable.
    5. No hay reserva.

    El rechazo por permiso sale antes que «sin reserva», así quien no es responsable no averigua qué reservas hay.
11. Los nombres de persona y de sala se comparan exactos, distinguiendo mayúsculas y sin recortar espacios: `--como ana` y `--como " Ana"` no son Ana.
12. Una persona puede ser responsable de varias salas, y cada sala tiene como mucho un responsable, porque el JSON es un objeto sala → nombre.
13. PRODUCT («La uso yo… No hay más usuarios») no cambia. Su glosario ya habla del responsable de sala. La herramienta la sigue manejando una persona que anota nombres de otras. Si en realidad la usarán varias personas, toca cambiar «Product Purpose» en esta spec.
14. `anular` lee el fichero en cada llamada, sin caché. Un cambio de responsable vale en el siguiente comando.
15. Si el fichero repite una sala (`{"Norte": "Ana", "Norte": "Luis"}`), gana la última, sin aviso. Es lo que hace `JSON.parse`.
- Política de modelos (solo en `delegate`):
  - Revisores de la spec: dominio en opus, técnica en sonnet y la segunda ronda en sonnet, todos con effort medium.
  - Ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan.
  - Otros despachos en paralelo: ninguno.
  - Agentes en paralelo: hasta `control.maxParallelAgents`.
- Fusión del delta en una copia de `.docs/sdd`: rc 0 — `room-managers.md`: 3 requisitos y 5 reglas añadidos; `bookings.md`: 2 requisitos y 5 reglas añadidos; `capabilities/` del repo sin tocar. `spec retired`: «nombrados todos los aciertos (literales: 6, filas: 5)»; `spec measured`: «sin reglas medidas candidatas».

### Decisiones tomadas con el dev-lead

- (ninguna todavía)

## Intent

Hoy cualquiera anula cualquier reserva. Solo el responsable de cada sala debe poder anular las reservas de su sala. Éxito: un intento de anular sin ser responsable deja la reserva activa y dice quién puede anularla.

## Scope

- Entra:
  - `anular SALA DÍA --como NOMBRE`: `voidBooking` y `run` en `src/app.js`, con el tercer argumento de `run` (decisión 9).
  - `data/managers.json`, nuevo.
  - `docs/config.md`, líneas 3 y 4.
  - El texto de la fila 0009 en `ROADMAP.md:8`, que queda en «qué más puede hacer cada responsable de sala, además de anular».
  - Tests nuevos en `test/void.test.js`.
- No entra:
  - `cancelar`, que sigue igual (decisión 7).
  - El titular de las reservas (decisión 5).
  - Qué más puede hacer un responsable (sigue en la 0009).
  - Editar responsables desde la herramienta.
  - Autenticar a quien escribe `--como` (decisión 2).
  - Cambiar PRODUCT (decisión 13).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «`data/`: ficheros de datos de la herramienta. Hoy no hay ninguno.» | `docs/config.md:3` | Scope: pasa a nombrar `data/managers.json` |
| «Responsables de sala: aún no hay; quién es cada uno y su fichero los define la 0009.» | `docs/config.md:4` | Scope y decisión 3: nombra `data/managers.json` y la 0011 |
| «`anular`» sin identificar a nadie (`anular SALA DÍA`) | `src/app.js:31` (`run`), `src/app.js:20` (`voidBooking`); ningún uso en `test/`, `docs/`, `README.md` ni `scripts/` | delta `room-managers`/`bookings`, ADDED · Scope |
| «quién responde de cada sala y qué puede hacer» (fila 0009) | `ROADMAP.md:8` | Scope y decisión 3: queda «qué más puede hacer cada responsable de sala, además de anular» |
| «La uso yo […] No hay más usuarios ni más desarrolladores.» | `PRODUCT.md:7` | decisión 13: no cambia |

- Filas que implementa:
  - `0011` → `ROADMAP.md:9`; la cierra `sdd-archive`.
  - `0009`, solo «quién es cada uno y su fichero» → `ROADMAP.md:8` sigue abierta con el texto recortado, y `docs/config.md:4` cambia por Scope (decisión 3).
  - Comprobado con `git grep -n "0011\|0009"` y `git grep -n anular -- test/ scripts/ README.md docs/` (sin aciertos).

## Approach

- Responsables en un fichero JSON que se edita a mano, y `anular` lo lee en cada llamada. Sin dependencias, como pide `architecture.md`.
- Responsables escritos en `src/app.js`: descartado, porque cambiar un responsable sería cambiar código.
- Elegido: el fichero JSON.

`anular` sigue el orden de la decisión 10. Rechaza sin tocar la reserva en cuanto una comprobación falla. Si todas pasan, la marca anulada como hoy.

## Dónde se prueba

- Todo el delta: `test/void.test.js`, con unitarios sobre `run('anular', …, rutaDeResponsables)`, como `test/cancel.test.js`. Cada test escribe su fichero temporal de responsables.
- «Responsables entregados»: `run` sin tercer argumento, sobre el `data/managers.json` real.
- «Sigue activa» se observa con `libres 10:00-12:00`, que sigue sin dar Norte.
- «Queda anulada» se observa con la misma consulta, que pasa a dar «Norte, Sur».
- Cada test parte de la reserva de ejemplo activa. Cómo se repone entre tests lo fija el plan.

## Términos y ADR

- Términos resueltos: Responsable de sala — la persona que puede anular reservas de su sala.
- ADR candidatas: ninguna.

## Delta de comportamiento

### Capacidad: `room-managers`

#### ADDED — Cada sala tiene un responsable

- GIVEN responsables `{"Norte": "Ana", "Sur": "Luis"}` y la reserva de Norte del lunes
- WHEN `anular Norte lun --como Luis`
- THEN responde «solo Ana anula reservas de Norte»
- AND con responsables `{"Norte": "Ana", "Sur": "Ana"}`, `anular Sur lun --como Ana` responde «sin reserva Sur lun», y `anular Norte lun --como Ana` responde «anulada Norte lun»
- AND con responsables `{"Norte": "Ana", "Norte": "Luis"}`, `anular Norte lun --como Ana` responde «solo Luis anula reservas de Norte»

#### ADDED — Responsables entregados

- GIVEN el `data/managers.json` que se entrega y la reserva de Norte del lunes
- WHEN `anular Norte lun --como Luis`, sin indicar fichero y desde cualquier directorio
- THEN responde «solo Ana anula reservas de Norte»

#### ADDED — Responsables ilegibles

- GIVEN el fichero de responsables no existe, o contiene `{"Norte": `, `[]` o `{"Norte": 1}`
- WHEN `anular Norte lun --como Ana`
- THEN responde «no puedo leer data/managers.json»
- AND `libres 10:00-12:00` sigue respondiendo «Sur»
- AND con el fichero ausente, `anular Norte lun` responde «indica quién anula: --como NOMBRE»

#### Reglas de la capacidad — room-managers

- **Dónde viven los datos**: `data/managers.json`, junto a `src/` y no relativo al directorio de trabajo. Es un objeto sala → nombre del responsable y se lee en cada llamada. Fuente: la 0011.
- **Idioma de los nombres**: castellano en los mensajes (constitution, regla 4). Los nombres de sala y de persona son literales y se comparan exactos, distinguiendo mayúsculas y sin recortar espacios. Fuente: la 0011.
- **Límites**: como mucho un responsable por sala; una persona puede serlo de varias salas. Fuente: la 0011.
- **Avisos**: «no puedo leer data/managers.json»; «SALA no tiene responsable». Fuente: la 0011.
- **Regla ante conflicto**: si el fichero repite una sala, gana la última, sin aviso. Fuente: la 0011.

### Capacidad: `bookings`

#### ADDED — Anular una reserva

- GIVEN responsables `{"Norte": "Ana", "Sur": "Luis"}` y la reserva de Norte del lunes, de 10:00-12:00
- WHEN `anular Norte lun --como Luis`
- THEN responde «solo Ana anula reservas de Norte» y `libres 10:00-12:00` sigue respondiendo «Sur»
- AND `anular Norte lun --como ana` y `anular Norte lun --como " Ana"` responden «solo Ana anula reservas de Norte»
- AND `anular Norte lun` y `anular Norte lun --como` responden «indica quién anula: --como NOMBRE», y `libres 10:00-12:00` sigue respondiendo «Sur»
- AND `anular Norte mar --como Luis` responde «solo Ana anula reservas de Norte», no «sin reserva Norte mar»
- AND `anular Norte mar --como Ana` responde «sin reserva Norte mar»
- AND `anular Norte lun --como Ana` responde «anulada Norte lun», y `libres 10:00-12:00` responde «Norte, Sur»

#### ADDED — Anular en una sala sin responsable

- GIVEN responsables `{"Norte": "Ana"}`
- WHEN `anular Sur mar --como Ana`
- THEN responde «Sur no tiene responsable»
- AND `anular Este lun --como Ana` responde «Este no tiene responsable»
- AND con responsables `{"Norte": ""}`, `anular Norte lun --como Ana` responde «Norte no tiene responsable»

#### Reglas de la capacidad — bookings

- **Dónde viven los datos**: en memoria, en `src/app.js`, como hoy. Fuente: el código actual; esta feature no lo cambia.
- **Idioma de los nombres**: castellano en los mensajes (constitution, regla 4).
- **Límites**: no aplica, porque anular no tiene tope de veces ni de reservas.
- **Avisos**: «solo NOMBRE anula reservas de SALA»; «indica quién anula: --como NOMBRE»; «anulada SALA DÍA» y «sin reserva SALA DÍA», que ya existen hoy. Fuente: la 0011.
- **Regla ante conflicto**: si fallan varias comprobaciones a la vez, gana la primera en este orden: falta `--como`, responsables ilegibles, sala sin responsable, no es el responsable, no hay reserva.

## Enmiendas

- (ninguna)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Laura | | pendiente |
