---
id: 20261217-102259-feature-0441-closing-tools-split
feature: 0441
title: Walkthrough — Spike: en qué órdenes se van el guion, los documentos y la gate en document-manager
spec: ./spec.md
plan: ./plan.md
status: done
created: 2026-12-17
---

# Walkthrough — Spike: en qué órdenes se van el guion, los documentos y la gate en document-manager

## 1. Cambios realizados

- `orders.mjs` y `out/orders.md` (Task 1, `dd9b44d`, retocado en la pasada de fix, juntada en el commit de cierre). Parte en órdenes los minutos de herramientas de tres pasos: el guion, los documentos y la gate. La muestra son las 10 features de document-manager validadas con la 3.2.x, con la 3.2.1 aparte (3 features). Saca la tabla por orden y por grupo, las repeticiones, la integración de la base y las pasadas de la gate con la 0438. El cuadre por feature y paso no da diferencias, y la salida no lleva nombres del dominio. Reutiliza `steps.mjs` de la 0440, al que solo le añade `export` y la devolución de `ctx` y `lines`.
- `research.md` (Task 2, `379d9ec`, retocado en el commit de cierre).
  - La gate en sí apenas cuesta tiempo al hilo dentro de su paso: 0 min de mediana. El 14,8 de la 0440 es trabajo que viene después de lanzarla.
  - Con la 0438, el hilo espera la gate de 2,4 a 6,9 min por pasada, salvo tras integrar la base (20,4).
  - Hay dos candidatos con minutos: el lint repetido (5,2 min en 2 features) y la gate dentro del guion (14,5 en 3, que la 0438 ya quita). Ninguno abre fila.
  - Sale R1: volver a medir con la 3.2.1 cuando haya 8 features fusionadas.

## 2. Tiempo y coste: estimado vs real

- Tipo: docs
- Estimación de implementación (del plan): 0,8 h (más 0,3 h de revisión: 1,1 h)
- Esfuerzo real: 0,84 h — reloj de la sesión 0,98 h desde 2026-12-17T10:15Z, sin 8 min de espera al dev-lead (3 esperas)
- Desviación: −0,26 h (−24 %) frente a 1,1 h
- Causa de la desviación: sin medir (dentro del ±30 %)
- Compactación: sí, tras la Task 2 (en la validación) → Native
- Modelo del hilo: Opus 5.5, effort no registrado
- Tokens del hilo: 27.651.549 — claude-opus-5-5 27.651.549
- Tokens de subagentes: 3.570.206 en 2 despachos — Re-review final fix 0441 claude-opus-5-5 1.219.702 / 2 min; Final review — Spec axis claude-opus-5-5 2.350.504 / 7 min
- Coste de la sesión: 15,23 $ (hilo 12,40 $ + subagentes 2,83 $)
- Coste de sujetos: no aplica
- Review de spec: no (spike)

## 3. Desviaciones del plan

- La muestra se quedó en 10 y 3 features, no en ~14 y 5. La 1145, la 1230, la 1251 y la 1254 no tenían merge en `dev` al arrancar.
- La 1229 entró en la pasada de fix. Su transcript está en la carpeta del checkout de `dev`, y `orders.mjs` la busca por la rama.
- Cuando corren varias órdenes a la vez, el minuto de herramientas se reparte a partes iguales entre ellas, con prioridad para las de primer plano. Sin ese reparto, la suma pasaba del paso. Es un afinado de la decisión 3 de la spec, que no está en sus Enmiendas.
- La clave de un comando de shell es la primera herramienta reconocida, por prioridad de patrón. Si no hay ninguna, va a una categoría (bucle de sondeo, edición, lectura…), y no a la primera palabra de la decisión 4: la primera palabra salía ilegible y con riesgo de dominio.

### Decisiones tomadas sin el dev-lead

- **Las líneas base de la gate no se corrieron**: el cambio solo toca `.docs/`.
- **La gate fuera de su paso sale por el paso donde cae**, fuera del 90 %, para no contarla dos veces.
- **`--raw <regex>`** imprime los comandos en bruto solo en la terminal, para afinar claves y comprobar de qué esperaban los bucles de sondeo. Nunca escribe en un fichero.
- **La 1133 va aparte en los totales por paso**, fuera de n, mediana y p90. Su hueco de 551 min no cae en esos pasos.
- **La espera de la primera pasada de la 1133**, que nunca avisó de su fin, sale 0 por construcción y la research la da como no medida.
- **Minors diferidos de la revisión final**, 8:
  - «sin cierre» fuera de la línea de resumen;
  - la clave por prioridad de patrón;
  - solo el primer `<tool-use-id>` por entrada;
  - el reparto y las categorías fuera de Enmiendas;
  - R1 sin el bug de la clave;
  - cifras de `--raw` sin fila en `out/`;
  - la 3.2.x incluye la 3.2.1;
  - la comprobación sin dominio no mira slugs cortos.

## 4. Verificación

### 4.1 Builds

Gate: `moon run kit:test-headless cli:typecheck cli:test --affected --base develop` → cli:typecheck: corrió · cli:test: corrió 3060/3075 (15 saltados) · kit:test-headless: saltada (no afectada por la rama)

### 4.2 Validación

Validación en campo: 2026-12-17 · `node .docs/sdd/changes/20261217-102259-feature-0441-closing-tools-split/orders.mjs` → `features: 10 en 3.2.x · 3 en 3.2.1 · cuadre: 0 diferencias > 1 min · sin dominio: sí`. Cada objetivo de `research.md` §2 tiene su fila y su evidencia en `out/orders.md`, o su cuenta en la research. Lo que sale de `--raw` va dicho como tal. Medido con una persona: nada.

Revisión final: eje Spec (`sdd-kit:effort-high` + opus) sobre `379d9ec`: 6 Important y 8 Minor. Los 6 Important se arreglaron en la pasada de fix, juntada en el commit de cierre, y los Minor se difirieron. Re-revisión (`sdd-kit:effort-high` + opus): los 6 Important resueltos y 3 Minor nuevos. Dos se cerraron en el cierre (3 líneas de la research, revisado en el hilo) y uno quedó con ruling (la espera no medida de la 1133).

## 5. Aprendizajes

- Lo medido vive en `research.md`, y lo que propone es la fila R1. No hay aprendizajes para los documentos de anclaje.
- Retro: sin señales

## 6. Adendas
