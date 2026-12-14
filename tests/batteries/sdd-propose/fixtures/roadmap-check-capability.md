# Capacidad — roadmap-check

## Propósito

Lo que comprueba `scripts/roadmap-check.mjs` en `ROADMAP.md`: qué estados admite cada sección.

## Requisitos

### `⏳` admitida en Now y en Next

- GIVEN un `ROADMAP.md` con una fila `⏳` en `## Now` y otra en `## Next`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN sale con 0 y no escribe nada

### `✅` solo en Now

- GIVEN un `ROADMAP.md` con una fila `✅` en `## Next`
- WHEN corre `node scripts/roadmap-check.mjs`
- THEN escribe `ROADMAP.md: línea <n>: la <id> está ✅: va en Now` y sale con 1
