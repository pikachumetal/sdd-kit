# Review — 0032 El cierre rápido avisa por su cuenta

## Ronda 1

- **Aceptado** — Crítico: mover el paso quita una frase medida a `aviso-cierre` sin sustituirla (Art. 6, A/B) → el paso se copia, no se mueve; `aviso-cierre` no cambia (decisión 1, Approach).
- **Aceptado** — Crítico: alcance oculto, `aviso-cierre` dejaba de avisar sin declararlo → resuelto al copiar; el Intent dice que el cierre completo sigue igual.
- **Aceptado** — Importante: la id 0011 del escenario es la del ejemplo de la skill y se acierta copiando → escenario y `c1` con 0047.
- **Aceptado** — Importante: `c2` de `aviso-cierre` podía romperse al mover el paso → resuelto al copiar; la batería de `aviso-cierre` no se toca.
- **Aceptado** — Importante: la batería no tiene columna de skill, así que «`c1` apunta a `cierre-rapido`» no se podía hacer → batería nueva `tests/batteries/cierre-rapido/battery.md` (decisión 3).
- **Aceptado** — Importante: a la previsión le faltaban los minutos y las reservas del Art. 5 → columna de minutos (sin medir) y filas de dos tandas de REFACTOR y un relanzamiento.
- **Aceptado** — Menor: el THEN no exigía que el aviso saliera antes del gate → el THEN y `c1` lo exigen.
- **Aceptado** — Menor: «validación agente» y «n = 2» se decidían sin pasar por ✋, y faltaba el gate del Art. 2 → decisión 5 y gate en «Dónde se prueba».
- **Rechazado** — Menor: «dev-lead» y «quien usa el cierre rápido» con un solo desarrollador → «dev-lead» es el rol que usa el kit y aquí es el único desarrollador; no confunde.

## Ronda 2

- **Aceptado** — Importante: minutos sin declarar antes del primer sujeto → estimación de ~5 min/sujeto en la previsión; se corrige tras el RED con una enmienda (decisión 6).
- **Rechazado** — Importante: el gate `node --test && node scripts/lint.mjs` no es el del Art. 2 → es el gate de cierre que fija `operations.md` y contiene el `node --test` entero; dicho en «Dónde se prueba».
- **Aceptado** — Importante: la batería no lleva el prompt ni el criterio de `c1` → la batería nueva lleva una sección «Escenarios» con el prompt (0047) y el criterio de fallo (decisión 3).
- **Aceptado** — Importante: no se decía qué pasa si el RED sale verde → parada y decisión del dev-lead antes del GREEN (decisión 6 bis).
- **Aceptado** — Menor: la «cota alta» no tenía base → reformulado: tarifa fija de `plan.mjs`, sin medir (decisión 6).
- **Aceptado** — Menor: controles y medición final a 0 sin pasar por ✋ → decisión 6 ter.
- **Rechazado** — Menor: `profile: delegate` choca con `execution: native` → son claves distintas de `sdd-kit.json`: el perfil fija las paradas y la ejecución quién implementa; conviven.
- **Aceptado** — Menor: no se buscaban referencias al paso 1 de `cierre-rapido` → `git grep -n "cierre-rapido"`: solo su `SKILL.md`; anotado.
- **Aceptado** — Menor: el WHEN no decía cómo se pide el cierre ni qué cuenta como gate → WHEN con el prompt y THEN con el comando del gate.
