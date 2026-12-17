# Tasks — 0010 Motivo al cancelar

| Task | Estado | Commit |
| --- | --- | --- |
| Task 1 — Cancelar con motivo | hecha | bb5e1f1 |
| Task 2 — Listado de canceladas | hecha | 9fa13d3 |

Revisión final: Spec opus+high, with fixes · Código sonnet+high, with fixes · Arquitectura no (plan), sobre 9fa13d3
Pasada de fix: juntada en el cierre, 3 hallazgos RED→GREEN
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, 3/3 resueltos · 2 Minor diferidos

## Rulings

Task 2: Ruling: tasks.md no se escribió antes de la Task 1 (plan de dos tasks); se crea en la validación desde el ledger
  y git log — coste si es error: ninguno, el ledger conserva estados y hashes
Final: Ruling: [Spec, apartado] nada persiste entre ejecuciones del CLI: `canceladas` en otro proceso sale vacío — quien
  use la CLI hoy no ve el motivo de una cancelación hecha en otra ejecución; se mantiene porque ya pasaba antes con el
  estado cancelada y el ROADMAP lo asigna a 0014 «Motivo guardado» — coste si es error: el Intent no se ve en uso real
  hasta la 0014
Final: Ruling: [Spec, apartado] «Sala ocupada» con mayúscula o sin comillas se rechaza — lista cerrada decidida con el
  dev-lead y el mensaje enseña la lista exacta — coste si es error: un reintento del usuario
Final: Ruling: [Spec, apartado] `--motivo` antes de sala y día no se reconoce — el Scope fija `cancelar <sala> <día>
  --motivo <motivo>` — coste si es error: respuesta «sin reserva --motivo otro», confusa pero sin efecto
Final: Ruling: [Spec, apartado] motivo no válido sobre reserva inexistente responde «motivo no válido» — la spec da ese
  caso exacto (Sur mar) — coste si es error: ninguno
Final: Ruling: [Spec, apartado] `anular` no pide motivo — es la 0011, fuera de Scope — coste si es error: ninguno en
  esta feature
Final: Ruling: [Código, apartado] encaje con la spec — lo cubrió el eje Spec — coste si es error: ninguno
Final: Ruling: [Código, apartado] persistencia del motivo — 0014, como arriba — coste si es error: el mismo
Final: Ruling: [Código, apartado] informe por sala — 0012 — coste si es error: ninguno
Final: Ruling: [Código, apartado] CLI y dominio en un solo src/app.js — eje Arquitectura no sale por el plan; la
  extracción de módulos empieza en 0013 — coste si es error: deuda de estructura ya conocida
Final: Ruling: [Código, apartado] E2E y citas en comentarios — no hay E2E declarados ni comentarios — coste si es error:
  ninguno
Final: minor (deferred): `canceladas` sin canceladas imprime una línea vacía (añadir «sin canceladas» sería un THEN
  nuevo)
Final: minor (deferred): `cancelar` sin `--motivo` da el mismo mensaje que un motivo inválido (es lo que fija la spec;
  «falta el motivo» sería una enmienda)
Final: minor (deferred): `cancelar --motivo otro Norte lun` responde «sin reserva --motivo otro»
Final: minor (deferred): línea de ~120 caracteres en cancelledList (src/app.js)
Final: minor (deferred): la spec salta del 1 al 3 en «Decisiones que he tomado yo»
Final: Ruling: [Re-revisión, no verificado] la mutación RED de cada fix — la corrí en el hilo antes del commit (motivo
  por defecto 'otro' → falla «sin --motivo»; sin la rama → falla «sin reserva»; --test-name-pattern canceladas → actual
  '' antes, 1/1 después) y restauré src/app.js con git checkout; no guardé la salida — coste si es error: un test que no
  caza su fallo
Final: minor (deferred): test de canceladas no comprueba el resultado de su propio `cancelar` (test/cancel.test.js:22)
Final: minor (deferred): test/cancel.test.js quedó con LF y el resto del repo en CRLF, sin .gitattributes
