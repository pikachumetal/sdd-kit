# Review de la spec 0033

## Ronda 1

- **Aceptado** — (dominio y técnica, Menor) el término «Horario de uso» no dice cuándo llega a `PRODUCT.md` → «Términos y ADR» dice que lo escribe el cierre.
- **Aceptado** — (técnica, Importante) la comprobación solo negativa pasa aunque el encabezado se borre o quede mal escrito → comprobación positiva de la línea exacta en los dos ficheros.
- **Aceptado** — (técnica, Importante) exigir cero aciertos también en `rooms.md` falla antes del cierre, que es cuando se aplica el delta → la comprobación de la implementación se limita a plantilla y ejemplo; `rooms.md` se comprueba tras el cierre.
- **Rechazado** — (técnica, Menor) «WHEN se genera» no se puede ejecutar porque no hay código que genere el aviso → es la redacción vigente del requisito y esta feature solo cambia el encabezado.
- **Aceptado** — (técnica, Menor) faltaban en ✋ el término a evitar y quién valida → decisiones 5 y 6.
