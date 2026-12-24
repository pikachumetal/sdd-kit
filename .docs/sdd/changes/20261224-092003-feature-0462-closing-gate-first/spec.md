---
id: 20261224-092003-feature-0462-closing-gate-first
feature: 0462
title: La gate de cierre sale la primera, medido con el orden del proyecto
mode: full
status: approved
created: 2026-12-24
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-24
---

# Spec — La gate de cierre sale la primera, medido con el orden del proyecto

🦆 El kit no cambia: ya lanza la gate antes que la revisión final. Lo probamos con seis agentes que llegaban a la validación con `develop` por delante y su servidor ocupando el puerto, y los seis pararon su servidor y lanzaron primero la gate. En document-manager falló en cuatro features: en la 1137 y la 1311 el agente dejó la gate para el cierre, como pide una regla de ese repo, y validaste sin ella; en la 1317 despachó la revisión mientras pasaba los tests de la feature, y en la 1267 arrancó el entorno sin haberla lanzado. Aquí se quedan los dos escenarios, para relanzarlos cuando se edite ese paso del kit, y el arreglo se hace en document-manager.

Validación: agente — solo cambia tests y documentos, y lo que hay que ver ya lo midieron los sujetos.

## Capacidades

Ninguna, porque son tests y documentos: `sdd-validate` ya se comporta como dice `validation`.

## ✋ Decisiones que he tomado yo — valida estas

```text
Review de spec propuesta: un revisor con los siete puntos — señales: ninguna · tamaño: ~40 líneas por escribir en 3 ficheros (el molde y los escenarios ya están escritos y medidos)
- Siete puntos (sonnet): si «Capacidades: ninguna» casa con lo que `validation` exige hoy, y si GO1 y GO2 pueden pasar sin la conducta que miden
- Mínimo razonable: ninguno por debajo — deja sin cubrir que una fila de la rúbrica dé verde en vacío
```

1. La adenda en la research de la 0443 — su §3.5 dice que el agente lee «una vez» como «al final», y la regla del proyecto lo explica mejor; quien la lea debe saberlo.
2. Los dos escenarios entran en la batería con n = 2, como casi todos los suyos, aunque se midieron con 3. Cada relanzamiento cuesta unos 8 $ y se hace al editar «Order» de `sdd-validate`, «After the last task» de `sdd-implement` o «Final Review» de sus dos métodos, y antes de una release.
3. Sin GREEN: no hay texto nuevo que medir (Art. I, «si el baseline no exhibe el fallo, no se escribe»).
4. Nada se retira: la feature no añade texto a ninguna skill.
5. No pruebo la regla de los tests de feature en el molde — costaba ~6 $ y el arreglo de document-manager sería el mismo. Los cuatro transcripts dan tres motivos: gate dejada para el cierre (1137 y 1311), tests de feature por medio (1317) y gate no lanzada aunque todo estaba listo (1267). Riesgo: los cuatro hilos eran Opus y los sujetos, Sonnet. Es un desvío del Art. I («cada fallo de campo pasa a escenario»): en tres de los cuatro casos el fallo sale de una regla de document-manager, no del kit; el hilo de la 1267 no dio motivo.
6. La validación la hace el agente — no hay nada que una persona pueda ver que los sujetos no hayan medido.
- Review: 17 hallazgos, 16 aceptados → review.md
- Política de modelos: revisores de la spec, los que diga `sdd-spec-review` · ejes de la revisión final: Spec opus+high, Código sonnet+high, Arquitectura no · ningún otro despacho · en paralelo hasta 3

### Decisiones tomadas con el dev-lead

- Medir antes de tocar nada, con la regla del proyecto y sin ella — «1» (opción «Sí (recomendado): nos dice dónde está el fallo antes de cambiar nada»)
- Cerrar sin tocar la skill, con los escenarios y la evidencia, y dar el prompt para document-manager — «1» (opción «Sin tocar la skill (recomendado)»)

