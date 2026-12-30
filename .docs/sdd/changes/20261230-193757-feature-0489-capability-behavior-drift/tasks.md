---
id: 20261230-193757-feature-0489-capability-behavior-drift
title: Tasks — Preguntar si una capacidad sigue diciendo lo que hace el código
spec: ./spec.md
plan: ./plan.md
created: 2026-12-30
---

# Tasks — Preguntar si una capacidad sigue diciendo lo que hace el código (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0489-capability-behavior-drift`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | La batería y el molde | done | 759047c46 | |
| 2 | El modo, el encargo y el GREEN | done | 202f18681 | |

## Verificación por task

- [x] Task 1 — pasada en seco de la batería, `sdd capability check` del molde y dos ficheros de Vitest
- [x] Task 2 — batería, `kit:build`, `kit:own`, `kit:skill-size` y cinco ficheros de Vitest

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

Revisión final: Spec opus+high, con arreglos (0 Critical, 4 Important, 5 Minor) · Código sonnet+high, con arreglos (0 Critical, 2 Important, 4 Minor) · Arquitectura no (plan), sobre el último commit de la Task 2 con los topes medidos

Pasada de fix: juntada en el cierre, 8 hallazgos; el de las dos salidas, RED→GREEN con CB7
Re-revisión: opus+high, limpia, juntada en el cierre; 3 Minor abiertos: uno medido con `cb4` y dos en «Rulings»

## Rulings

- Task 1: CB2 cubre también cb4 y hay una fila de molde (CBM) — sin ellas nadie mira el recuento 2·0·0 y la batería no deja lanzar — si está mal, sobra una fila
- Task 1: la conducta que falta se prueba suelta en la Task 2, no en la 1 como dice la previsión de la spec — el encargo nace en la 2 — sin coste: es la misma prueba
- Task 1: sigo en Native tras la compactación, aunque el aviso pide SDD — el CLAUDE.md del dev-lead manda sobre el kit y dice «sin subagent-driven ni doble review» con plan claro, y la compactación fue antes de la Task 1 — si está mal, falta una revisión por task
- Task 2: la vigía se para cuando vuelve el subagente — sin eso cada vigía que acaba manda un mensaje de más; es la regla que ya tiene `control-profiles.md`, y la spec pide vigía sin decir cuándo acaba — si está mal, sobran cuatro palabras
- Task 2: cb3 y e1 no se repiten tras el REFACTOR — no toca a quién se despacha ni la entrada — resuelto: los dos se repitieron en la pasada de la revisión final
- Revisión final: una capacidad que no existe se queda sin frase propia — el paso 1 elige con el índice y no cabe otra frase en el tope aprobado — si está mal, compara la más parecida en vez de decir que no existe
- Revisión final: el Overview y el paso 1 siguen diciendo que el código se lee desde el principio — son frases medidas y ninguna sesión leyó antes de despachar — si está mal, se paga una lectura de más
- Revisión final: la regla del puntero está en el punto de «dos o más» y vale también para una — la pasada de arreglos es una y no abre otra — si está mal, con un solo puntero el subagente lee la cita y tiene que seguir el enlace
- Revisión final: ante un segundo cuelgue, «Silence watch» manda parar y preguntar, y la spec pide «sin comparar, <motivo>» — ningún sujeto lo provoca y no cabe otra frase en el tope — si está mal, la sesión pregunta en vez de dar la línea
