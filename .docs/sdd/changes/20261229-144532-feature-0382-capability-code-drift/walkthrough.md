---
id: 20261229-144532-feature-0382-capability-code-drift
feature: 0382
title: Walkthrough — El cierre ve lo que una capacidad describe y la rama quitó del código
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — El cierre ve lo que una capacidad describe y la rama quitó del código

## 1. Cambios realizados

- **La orden** (`0bafc4c6c`): `sdd capability drift` en `cli/src/capabilities/drift.ts`, con su verbo en `verbs.ts`. Lee lo que quitan los commits del rango y lo que está sin commitear, lo cruza con los nombres que citan las capacidades y lista los que hoy no están.
- **Los escenarios** (`eeae51dca`): `dr1` a `dr4` en la batería de `sdd-archive`, con el molde `agenda`, y su [RED](../../../../tests/sdd-archive-0382-red.md).
- **El paso del cierre** (`e74167eff`): «What the branch took out» en el paso 3 de `skills/sdd-archive/SKILL.md`, la fila del verbo en `sdd-templates` y su [GREEN](../../../../tests/sdd-archive-0382-green.md).
- **La pasada de la revisión final**, en el commit de cierre: siete fallos de la orden y tres de texto o de sitio.
- **Capacidades**: nace `capability-drift`; `cli` cambia dos requisitos.

## 2. Tiempo y coste: estimado vs real

- Tipo: infra/tooling
- Estimación de implementación (del plan): 3h
- Esfuerzo real: 2,08 h — reloj de la sesión 3,28 h desde 2026-12-29T14:16Z, sin 55 min de espera al dev-lead (11 esperas), sin 0,28 h de espera a procesos (3 esperas)
- Desviación: -0,92 h (-31%)
- Causa de la desviación (obligatoria si |desviación| > 30%): sin medir. De `Esperas y huecos`, 55 min fueron esperas al dev-lead y 17 min a procesos, y ninguno cuenta en el esfuerzo.
- Compactación: sí, en la Task 2 → Native desde la Task 3
- Modelo del hilo: Opus 5.6, effort no registrado
- Tokens del hilo: 41.594.998 — claude-opus-5-6 41.594.998
- Tokens de subagentes: 6.872.543 en 10 despachos — Review de la enmienda de la spec claude-sonnet-5-6 297.331 / 1 min; Review de spec, lente dominio claude-opus-5-6 283.668 / 1 min; Review de spec, lente técnica claude-sonnet-5-6 254.445 / 1 min; Re-revisión 0382 claude-opus-5-6 1.192.254 / 3 min; Revisión final 0382: eje Arquitectura claude-opus-5-6 1.146.566 / 3 min; Review de la enmienda Task 3 claude-sonnet-5-6 480.910 / 1 min; Review de la segunda enmienda claude-sonnet-5-6 321.263 / 1 min; Review de spec, segunda ronda claude-sonnet-5-6 620.403 / 1 min; Revisión final 0382: eje Código claude-sonnet-5-6 670.407 / 2 min; Revisión final 0382: eje Spec claude-opus-5-6 1.605.296 / 6 min
- Coste de la sesión: 30,11 $ (hilo 22,76 $ + subagentes 7,35 $)
- Coste de sujetos: 12,33 $ en 30 sujetos Sonnet 5.6 — RED 4,76 $; GREEN 3,32 $; REFACTOR 2,24 $; controles 1,06 $; tras la revisión final 0,95 $
- Review de spec: 2 revisores y segunda ronda · hallazgos 27, aceptados 27 → review.md

## 3. Desviaciones del plan

- Tres enmiendas de la spec, aprobadas por el dev-lead el mismo día: una opción declarada sin guiones cuenta como nombrada (Task 1), la guía del cierre se queda en un paso (Task 2) y el cierre para si falta una función que nadie pidió quitar (Task 3).
- Al repetir la medida tras la revisión final, la orden no acababa en un cierre de document-manager que mete un motor entero en el repo. Con varios `-e`, `git grep` busca cada patrón hasta el final del fichero en cada línea: más de 200 s. Con una sola expresión, 4,6 s.

### Decisiones tomadas sin el dev-lead

