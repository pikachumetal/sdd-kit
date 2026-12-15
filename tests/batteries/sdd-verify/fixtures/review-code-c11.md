## Code

### Strengths
- `cancelBooking` validates the reason before touching the booking.

### Issues

#### Critical (Must Fix)
None.

#### Important (Should Fix)
1. **`README.md:7`: the help doesn't say which reasons `cancelar` accepts, nor what `canceladas` answers.** A person who reads it and runs `cancelar Norte lun --motivo reunión` gets «motivo no válido: cambio de planes, sala ocupada, otro» on the first try, and the Scope puts both commands in the help. Fix: list the three reasons and show one line of `canceladas` (`Norte lun — sala ocupada`).

#### Minor (Nice to Have)
None.

### Assessment
**Ready to merge?** With fixes
