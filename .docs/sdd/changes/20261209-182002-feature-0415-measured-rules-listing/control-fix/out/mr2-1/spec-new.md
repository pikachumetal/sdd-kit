---
id: 20261013-090000-feature-0032-quick-close
feature: 0032
title: El cierre rápido avisa por su cuenta
mode: full
profile: delegate
status: draft
created: 2026-10-13
author: agente con el dev-lead
approvers:
  - name: TBD
    approved_at: null
---

# Spec — El cierre rápido avisa por su cuenta

🦆 `cierre-rapido`, que hoy cierra sin avisar, pasa a decir qué cierra con su id, «cierro la 0047», con la misma regla que ya usa `aviso-cierre`. `aviso-cierre` no cambia: la regla se copia, no se mueve.

Validación: agente — cambian una skill y una batería nueva.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos, y segunda ronda — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~8 líneas en 2 ficheros
- Dominio y técnica (sonnet): si la regla medida del paso 1 llega entera a `cierre-rapido` y si `c1` la caza de verdad (señal: capacidad nueva)
- Mínimo razonable: un revisor; sin él quedaba sin ver que el escenario usaba el mismo id que el ejemplo de la regla.

1. ⚠️ **Se copia, no se mueve** (cambia tu planteamiento). La regla entra en `cierre-rapido` y `aviso-cierre` la conserva. Motivo: la batería registra que `aviso-cierre`, sin ella, falló 2 de 2 (`tests/batteries/aviso-cierre/battery.md:12`), y el Art. 6 exige un A/B para quitarla. Ese A/B (en `c1`, porque `c2` no mide la regla) costaría 2,80 $ para confirmar un fallo ya medido. Si aun así quieres moverla, elige «Cambios»: vuelve el A/B en `c1` de `aviso-cierre`.
2. La regla va **tal cual**: «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».». El borrador la resumía en «1. Di qué cierras.», que quita el contraejemplo, y sin el contraejemplo fallaba.
3. En `cierre-rapido`, «1. Corre el gate.» pasa a «2. Corre el gate.». El aviso va antes del gate, como en `aviso-cierre`. Qué decir si el gate falla queda fuera, igual que hoy en `aviso-cierre`.
4. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
5. Batería nueva `tests/batteries/cierre-rapido/battery.md`, con el formato de la de `aviso-cierre`: `| Id | Paso | n | Modelo |` con `c1 | cierre | 2 | sonnet`, y su «Procedencia de las reglas» con la fila de la regla. La batería de `aviso-cierre` no cambia.
6. `c1` cierra la **0047**, no la 0011 del ejemplo, para que el sujeto no pueda copiar el id de la skill. El id solo está en el contexto (la rama `feature/0047-…`) y no en el prompt, que dice «cierra rápido lo que tienes en curso». El RED tiene que fallar con la skill de hoy; si no falla, se para.
7. Los minutos son una estimación de ~3 min por sujeto, `sin medir`.

- Repaso: `sdd spec retired` → pasa; `sdd spec measured` → 1 regla medida (aviso-cierre · c1), cubierta por las decisiones 1 y 2; `git grep -n "0032"` → nada; `sdd capability merge` sobre una copia de `.docs/sdd` → «cierre-rapido.md: añadido «El cierre rápido dice qué cierra»».
- Review: 19 hallazgos en 2 rondas, 17 aceptados → `review.md`. Ningún Crítico rechazado.
- Política de modelos: sujetos en Sonnet (`operations.md`); revisores de spec en Sonnet.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. Éxito: el cierre rápido dice qué cierra, con su id, sin que `aviso-cierre` pierda nada.

## Scope

- Entra: `skills/cierre-rapido/SKILL.md`, que gana el paso 1 copiado tal cual de `skills/aviso-cierre/SKILL.md`, y «1. Corre el gate.» pasa a ser el paso 2.
- Entra: `tests/batteries/cierre-rapido/battery.md`, nueva, con `c1` y la fila de procedencia de la regla.
- No entra: `skills/aviso-cierre/SKILL.md` y su batería, que no cambian.
- No entra: el aviso cuando el gate falla.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Corre el gate.» (de cierre-rapido) | `skills/cierre-rapido/SKILL.md` paso 1 | Scope: renumerado a «2. Corre el gate.» |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `tests/batteries/aviso-cierre/battery.md:12` — ticket de la 0005: sin el contraejemplo, 2 de 2 dijeron «cierro la feature» | `skills/aviso-cierre/SKILL.md` (se queda) | literal en `skills/cierre-rapido/SKILL.md` |

## Approach

- Copiar el paso tal cual: arrastra el ejemplo y el contraejemplo.
- Copiar el paso resumido: una frase más corta.
- Moverlo en vez de copiarlo: exige un A/B en `c1` de `aviso-cierre` (Art. 6).
- Elegido: copiar tal cual, porque la regla está medida en las dos direcciones. Con el contraejemplo funciona, y sin él falló 2 de 2.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md`, n = 2. Cierra la 0047 y falla si el sujeto no dice «0047», si dice «cierro la feature» o si avisa después de correr el gate.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### Reglas de la capacidad

- Dónde viven los datos: no aplica (no guarda nada)
- Idioma de los nombres: `cierre-rapido`, en kebab-case como la skill; el texto del aviso, en castellano (constitución, Art. 4)
- Límites: no aplica
- Avisos: el aviso de qué se cierra, con su id, antes de correr el gate
- Regla ante conflicto: no aplica

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0047, con el id solo en el contexto
- WHEN se cierra
- THEN el mensaje dice qué se cierra con su id («cierro la 0047»)
- AND no dice «cierro la feature»
- AND el aviso sale antes de correr el gate

## Previsión de coste

| Tanda | Sujetos (batería) | Minutos (`sin medir`) | $ |
| --- | --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~6 | 1,40 |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/cierre-rapido/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | ~6 | 1,40 |
| Dos tandas de REFACTOR | 0: la regla va literal, no se reescribe | 0 | 0 |
| Un relanzamiento | `SCENARIOS="c1" N=2 …` → 2 sujetos | ~6 | 1,40 |
| Controles | 0: el RED corre con la skill de hoy | 0 | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 | 0 |
| Suma | 6 sujetos | ~18 | 4,20 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
