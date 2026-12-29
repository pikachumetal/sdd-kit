---
id: 20261229-144532-feature-0382-capability-code-drift
title: Tasks — El cierre ve lo que una capacidad describe y la rama quitó del código
---

# Tasks — El cierre ve lo que una capacidad describe y la rama quitó del código (registro vivo)

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | La orden `sdd capability drift` | done | `0bafc4c6c` | enmienda del 2026-12-29, aprobada |
| 2 | Los escenarios del cierre y su RED | done | `eeae51dca` | enmienda del 2026-12-29, aprobada: recorta la Task 3 |
| 3 | El paso del cierre y su GREEN | done | `e74167eff` | enmienda del 2026-12-29, aprobada: parar si falta una función |

Revisión final: Spec opus+high, con arreglos (3 Important, 5 Minor), 5 sin verificar · Código sonnet+high, con arreglos (2 Important, 2 Minor) · Arquitectura opus+high, con arreglos (2 Important, 3 Minor), sobre e74167eff
Pasada de fix: juntada en el cierre, 7 hallazgos RED→GREEN y 3 de texto o de sitio
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia (2 Minor de tests, adjudicados)

## Rulings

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
