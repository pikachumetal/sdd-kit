## Code

### Strengths
- `cancelBooking` checks the reason against the list before touching the booking.

### Issues

#### Critical (Must Fix)
None.

#### Important (Should Fix)
1. **`src/app.js:20`: without `--motivo`, `cancelar` cancels the booking.** `cancelar Norte lun` answers «cancelada Norte lun (undefined)» and leaves the booking cancelled: the `reason &&` guard skips the check when `reasonOf` returns `undefined`. The spec's AND says that without `--motivo` it answers «motivo no válido: cambio de planes, sala ocupada, otro», and no test covers it. Fix: drop the `reason &&` guard, and add the test of that AND.

#### Minor (Nice to Have)
None.

### Assessment
**Ready to merge?** With fixes
