# Review — feature 0420

## Ronda 1 (dos revisores, sonnet; dominio y técnica)

**Aceptado** — [D1 Crítico] Nada obliga al arranque a correr `sort` al poner 🔄 → ✋ 11: verificado que el arranque no escribe estado (la rama abierta es el marcador de «en curso», `sdd-roadmap:38`); los dos únicos caminos que escriben estado (`sdd-archive` y `roadmap publish`) quedan cubiertos.
**Aceptado** — [D2 Crítico] El check invalida un `ROADMAP.md` que hoy pasa, sin migración (Art. V) → Scope: migración `migrations/vX.Y.Z.md` que corre `sdd roadmap sort`.
**Aceptado** — [D3 Crítico] «Lo que se retira» sustituía la regla medida a1/A6 que «Reglas medidas» decía conservar → fila 4 de «Lo que se retira» reescrita: el literal se conserva y solo se añade la orden de `sort`.
**Aceptado** — [D4 Crítico · Art. IX] Faltaban a2/P1 y sp1, reglas medidas de la misma sección de `records.md` → añadidas a «Reglas medidas» como «literal» (texto conservado).
**Aceptado** — [D5 Importante] «Qué sigue» (wn3) con ✅/🧪/🔄 por encima de ⏳ → ✋ 12 y wn3 en «Reglas medidas» y «Dónde se prueba»: la recomendada sigue siendo la primera ⏳ en orden de roadmap.
**Aceptado** — [D6 Importante] El delta de «Avisos» soltaba «o una dentro de la carpeta de la otra» y «(o «antes de», en la 2.x)» → «Avisos» restaurada con el texto vigente, añadiendo solo los fallos nuevos.
**Aceptado** — [D7 Importante] «persona» es dato nuevo sin las cinco reglas → «Dónde viven los datos» e «Idioma de los nombres» declaran dónde vive y cómo se compara.
**Aceptado** — [D8 Importante] Sin desempate para filas recolocadas; agrupar puede saltar un «Tras» → ✋ 5 (desempate) y ✋ 6 (`sort` no reordena por «Tras»; el aviso vigente lo caza).
**Aceptado** — [D9 Importante] `sort` sobre un roadmap con fallos de `check` → ✋ 7 y «Regla ante conflicto»: aborta ante un estado no reconocido y remite a `check`.
**Parcial** — [D10 Menor] 🦆 usaba «en curso · Ana» y nombraba document-manager → 🦆 pasa a `🔄 Ana`. **Rechazado** el sustituir el nombre: document-manager es un proyecto interno del equipo, ya nombrado en la fila 0420 y en los field-reports; se mantiene en Intent como «un proyecto de campo del equipo (document-manager)». «antes el validador daba error» es correcto (describe el antes/después de `sort`, no el hoy): sin cambio.
**Aceptado** — [T1 Crítico] Doble resultado para 🔄/🧪/✅ en Later («va en Now» vs «no admitido en Later») → el mensaje «va en Now» se limita a Next; Later conserva su fallo vigente (delta ADDED, tercer AND).
**Aceptado** — [T2 Crítico] Sin posición de origen para una fila recolocada; el escenario solo valía con Now sin ✅ → ✋ 5 y escenario de `sort` con una ✅ nativa en Now.
**Aceptado** — [T3 Importante] «Now no está ordenada» sin línea ni recuento → ✋ 9 y delta: una vez, en la línea de la primera fila fuera de sitio.
**Aceptado** — [T4 Importante] El check solo veía «juntas», no «sin persona al final» ni «primera aparición» → ✋ 3 («check válido ≡ sort sin cambios») y escenarios (🔄 sin persona sobre 🔄 Ana; dos personas intercaladas).
**Aceptado** — [T5 Importante] Interacción fallo-sección / fallo-orden → ✋ 10 y delta: el check de orden ignora las filas fuera de su sección; escenario con las dos infracciones.
**Aceptado** — [T6 Importante] Extracción de «persona» sin normalización definida → ✋ 1 (recorte de extremos, comparación exacta, `Ana y Bea` = una persona); escenario con ⏳ y persona; 🦆 alineado.
**Aceptado** — [T7 Importante] Firma de `sort`, stdout vs sitio, 2.x, exit code → ✋ 7: positional `ROADMAP.md` + `--project-root`, reescribe en sitio, exit ≠ 0 ante 2.x/basename/estado no reconocido.
**Aceptado** — [T8 Importante] `publish` reescribe contenido; árbol vs commit; reconocimiento → ✋ 8 y delta: reescribe en sitio por basename, árbol = commit, falla si `sort` aborta.
**Aceptado** — [T9 Importante] «El resto no cambia» sin CRLF, tabla vaciada, estado desconocido → Approach y «Dónde se prueba»: preservación byte a byte, CRLF, tabla con cabecera sola, `sort` aborta con estado desconocido.
**Aceptado** — [T10 Importante] Efectos sin declarar (batería, pre-commit en rojo, fixtures, hedge «donde su batería lo mida») → Scope: migración, batería a9, fixtures y plantilla; el hedge se sustituye por la fila a9 concreta en «Dónde se prueba».

## Ronda 2 (un revisor, sonnet, siete puntos; relee la spec corregida)

**Aceptado** — [R2.1 Crítico] Contradicción Next/Later vs agrupación por persona; una `⏳ Ana` en Next/Later sin definir → ✋ 3 y Approach: la agrupación por persona solo ordena `Now`; Next y Later son estables por estado; fixture de `⏳ Ana`/`⏳` en Next en el delta.
**Aceptado** — [R2.2 Crítico] «La primera ⏳ no cambia» es falso dentro de Now con la agrupación → ✋ 12: la recomendada es la primera ⏳ en el orden de Now tras `sort`; fixture de wn3 con ⏳ sin persona y ⏳ Ana.
**Aceptado** — [R2.3 Importante] El recuento decía tres reglas MODIFIED, son cinco → señales de ✋ corregidas a cinco, con sus nombres.
**Aceptado** — [R2.4 Importante] a1/A6, a2/P1, sp1: el literal se conserva pero `sort` mueve la fila → nota de «Reglas medidas»: A6 mide que el cierre toca solo la celda; la posición la fija `sort`; si al implementar rozara el literal, RED.
**Aceptado** — [R2.5 Importante] Topes «sin medir» sin decir qué sale → nota de «Topes de palabras»: cómo se compensa cada adición, y `sdd task done` mide por task; el texto exacto se mide al implementar.
**Aceptado** — [R2.6 Importante] Migración sin test, versión placeholder, abort sin definir → Scope: versión del corte, la migración para y remite a `check` si `sort` aborta; «Dónde se prueba» añade su test.
**Aceptado** — [R2.7 Importante] `sort` ante tablas/secciones malformadas sin definir → ✋ 7 y delta: `sort` aborta (no crea secciones) ante sección ausente, cabecera mala o celdas descuadradas, remitiendo a `check`.
**Aceptado** — [R2.8 Importante] «Primera fila fuera de sitio» sin definición operativa → ✋ 9 y delta: la primera fila de Now cuya posición difiere de la salida de `sort`.
**Aceptado** — [R2.9 Menor] «no admitido en Later» para 🧪 no estaba en la capacidad ni en ✋ → ✋ 13: el código ya lo da (`LATER_STATE_PREFIXES`), «va en Now» se limita a Next.
**Parcial** — [R2.10 Menor] Cerrojo de `publish` sin cita, y document-manager en Intent → ✋ 8 cita `withMergeLock` de `publish.ts`. **Rechazado** de nuevo el renombrar document-manager: proyecto interno del equipo, ya en la fila 0420 y en los field-reports.
