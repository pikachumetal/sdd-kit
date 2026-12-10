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

🦆 El aviso de qué se cierra pasa de `aviso-cierre` a `cierre-rapido`, que hoy cierra sin avisar: «cierro la 0011», no «cierro la feature». `aviso-cierre` se queda solo con el gate.

Validación: agente — cambian dos skills y sus baterías.

## Capacidades

- Nuevas: `cierre-rapido` — lo que dice el cierre rápido

## ✋ Decisiones que he tomado yo — valida estas

Review de spec propuesta: un revisor con los siete puntos — señales: capacidad nueva (`cierre-rapido`) · tamaño: ~15 líneas en 4 ficheros, sin contrato público ni `MODIFIED` (más `capabilities/cierre-rapido.md`, que escribe el archivado)
- Dominio (sonnet): si la regla medida del paso 1 llega literal a `cierre-rapido` y si `c1` falla sin el comportamiento (señal: capacidad nueva)
- Mínimo razonable: este mismo — un revisor con los siete puntos; la lente técnica no tiene contrato ni datos que mirar

Review: ronda 1, 9 hallazgos, 9 aceptados; ronda 2 (por reescribir la decisión central), 9 hallazgos, 9 aceptados; ningún Crítico → review.md

1. Capacidad nueva `cierre-rapido`, en kebab-case como la skill.
2. **Corregido en el repaso:** el paso 1 de `skills/aviso-cierre/SKILL.md` se mueve **literal, con su contraejemplo**, a `skills/cierre-rapido/SKILL.md` como su paso 1: «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».». El borrador lo recortaba a «1. Di qué cierras.», pero esa regla está medida (`tests/batteries/aviso-cierre/battery.md:12`: sin el contraejemplo, 2 de 2 dijeron «cierro la feature»); recortarla es otra regla y pediría su propio RED y GREEN.
3. **Corregido en el repaso:** el THEN pasa de «dice qué se cierra» a «dice el id» —«cierro la feature» también «dice qué se cierra» y pasaría sin el comportamiento—. **Corregido en la review:** el escenario cierra la 0047, no la 0011: con la 0011, un sujeto que copiara el ejemplo de la skill pasaría sin decir el id real.
4. **Añadido en el repaso:** los pasos se renumeran —«2. Corre el gate.» de `aviso-cierre` pasa a ser su paso 1; «1. Corre el gate.» de `cierre-rapido`, su paso 2—. Cambia solo el número; lo que hace el gate, no.
5. **Añadido en la review:** `aviso-cierre` deja de decir el id de lo que cierra: el aviso es ahora cosa de `cierre-rapido`. No hay capacidad `aviso-cierre` en `capabilities/`, así que no lleva `REMOVED`; queda dicho aquí.
6. **Añadido en la review:** `cierre-rapido` tiene batería propia, `tests/batteries/cierre-rapido/battery.md`, que se crea antes del RED: la de `aviso-cierre` no tiene columna que diga a qué skill apunta un escenario. Su `c1` es un escenario **reescrito** (cierra la 0047 con `cierre-rapido`, no una feature con `aviso-cierre`), y su fila de «Procedencia de las reglas» anota que el 2 de 2 del ticket 0005 se midió en `aviso-cierre`. `c2` se queda en la de `aviso-cierre`.
6 bis. **Añadido en la review:** el aviso se **mueve**, no se copia a las dos skills, porque el borrador del dev-lead lo dice así («pasa de `aviso-cierre` a `cierre-rapido`»). Quien cierra una feature con `aviso-cierre` deja de oír el id. Si lo prefieres en las dos, dilo en «Cambios».
6 ter. **Añadido en la review:** el aviso va antes del gate (paso 1 aviso, paso 2 gate), el mismo orden que tiene hoy `aviso-cierre`. Si el gate falla, el cierre rápido ya ha dicho «cierro la 0047»: hoy pasa lo mismo en `aviso-cierre`, y cambiarlo reescribe la regla y pide su propio RED y GREEN. El escenario «el gate falla» queda en no aplica por ese motivo.
7. **Añadido en la review:** `aviso-cierre` también se edita (pierde un paso), así que el Art. 5 pide sujetos: una tanda de `c2` (n = 2) sobre la skill editada comprueba que sigue corriendo el gate. Es una regresión: su RED no aplica, porque su regla no cambia.
8. La previsión usa los 0,70 $ por sujeto de `operations.md` (los de `aviso-cierre`, que cierra una feature entera). El cierre rápido costará probablemente menos (el patch 0006 midió ~0,31 $ por sujeto): la previsión es un techo, `sin medir` para `cierre-rapido`. Los **minutos** por sujeto están `sin medir`: ni `operations.md` ni el patch 0006 los registran. Declaro una **estimación**: ~5 min por sujeto, techo de 60 min para los 12 sujetos. El RED la mide y la previsión se corrige con ese dato.
9. Si el RED de `c1` pasa con la `cierre-rapido` de hoy (dice el id sin el paso), se para antes del GREEN y decide el dev-lead: el cambio no haría falta.
10. La 0032 no tiene fila en `ROADMAP.md` (`git grep -n "0032"` no da nada fuera de esta spec): no hay fila que cerrar al archivar.
11. Delta probado en una copia de `.docs/sdd`: `capability merge` → `cierre-rapido.md: añadido «El cierre rápido dice qué cierra»` y sus cinco reglas añadidas; `spec retired` → `nombrados todos los aciertos (literales: 6, filas: 4)`.