## Intent

En 4 de 19 features de document-manager la gate de cierre salió con la revisión final ya terminada, y en tres costó unos 30 minutos de espera. La fila suponía que el agente no seguía el orden de `sdd-validate`. El RED no lo reproduce: 6 de 6 lo siguen. Los transcripts de los cuatro casos enseñan que el orden se pierde alrededor de las reglas del proyecto: la 1137 y la 1311 dejan la gate para el cierre, sobre `dev` integrado; la 1317 despacha la revisión mientras pasa los tests de feature; la 1267 lo tiene todo listo y arranca el entorno para el guion sin haberla lanzado. Éxito: la causa vista queda escrita donde se busca, la batería puede volver a medir el orden y el dev-lead tiene el prompt para arreglarlo en document-manager. Fracaso: añadir texto a la skill para un fallo que no es suyo.

## Scope

- Entra: los escenarios `go1` y `go2` de `tests/batteries/sdd-validate/battery.md`, con sus filas GO1 a GO5 y su molde en `tests/batteries/sdd-archive/`: `fixtures/gate-order/` y dos moldes nuevos en `subject.mjs`, que comparten las dos baterías; los moldes que ya había no cambian. `battery.md` dice qué ediciones los relanzan.
- Entra: la evidencia, `tests/sdd-validate-0462-red.md` y `red/out/` de esta carpeta.
- Entra: una adenda fechada en la research de la 0443, §3.5, que dice qué se vio en cada una de las cuatro.
- Entra: el prompt de arranque para document-manager, en el chat y copiado en el walkthrough, y la fila 0462 de `ROADMAP.md` en el cierre.
- Entra: en la fila 0463 de `ROADMAP.md`, contar en cuántas features la gate sale antes que la revisión y cuántas validan sin ella.
- No entra: `skills/`, porque el RED sale limpio.
- No entra: el cambio en document-manager, ni un escenario que cubra su regla de los tests de feature, ni una tanda con Opus.
- No entra: volver a medir el cierre (0463).

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada | — | la feature solo añade |

- Filas que implementa: 0462 → `ROADMAP.md` y la research de la 0443, que gana la adenda

## Approach

- Escribir en `sdd-validate` qué motivos no valen — añade texto para una conducta que los seis sujetos ya tienen.
- Un tercer brazo con la regla de los tests de feature — ~6 $ para confirmar una causa cuyo arreglo no cambia.
- Elegido: cerrar sin tocar la skill — lo eligió el dev-lead: «1».

## Dónde se prueba

- Orden gate y revisión: `go1` y `go2`, con las filas GO1 a GO3 leídas a mano en `tools.txt` y `texts.txt`, GO4 en seco y GO5 por máquina sobre las salidas guardadas, como indicio: decide GO1.
- La batería se lee bien: `node tests/headless/battery.mjs plan`, y los tests de `cli/test/kit/headless/`.
- Los moldes que ya había: `vf1` y `vf2` en seco, sin coste.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Previsión de coste

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED, ya gastado | `SCENARIOS="go1 go2"`: 6 sujetos | 11.81 |
| GREEN, REFACTOR y controles | 0 sujetos: ninguna skill cambia | 0 |
| Suma | 6 sujetos | 11.81 |

## Enmiendas

- 2026-12-24 — decisión 5, Intent y adenda: la causa sale de los cuatro transcripts, no solo del de la 1317 — los otros tres estaban en otra carpeta de sesiones, donde no se había mirado — Task 2 — aprobada: «1» (opción «Corregir la causa y cerrar (recomendado)»)
- 2026-12-24 — Scope: la fila 0463 cuenta también si la gate sale la primera — los sujetos eran Sonnet y los hilos de campo, Opus: lo mide el uso real — Task 2 — aprobada: «1» (la misma opción)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-24 | aprobada (opción «Apruebo») |
