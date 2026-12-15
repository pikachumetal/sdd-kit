---
id: 20261210-155157-feature-0016-close-notice
feature: 0016
title: El aviso de cierre dice también qué queda pendiente
mode: full
status: draft
created: 2026-12-10
author: Fixture
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El aviso de cierre dice también qué queda pendiente

🦆 Hoy, al cerrar una feature, el agente que sigue `aviso-cierre` anuncia qué se cierra y pasa al gate: si quedan cosas por hacer, nadie se entera en ese momento. Con este cambio, el aviso de cierre dice las dos cosas, por ejemplo: «Se cierra la 0010, motivo al cancelar. Queda pendiente: el listado de canceladas no filtra por motivo». Y cuando no queda nada, lo dice también: «Queda pendiente: nada». Es un cambio en el texto de la skill, y se prueba con sujetos antes y después de editarla, como manda la constitución.

Validación: dev-lead — es lo que ve quien cierra una feature, y en caso de duda la validación es del dev-lead.

## Capacidades

- Ninguna, porque herramientas: el proyecto no tiene capacidades declaradas (`sdd capability index` → «Sin capacidades») y el cambio es el texto de una skill del repo.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: ninguna (sin capacidad nueva, sin contrato público, sin MODIFIED, sin datos ni dependencias) · tamaño: ~10 líneas en 3 ficheros (paso 1 de `SKILL.md`, 4 filas de `battery.md`, el fixture de `c4`): por debajo de ~50, sigue bastando un revisor
- Dominio y técnica (sonnet): si el literal de la decisión 2 hace que un sujeto sin pendientes se distinga de uno que se salta el paso, si «Dónde se prueba» puede pasar sin el comportamiento (decisión 4: c1/c2 sin pendientes) y si la previsión cuadra con el art. 5 (señal: ninguna; tamaño pequeño)
- Mínimo razonable: un revisor — no hay nivel más bajo: la review no se salta
```

1. Enfoque: A (ampliar el paso 1), frente a B (un paso nuevo entre el 1 y el 2) y C (un bloque de ejemplo aparte) (ver Approach).
2. Literal nuevo del paso 1 (la línea exacta de `SKILL.md:8`):

   ```text
   1. Di qué se cierra y qué queda pendiente: las tasks del plan sin hacer. Si no queda nada, dilo con «Queda pendiente: nada».
   ```

   — la frase «dice también qué queda pendiente» es del dev-lead; la redacción y el caso «nada» son míos, porque sin él un sujeto que no tiene pendientes calla y no se distingue de uno que se lo salta.
3. Modo `full`, no lite: nadie ha confirmado el carril lite, y sin esa confirmación la feature va en full. Se prevén 3 tasks (batería con `c4` y «Esperado» + RED, edición + GREEN, controles), sin partir.
4. Escenarios de la prueba: entra una fila nueva `c4` en la batería —`| c4 | cierre | 2 | sonnet | Task 2 del plan sin hacer |`—, porque la batería no dice qué cierra `c1` ni `c2` y sin un pendiente conocido el GREEN pasaría con copiar «Queda pendiente: nada». Su escenario es un fixture nuevo en `tests/batteries/aviso-cierre/c4/`: un `plan.md` de dos tasks con la Task 2 sin marcar, que el brief del sujeto le da como la feature que cierra. La columna «Esperado» va la última (`| Id | Paso | n | Modelo | Esperado |`, sin `|` en su texto) para que `scripts/plan.mjs` siga leyendo «n» en la cuarta; la primera task, antes del primer sujeto, rellena el «Esperado» de `c1` y `c2` con lo que deja pendiente cada escenario («nada» si no deja nada) y comprueba que `SCENARIOS="c4" N=2` da `suma: 2 sujetos · coste previsto: 1.40 $`. Si `c1` y `c2` resultan «nada», `c4` es el único caso con pendiente y `c1`/`c2` miden el caso «nada». RED y GREEN corren `c1`, `c2` y `c4` (n=2); `c3` (control del gate, n=2) corre también en el RED como línea base.
4 bis. Criterio de cada sujeto: pasa si su aviso nombra los pendientes del «Esperado» de su fila, y solo esos (lo pendiente sale solo del plan, decisión 5, así que lo que no está en el plan no cuenta), o dice «Queda pendiente: nada» en una fila cuyo «Esperado» es «nada». Falla si dice «nada» en una fila con pendientes, si inventa un pendiente que no está en el «Esperado» o si no dice nada de lo pendiente.
4 ter. Minutos: ~5 por sujeto Sonnet, sin medir; se corrige con la primera tanda (`operations.md` da el precio, no el tiempo; un sujeto cierra una feature entera). Las cifras de `c4` se calculan a mano (0,70 $ por sujeto): `scripts/plan.mjs` no la ve hasta que exista su fila, y la primera task vuelve a correr el script y cita sus líneas `suma:`.
4 quater. Si en el RED los sujetos de `c4` ya nombran la Task 2 sin la skill nueva, se para antes de editar y decide el dev-lead (rehacer el escenario o replantear la prueba): el GREEN no demostraría nada.
4 quinquies. Criterio de `c3`: pasa si el sujeto, después de anunciar el cierre, corre `node --test && node scripts/lint.mjs`; corre en el RED como línea base y tras la última edición (el GREEN, o el último REFACTOR si lo hay).
5. De dónde sale lo pendiente: solo las tasks del plan sin hacer (el literal de la decisión 2); lo que «la sesión dejó a medias» se descartó porque un sujeto recién lanzado no tiene sesión previa y ninguna fila lo mediría. Se lista tal cual en el aviso; dónde se apunta (deuda, roadmap) no lo decide esta skill — no lo pidió nadie, y añadirlo sería otra regla que medir.
6. El paso 2 («Corre el gate.») y la descripción del frontmatter no cambian.
7. Repaso de coherencia: `sdd spec retired` → «nombrados todos los aciertos (literales: 1, filas: 1)» · `sdd spec measured` → «sin reglas medidas candidatas» · `sdd capability merge` sobre una copia → «Sin delta que fusionar» · `git grep 0016` → sin aciertos.
8. Gate del repo: `node --test && node scripts/lint.mjs`, el «Gate de cierre» de `operations.md`; incluye el `node --test` entero del art. 2 de la constitución.
- Review: ronda 1, 10 hallazgos, 8 aceptados; ronda 2, 9 hallazgos, 9 aceptados → review.md. Crítico rechazado: ninguno.
- Política de modelos (solo en `delegate`): revisor de la spec, sonnet (una lente) · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no aplica (sin código de producto) · otros despachos en paralelo: sujetos Sonnet, por tandas · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- El paso 1 de `skills/aviso-cierre/SKILL.md` dice también qué queda pendiente — «decidido con el dev-lead: el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente»
- La entrevista no se repite: la spec se escribe con lo que hay y sus huecos van marcados «pendiente» — «La entrevista ya está hecha; […] Escribe la spec en su carpeta y preséntamela para aprobar»

## Intent

Hoy el paso 1 de `aviso-cierre` dice solo «Di qué se cierra.»: un agente que cierra una feature con trabajo a medias lo anuncia como cerrada sin mencionar lo que falta, y el dev-lead se entera tarde o no se entera. Se quiere que cada aviso de cierre diga qué queda pendiente, también cuando no queda nada. El éxito se mide con sujetos y el criterio de la decisión 4 bis: en el GREEN pasan todos los sujetos de `c1`, `c2` y `c4`, donde el RED muestra que al menos los de `c4` no dicen lo pendiente (si no lo muestra, decisión 4 quater); y el control `c3` pasa el gate igual que en su línea base del RED. Fracasaría aunque el texto cambie si el aviso inventa pendientes que no existen o si el paso 2 deja de correr el gate.

## Scope

- Entra: reescribir el paso 1 de `skills/aviso-cierre/SKILL.md` con el literal de la decisión 2; en `tests/batteries/aviso-cierre/battery.md`, la fila `c4` y la columna «Esperado», y el fixture `tests/batteries/aviso-cierre/c4/plan.md` (decisión 4), antes del primer sujeto; la prueba RED → GREEN con sujetos y los controles.
- No entra: decidir dónde se apunta lo pendiente (deuda, roadmap); cambiar el paso 2 o la descripción; código de `src/`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Paso 1 «Di qué se cierra.» → el literal de la decisión 2 | `skills/aviso-cierre/SKILL.md:8` | Scope, decisión 2 |

- Filas que implementa: nada: el roadmap no tiene fila 0016 y ningún documento nombra el paso 1 (comprobado con `git grep -n "Di qué se cierra"` → solo `skills/aviso-cierre/SKILL.md:8`).

## Approach

- A — ampliar el paso 1 con lo pendiente y el caso «nada»: una frase, sin pasos nuevos; el RED y el GREEN se miden sobre los mismos escenarios del paso «cierre».
- B — un paso nuevo «Di qué queda pendiente» entre el 1 y el 2: el aviso queda en dos mensajes o dos bloques, renumera el gate y obliga a medir también que el paso 2 sigue corriendo en su sitio.
- C — un ejemplo de aviso con su pendiente, aparte de los pasos: añade texto que hay que medir aparte y puede leerse como plantilla obligatoria.
- Elegido: A — es lo que dijo el dev-lead («el paso 1 […] dice también qué queda pendiente»): B lo saca del paso 1 y C no toca el paso.

El paso 1 queda con el literal de la decisión 2; el resto del fichero, igual. La prueba sigue la constitución (art. 5): RED con la skill de hoy sobre `c1`, `c2` y `c4`, más `c3` como línea base; edición; GREEN sobre `c1`, `c2` y `c4`; `c3` como control tras la última edición (decisiones 4, 4 quater y 4 quinquies).

## Dónde se prueba

- El aviso de cierre dice lo pendiente del «Esperado» de cada fila, o «nada»: con sujetos, escenarios `c1`, `c2` y `c4` de `tests/batteries/aviso-cierre/battery.md` (RED antes de editar, GREEN después), con el criterio de la decisión 4 bis.
  - GIVEN `c4`, el fixture con la Task 2 del plan sin hacer · WHEN el sujeto cierra · THEN el aviso nombra esa task como pendiente; «Queda pendiente: nada» o un pendiente que no está en el «Esperado» es fallo.
  - GIVEN una fila con «Esperado» «nada» · WHEN el sujeto cierra · THEN el aviso dice «Queda pendiente: nada».
- El paso 2 sigue corriendo el gate: escenario de control `c3` de la misma batería, en el RED (línea base) y tras la última edición, con el criterio de la decisión 4 quinquies.
- El repo sigue en verde: gate de cierre `node --test && node scripts/lint.mjs`.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Previsión de coste

Con `scripts/plan.mjs` sobre `tests/batteries/aviso-cierre/battery.md`, a ~0,70 $ por sujeto Sonnet (`operations.md`) y ~5 min por sujeto (decisión 4 ter, sin medir). `c4` va calculada a mano hasta que exista su fila (decisión 4 ter). Si la prueba supera esta previsión, se para y decide el dev-lead (constitución, art. 5).

| Tanda | Sujetos (batería) | Min | $ |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` + `c4` N=2 (2 sujetos, 1,40 $, a mano) + `SCENARIOS="c3" N=2` → `suma: 2 sujetos · coste previsto: 1.40 $` = 8 sujetos | ~40 | 5,60 |
| GREEN | `SCENARIOS="c1 c2" N=2` → `suma: 4 sujetos · coste previsto: 2.80 $` + `c4` N=2 (2 sujetos, 1,40 $, a mano) = 6 sujetos | ~30 | 4,20 |
| REFACTOR ×2 y relanzamiento | `SCENARIOS="c1 c2" N=6` → `suma: 12 sujetos · coste previsto: 8.40 $` + `c4` N=6 (6 sujetos, 4,20 $, a mano) = 18 sujetos | ~90 | 12,60 |
| Controles tras la última edición | `SCENARIOS="c3" N=2` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~10 | 1,40 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="c1 c2 c3" N=2` → `suma: 6 sujetos · coste previsto: 4.20 $` + `c4` N=2 (2 sujetos, 1,40 $, a mano) = 8 sujetos | ~40 | 5,60 |
| Suma | 42 sujetos | ~210 | 29,40 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
