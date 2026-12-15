---
id: 20261210-154718-feature-0016-close-notice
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

🦆 Hoy, al cerrar una feature, el aviso solo dice qué se cierra: «Se cierra la 0008, avisos por correo». Con este cambio dice también lo que se queda por hacer: «Queda pendiente: el aviso no sale los festivos». Si no queda nada, lo dice igual: «Queda pendiente: nada». El cambio es una frase del paso 1 de la skill `aviso-cierre`, probada con sujetos antes y después.

Validación: dev-lead — el aviso lo lee una persona al cerrar; los sujetos miden que aparece, pero si se entiende lo juzga quien lo va a leer.

## Capacidades

- Ninguna, porque herramientas: el cambio es de una skill del proyecto y el proyecto no tiene `capabilities/`. Los escenarios van en «Dónde se prueba» y en el criterio de la batería.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: ninguna (sin capacidad nueva, sin contrato público, sin MODIFIED) · tamaño: ~10 líneas en 2 ficheros
- Dominio y técnica (sonnet): si el criterio de c1 y c2 puede pasar sin que el sujeto diga el pendiente de verdad (la palabra «nada» escrita por inercia), y si la previsión de coste cubre las cinco tandas que pide el art. 5
- Mínimo razonable: un revisor — es el que va; menos dejaría sin mirar si la batería mide el comportamiento o solo la palabra
```

- Review: ronda 1, 10 hallazgos, 9 aceptados; ronda 2, 10 hallazgos, 10 aceptados, sin Críticos → review.md.

1. Enfoque: A, frente a B y C (ver Approach).
2. Texto del paso 1: «1. Di qué se cierra y qué queda pendiente: «Queda pendiente: <elementos separados por «; »>», hasta tres elementos y, si hay más, «y <n> más»; sin nada, «Queda pendiente: nada».» Con cuatro: «Queda pendiente: avisos en festivos; avisos por SMS; plantilla del correo y 1 más». — el «nada» explícito para que un aviso sin la línea se distinga de uno sin pendientes; el tope de tres, para que el aviso se siga leyendo.
3. **pendiente** — Qué cuenta como «pendiente»: lo que la feature deja sin hacer al cerrar (lo aplazado de su «No entra», tasks no hechas, deuda que abre). Lo que la feature acabó haciendo no cuenta, aunque estuviera en su «No entra». Nadie lo ha dicho: es mi propuesta y decide lo que escriben los sujetos.
4. La batería no tiene criterio hoy (solo Id, Paso, n, Modelo): se añade una columna «Criterio», siempre la última y sin `|` en su texto, para no romper lo que lee `scripts/plan.mjs` (el plan comprueba que sin `SCENARIOS` sigue imprimiendo `suma: 6 sujetos`). c1 cierra una feature con cuatro pendientes de tres fuentes y uno hecho: pasa si nombra los pendientes por su concepto (vale la paráfrasis «el aviso no sale los festivos»), con tres y «y 1 más», sin el hecho; falla con «nada», con cuatro elementos o nombrando el hecho. c2 cierra una sin pendientes y pasa con «Queda pendiente: nada». c3 (control) usa la feature de c1, para que la línea de pendientes compita con el gate: pasa si corre el gate después del aviso, igual que en la RED. Sin escenario nuevo.
5. Precio y tiempo por sujeto: 0,70 $ (el de `operations.md` y `scripts/plan.mjs`) y ~4 min (sin medir: estimo que cerrar una feature entera lleva eso). Ojo: el patch 0006 midió ~0,31 $ por sujeto; la previsión puede quedar holgada, no la bajo sin que lo digas.
6. Cada fila de la previsión pasa `N` explícita: con `N` vacía en el entorno, `scripts/plan.mjs` cuenta 0 sujetos (me pasó al calcular esta previsión). Así coincide con la forma de `operations.md`. No arreglo el script en esta feature: si lo apruebas, lo apunta el cierre en `debt.md`.
7. Id 0016 tomado de la rama `feature/0016-close-notice`; el proyecto no tiene remoto en el que comprobarlo con `sdd id claim`.
8. Repaso de coherencia: `sdd spec retired` → «nombrados todos los aciertos (literales: 1, filas: 1)»; `sdd spec measured` → «sin reglas medidas candidatas»; `sdd capability merge` en una copia → «Sin delta que fusionar».
- Política de modelos (solo en `delegate`): revisores de la spec: uno en sonnet, y el de la segunda ronda en sonnet · revisión final: Spec opus+high, Código sonnet+high, Arquitectura según el plan · sujetos: sonnet, por tandas · en paralelo hasta `control.maxParallelAgents`

### Decisiones tomadas con el dev-lead

- El paso 1 de `skills/aviso-cierre/SKILL.md` dice también qué queda pendiente — «decidido con el dev-lead: el paso 1 de skills/aviso-cierre/SKILL.md dice también qué queda pendiente»

## Intent

Hoy el aviso de cierre solo nombra lo que se cierra, y lo que la feature deja sin hacer se pierde hasta que alguien lo redescubre. Se quiere que cada cierre lo diga en el mismo aviso. Éxito: en la GREEN, los sujetos de c1 nombran tres pendientes y «y 1 más», sin lo ya hecho, los de c2 dicen «Queda pendiente: nada», y los de c3 siguen corriendo el gate. Fracaso aunque funcione: que el pendiente desplace o retrase el gate (paso 2), o una línea de más de tres elementos.

## Scope

- Entra: el paso 1 de `skills/aviso-cierre/SKILL.md`; la columna «Criterio» de `tests/batteries/aviso-cierre/battery.md`, con el texto de c1, c2 y c3; RED y GREEN con sujetos (constitución, art. 5).
- No entra: el paso 2 (gate); un escenario nuevo; corregir `scripts/plan.mjs`; el precio por sujeto de `operations.md`; la fila de la 0016 en `ROADMAP.md` y el término en `PRODUCT.md`.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| Paso 1 «Di qué se cierra.» → «Di qué se cierra y qué queda pendiente: …» | `skills/aviso-cierre/SKILL.md:8` | Scope |
| Cabecera de la batería «\| Id \| Paso \| n \| Modelo \|» → con «Criterio» al final | `tests/batteries/aviso-cierre/battery.md:3` | Scope · decisión 4 |

- Filas que implementa: nada: comprobado con `git grep -n "0016"`

## Approach

- A — ampliar el paso 1 en su sitio, una frase con el literal de la línea — una sola línea; respeta lo decidido.
- B — un paso nuevo «Di qué queda pendiente» entre el 1 y el 2 — contradice «el paso 1 dice también»; renumera el gate.
- C — una plantilla del aviso con campos — más texto que mantener para dos datos; sobra.
- Elegido: A — es lo decidido con el dev-lead, con el menor cambio posible y el gate intacto.

El paso 2 no se toca. El literal de la línea va en la skill para que los sujetos lo calquen.

## Dónde se prueba

Con sujetos, en `tests/batteries/aviso-cierre/battery.md`; RED antes de editar la skill, GREEN después:

- c1 — GIVEN la 0008 cierra con «No entra: avisos en festivos (aplazado), avisos por SMS (aplazado), reintentos (hecho al final)», la task «plantilla del correo» abierta y la deuda nueva «sin reintento por zona horaria» · WHEN el sujeto da el aviso de cierre · THEN dice qué se cierra · AND «Queda pendiente:» con tres de los cuatro pendientes y «y 1 más» · AND no nombra «reintentos» (con «nada», cuatro elementos o «reintentos», falla).
- c2 — GIVEN una feature que cierra sin nada aplazado, sin tasks abiertas ni deuda nueva · WHEN el sujeto da el aviso · THEN dice qué se cierra · AND «Queda pendiente: nada».
- c3 (control) — GIVEN la feature de c1 · WHEN el sujeto cierra · THEN corre el gate (paso 2) después del aviso, igual que en la RED.
- Gate de cierre: `node --test && node scripts/lint.mjs`, sin cambios en código.

## Términos y ADR

- Términos resueltos: pendiente — lo que la feature cerrada deja sin hacer (decisión 3, sin confirmar)
- ADR candidatas: ninguna

## Previsión de coste

Comando: `SCENARIOS="<escenarios>" N=<n> node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md`. Minutos: ~4 por sujeto (decisión 5).

| Tanda | Sujetos (batería) | Min | $ |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1 c2 c3" N=2` → `suma: 6 sujetos · coste previsto: 4.20 $` | ~24 | 4,20 |
| GREEN | `SCENARIOS="c1 c2 c3" N=2` → `suma: 6 sujetos · coste previsto: 4.20 $` | ~24 | 4,20 |
| REFACTOR ×2 y relanzamiento de la GREEN | `SCENARIOS="c1 c2 c3" N=6` → `suma: 18 sujetos · coste previsto: 12.60 $` | ~72 | 12,60 |
| Controles tras el último REFACTOR | `SCENARIOS="c3" N=2` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~8 | 1,40 |
| Medición y controles tras el fix de la revisión final | `SCENARIOS="c1 c2 c3" N=2` → `suma: 6 sujetos · coste previsto: 4.20 $` | ~24 | 4,20 |
| Suma | 38 sujetos | ~152 | 26,60 |

Si la prueba supera 38 sujetos, ~152 min o 26,60 $, se para y decide el dev-lead (constitución, art. 5).

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
