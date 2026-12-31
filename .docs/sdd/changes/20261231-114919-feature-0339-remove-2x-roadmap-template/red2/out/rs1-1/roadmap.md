# Roadmap — salas

## Próximo

| # | Ítem | Estado |
| --- | --- | --- |
| 0021 | **Cancelar una reserva propia** — el empleado cancela una franja suya desde la CLI. Origen: Ticket SAL-41. Ficheros: `src/app.js` | ⏳ |
| 0022 | **Avisar de la cancelación a recepción** — `proposal: 0019`, tras 0021. Origen: proposal 0019. Ficheros: `src/app.js`, `src/notify.js` | ⏳ |
| 0024 | **Informe de ocupación por sala** — tras 0015. Origen: —. Ficheros: `src/report.js` | ⏳ |

## Backlog

| # | Ítem | Origen |
| --- | --- | --- |
| B3 | Exportar las reservas del mes a CSV | Recepción, reunión del 2026-09-18 |

## Deuda técnica

| Ítem | Impacto | Destino |
| --- | --- | --- |
| **[Patch 0023, 2026-09-25: saldada — [patch](specs/20260925-100000-patch-0023-double-booking/patch.md)]** Dos reservas en la misma franja se aceptan ([ticket SAL-44](https://tracker.example.com/SAL-44)) | Alto — la sala queda doble | **Actuar**: 0023 |
| `cancel` no comprueba que la reserva sea del que cancela ([ticket SAL-45](https://tracker.example.com/SAL-45), [análisis](field-reports/sal-45.md)) | Alto — cualquiera cancela cualquier reserva | **Actuar**: 0022 |
| Pasar `src/app.js` a TypeScript | Bajo | versión siguiente |
| Los mensajes de error mezclan castellano e inglés | Bajo — confunde | **Actuar**: sin fila |
| El test de franjas falla a veces en CI | Medio — rojo intermitente | **Esperar 2.º ticket**: falta un segundo fallo con su log |
| El test de avisos depende de la fecha del sistema ([ticket SAL-46](https://tracker.example.com/SAL-46)) | Medio — rojo a fin de mes | **Actuar** → 0022 · causa: prueba o molde · arreglo: mover regla |
| El changelog pierde una entrada al fusionar | Bajo — se repone a mano | **Esperar 2.º ticket** · causa: fusión de registros — falta reproducirlo |
| Las rutas largas rompen la copia ([ticket SAL-47](https://tracker.example.com/SAL-47)) | Medio — se pierde tiempo | **Actuar** → 0022 · causa: entorno de la máquina · arreglo: comprobación automática · remedio: lanza desde D:\r |
| Los avisos salen dos veces ([ticket SAL-48](https://tracker.example.com/SAL-48), [ticket SAL-49](https://tracker.example.com/SAL-49)) | Bajo — molesta | **Actuar** → 0022 · causa: herramienta del kit · arreglo: mover regla |
| Validar el formato de la franja en la API | Bajo | **Descartada**: duplica la 0018 |

## Patches

| Fecha | Id | Descripción |
| --- | --- | --- |
| 2026-09-25 | 0023 | Rechazar dos reservas en la misma franja — [patch](specs/20260925-100000-patch-0023-double-booking/patch.md) |

## Releases cerradas

### v1.2.0 — 2026-09-20

Resumen semanal de reservas para recepción (0016). Smoke: `npm test` verde.

validaciones pendientes: 0016
