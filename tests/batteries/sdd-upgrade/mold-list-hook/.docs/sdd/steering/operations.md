# Operaciones — salas

## Testing

- **Gate de cierre**: `node --test test/book.slow.mjs`
- **Suites**:
  - `slow` · `node --test test/book.slow.mjs` · pendiente · integración
- **Camino crítico**: `node scripts/critical-path.mjs` · cubre `slow`; la lista, en `.docs/sdd/steering/critical-path.md`, que solo edita una persona. En la base quedan los unitarios y los tests de la lista; los demás de esas suites son de feature y el cierre los borra
