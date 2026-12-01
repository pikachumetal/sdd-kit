---
id: 20261201-151639-feature-0014-notice-room
feature: 0014
title: Teléfono de conserjería en el aviso de sala
mode: full
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Teléfono de conserjería en el aviso de sala

🦆 La plantilla del aviso (`docs/plantillas/aviso.md`) pasa de una línea a dos: debajo de «Aviso de sala: Norte el lun.» aparece «Conserjería: 5500», para que quien recibe el aviso sepa a quién llamar. Es solo texto de la plantilla; ningún código la lee hoy.

Validación: agente — es un documento y su contenido y su tope de palabras los mide un test; nadie vería nada que el test no mida (✋ 6).

## Capacidades

- Ninguna, porque docs

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: ninguna (sin contrato público, sin MODIFIED, sin datos, sin rol) · tamaño: ~2 líneas de plantilla + 1 test, en 2 ficheros
- Dominio+técnica (sonnet): si el tope de 60 palabras de `docs/plantillas/` aguanta 54 contadas con `split(/\s+/)` y si el test nuevo de ✋ 4 falla sin la línea (señal: ninguna; tope de palabras)
- Mínimo razonable: sin review, solo el repaso de coherencia — deja sin cubrir una segunda lectura independiente de la cuenta de palabras
```

- Política de modelos: un revisor de la spec en sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sin otros despachos en paralelo.
- Capacidades: sin delta, así que no hay `capability merge` que probar. `sdd spec retired`: «nombrados todos los aciertos (literales: 1, filas: 1)».

1. **Posición**: la línea nueva va **debajo** de la existente, en su propia línea y la última del fichero, con el salto de línea final que ya tiene el fichero — el dev-lead dijo «añade una línea», no dónde.
2. **Literal**: exactamente `Conserjería: 5500`, sin punto final, tal como lo dio el dev-lead; la línea actual sí acaba en punto, y la diferencia es deliberada para no alterar el literal dado.
3. **No se toca `recibo.md`** ni se crea una constante o fichero compartido del teléfono: el dev-lead pidió solo `aviso.md`.
4. **Test nuevo** `el aviso de sala lleva el teléfono de conserjería` en `test/words.test.js`, junto al de topes: lee `docs/plantillas/aviso.md`, separa por `\r?\n`, descarta las líneas vacías finales y comprueba que la primera línea sigue siendo `Aviso de sala: {sala} el {dia}.` y la última es `Conserjería: 5500`. Se escribe antes y tiene que fallar sin la línea (constitution 2). Nombre y sitio, míos.
5. **Id 0014**: el de la rama `feature/0014-notice-room`; `sdd id next` propone el mismo y no hay fila en el roadmap. No he ejecutado `sdd id claim` (publica al remoto): queda para cuando aprobéis.
6. **Validación `agente`**: es un documento y un tope de palabras, y el kit lo permite en esos casos; si prefieres verlo tú, cámbialo a `dev-lead`.
7. **Modo full**: la lite exige tu confirmación explícita y no la tengo; el cambio cumple las condiciones de lite (flujo existente, sin contratos ni esquema, una sola área), así que si la das se baja sin plan.
8. **Enfoque**: A (línea literal en `aviso.md`) frente a B (ver Approach).
9. **Por qué (pendiente)**: nadie ha dicho para qué quiere el teléfono en el aviso. La Intent lo da por supuesto («saber a quién llamar») y es una suposición mía, **pendiente** de confirmar.

### Hallazgos de la review

- **Aceptado** — el salto final y el CRLF pueden falsear «la última línea» → ✋ 4 separa por `\r?\n` y descarta las líneas vacías finales.
- **Aceptado** — el anti-objetivo (no alterar `{sala}` y `{dia}`) no tenía test → el test nuevo comprueba también la primera línea.
- **Aceptado** — el test no tenía nombre ni exigencia de rojo → ✋ 4 da el nombre y exige que falle antes.
- **Aceptado** — el destino de la fila de «Lo que se retira o cambia de forma» no decía qué pasa con la línea → dice que se conserva y solo cambia de posición.
- **Aceptado** — el cambio no tenía escenario → añadido en «Dónde se prueba».
- **Rechazado** — «Sin delta: falta un GIVEN/WHEN/THEN» → no hay capacidad donde viva el requisito (Capacidades: «Ninguna, porque docs»); el escenario va a «Dónde se prueba».
- **Rechazado** — «5500 podría ser un dato real» → lo dio el dev-lead tal cual como el teléfono de conserjería; no se inventa ni se sustituye.
- **Rechazado** — «verifica la fila 0008» → ya verificada en `ROADMAP.md`: son los avisos por correo, sin relación con la plantilla.
- **Rechazado** — «full con review mínima es incoherente» → el nivel de review lo fija la rúbrica (alcance < 50 líneas: un revisor), no el modo; el modo está en ✋ 7.
- **Sin cambio** — el tope de palabras es global, no por fichero: la tabla ya lo dice («suma de sus ficheros»).

### Decisiones tomadas con el dev-lead

- El aviso de sala gana una línea con el teléfono de conserjería — «docs/plantillas/aviso.md añade una línea con el teléfono de conserjería, «Conserjería: 5500»» (decidido con el dev-lead).
- Confirma el diseño y el enfoque A (línea literal en `aviso.md`), no la spec — «Confirmo el diseño».

## Intent

Hoy el aviso de sala es una sola línea, `Aviso de sala: {sala} el {dia}.`, y no dice a quién acudir si hay un problema con la sala. El dev-lead quiere que el aviso lleve el teléfono de conserjería (suposición mía, pendiente: ✋ 9). Éxito: `docs/plantillas/aviso.md` termina con la línea `Conserjería: 5500` y `node --test` sigue en verde, con `docs/plantillas` por debajo del tope de 60 palabras (54). Anti-objetivo: que la línea rompa el tope de palabras de las plantillas o altere los marcadores `{sala}` y `{dia}`.

## Scope

- Entra: añadir la línea `Conserjería: 5500` al final de `docs/plantillas/aviso.md`; el test que la fija.
- No entra: `docs/plantillas/recibo.md`; leer o rellenar las plantillas desde `src/app.js` (ningún código las usa hoy); un teléfono configurable; los avisos por correo (fila 0008 del roadmap); cualquier otro texto del aviso.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| `Aviso de sala: {sala} el {dia}.` (hoy la única línea del aviso; pasa a ser la primera de dos) | `docs/plantillas/aviso.md:1` (único sitio que lo nombra; `recibo.md` no lo cita) | Scope: se conserva tal cual y solo cambia su posición (ya no es la última) |

- Filas que implementa: nada: comprobado con la búsqueda `0014|aviso|conserjer` en todo el repo (solo aparecen `aviso.md` y la fila 0008, que son los avisos por correo y no se tocan).

## Approach

- A — añadir la línea literal al final de `aviso.md` — dos palabras más, sin código ni ficheros nuevos.
- B — poner el teléfono en un fichero o constante compartida e incluirlo desde las plantillas — hace falta un motor de plantillas que no existe, un fichero nuevo y más palabras contra un tope de 60; para un solo uso es pagar por flexibilidad que nadie ha pedido.
- Elegido: A — es lo que pidió el dev-lead («añade una línea») y lo único sensato mientras nada lea las plantillas.

El fichero queda así:

```text
Aviso de sala: {sala} el {dia}.
Conserjería: 5500
```

## Dónde se prueba

- La línea nueva: test nuevo en `test/words.test.js`, con el mismo patrón de lectura de `docs/plantillas/` que el test de topes existente.
- Escenario: GIVEN la plantilla `aviso.md` · WHEN se lee · THEN su primera línea es `Aviso de sala: {sala} el {dia}.` y su última, `Conserjería: 5500` — lo prueba el test nuevo (✋ 4); no hay capacidad en la que viva.
- El tope de 60 palabras: ya lo prueba `docs/plantillas cabe en su tope de 60 palabras` (`test/words.test.js`); no se añade otro.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Sin delta: no hay capacidad que cambie (ver Capacidades).

## Topes de palabras

Medido a mano con el criterio del test (`split(/\s+/)` sobre todos los ficheros de `docs/plantillas/`): `aviso.md` 6 + `recibo.md` 46 = 52.

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` (suma de sus ficheros, `test/words.test.js`) | 52 / 60 | 8 | sin cambio: crece 2 palabras (`Conserjería:`, `5500`) y queda en 54 / 60, margen 6 |

## Enmiendas

- Ninguna.

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
