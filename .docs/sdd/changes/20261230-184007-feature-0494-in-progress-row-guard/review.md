# Review de la spec 0494

## Ronda 1

Dos revisores, 2026-12-30: técnica (`claude-sonnet-5-6`, effort medium) y dominio (`claude-opus-5-6`, effort medium).

### Técnica

- **Aceptado** — Crítico: sin salida definida si el `develop` local no puede integrar lo ya publicado → decisión 19, AND nuevo en «Arrancar una fila publicada…», Approach y test lento
- **Aceptado** — Importante: «Sin remoto, vale el contador local» sigue diciendo que con trabajo propio no marca → `MODIFIED`; decisiones 3 y 4 fijan la fila sin publicar
- **Aceptado** — Importante: al renumerar no se sabe qué se publica → decisión 3: la fila renumerada no está en el remoto y sigue como hoy
- **Aceptado en parte** — Importante: `commit-tree` se salta el pre-commit y podría publicar un roadmap inválido → decisión 14 nombra lo que se pierde. No se valida antes de publicar: la capacidad ya manda marcar aunque otra fila esté mal
- **Aceptado en parte** — Importante: el aviso en la CI y su coste → decisión 10: la CI de este repo no corre `sdd roadmap check`. Comprobado que `kit:roadmap` va sin caché y que la CLI limpia el entorno de git. Sin una pasada única de `git log`: el coste es por fila `🔄`, y son pocas
- **Aceptado** — Importante: `id6` no sale en ninguna orden de la previsión → la sección dice qué se lanza en cada tanda y por qué el precio es el de `id5`
- **Aceptado** — Importante: falta la lista de pasos que cambian con su escenario → «Previsión de coste»
- **Aceptado en parte** — Importante: `PRODUCT.md` y `sdd-config` dicen que un push se confirma → `PRODUCT.md` y la ADR, al Scope. `sdd-config` no se toca: su pregunta habla del merge del cierre (decisión 15)
- **Aceptado** — Menor: las filas arrancadas sin `Rama:` no se retoman → decisión 18, con su salida
- **Aceptado** — Menor: «sigue con la spec» pasa sin ejecutar el arranque → el THEN y la fila de `id6` exigen `sdd id claim` con `ya es tuya; sigue`

### Dominio

- **Aceptado** — Crítico: «Sin remoto…» contradice el delta → `MODIFIED`, y su frase en la tabla de lo retirado
- **Aceptado** — Crítico: «Al arrancar, el push a la integración decide…» manda parar al relanzar → `MODIFIED`
- **Aceptado** — Crítico: publicar siempre choca con `control-profiles` y `PRODUCT.md` → `control-profiles` en Capacidades, con su `MODIFIED` y su regla; `PRODUCT.md`, al Scope
- **Aceptado** — Importante: la decisión 13 decía «no cambia» y el delta quitaba la etiqueta → la decisión 13 explica los dos casos. En el código, la fila ya publicada no lleva etiqueta hoy
- **Aceptado** — Importante: `tracker` no distinguía la fila sin publicar → limitado a la fila que está en `origin/develop`
- **Aceptado** — Importante: el `🔄` que vive solo en local no tenía regla → la misma de persona y rama, en la decisión 6 y en el delta
- **Aceptado** — Importante: filas `🔄` en local y `⏳` en el remoto al actualizar → AND nuevo (relanzar lo publica) y aviso para el changelog en la decisión 18
- **Aceptado** — Importante: el Intent prometía más de lo que cubre → acotado, y AND con las tres excepciones
- **Aceptado** — Importante: faltaban «Límites», «Dónde viven los datos», «Idioma» y «Regla ante conflicto» → en el delta
- **Aceptado** — Importante: el delta omitía la fila sin asignar, las dos sesiones y qué commit manda → tres AND, y la decisión 7 corregida

## Ronda 2

Un revisor con los siete puntos (`claude-sonnet-5-6`, effort medium), sobre la spec corregida, porque la ronda 1 tuvo cuatro Críticos aceptados.

- **Aceptado** — Crítico: con el `🔄` solo en local y la fila `⏳` en el remoto, un requisito publica y otro dice «ya es tuya» → primero se intenta publicar; la regla de persona y rama vale si no se puede (decisión 6 y los dos AND)
- **Aceptado** — Crítico: un `🔄` local antiguo no lleva `Rama:` y la regla de retomada lo pararía → se publica con la rama actual si no lleva ninguna; con la de otra rama, para
- **Aceptado** — Importante: `tracker` se quedaba sin retomada → excepción en su AND y un THEN propio
- **Aceptado** — Importante: el merge que integra el `🔄` podría contar como arranque → no cuenta, con AND y test
- **Aceptado** — Importante: no decía qué pasa con `develop` local y la rama al retomar → se ponen al día, como al arrancar
- **Aceptado** — Importante: el RED de `id6` no decide si se edita la skill → el GREEN corre con la CLI cambiada y las skills sin tocar; su rojo decide
- **Aceptado** — Menor: `id6` pasaba aunque el agente preguntara o reservara otro id → en su criterio
- **Aceptado** — Menor: el escenario del aviso no distinguía otras ramas → AND nuevo y test
- **Aceptado** — Menor: arrancar sin rama no se retoma y no estaba en ✋ → decisión 5
