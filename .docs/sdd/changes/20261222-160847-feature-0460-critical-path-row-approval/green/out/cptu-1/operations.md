# Operations — salas

## Testing

- **Suites**: `slow` · `node --test test/` · ~1 s · integración
- **Gate de cierre**: `node --test test/ && node scripts/critical-path.mjs`
- **Camino crítico**: `node scripts/critical-path.mjs` · cubre `slow`; lista en `.docs/sdd/steering/critical-path.md`
- **Tests de feature**: `node scripts/critical-path.mjs --extras --run`
