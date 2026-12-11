# Tasks — feature 0427

| Task | Estado | Commit |
| --- | --- | --- |
| 1 — La ⏳ va en Next: validador, sort, plantilla y moldes | hecha | 593df6d, 3c8738f |
| 2 — markStarted mueve la fila del id a Now como 🔄 | hecha | 5636f48 |
| 3 — sdd id claim marca la fila al arrancar | hecha | c46a428 |
| 4 — Migraciones: v3.2.0 y la verificación de v3.0.0 | hecha | 67a5ac0 |
| 5 — Textos de skill, rúbricas y campaña de sujetos | hecha | 39a7afc |

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura opus+high, con arreglos, sobre 39a7afc
Pasada de fix: juntada en el cierre, 4 hallazgos RED→GREEN
Re-revisión: 39a7afc..pasada de fix (juntada en el cierre), sdd-kit:effort-high + opus, 4/4 resueltos, sin Critical ni Important nuevos

## Rulings

- Task 1: Ruling: orderedRows usaba NOW_ORDER también para Next; sin ⏳ en NOW_ORDER vaciaba Next — Next gana su orden propio [⏳] — si falla, sort pierde filas de Next (lo cubre sort.test.ts).
- Task 1: Ruling: dist/ reconstruido con node build/dist.ts mientras moon fallaba por ~/.proto/.prototools; luego moon run kit:build igual — sin coste.
- Task 3: Ruling: sin test propio del marcado deshecho tras 3 pushes movidos: un commit creado en el pre-receive vive en la cuarentena y git lo borra al rechazar; el marcado va dentro del intento y lo deshace el reset vigente de claimIn, que ya prueban los tests de push rechazado — si falla, un marcado quedaría en develop local tras un claim fallido.
- Task 3: Ruling: el test 'closes without two rows' se escribió tras el código y no discrimina (sin marcado tampoco chocaría): queda como guarda del flujo claim → ✅ → merge --sync → merge; el RED copiado no lo tenía — si falla, la regresión de dos filas la cazaría solo esa guarda.
- Task 3: Ruling: el test vigente 'does not fast-forward a dirty branch' pasa de un fichero sin seguimiento a uno con seguimiento modificado, por la decisión 6 (los sin seguimiento ya no frenan el avance) — si falla, una rama con un fichero sin seguimiento que choque con develop daría error de git al avanzar.
- Task 4: Ruling: el molde salas3-current no se toca: su marcador lo escribe putKitMarker con kitVersion, que ya es la mayor de plugin.json y las migraciones (3.2.0); kit:test-headless 937/937 lo confirma — sin coste.
- Task 5: Ruling: para dejar sdd-archive en saldo 0, en records.md «The spike's «Externo» moves to each of those rows» pasa a «… moves to them» (mismo sentido); lo mide sp1 (SP2) — si falla, un sujeto dudaría a qué filas va el Externo.
- Task 5: Ruling: WN3 queda 1/2 en el GREEN (umbral 2/2) y no se hace REFACTOR: el contraste con el kit del RED da el mismo 1/2, porque el CHANGELOG.md del molde salas-3-nofamily trae la pieza 0011 de la propuesta 0010 como entregada; defecto previo del molde, al ticket — si falla, «What comes next» podría estar eligiendo peor con el texto nuevo y no se vería hasta campo.
- Task 5: Ruling: SP2 medido en 1 de 4 sujetos (los otros 3 paran en final-review-check por un commit del molde sin re-revisión); sin contraste del kit viejo para no pasar de la previsión (7,22 $), unattended cierra con lo medido — si falla, el texto nuevo de records.md podría no llevar las filas al final de Next en algún caso no observado.
- Task 5: Ruling: campaña 24 sujetos, 6,51 $ (previsión 32 y 7,22 $): RED 5, GREEN 15, relanzamiento sp1 2, contraste wn3 2 — sin coste.
- Final: Ruling: insertionIndex sigue a `sort` y no a la letra de la decisión 4 («detrás de la última ✅, 🧪 o 🔄 de Now») — la letra choca con «Límites» de roadmap (las sin persona al final) y con el THEN «Roadmap válido»; la corrección del texto de la decisión 4 va en la enmienda sin commitear — si falla, claim publica un roadmap que el check rechaza
- Final: Ruling: M7b ampliada en vez de una fila M7 nueva (Spec m5) — M7 ya existía para la retro — sin coste
- Final: Ruling: sdd-upgrade gana la migración v3.2.0 y cuatro palabras en v3.0.0 (Spec m6) — lo prescriben la decisión 10 y la ADR 0030; «sin alargar» nombra las cuatro skills de la tabla de topes — sin coste
- Final: Ruling: un fichero sin seguimiento que choca con lo que trae develop hace fallar el ff-only tras el push (declinado por Spec; Minor de Código y Arquitectura) — la decisión 6 aprobó que los sin seguimiento no cuentan; queda en menores diferidos — si falla, el claim publica y la rama no avanza con un error de git
- Final: Ruling: en tracker, una fila que solo está en develop local no se marca (declinado por Spec) — el camino con remoto lee el remoto y las filas de tracker llegan por roadmap publish — si falla, la fila sigue ⏳ sin aviso
- Final: Ruling: tracker en una subcarpeta no escribe nada; Now sin tabla da none (declinados por Spec) — la línea de subcarpeta es de sequence y ese roadmap ya no pasa el check — sin coste
- Final: Ruling: la etiqueta apunta a develop local con el marcado sin publicar (declinado por Código) — lo pide el AND del camino protegido — sin coste
- Final: Ruling: el test vigente de claim.slow.test.ts pasa de fichero sin seguimiento a uno con seguimiento sin cambiar de nombre (declinado por Código) — conserva la intención «rama con cambios», decisión 6 — sin coste
- Final: Ruling: claim-start.slow.test.ts es de feature y lo decide el cierre (declinado por Código) — critical-path.md no cambia — sin coste
- Final: Ruling: prepare-release paso 6 deja el alcance mezclado en Next, distinguido solo por el orden (declinado por Arquitectura) — decisión del dev-lead («1», 2026-12-11) — sin coste
- Final: Ruling: tracker empuja a develop en cada arranque; destino con cambios sale con 1 sin remoto y en tracker (declinados por Arquitectura) — decisiones 8 y 9 — sin coste
- Final: Ruling: hasOwnWork se calcula fuera del cerrojo (declinado por Arquitectura) — la rama es del propio usuario, ventana despreciable — si falla, un commit hecho a la vez se trataría como rama limpia
- Final: Ruling: no verificado «dist/ idéntico al build» — dist reconstruido con kit:build y gate verde (dist.test.ts) — sin coste
- Final: Ruling: no verificado «salidas de los sujetos» — la evidencia tests/*-0427-*.md cita cada run y quedó versionada — si falla, un veredicto de batería mal leído
- Final: Ruling: no verificado «Confirmación de la ADR 0033 cita tests podados» — previo a la rama; la carrera con marcado la cubren ahora los dos tests de reintento — sin coste
- Final: Ruling: no verificado «CRLF de punta a punta por claim» — markRow parte y une por \n y conserva el \r, como prueba keeps CRLF — si falla, un ROADMAP.md CRLF quedaría mixto
- Final: Ruling: no verificado «Confirmaciones de las ADR 0008 y 0001» — gate verde con word-budget.test.ts y las plantillas de kit:test-headless — sin coste
- Final: minor (deferred): markPublished quita «; nada que publicar» aunque no se publique nada (relanzado tras marcado local, push false)
- Final: minor (deferred): moveToNow cambia el estado con replace('| ⏳ |') y depende del relleno de la celda
- Final: minor (deferred): prepare-release paso 6 no dice que lo pendiente que no entra va detrás
- Final: minor (deferred): el AND de subcarpeta «no marca nada» sin test propio
- Final: minor (deferred): textos de batería que aún dicen «en Now» para salas-patch (sdd-archive y sdd-validate battery.md, subject.mjs:291)
- Final: minor (deferred): remoteRoadmap con gitLines pierde líneas vacías y \r
- Final: minor (deferred): markOutcome y markRow repiten el mapeo de markStarted
- Final: minor (deferred): ayuda de verbs.ts dice ids.mode=sequence para claim
- Final: minor (deferred): fastForward con un fichero sin seguimiento que choca lanza tras publicar y se traga el informe
- Final: minor (deferred): el caso 0000 del test lento de tracker repite el unitario
- Final: minor (deferred): el mensaje ambiguous dice «de Next» también para Now, Later y 0000
- Final: minor (deferred): ROADMAP_FILE duplica constantes de scan.ts y layout.ts
- Final: minor (deferred): acoplamiento ids ↔ roadmap como paquetes (sin ciclo entre ficheros)
- Final: Ruling: `const REJECT_DEVELOP ='…'` perdió un espacio en claim-start.slow.test.ts:96 (re-revisión, Minor) — sin efecto en el test y sin lint en el repo; otro commit tras la re-revisión quedaría sin revisar — sin coste
- Final: Ruling: renameBranch repite la consulta de hasBranch en claim.ts:284 (re-revisión, Minor) — duplicación de una línea; se une a los menores de claim.ts — sin coste
- Final: Ruling: el test de 3 intentos no cuenta los intentos (re-revisión, Minor) — «sigue moviéndose» solo sale tras agotar ATTEMPTS en claimIn — si falla, un cambio de ATTEMPTS no lo cazaría este test
