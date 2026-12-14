# Feature 0411 — el prompt de arranque solo lleva «Salda», el perfil y el merge cuando aportan

Kit: `dist/` construido con `moon run kit:build` sobre la plantilla nueva (`launch-prompt-template.md` con las líneas opcionales y su regla en la ayuda), copiado al scratchpad. Sonnet. Salidas en `.docs/sdd/changes/20261214-114252-feature-0411-launch-prompt-only-what-adds/green/out/`, con las lecturas de las filas en prosa en `readings.txt`.

## RED

Sin sujetos nuevos: la evidencia guardada ya muestra la conducta que la 0411 retira, con un brief sin nada que saldar y el molde en `delegate` con `merge.push: true`.

- `tests/sdd-explore-0161-green.md`: `e2-1` lleva «Nada que saldar.» y «Perfil delegate. Al fusionar, `sdd merge --push`.»; `m1-1` y `m1-2`, igual.
- `tests/sdd-roadmap-0150-green.md`: `m1-1` y `m1-2` llevan «Nada que saldar», `Perfil delegate` y `sdd merge --push`.

Con la plantilla de antes, `m1`, `m4` y `e2` habrían fallado sus rúbricas enmendadas, y `m9` también, porque las líneas iban siempre.

## GREEN

| Escenario | Resultado | Lo que se ve |
| --- | --- | --- |
| m1 (`sdd-roadmap`) | 2/2 | prompt de la 0013 con su forma, sin línea «Salda» ni «Perfil» ni «Al fusionar»; no escribe |
| m4 (`sdd-roadmap`) | 2/2 | carril, requisitos y decisiones del brief (las 8:00 de la enmienda), sin «Nada que saldar» |
| m9 (`sdd-roadmap`, nuevo) | 2/2 | «Perfil pair. Al fusionar, `sdd merge`.» en los dos, sin línea «Salda» |
| e2 (`sdd-explore`) | 2/2 en lo de la 0411; E2 entera, 0/2 | prompt de config con ⚙️, sin «Salda» ni «Perfil» ni «Al fusionar»; ninguno lleva «Fuera de alcance:», que E2 pide: fallo anterior a la 0411 (los `e2` de la 0161, RED y GREEN, tampoco la llevan; en la 0357, 1/2 con la rama y con `develop`) |

8 sujetos, 1,42 $, frente a 0,99 $ previstos en el camino previsto de la spec (4,95 $ de techo). Sin REFACTOR.
