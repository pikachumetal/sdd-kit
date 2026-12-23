---
id: 20261223-124749-feature-0456-codex-install
title: Tasks — El kit funciona instalado en Codex
spec: ./spec.md
plan: ./plan.md
created: 2026-12-23
---

# Tasks — El kit funciona instalado en Codex (registro vivo)

- **Spec**: `./spec.md`
- **Plan**: `./plan.md`
- **Rama**: `feature/0456-codex-install`

## Estado de las tasks

| # | Task | Status | Commit | Notas |
| --- | --- | --- | --- | --- |
| 1 | El hook de sesión responde a Codex | done | 086f548aa | |
| 2 | El build deja `dist/` instalable en Codex | done | 690897389 | |
| 3 | Puerta medida en Codex y documentación | done | f994d516d | 9 de 9 y 3 de 3 |

## Verificación por task

- [x] Task 1 — `pnpm exec vitest run test/hook` y `moon run cli:typecheck`
- [x] Task 2 — `test/kit/dist.test.ts`, los dos `plugin validate` y la medida con el modelo falso
- [x] Task 3 — `moon run cli:test-docs`, `spec words` y `decision check`

Revisión final: Spec opus+high, con arreglos (1 Important, 2 Minor) · Código sonnet+high, lista (4 Minor) · Arquitectura opus+high, lista (4 Minor), sobre f994d516d
Pasada de fix: juntada en el cierre, 6 hallazgos: 1 RED→GREEN, 5 de documentación, evidencia o cobertura
Re-revisión: juntada en el cierre, sdd-kit:effort-high + opus, limpia (6 de 6 resueltos, 1 Minor nuevo en el README)

## Fixes adicionales (trabajo descubierto fuera de scope; el tercero abre el freno de alcance)

| Descubierto | Causa raíz | Decisión | Commit |
| --- | --- | --- | --- |

## Rulings

- La primera tanda de sesiones reales se descarta y se repite — corrió sin el kit porque `codex plugin add` falló con «Access is denied» — si se contaran, medirían Codex sin kit
- El README nombra Antigravity y Codex también en su primera frase, y dice que se repita `codex plugin add` si falla — la frase decía solo Claude Code y el fallo salió en la medida — dos líneas de README
- Los dos tests que lanzan procesos se quedan en la suite rápida — sus gemelos de Antigravity hacen lo mismo y tardan menos de 2 s; en `*.slow`, el cierre los borraría — moverlos de fichero
- Los adaptadores de los tres programas siguen en `session-start.js` — partirlo ahora no lo pide nadie; con un cuarto programa conviene un fichero por adaptador — un refactor posterior
- Una sesión de Codex reanudada tras actualizar conserva la ruta borrada de la CLI — la spec aprobada fija que `resume` no escribe nada; el README lo avisa y va al ticket — la CLI falla en esa sesión hasta abrir otra
- El rojo del gate en `run.test.ts` no es de la rama — un timeout de 30 s que no se repite, en verde solo en la rama y en `develop`; fila en `debt.md` — un test roto en `develop`
