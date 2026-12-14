# Review — spec 0034

## Ronda 1

- **Aceptado** — (técnica) El título de Now puede llevar el nombre de la release → el escenario de fallo usa `## Now — 1.4.0 · en preparación`.
- **Aceptado** — (técnica) Ningún escenario protege `🔄`, `🧪` y `✅` en Now → requisito «Un roadmap bien colocado sale limpio».
- **Aceptado** — (técnica) Sin definir qué hace el corte con una `⏳` en Now → decisión 2.
- **Aceptado** — (técnica) No se dice si el `ROADMAP.md` actual queda en fallo → Scope: en Now solo está la 0007 `✅`.
- **Aceptado** — (técnica) «Dónde se prueba» no exige salida ni código → detallados; el corte, sin test.
- **Aceptado** — (técnica) No se dice cómo lee el test el fixture → directorio de trabajo, sin cambiar la interfaz.
- **Rechazado** — (dominio) Declarar el cambio de título como `MODIFIED` → el título es la clave de fusión: un renombrado es `REMOVED` más `ADDED`.
- **Aceptado** — (dominio) Se pierde el caso limpio → requisito «Un roadmap bien colocado sale limpio».
- **Aceptado** — (dominio) El `ROADMAP.md` real podría tener `⏳` en Now → comprobado y escrito en el Scope.
- **Aceptado** — (dominio) El Intent habla de «el equipo» y el producto tiene un solo usuario → Intent reescrito; la aprobadora se mantiene como estaba en la spec.
- **Aceptado** — (dominio) Sin decir qué pasa con `🔄` y `🧪` fuera de Now → decisión 4 y «No entra».
- **Aceptado** — (dominio) Faltan las reglas de la capacidad → añadidas.
- **Aceptado** — (dominio) El aviso dice Next aunque Later admite `⏳` → justificado en la decisión 1.
- **Aceptado** — (dominio) El corte no dice qué pasa con una `⏳` en Now → decisión 2.