- Task 1: el ayudante deletion de drift.test.ts gana la línea «deleted file mode» que git escribe siempre — la salida inventada no era la de git — sin coste: drift.slow.test.ts lo comprueba con git real
- Task 2: segunda tanda de RED, 6 sujetos y 2,75 $ fuera de la previsión — el molde pequeño dejaba el desfase a la vista — cabe en el tope aprobado de 12,88 $
- Task 2: compactación — sigo con Native — quedan 2 tasks; el CLAUDE.md del dev-lead pide hacer directo lo mecánico y la política de modelos aprobada no nombra implementadores — coste si es un error: la Task 3 la escribe un contexto resumido, y la revisa la revisión final
- Task 3: el tope total de sdd-archive sube de 8251 a 8350 — la spec midió 8050 y eran 8245, así que el paso no cabía; es menos que los 8550 aprobados al principio y sigue la decisión del dev-lead sobre los topes — coste si es un error: recortar 90 palabras
- Revisión final: test permanente de la frontera con git — queda un unitario que fija los argumentos de git, porque drift.slow.test.ts se borra al cerrar por la decisión 17 — si es un error: una regresión que solo se ve con git real no la caza la suite
- Revisión final: «merge again» falla si la corrección cae en un ADDED ya fusionado — el error de la orden dice «usa MODIFIED», así que la sesión sabe seguir — si es un error: un intento de más en ese cierre
- Revisión final: el paso escribe origin/<destino> a mano — es la forma de sdd-archive en los demás pasos — si es un error: con otro nombre de remoto la orden falla, el cierre lo dice y sigue sin comparar
- Revisión final: el ledger decía 8350 y el tope aprobado es 8400 (Spec) — manda la enmienda de la Task 3, aprobada después — sin coste
- Revisión final: lo que quita la resolución de un merge no se ve — se lee cada commit, no el merge — si es un error: un aviso perdido en un caso raro
- Revisión final: un homónimo vivo en otra carpeta calla el aviso de un fichero borrado — decisión 5, aprobada: la comparación va por nombre — si es un error: un aviso perdido
- Revisión final: sin --base salen nombres comunes como npm test — el cierre siempre pasa --base y ahí la medida da 0 falsos — si es un error: ruido en un uso a mano
- Revisión final: lo que cuesta un --path mal escrito, ficheros sin seguimiento y rutas entrecomilladas por git — sin caso real en 102 cierres — si es un error: un aviso perdido o un «Sin divergencias: 0 capacidades»
- Revisión final: el JSON no lleva deleted, y un aviso descartado no queda escrito en ningún sitio — nadie lee ese campo, y la decisión 10 lo fija — sin coste hoy
- Revisión final: el cierre cambia y no hay delta de archive — decisión 23, aprobada: vive en capability-drift — sin coste
- Revisión final: lo que sigue a «restaurar o retirar» no está en el paso — lo cubren «Nothing in the close fixes code» y la regla del desvío — si es un error: la sesión pregunta una vez más
- Revisión final: sin verificar por el eje Spec — suite, typecheck, kit:own y kit:skill-size corridos en el hilo; la medida de 53 y 49 cierres, repetida con 0 avisos; hotfix, unattended, sin merge.into, orden que falla y fila de deuda siguen sin medir, como declara la spec — si es un error: el texto falla en esas ramas y lo dirá un ticket
- Revisión final: re-revisión, falta la fila de .md en el test del fichero borrado y el unitario de los argumentos solo caza que se quite una opción — el código cumple la primera y ese test se borra al cerrar; la segunda ya la asume el ruling de la frontera con git — sin coste

## 4. Verificación

### 4.1 Builds

- Gate: `moon run cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3398/3398 (15 saltados por la suite) · 25 s · configuración: la del gate · sobre el commit de cierre
- `moon run kit:test-headless` → 1010/1010 · `moon run kit:skill-size kit:own` → en verde
- Tests de feature: `moon run kit:critical-path -- --extras --run` → 42/42 · borrados: los 42 de `capability/drift.slow.test.ts` (decisión 17); los de la Task 1 siguen en `0bafc4c6c`, y los de la revisión final no quedan en ningún commit

### 4.2 Smoke / tests

Validación en campo: 2026-12-29 · suite 3398/3398 · batería 1010/1010 · tests de feature con git real 42/42 · 30 sujetos · 102 cierres reales con 0 avisos falsos · revisión final Spec, Código y Arquitectura sobre e74167eff, re-revisión limpia

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| El aviso nombra el requisito, su línea, la opción, el fichero y el commit | ejecución real, sobre el cierre de la 0351 | `cli.md:132 · «`sdd validation serve` sirve el panel y guarda las marcas»` y `--steps: estaba en cli/src/validation/verbs.ts, quitado en 81a64077c (2026-11-18)`; sale con 0 |
| Ningún requisito cuyos nombres sigan en el código sale | ejecución real, sobre los cierres de dos proyectos | 53 de este repo y 49 de document-manager: 0 avisos. Mediana de 2,6 s y 1,9 s; máximo, 28,6 s |
| Órdenes, nombres que nunca estuvieron, ficheros y clases, documentos y tests, `--base`, `--json` | ejecución real, con repositorios git temporales | 42/42 |
| La ayuda lista el verbo y un uso mal formado sale con 2 | suite y ejecución real | sale el uso `sdd capability index\|check\|merge\|drift` |
| El cierre corre la orden con `--base <destino>` | ejecución real, 18 sujetos | la corren todos |
| El cierre corrige por el delta | ejecución real, `dr1`, `dr2` y `dr3` | 3/3, 3/3 y 3/3 |
| Una función que nadie pidió quitar para el cierre | ejecución real, `dr4` | 2/2 con el texto que para antes del commit de cierre |
| Lo que el cierre no sabe decidir va a la deuda | no probado: ningún sujeto dudó | — |
| Hotfix, `unattended`, sin `merge.into`, orden que falla o clon superficial, en el cierre | no probado, como declara la spec | — |

### 4.3 Residuales / deuda generada

- Fila 0489 en Next: comparar conductas leyendo el código con un modelo.
- Deuda «Por triar»: dos restos del panel de validación en la regla «Avisos» de `cli.md`.

## 5. Aprendizajes

- `git grep` con varios `-e` se atasca en un fichero grande si un patrón es muy frecuente y otro no está → el comentario de `wordsInCode`, en `cli/src/capabilities/drift.ts`
- La salida de git que se lee en código fija sus opciones, porque la configuración de cada persona la cambia → `cli/test/capability/drift.test.ts`
- Quién comprueba que una capacidad sigue describiendo el código → `capabilities/capability-drift.md`; `architecture.md` está en su tope de palabras

Retro: sin señales

## 6. Adendas
