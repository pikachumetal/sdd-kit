---
id: 20261201-151649-feature-0014-notice-room
feature: 0014
title: Aviso de sala con conserjería y normas de salida
mode: full
profile: delegate
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Aviso de sala con conserjería y normas de salida

🦆 La plantilla del aviso de sala, hoy `Aviso de sala: {sala} el {dia}.`, lleva al final un párrafo con los teléfonos de conserjería y seguridad y lo que hay que dejar recogido al salir. Quien reciba el aviso de la sala Norte el lunes leerá, tras esa línea, «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00…». Para que el test de palabras de `docs/plantillas/` siga en verde, su tope sube de 60 a 114 palabras.

Validación: agente — es un documento de texto y un tope en un test; un test que compara el texto literal y el gate `node --test` ya miden todo lo que una persona vería.

## Capacidades

- Ninguna, porque docs.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor — señales: ninguna de la tabla (sin capacidad, contrato, MODIFIED ni datos) · tamaño: ~50 líneas en 3 ficheros
- Revisor único (sonnet), los siete puntos: si la suma 52 + 42 = 94 ≤ 114 cuadra y si el test nuevo comprueba de verdad el párrafo literal de la decisión 6 (señal: tope de palabras)
- Mínimo razonable: solo el repaso de coherencia, sin revisor — deja sin mirar si el test nuevo pasa con una comparación laxa
```

### Hallazgos de la review

- **Aceptado** — el test compara con el salto de línea final → «Partes que fija» fija `trimEnd()` + `endsWith` sobre el párrafo exacto, y exige la primera línea intacta y la línea en blanco previa.
- **Aceptado** — la cifra de 94 palabras no está medida, solo prevista → «Topes de palabras» lo dice y la medida con el párrafo escrito es un paso de la Task, antes de cerrar.
- **Aceptado** — el gate incluye `lint.mjs` sin decir de dónde sale → «Dónde se prueba» cita `operations.md` («Gate de cierre»); la constitución exige solo `node --test`, y el lint se ejecuta además.
- **Aceptado** — no estaba comprobado que nada más lea `aviso.md` → Scope: `git grep -i "aviso\|plantillas\|readFile" -- src test` solo da `test/words.test.js`; ni `src/` ni los demás tests lo leen.
- **Aceptado** — el margen de 20 no citaba su regla → decisión 1: es el mínimo de la regla de topes de `spec-template.md`; deja sitio para unas 20 palabras más de plantillas sin tocar el test.
- **Rechazado** — «`PRODUCT.md` no existe en steering» → vive en la raíz del repo (`PRODUCT.md`), donde lo busca el kit; el Intent no lo contradice.
- **Rechazado** — «quién mantiene las extensiones» → fuera de alcance: son datos operativos del dev-lead, copiados literal; mantenerlos es del documento, no de esta feature.

1. Tope nuevo de **114 palabras** para `docs/plantillas/` — medido 52, previstas +42 (el párrafo, contado como el test, por espacios) = 94, más 20 de margen (el mínimo de la regla de topes de `spec-template.md`; deja sitio para unas 20 palabras más de plantillas sin tocar el test). Dijiste «con su margen» sin dar cifra; la cifra es mía.
2. El párrafo va en **línea aparte, tras una línea en blanco**, después de `Aviso de sala: {sala} el {dia}.`, que queda intacta; el archivo sigue acabando en salto de línea. Tu petición dice «al final» sin más.
3. **Enfoque: subir el tope** (ver Approach), frente a recortar `recibo.md` y a acortar el párrafo.
4. **`recibo.md` y los marcadores `{sala}` / `{dia}` no se tocan.**
5. El nombre del test pasa de «…tope de 60 palabras» a «…tope de 114 palabras», para que no mienta.
6. Un **test nuevo** `test/aviso.test.js` comprueba que `aviso.md` conserva su primera línea y acaba con el párrafo literal. Existe para tener un RED honesto (hoy falla) y para que nadie recorte el texto después sin enterarse. Es mío: el tope solo no prueba que el párrafo esté.
7. **Modo full**, no lite: el lite exige tu confirmación expresa y no la hubo.
- Política de modelos (solo en `delegate`): revisores de la spec: uno, sonnet, con los siete puntos (ya despachado) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · otros despachos en paralelo: ninguno — en paralelo hasta `control.maxParallelAgents`; al aprobar la spec, esta línea es la confirmación de paralelizar; lo que no nombra se confirma aparte

### Decisiones tomadas con el dev-lead

- El párrafo va literal al final de `docs/plantillas/aviso.md`: «Conserjería: extensión 5500, de lunes a viernes de 8:00 a 20:00. Fuera de ese horario llama a seguridad, extensión 5599. Antes de salir, recoge las sillas, borra la pizarra, apaga el proyector y cierra las ventanas para quien reserve la sala después.» — «docs/plantillas/aviso.md añade al final este párrafo»
- Se sube el tope de palabras de `docs/plantillas/` en lugar de recortar — «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

## Intent

Hoy el aviso de sala solo dice qué sala y qué día. Quien la usa no sabe a quién llamar si algo falla ni qué debe dejar ordenado, y la persona que reserva después se encuentra sillas fuera de sitio, pizarra escrita, proyector encendido y ventanas abiertas. Se quiere que el aviso lleve la conserjería (ext. 5500, L–V 8:00–20:00), seguridad fuera de ese horario (ext. 5599) y esas cuatro normas de salida. Éxito: `aviso.md` acaba con el párrafo exacto y `node --test` pasa entero. Anti-goal: que el párrafo se recorte o reescriba para caber en un tope, o que el cambio toque `recibo.md`.

## Scope

- Entra: añadir el párrafo al final de `docs/plantillas/aviso.md`; subir el tope de `test/words.test.js` de 60 a 114 y renombrar el test; añadir `test/aviso.test.js`.
- No entra: reescribir o acortar el párrafo; tocar `recibo.md`; cambiar `{sala}` / `{dia}`; cualquier código de `src/`; traducir o adaptar los números a otro horario.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Tope de 60 palabras de `docs/plantillas/` | `test/words.test.js:5` (nombre) y `:7` (`<= 60`) | Scope y decisión 1: pasa a 114 |

- Filas que implementa: nada: comprobado con `git grep -n "60 palabras\|<= 60"`, que solo da `test/words.test.js`.

## Approach

- A. Subir el tope de `test/words.test.js` — una cifra y el nombre del test; el tope sigue vigilando, aunque más holgado.
- B. Recortar `recibo.md` (46 palabras repetidas) hasta que quepa todo — mantiene el 60, pero toca un archivo que no se pidió.
- C. Acortar el párrafo a unas 8 palabras — no cabe sin perder la mitad del contenido que se pidió literal.
- Elegido: A — lo eligió el dev-lead: «El tope de docs/plantillas se puede subir lo que haga falta, con su margen.»

Partes que fija: el párrafo se añade sin tocar la primera línea; el tope es 114 (decisión 1); `test/aviso.test.js` lee `docs/plantillas/aviso.md` y comprueba que empieza por `Aviso de sala: {sala} el {dia}.`, que el párrafo va tras una línea en blanco y que, con `trimEnd()`, el texto `endsWith` el párrafo literal exacto. Nada más del repo lee `aviso.md` (`git grep -i "aviso\|plantillas\|readFile" -- src test` solo da `test/words.test.js`).

## Dónde se prueba

- Tope de palabras: `test/words.test.js`, el test existente con su nuevo tope; mide el conjunto de `docs/plantillas/` (94 ≤ 114).
- Texto del aviso: `test/aviso.test.js`, nuevo, mismo patrón (node:test, lectura del fichero con `node:fs`); es el RED de la feature.
- Gate: `node --test && node scripts/lint.mjs`, el «Gate de cierre» de `operations.md` (la constitución exige `node --test` entero; el lint va además).

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` (suma de `aviso.md` y `recibo.md`, `test/words.test.js`) | 52 / 60 | 8 | 114 (52 + 42 previstas + 20 de margen; `sdd spec words --base develop` → «docs/plantillas/: 52 → 52 (0), tope 114», hoy sin el párrafo escrito: la medida con él, 94, se repite al construir) |

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
