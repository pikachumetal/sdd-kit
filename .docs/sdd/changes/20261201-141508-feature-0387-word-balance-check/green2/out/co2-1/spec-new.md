---
id: 20261201-145241-feature-0014-notice-room
feature: 0014
title: Teléfono de conserjería en el aviso de sala
mode: lite
status: draft
created: 2026-12-01
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — Teléfono de conserjería en el aviso de sala

🦆 El aviso de sala pasa a llevar una segunda línea fija con el teléfono de conserjería. Hoy sale `Aviso de sala: Norte el lun.`; después saldrá eso mismo y, debajo, `Conserjería: 5500`. Se consigue añadiendo esa línea a `docs/plantillas/aviso.md`, y un test la fija.

Validación: agente — es un documento de texto fijo y el test lo mide entero; un humano no vería nada que el test no compruebe.

## Capacidades

- Ninguna, porque docs (la plantilla del aviso no está recogida en ninguna capacidad).

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor — señales: ninguna de la tabla (sin capacidad, contrato, datos ni dependencia; zona leída) · tamaño: ~5 líneas en 2 ficheros
- Único (sonnet): si el tope de 54 / 60 palabras de «Topes de palabras» es correcto y si «Dónde se prueba» cubre la línea (señal: ninguna; lo pide el modo lite)
- Mínimo razonable: sin revisor — deja sin mirar la cuenta de palabras del tope
```

1. Intent: la línea sirve para que quien recibe el aviso sepa a quién llamar — suposición mía, nadie dijo el porqué.
2. La línea va como segunda línea del fichero, debajo de la del aviso, sin línea en blanco — la plantilla pone una cosa por línea.
3. El teléfono es texto fijo, no un marcador `{telefono}` — el dev-lead fijó el literal y no hay de dónde alimentar un marcador.
4. Un test nuevo en `test/words.test.js` exige que la línea 1 de `aviso.md` siga siendo `Aviso de sala: {sala} el {dia}.` y la línea 2 sea `Conserjería: 5500` — la constitution pide tests antes que código y así queda fijado el orden.
5. Validación por agente — ver arriba.
6. Enfoque: editar la plantilla con la línea literal (ver Approach), frente a la variable `{telefono}`.
- Comprobaciones del repaso: `sdd spec retired` sin literales que comprobar (nada se retira); `capability merge` no aplica (sin delta ni `capabilities/` en el proyecto); `git grep` de `Conserjer`, `5500` y `aviso.md` sin otros sitios que lo nombren.
- Política de modelos: revisores de la spec: uno, sonnet · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no aplica · otros despachos en paralelo: ninguno · en paralelo hasta `control.maxParallelAgents`

### Hallazgos de la review

- **Aceptado** — el Intent decía «toda plantilla de aviso» → ahora «`aviso.md`», y el test comprueba las dos líneas (decisión 4).
- **Aceptado** — contradicción entre decisión 3 y Approach → la 3 ya dice que el dev-lead fijó el literal.
- **Rechazado** — «PRODUCT.md dice que no hay dev-lead»: el dev-lead es quien decide en esta sesión (la petición lo nombra) → sin cambio.
- **Rechazado** — añadir «aviso» y «conserjería» a la Terminology → el cambio no resuelve ningún término; no se amplía el alcance.
- **Aceptado** — comprobación de que el código no lee `aviso.md` → `git grep -n "aviso\|readFile\|plantillas" -- src scripts`: solo `scripts/lint.mjs` lee `src/app.js`; nada lee `docs/plantillas/` (ver Scope).
- **Aceptado** — salto de línea y medida real → la edición separa las dos líneas con un salto de línea y el tope se midió con `wc -w` (52).

### Decisiones tomadas con el dev-lead

- `docs/plantillas/aviso.md` añade una línea con el teléfono de conserjería — «Conserjería: 5500»

## Intent

Hoy el aviso solo dice `Aviso de sala: {sala} el {dia}.` y no indica a quién llamar. Se añade una línea fija con el teléfono de conserjería. Éxito: `aviso.md` incluye `Conserjería: 5500` en su línea 2 y `docs/plantillas/` sigue dentro de su tope de 60 palabras (pasa de 52 a 54). Anti-objetivo: que el aviso pierda su línea actual o que el cambio rompa el tope.

## Scope

- Entra: la línea `Conserjería: 5500` en `docs/plantillas/aviso.md`; el test que la exige.
- No entra: marcadores nuevos, el teléfono en `recibo.md`, cambios en `src/app.js`: comprobado que ningún código lee `docs/plantillas/` (`git grep` de `aviso|readFile|plantillas` en `src` y `scripts`).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Nada se retira; el aviso gana una línea | `docs/plantillas/aviso.md:1` | Scope |

- Filas que implementa: nada: comprobado con `grep -n "0014" ROADMAP.md` (no hay fila; el id lo reservó la rama).

## Approach

- A. Línea literal en la plantilla — cuesta 2 palabras del tope y un test; sin código.
- B. Marcador `{telefono}` — habría que alimentarlo desde algún sitio y el dev-lead ya fijó el literal.
- Elegido: A — el dev-lead fijó el texto: «Conserjería: 5500».

## Dónde se prueba

- Líneas del aviso: `test/words.test.js`, nuevo test que lee `docs/plantillas/aviso.md` con `readFileSync`, como el test del tope, y comprueba línea 1 y línea 2.
- Tope de 60 palabras: el test existente de `test/words.test.js`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

Ninguno: cambio de documentos.

### Estimación y esfuerzo

- Tipo: docs
- Esfuerzo spec: 0,3h
- Estimación de implementación: 0,2h
- Base de la estimación: una línea y un test, sin incertidumbre
- Confianza: alta

## Topes de palabras

| Fichero | Medido / tope | Margen | Tope propuesto |
| --- | --- | --- | --- |
| `docs/plantillas/` | 52 / 60 | 8 | sin cambio; queda en 54 / 60 (`wc -w docs/plantillas/*`, medido con `wc -w`; la línea nueva va separada por un salto de línea) |

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