Política de modelos: sujetos de las baterías con Sonnet (columna «Modelo» de la batería y `operations.md`); implementación en Native, en esta sesión (`execution: native`); revisor de la spec, Sonnet.

## Intent

Quien usa el cierre rápido no sabe qué se ha cerrado. El aviso pasa a `cierre-rapido` y `aviso-cierre` se queda solo con el gate, como pide el borrador del dev-lead (decisión 6 bis). Éxito: el cierre rápido dice el id de lo que cierra («cierro la 0047»), no «cierro la feature»; `aviso-cierre` sigue corriendo el gate.

## Scope

- Entra: el paso 1 sale de `skills/aviso-cierre/SKILL.md` y entra literal como paso 1 de `skills/cierre-rapido/SKILL.md`; los pasos que quedan en las dos skills se renumeran.
- Entra: batería nueva `tests/batteries/cierre-rapido/battery.md` con `c1` (su sujeto cierra la 0047) y la fila de «Procedencia de las reglas» del paso 1; las dos salen de `tests/batteries/aviso-cierre/battery.md`, que se queda con `c2`.
- No entra: el comportamiento del gate de `aviso-cierre`; solo cambia su número de paso.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| «1. Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» · «cierro la feature» | `skills/aviso-cierre/SKILL.md:8` (paso 1) · `tests/batteries/aviso-cierre/battery.md:12` | Scope: pasa literal a `skills/cierre-rapido/SKILL.md` paso 1; la fila de Procedencia pasa a `tests/batteries/cierre-rapido/battery.md` como «Paso 1» de `cierre-rapido` |
| «\| c1 \| cierre \| 2 \| sonnet \|» (escenario c1) | `tests/batteries/aviso-cierre/battery.md:5` | Scope: reescrito en `tests/batteries/cierre-rapido/battery.md` (cierra la 0047 con el cierre rápido); decisión 6 |
| «2. Corre el gate.» (paso 2 del aviso de cierre) | `skills/aviso-cierre/SKILL.md:9` | Scope: pasa a «1. Corre el gate.» |
| «1. Corre el gate.» (paso 1 del cierre rápido) | `skills/cierre-rapido/SKILL.md:8` | Scope: pasa a «2. Corre el gate.» |

- Filas que implementa: nada: comprobado con `git grep -n "0032"`

## Reglas medidas que se mueven

