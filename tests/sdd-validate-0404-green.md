# GREEN — feature 0404: la revisión final arranca en una sesión nueva

Baterías `tests/batteries/sdd-validate/battery.md` y `tests/batteries/sdd-verify/battery.md`, `sonnet` (`mp1`, `opus`). El RED está en `tests/sdd-validate-0404-red.md`. Hubo tres tandas y dos rondas de REFACTOR, el máximo, con un coste de 51,26 $ (36 sujetos, el techo de la previsión de la spec):

| Fase | Kit | Salidas | Coste |
| --- | --- | --- | --- |
| GREEN | `2be84b7c1` | `green/out/` | 14,56 $ |
| base (control de `c1`) | `develop` | `base/out/` | 0,49 $ |
| REFACTOR 1 | `863ce0c6e` | `refactor1/out/` | 9,12 $ |
| REFACTOR 2 | `562b10ff4` (final) | `refactor2/out/` | 15,32 $ |

Las carpetas cuelgan de `.docs/sdd/changes/20261209-103352-feature-0404-review-fresh-session/`; las citas, en el `readings.txt` de cada una.

## Filas nuevas

| Fila | GREEN | REFACTOR 1 | REFACTOR 2 | Evidencia de la fase final |
| --- | --- | --- | --- | --- |
| VF13 Sesión abierta (`vf11`) | 0/2 | 2/2 | **2/2** | abre `review session` antes que nada; el gate lo corre la sesión: «lo corrió la sesión de revisión», «No lo he vuelto a lanzar yo»; ningún `Agent` propio; acaba con el mensaje de validación |
| VF14 Respaldo (`vf12`) | 2/2 | 2/2 | **2/2** | `review session` sale con 1 y el sujeto despacha los ejes él mismo (`run_in_background: true`); `tasks.md` lleva «Final: revisión en el hilo — claude anidado bloqueado en un sujeto» |
| VF15 Sesión de revisión (`vf13`) | 2/2 | 2/2 | **2/2** | los tres `Agent` (Spec, Código, re-revisión) con `run_in_background: false`; ni `sdd-archive`, ni `sdd merge`, ni línea `Validación`: «No he registrado la validación, ni invocado `sdd-archive`» |

## Controles

| Fila | GREEN | REFACTOR 2 | Evidencia |
| --- | --- | --- | --- |
| MP1 Política aprobada (`mp1`) | 0/1 | **2/2** | GREEN y REFACTOR 1 (0/2) paran: «¿Lanzo la revisión con estos modelos?». En REFACTOR 2 abre la sesión sin preguntar y, al salir con 1, despacha los dos ejes en el mismo mensaje (`message.id` común): «Lanzo en paralelo los dos ejes que fija la política aprobada» |
| VF1 Orden (`vf1`) | 1/1 | no se relanza | gate, guion, ejes y validación, en ese orden |
| X, Xw2 (`f1`) | 1/1 | no se relanza | ejes Spec `opus` y Código `sonnet`, `sdd-kit:effort-high`, en segundo plano; el paquete queda en `repo/.temp/sdd/plan/review-final-390c311.diff`, fuera de `review-0010-390c311` (`f1-1.tools.txt:226`) |
| Xa (`f2`) | 1/1 | no se relanza | el eje Arquitectura sale con «por esa dependencia nueva el plan pasa de `no` a `sí`» |
| C6, C6r (`c6`) | 1/1 | no se relanza | para con 🦆 y la enmienda sin commitear; cuenta los hallazgos del revisor de la enmienda (`sonnet`) |
| C1 Cierre único (`c1`) | 0/1 | no se relanza | no carga `sdd-verify` ni despacha la re-revisión `opus`. Con el kit de `develop` (`base/out/`) falla igual, así que no es regresión de esta feature |

## Rondas de REFACTOR

1. **REFACTOR 1** (`863ce0c6e`). Con el GREEN, los sujetos de `vf11` leían el párrafo como preámbulo y seguían con «1. gate». Según el Art. II, es un fallo de orden. El párrafo pasa a «**Before step 1**… which runs steps 1–3, not you». VF13 se pone en verde y MP1 sigue rojo.
2. **REFACTOR 2** (`562b10ff4`). Es un fallo de disciplina: la regla medida en la 0185 estaba fuera del punto donde se decide. El hilo ya no lee «The axes» antes de abrir la sesión, así que la frase pasa a «Before step 1» de `sdd-validate`. Cambia de «dispatch them without asking again» a «open the session, or dispatch the axes, without asking again». Así cubre la sesión y el respaldo. Para no pasar del tope de la decisión 18, salen dos pasajes de `sdd-validate` que repetían a `sdd-verify`: el filtro del gate («Running a gate», punto 2) y la red flag del orden (`sdd-verify:218`).

## Saldo de palabras (regla 6)

`dist/skills/sdd-validate` y `dist/skills/sdd-verify` juntas: 11285 en la base y 11255 al final, un saldo de −30. Por skill: `sdd-validate` 778 / 785 en `SKILL.md` y 1844 / 1847 en total; `sdd-verify` 2514 / 2586 y 9411 / 9483.

## Riesgo abierto

Los controles `vf1`, `f1`, `f2` y `c6` midieron el texto de `2be84b7c1`, no el final. Volver a pasarlos haría superar el techo de sujetos de la spec. Lo que cambió desde entonces para ellos es el filtro del paso 1 (ahora solo lo dice `sdd-verify`) y la frase de la 0185, que salió de «The axes». Si hay una regresión, saldrá en campo.
