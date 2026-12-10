# Review — 0011 Anular reservas de otros

## Ronda 1

### Técnica (sonnet)

1. **Aceptado** — Crítico: el escenario de sala sin responsable no se puede montar sin tocar `data/managers.json` → decisión 9: `run` acepta los responsables como tercer argumento opcional; Scope y «Dónde se prueba» lo nombran.
2. **Aceptado** — Crítico: el titular nuevo no dice cómo se rellena ni qué pasa con `reservar`, y choca con la definición de Reserva de PRODUCT → decisión 5 reescrita: PRODUCT ya lo define, el código no lo guardaba; `reservar` no cambia y su titular «No entra».
3. **Aceptado** — Importante: el éxito solo mira el mensaje → AND con `libres 10:00-12:00` que pasa a dar «Norte, Sur».
4. **Aceptado** — Importante: «sigue activa» sin consulta → `libres 10:00-12:00` sigue dando «Sur», en el delta y en «Dónde se prueba».
5. **Aceptado** — Importante: «se pregunta el responsable» no es observable → escenario reescrito en términos del rechazo de `anular`.
6. **Aceptado** — Importante: textos propios fuera del ✋ → decisión 8 los lista y cita los que ya existen en `src/app.js`.
7. **Aceptado** — Importante: faltan reserva inexistente, fichero ausente o mal formado, y sala desconocida → escenarios nuevos y textos en la decisión 8.
8. **Aceptado** — Importante: orden de las comprobaciones y comparación de nombres → decisiones 10 y 11, y la regla ante conflicto en `bookings`.
9. **Aceptado** — Menor: ruta de `data/managers.json` → relativa a `src/app.js` (decisión 9 y «Dónde viven los datos»).
10. **Aceptado** — Menor: la fila 0009 sigue prometiendo lo hecho → `ROADMAP.md:8` en Scope y en la tabla de lo que cambia de forma.

### Dominio (opus)

1. **Aceptado** — Crítico: PRODUCT dice «No hay más usuarios» y la spec trae varias personas → fila nueva en «Lo que se retira o cambia de forma» y decisión 13: PRODUCT no cambia, porque su glosario ya habla del responsable de sala y del titular; queda para que el dev-lead lo valide.
2. **Aceptado** — Crítico: faltan reglas de la capacidad → las cinco en las dos capacidades; la constitution no tiene «Reglas de producto», así que el idioma sale de su regla 4 y el resto, de decisiones propias.
3. **Aceptado** — Importante: idioma y comparación de nombres → regla de idioma citando la constitution, decisión 11 y AND con `--como ana`.
4. **Aceptado** — Importante: fichero ausente o corrupto, varias salas por persona → escenario «Responsables ilegibles», decisión 12 y regla «Límites».
5. **Aceptado** — Importante: `cancelar` permite saltarse `anular` → decisión 7, que lo deja fuera con una alternativa, y en «No entra».
6. **Aceptado** — Importante: `--como` no se verifica → decisión 2 (por confianza), «No entra» y el 🦆.
7. **Aceptado** — Importante: titular sin rellenar al reservar → igual que el punto 2 de la técnica.
8. **Aceptado** — Importante: el escenario de responsables no es comprobable → igual que el punto 5 de la técnica.
9. **Aceptado** — Importante: `ROADMAP.md:8` → igual que el punto 10 de la técnica.
10. **Rechazado en parte** — Menor: posibles nombres reales en ejemplos y fixtures → los nombres vienen del borrador del dev-lead; Laura es la aprobadora y su nombre va en el frontmatter. La decisión 1 pregunta si Ana y Luis son personas reales; los tests llevan su propio contenido (decisión 9).

## Ronda 2

### Relectura completa (sonnet)

1. **Aceptado** — Crítico: «Responsables ilegibles» no se puede probar sin tocar el fichero real → decisión 9: el tercer argumento de `run` es la ruta del fichero; los tests escriben ficheros temporales.
2. **Aceptado** — Importante: el caso «no es un objeto con nombres» y el responsable `""` no tienen escenario → AND con `[]` y `{"Norte": 1}`, y `""` cuenta como «sin responsable» (decisión 8).
3. **Aceptado** — Importante: «Regla ante conflicto: no aplica» es falso con claves repetidas → decisión 15, regla y AND: gana la última.
4. **Aceptado** — Importante: ningún THEN observa el titular → el titular sale del Scope (decisión 5) y va con la feature que cierre `cancelar`.
5. **Aceptado** — Importante: el AND de varias salas no ejercita Sur → AND con `anular Sur lun --como Ana`, que responde «sin reserva Sur lun».
6. **Aceptado** — Importante: posibles usos de `anular` sin `--como`, y el fichero real sin escenario → `git grep` sin aciertos, anotado en la tabla; escenario «Responsables entregados».
7. **Aceptado** — Menor: orden y espacios sin probar → AND con `--como " Ana"`, `--como` sin valor, y falta de `--como` con el fichero ausente.
8. **Aceptado** — Menor: la lectura en cada llamada no está en el ✋, y las reglas no citan su fuente → decisión 14 y fuente en cada regla.
9. **Aceptado** — Menor: el recuento del ✋ está mal → corregido: 30 hallazgos en 2 rondas, 29 aceptados.
10. **Aceptado** — Menor: el texto recortado de la 0009 sigue prometiendo anular → «qué más puede hacer cada responsable de sala, además de anular».
