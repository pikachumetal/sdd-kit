# Review de la spec — 0457

## Ronda 1

Dos revisores en Sonnet, effort medium.

### Dominio

- **Aceptado** — Crítico: «Sin el tipo de effort» seguía exigiendo la frase de respaldo y el ruling en Codex → su GIVEN deja fuera Codex y `agy`, y el requisito nuevo dice que ahí no hay frase ni ruling
- **Aceptado** — Crítico: «Sin effort en el harness, el plan lo dice» cambiaba sin declararlo → `MODIFIED`: en Codex y en `agy` el plan lleva los nombres de Claude Code, y la tabla lo pide
- **Aceptado** — Importante: desviación del Art. IV sin declarar → decisión 5, una frase en el Art. IV y una ADR candidata
- **Rechazado** — Importante: falta «Reglas de la capacidad» → el delta no cambia ningún valor de esas reglas: el idioma y los límites de `cli` siguen igual, el tope de contexto de Codex es de un test que no se toca, y la regla de conflicto va literal en el texto de la tabla
- **Aceptado** — Importante: `agy` con otro modelo queda sin regla → cualquier modelo que no sea Gemini va a `inherit`

### Técnica

- **Aceptado** — Importante: el mismo de «Sin el tipo de effort» → el mismo cambio
- **Aceptado** — Importante: el mismo del plan escrito en Codex → el mismo cambio
- **Aceptado** — Importante: criterio de sesión y rama Claude sin medir con el código final → la tabla mira el modelo de la sesión y tiene valor por defecto; la decisión 8 dice que la rama Claude solo se midió con la copia de prueba
- **Aceptado** — Importante: tres decisiones con efecto en los modelos que no estaban en ✋ → decisión 5
- **Aceptado** — Importante: previsión sin minutos ni lista de pasos → los dos, en «Previsión de coste»
- **Aceptado** — Menor: el THEN de Codex no exigía ir sin tipo → añadido
- **Aceptado** — Menor: no se decía cómo comprobar quién escribe el fichero → «Dónde se prueba» nombra la evidencia

## Ronda 2

Un revisor en Sonnet, effort medium.

- **Aceptado** — Importante: el caso de Codex y `agy` contradecía el GIVEN de «Sin effort en el harness, el plan lo dice» → requisito `ADDED` propio
- **Aceptado** — Importante: el Art. IV quedaba con dos reglas enfrentadas → el Scope reescribe su cláusula en vez de añadir una frase
- **Aceptado** — Importante: la plantilla de plan podía ganar a la tabla → el texto de entrada nombra el plan y la plantilla
