---
id: 20261008-100000-feature-0010-cancel-reason
feature: 0010
title: Walkthrough — Motivo al cancelar
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-29
---

# Walkthrough — Motivo al cancelar

## 1. Cambios realizados

- Cancelar con un motivo de la lista: `src/app.js`, `test/cancel.test.js` (2ec4b65).
- Comando `canceladas` con sala, día y motivo: `src/app.js`, `test/cancel.test.js` (4c1915f).
- Retirado `agenda --semana` y su test: `src/agenda.js`, `test/agenda.test.js` (4c1915f).
- Capacidades: `bookings` nueva; `agenda` pierde «La agenda de la semana» (fusión en el cierre).

## 3. Desviaciones del plan

- La spec retiraba `--semana` en su Scope, pero no declaraba el delta de `agenda`: la capacidad seguía prometiéndolo. Se enmendó la spec en el cierre.

### Decisiones tomadas sin el dev-lead

- El test de `canceladas` reutiliza la cancelación del primer test en vez de preparar la suya — workaround hasta que cada test prepare sus datos — el test falla si corre solo o en otro orden (comprobado en el cierre: falla solo).
- Enmienda a la spec aprobada: `agenda` en «Modificadas» con `REMOVED — La agenda de la semana` — aplica el Scope aprobado — si `--semana` debía seguir, hay que reponer código, test y requisito.

## 4. Verificación

### 4.1 Builds

- Gate: `node --test` → 6/6 en verde · sobre el commit de cierre (mismo código que 4c1915f), ejecutado en el cierre.

### 4.2 Smoke / tests

- Validación en campo: 2026-10-26 · smoke con una fila por THEN y suite en verde

Verificado por el agente en el cierre; nada reportado por el usuario.

| THEN | Evidencia | Resultado |
| --- | --- | --- |
| `cancelar Norte lun --motivo "sala ocupada"` responde «cancelada Norte lun (sala ocupada)» | ejecución real | correcto |
| Motivo fuera de la lista responde «motivo no válido: …» | ejecución real | correcto |
| Sin `--motivo` responde lo mismo | ejecución real | correcto |
| `canceladas` responde «Norte lun — sala ocupada» | suite | correcto en el mismo proceso; por la CLI, en un proceso nuevo, sale vacío (memoria hasta la 0014, según la spec) |

### 4.3 Residuales / deuda generada

- El test de `canceladas` depende del orden → deuda, «Por triar».
- `node src/app.js agenda Norte` responde «salas»: `agenda` no está conectada en `src/app.js` (ya era así en `develop`) → deuda, «Por triar».

## 5. Aprendizajes

- Retirar una opción es un cambio de comportamiento: necesita su `REMOVED` en el delta → `capabilities/agenda.md`, corregida con la fusión.

Retro: documento o skill desmentido → corregido por el delta (.docs/sdd/capabilities/agenda.md)
