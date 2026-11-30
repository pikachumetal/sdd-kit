# Tasks — 0340

| Task | Estado | Commit |
| --- | --- | --- |
| Task 1 — Recuento de documentos y palabras | hecha | `ed09a0d7c` |
| Task 2 — Fuentes, contraste y respuesta sobre la base | hecha | `4c76717f6` |

Revisión final: Spec opus+high, con arreglos, 4 sin verificar · Código no (spike) · Arquitectura no (spike), sobre 4c76717f6
Pasada de fix: juntada en el cierre, 8 hallazgos (2 Important, 6 Minor); sin RED→GREEN de test salvo `measure.mjs` (copia con descuadre y `SAMPLE = 500`, código 1)
Re-revisión: 4c76717f6..pasada de fix (juntada en el cierre), sdd-kit:effort-high + opus, limpia (2 Minor, arreglados después y juntados en el cierre, sin revisar)

## Rulings

- Task 2: los 3 web-fetch se lanzan antes de la Task 1 — no dependen de ella — solo cambia el orden.
- Task 2: `measure.mjs` añade «Lectura por documento» y «OpenSpec, para comparar» — sin referencia externa el recuento no dice si es mucho o poco — si fuese incorrecto, §4 pierde su razón más fuerte.
- Task 2: `research.md` usa §3 «Fuentes y recuento» en lugar de «Aguante» — sin objetivo de rendimiento; §5 se conserva — solo cambia la numeración.
- Final: declinados — otros kits, umbrales de R2 y R3, gate sin ejecutar — fuera de la fila o de la rama — ninguno.
- Final: no verificados — citas web, rango de patches, ausencia de detector de drift — reescritos o acotados en `research.md` — una cita mal transcrita no cambia ninguna fila R.
- Final: `openSpecTable` pasaba del tope de 20 líneas (el ruling previo nombraba por error `anchorTable`) — extraído el acceso al clon — tablas idénticas.
