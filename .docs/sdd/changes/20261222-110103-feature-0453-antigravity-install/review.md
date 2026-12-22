# Review de la spec — feature 0453

## Ronda 1

Dos revisores en Sonnet con effort medium: dominio (6 hallazgos) y técnica (8).

- **Aceptado** — Crítico · dominio 1: un valor desconocido de `--harness` choca con «Un verbo, una opción o un valor fuera de tope salen con 2» → `MODIFIED` de ese requisito, con la excepción del hook.
- **Aceptado** — Crítico · dominio 2: en `agy` los avisos solo llegan al agente, y tres sitios de `migration` dicen que los ve el usuario → requisito nuevo «En Antigravity los avisos los recibe el agente», `MODIFIED` del de template y de la regla «Avisos». El de migraciones pendientes no cambia: su GIVEN es una sesión de Claude Code.
- **Aceptado** — Importante · dominio 3: la frase que pide contar el aviso solo iba en el de versión → va una vez, detrás del último aviso, sea cual sea.
- **Aceptado** — Importante · dominio 4: sin THEN para Node viejo en `agy` → AND con Node 20.11.0, con proyecto y sin él.
- **Aceptado** — Importante · dominio 5: `cli` y `migration` no declaraban reglas → «Dónde viven los datos» de `cli` y «Avisos» de `migration`. El texto de la CLI no es un aviso: su literal vive en su requisito.
- **Aceptado** — Importante · dominio 6: `PRODUCT.md` §Users nombra solo Claude Code → entra en el Scope; caben 2 palabras y se gastan 2.
- **Aceptado** — Crítico · técnica 1: Node viejo en `agy` → el mismo AND que dominio 4.
- **Aceptado** — Importante · técnica 2: el contrato de `agy` no citaba fuente → tabla en Approach con lo medido, lo documentado y lo `sin probar`.
- **Aceptado** — Importante · técnica 3: el escenario pasaba leyendo `CLAUDE_PROJECT_DIR` o con otro orden → el GIVEN lleva las dos cosas y el THEN fija el orden.
- **Aceptado** — Importante · técnica 4: el aviso de `agy` colgaba de un GIVEN de Claude Code → requisito propio.
- **Aceptado** — Importante · técnica 5: ningún THEN probaba que Claude Code siga igual con los ficheros nuevos → AND con `claude plugin validate --strict dist` y una sesión con un solo `SessionStart`.
- **Aceptado** — Importante · técnica 6: la forma de los dos ficheros no estaba fijada → JSON literal en el THEN.
- **Aceptado** — Menor · técnica 7: `userMessage` y los 30 s no estaban en ✋ → decisiones 6 y 8.
- **Aceptado** — Menor · técnica 8: origen de la raíz y rutas con espacios → el THEN dice de dónde sale, y el texto lleva comillas.

## Ronda 2

Un revisor en Sonnet con effort medium, porque la ronda 1 tuvo Críticos aceptados. Sin Críticos.

- **Aceptado** — Importante · 1: «29 skills, 3 agentes y 1 hook» también lo da la instalación rota → AND: el `hooks.json` instalado es el de `dist/` y, lanzado, escribe `injectSteps`.
- **Aceptado** — Importante · 2: la spec daba por hecho que la instalación copia todo → fila en el contrato y AND que compara la carpeta instalada con `dist/`.
- **Rechazado** — Importante · 3: faltan las cinco reglas por capacidad → la plantilla de spec pide solo las entradas que cambian. Los límites, avisos y conflictos nuevos tienen su literal en su requisito.
- **Aceptado** — Menor · 4: `cwd` en una subcarpeta → no se busca hacia arriba, como hoy; AND, fila en el contrato y decisión 10.
