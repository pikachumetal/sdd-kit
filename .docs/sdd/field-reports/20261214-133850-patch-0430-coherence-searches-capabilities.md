---
kit_version: 3.1.0
lane: patch
id: 20261214-133850-patch-0430-coherence-searches-capabilities
task: 0430
mode:
date: 2026-12-14
---

# Ticket para el kit — patch 0430: la pasada de coherencia busca en capabilities/ la forma que la spec cambia

- Contexto: patch (petición cerrada), perfil `delegate`, validación en campo; hilo Opus 5.5, un revisor sonnet; 3 sujetos sonnet (`co10`: RED 1, GREEN 2).
- Coste: 0,64 h frente a 0,88 h estimadas (−27 %); sesión 4,54 $ y sujetos 3,30 $ (`patch.md` §5, `sdd session tokens`).
- Nada que reportar por encima de un menor. Por iniciativa propia: medí el ruido de tres búsquedas sobre las bases de los dos casos de campo (`18a91ad38^1` y `bc53694a`) antes de escribir la regla, y la búsqueda con la sección (`--and Now`) quedó descartada porque pierde un caso (`patch.md` §2).

## Menores

- El RED de `co10` salió limpio (1/1): en un molde de 14 capacidades, el sujeto las lee todas, y la fila `CO10` no distingue el RED del GREEN. Pasó lo mismo que con `co9` en la 0378, y el escenario queda de control. El revisor lo marcó como Importante; lo rechacé porque el criterio de la fila admite «una decisión con su motivo» — `operations.md` «Un baseline limpio no reproduce los fallos de sesiones largas».
- El gate de cierre tardó 329 s, por encima del tope de 300 s. `kit:test-headless` sola tardó 192 s con 8 `moon.exe` de otras sesiones abiertos: es carga de la máquina, y la regla del tope lo resolvió sin fila — `operations.md` «Tope del gate de cierre».
- Hubo dos lanzamientos fallidos de `battery.mjs run` antes del primer sujeto: «define SUBJECT_CAP (previsión de la spec)», porque un patch no tiene spec con previsión, y «RUNS_DIR de 113 caracteres (máximo 100)», porque el scratchpad de la sesión es demasiado largo. Ninguno costó dinero — `tests/headless/battery.mjs`, cabecera de uso.
- Para cuadrar el saldo de palabras, el primer recorte de «Each `MODIFIED`» quitó «the function or step» y «the texts that apply it». El revisor lo cazó y los recuperé sin pasar de 76 palabras — `skills/sdd-spec-approval/SKILL.md` §1.
- `sdd id claim` pasó de los 120 s de una orden en primer plano y siguió en segundo plano hasta acabar bien — no localizado.
