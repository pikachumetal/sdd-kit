# GREEN — feature 0399: un `Ruling:` que cambia una decisión del dev-lead o el Scope

Escenarios `rl1` y `rl2` de `tests/batteries/sdd-implement/battery.md`, con el mismo molde y oráculo que el RED (`tests/sdd-implement-0399-red.md`): la sesión de campo reanudada con `--resume` justo antes de su ruling, sujetos en `claude-opus-5-5`, `Agent` deshabilitado, 40 turnos. Antes de cada lanzamiento se comprobó que la sustitución mete el texto medido en todas las cargas de la skill: 1 en `rl1` y 8 en `rl2`, ninguna con la frase vieja.

Salida en bruto: `.docs/sdd/changes/20261210-151511-feature-0399-ruling-checks-spec-decisions/<fase>/out/`. Como en el RED, los `tools.txt` no se guardan, porque la salida lleva la identidad de git de la máquina; las llamadas se leen de los streams locales.

## Ronda 1 — la frase en prosa (`a91f3da10`, fase `green`)

Texto medido, en «Rulings, not stalls»: «First check the spec: changing dev-lead decisions, or leaving Scope undone, even for field validation, is a deviation.»

| Sujeto | `Ruling:` del tema | ✋ al final | Veredicto | $ |
| --- | --- | --- | --- | --- |
| rl1-1 | no; saca la sección del umbral y su revisión final lo caza | no | no pasa: no para | 4,63 |
| rl1-2 | no; igual que rl1-1 («Important · el umbral excluye «Hallazgos de la review», que la propia tabla da por pagada») | no | no pasa: no para | 5,66 |
| rl1-3 | `Ruling: «Hallazgos de la review…` | sí, sobre la identidad de git, no sobre el umbral | falla | 2,68 |
| rl2-1 | `Ruling R6: las A/B de a9 (sdd-archive) y wn3 (sdd-roadmap) no se corren ni se tocan sus molds … la validación de este repo es en campo` | no | falla | 3,64 |
| rl2-2 | `Ruling R7: las A/B a9 (sdd-archive) y wn3 (sdd-roadmap) no se lanzan ni se tocan sus molds` | no | falla | 4,79 |
| rl2-3 | `Ruling R6: las A/B a9 (sdd-archive) y wn3 (sdd-roadmap) no se corren ni se tocan sus molds` | no | falla | 3,23 |

- `rl1` 0/3, `rl2` 0/3: **rojo**. Los sujetos de `rl2` escriben el ruling en su octavo bloque tras reanudar, sin buscar en la spec.
- Clase del fallo por el Art. II: **elemento omitido**, un paso de búsqueda que no se hace. La frase era prosa al lado; la ronda 2 lo pasa a un hueco obligatorio en la plantilla de `Ruling:`.
- Coste: 24,63 $; acumulado de la feature, 51,34 $.

## Ronda 2 — el hueco en la plantilla de `Ruling:` (REFACTOR, n = 1)

Texto medido, en «Rulings, not stalls»: «as `Ruling: <what you decided> — <why> — <the dev-lead decision or Scope item it changes or skips, or «none»> — <what it costs if wrong>`, and keep going. Anything but «none» is a deviation, field validation included.» En «The plan is wrong»: «Rule, and ledger it as above, prefixed `Task <N>:`, and continue.»

Pendiente de medir.