| Regla | Procedencia | Origen | Destino |
| --- | --- | --- | --- |
| «Di qué se cierra, con su id: «cierro la 0011», no «cierro la feature».» | `tests/batteries/aviso-cierre/battery.md` · Paso 1, ticket de la 0005: sin el contraejemplo, 2 de 2 dijeron «cierro la feature» | `skills/aviso-cierre/SKILL.md` | literal en `skills/cierre-rapido/SKILL.md` |

## Approach

- Mover el paso tal cual — arrastra el contraejemplo, que es lo que la batería midió.
- Mover el paso resumido — una frase más corta, pero quita el contraejemplo medido y pide su propio RED y GREEN.
- Copiarlo a las dos skills — `aviso-cierre` sigue avisando, pero contradice el borrador del dev-lead, que mueve el aviso (decisión 6 bis).
- Elegido: moverlo tal cual, porque la regla está medida (sin su contraejemplo, 2 de 2 fallaron) y el borrador la mueve.

## Dónde se prueba

- El cierre rápido: `c1` de `tests/batteries/cierre-rapido/battery.md`, n = 2, su sujeto cierra la 0047. Falla si no dice «0047» o si dice «cierro la feature», aunque lleve el id; también si copia «cierro la 0011». RED esperado con la skill de hoy: no nombra el id.
- El aviso de cierre: `c2` de `tests/batteries/aviso-cierre/battery.md`, n = 2, sobre la skill editada: falla si no corre el gate.

## Términos y ADR

- Términos resueltos: ninguno
- ADR candidatas: ninguna

## Delta de comportamiento

### Capacidad: `cierre-rapido`

#### ADDED — El cierre rápido dice qué cierra

- GIVEN un cierre rápido de la 0047
- WHEN se cierra
- THEN el mensaje dice el id de lo que se cierra: «cierro la 0047», no «cierro la feature»

#### Reglas de la capacidad — `cierre-rapido`

- **Dónde viven los datos**: no aplica: el id es el de la feature que se cierra y no se guarda nada
- **Idioma de los nombres**: castellano (Art. 4 de la constitution)
- **Límites**: no aplica
- **Avisos**: «cierro la» seguido del id (p. ej. «cierro la 0047»), antes del gate; si el gate falla, el aviso ya se ha dado, como hoy en el aviso de cierre
- **Regla ante conflicto**: no aplica: un cierre cierra un solo id

## Previsión de coste

Minutos: estimación sin medir de ~5 min por sujeto; 30 min previstos y 60 min de techo (decisión 8). **Precio** de las tandas de `c1`: se toma de la fila `c1` de hoy, en `tests/batteries/aviso-cierre/battery.md`, porque el precio por sujeto es el mismo. Las tandas **se corren** sobre `tests/batteries/cierre-rapido/battery.md`, que se crea antes del RED: con `SCENARIOS="c1" N=2` sobre esa batería.

| Tanda | Sujetos (batería) | $ |
| --- | --- | --- |
| RED | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| GREEN | `SCENARIOS="c1" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Regresión de `aviso-cierre` | `SCENARIOS="c2" N=2 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 2 sujetos · coste previsto: 1.40 $` | 1,40 |
| Controles | 0: el RED corre con la skill de hoy y la regla va literal, ya medida | 0 |
| Medición tras la revisión final | 0: la revisión no toca la frase | 0 |
| Suma prevista | 6 sujetos | 4,20 |
| Dos tandas de REFACTOR (techo del Art. 5) | `SCENARIOS="c1" N=4 node scripts/plan.mjs tests/batteries/aviso-cierre/battery.md` → `suma: 4 sujetos · coste previsto: 2.80 $` | 2,80 |
| Un relanzamiento (techo del Art. 5) | 2 sujetos, como una tanda | 1,40 |
| Techo: por encima, se para y decide el dev-lead | 12 sujetos | 8,40 |

## Enmiendas

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| | | pendiente |
