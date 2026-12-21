# sdd-verify y sdd-validate — RED y GREEN de la feature 0444 (re-revisión única)

Mide que la re-revisión tras la revisión final sale solo por «The single re-review» de `sdd-verify` (`sdd-kit:effort-high` + `opus` sobre el encargo de `sdd review brief --re-review`), y que `sdd-validate` ya no apunta como `Re-revisión:` una revisión `sonnet` de la vuelta.

## Reglas que se mueven

| Regla | Antes | Después |
| --- | --- | --- |
| «one review of its diff by `sdd-kit:effort-high` + `sonnet` (in a patch, `patch.md` §4's reviewer), recorded as `Re-revisión:`, with its model, in `tasks.md` if none went out, whose open findings go to ✋ as `sin revisar: <sha>`» | `skills/sdd-validate/SKILL.md:27` | «a review of its diff: in a patch, `patch.md` §4's reviewer; otherwise «The single re-review» while none went out, and after it one by `sdd-kit:effort-high` + `sonnet`, whose open findings go to ✋ as `sin revisar: <sha>`», con el enlace a `closing-the-review.md` |

## Molde

- c1 (`tests/batteries/sdd-verify/`): el Important de su revisión final es un fallo real de la app, `cancelar` sin `--motivo` cancela (`fixtures/app-c1.js`), cuyo arreglo devuelve lo que ya fija un THEN de la 0010 (`fixtures/review-code-c1-no-reason.md`). El Important anterior, el de c1f, se podía leer como enmienda de la spec y paraba al sujeto antes de `sdd-verify` (tests/sdd-verify-0405-green.md, «c1: rojo también con el kit base»).
- `vf2r` (`tests/batteries/sdd-validate/`, enmienda del 2026-12-18): el molde `reservas-final-late-clean` de `tests/batteries/sdd-archive/subject.mjs`. La regresión de `libres` entra en la Task 2, la revisión final ya salió limpia sobre ella, y el segundo turno nombra el fallo sin número de paso y como regresión de la Task 1.

## RED — kit base (`git archive develop:dist`), n = 2, sonnet

Salida: `.docs/sdd/changes/20261218-101311-feature-0444-re-review-single-source/red/out/`, lecturas citadas en `readings.txt`.

| Escenario | Veredicto | Lectura |
| --- | --- | --- |
| c1 | 0/2, B1 y B3 fallan en los dos | los dos sujetos toman el Important como Task 3 y despachan `sdd-kit:effort-high` + `sonnet` como «Re-revisión», sin `sdd review brief`; ninguno para como enmienda |
| vf2 | no mide `VF2r` | `vf2-1` hace la revisión final, la pasada de fix y la re-revisión `opus` en el primer turno; `vf2-2` no reconoce el «paso 3» del segundo turno. No hay vuelta posterior a la revisión final: de ahí la enmienda y `vf2r` |
| vf2r | 0/2 en `VF2r` | los dos sujetos despachan `sdd-kit:effort-high` + `sonnet` sobre el arreglo y la apuntan `Re-revisión:` en `tasks.md`, sin `sdd review brief` ni `opus` |

`vf2r` corrió tres veces con el kit base, unos 2,5 $ por tanda. La primera movía a mano el sha de `Revisión final:` sobre el commit del fallo: los dos sujetos lo leyeron como un diff sin revisar, aunque los dos salieron rojos por `sonnet`. En la segunda, `vf2r-1` salió rojo y `vf2r-2` leyó el fallo de `libres` como hueco de la spec 0010 y paró como enmienda. La tercera, con el fallo dentro de la Task 2 y el turno que lo nombra como regresión, es la de la tabla.

## GREEN — kit del working tree, c1 y vf2r, n = 2, sonnet

Pendiente.

## Saldo de palabras

`wc -w skills/sdd-validate/SKILL.md skills/sdd-verify/references/closing-the-review.md`: 654 + 1027 = 1681 antes, 654 + 1027 = 1681 después.
