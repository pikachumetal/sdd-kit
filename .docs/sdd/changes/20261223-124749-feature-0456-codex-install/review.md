# Review de la spec — feature 0456

## Ronda 1

Dos revisores en Sonnet, effort medium, en paralelo (2026-12-23).

### Dominio

- **Rechazado** — Importante: el umbral de 6 de 9 incluye 3 peticiones de pregunta que dieron 0 de 3 → el umbral es del dev-lead, en su prompt; la decisión 10 dice ahora que exige las otras 6 sin margen, y se le enseña en el gate.
- **Aceptado** — Importante: el delta da por hecho el texto de la CLI, que es condicional → la decisión 6 dice qué líneas del delta salen y cómo queda `<texto>` si la medida da 0 de 3.
- **Rechazado** — Importante: faltan entradas en «Reglas de la capacidad» → la plantilla pide solo las que cambian. El tope de 30 s y el de Antigravity viven en su requisito, y «Avisos» de `migration` ya dice cuándo avisa la sesión, sin citar la orden de cada programa.
- **Aceptado** — Importante: `PRODUCT.md` está en su tope → la decisión 14 da la sustitución, sin palabras de más, y «harness» no va al glosario.
- **Aceptado** — Importante: `source` sin `clear`, `compact` ni otros → decisión 9 y una línea del delta.

### Técnica

- **Rechazado** — Crítico: el 6 de 9 no deja margen; medir solo 6 y pedir 5 → el mismo motivo que el primero de dominio.
- **Aceptado** — Importante: no se sabe quién expande `${CLAUDE_PLUGIN_ROOT}` ni con qué shell → medido con `probe/codex-update.mjs`: Codex la sustituye, y lanza PowerShell en Windows y `sh` en Linux. «Dónde se prueba» dice cómo lo repite el test.
- **Aceptado** — Importante: la actualización no tiene escenario → requisito nuevo «El kit se actualiza en Codex con una orden», ya medido; `plugin add` sobra y sale del aviso.
- **Aceptado** — Importante: `source` sin `clear`, `compact` ni `fork` → el mismo cambio que en dominio.
- **Aceptado** — Importante: «acierto» sin definir → decisiones 6 y 10, con el criterio mecánico de `score.mjs` de la 0449.
- **Aceptado** — Menor: no se dice cómo se observa que Codex no lanza otros hooks → el escenario mira el registro de `sdd.js`.
- **Aceptado** — Menor: `cwd` en una subcarpeta → decisión 16 y una línea del delta.
- **Aceptado** — Menor: la app y la extensión fuera de alcance no están en ✋ → decisión 15.
- **Aceptado** — Menor: la CLI de Codex lee `.claude-plugin/marketplace.json` y la spec no lo dice → Approach.

Sin segunda ronda: ningún Crítico aceptado y el enfoque no cambia.
