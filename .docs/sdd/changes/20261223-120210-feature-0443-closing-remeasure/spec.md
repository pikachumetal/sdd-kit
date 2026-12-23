---
id: 20261223-120210-feature-0443-closing-remeasure
feature: 0443
title: Spike — volver a medir el cierre de document-manager con la 3.2.1
mode: spike
profile: delegate
status: approved
created: 2026-12-23
author: Àngel Delgado
approvers:
  - name: Àngel Delgado
    approved_at: 2026-12-23
---

# Spec — Spike: volver a medir el cierre de document-manager con la 3.2.1

🦆 Al cerrar una feature hay que pasar una comprobación larga, la gate. Hasta la 3.2.0 el agente a veces la repetía mientras recorría el guion de validación, y perdía unos 15 min. La 3.2.1 la lanza en segundo plano, y en tres features pareció funcionar: nadie la repitió en el guion y el agente solo esperó entre 2,4 y 6,9 min cada vez. Tres casos pueden ser suerte, así que se mide igual con las 19 features que se han cerrado después. Sale una tabla nueva al lado de la vieja y un «confirmado» o «no confirmado» para cada una de las dos mejoras.

Validación: agente — la salida es un documento con recuentos que mide un script. Con `validation.mode: field`, se verifica con las tablas, el cuadre del script y el comando de origen de cada cifra.

## Capacidades

- Ninguna, porque investigación.

## ✋ Decisiones que he tomado yo — valida estas

Review de spec: ninguna, por carril. Un spike sin delta no la lleva, como la 0440 y la 0441.

1. **Enfoque: A, copiar `orders.mjs` a esta carpeta con otra fecha de corte; frente a B y C (ver Approach).** La copia solo cambia la constante `SPIKE_START`, y `diff` lo demuestra. `steps.mjs` se importa de la 0440 sin tocarlo.
2. **Corte de la muestra**: `SPIKE_START = 2026-12-23T12:00:00Z`. A esa hora hay 22 features de la 3.2.1 fusionadas y con transcript en esta máquina. Tres son las de la 0441 (1133, 1139 y 1248) y 19 son nuevas.
3. **El veredicto sale de las 19 nuevas.** Las 22 van en la tabla de al lado. Las tres primeras dieron el indicio y no sirven para confirmarlo.
4. **«Esperar la gate en el guion»**: los minutos del grupo «gate de cierre» en el paso guion que da `out/orders.md`, en «Por feature y grupo». Una feature la espera en el guion si pasan de 6,9 min, el techo de O3. Lo cuenta un script corto, `verdict.mjs`. Se calibra con las features de la 3.2.0 de la 0441: tiene que señalar la 1208 (16 min) y la 1224 (14,5), y ninguna más. Aparte, como dato sin umbral, se cuentan las gates lanzadas después de la primera marca del guion.
5. **«Espera por pasada»**: la columna «Espera del hilo» de la tabla «Gate de la 3.2.1», en las pasadas en segundo plano con aviso de fin que no arrancan en el paso documentos. Son las que dieron el rango de la 0441 (§3.5). Las demás van aparte con su n y sus minutos: primer plano, sin aviso (su espera no está medida) y tras integrar la base (el hilo no tiene otra cosa que hacer).
6. **Dos cautelas de la muestra**, que se dicen en `research.md` y no se corrigen en el script:
   - 1254 y 1284: el script no encuentra su carpeta de cambios por el nombre, así que puede contar como fix una edición de sus documentos. El veredicto se da con ellas y sin ellas.
   - El script solo aparta la 1133 por hueco nocturno. Si otra feature tiene un hueco parecido, se nombra junto a los totales a los que afecta.
7. **Sin nombres del dominio**: `orders.mjs` ya lo comprueba antes de escribir. `verdict.mjs` solo saca ids de feature, pasos y minutos.
8. **Lo que salga va a filas** `R1`, `R2`…, con su carril y su coste esperado, como en la 0441. Las escribe en `ROADMAP.md` el cierre. Si los dos indicios se confirman y no aparece nada más, no hay fila.
9. Política de modelos (solo en `delegate`): sin revisores de la spec · sin despachos: los scripts y `research.md` los hace esta sesión, en Native · revisión final: según el plan.

### Decisiones tomadas con el dev-lead

- Reutilizar `orders.mjs` y `steps.mjs`, solo lectura sobre document-manager, salidas sin nombres del dominio, y no cambiar skills — «se reutilizan orders.mjs y steps.mjs (fila 0443)», «solo lectura sobre document-manager, y salidas sin nombres del dominio (fila 0443)» (prompt de arranque, 2026-12-23).
- El diseño corto y los dos umbrales de O2 y O3, propuestos sin haber mirado las cifras nuevas — «si» (2026-12-23).

## Forma spike

- **Pregunta**: con n ≥ 8, ¿se confirma que la 0438 quita la gate del guion y deja su espera entre 2,4 y 6,9 min por pasada?
- **Objetivos**:
  - O1: la tabla de la 0441 (totales por paso, grupos de órdenes y gate de la 3.2.1) con n ≥ 8, al lado de la de la 0441, y el cuadre sin diferencias de más de 1 min o con cada una nombrada.
  - O2: el indicio «la gate sale del guion» se confirma si como mucho 2 de las 19 nuevas la esperan en el guion más de 6,9 min (decisión 4). Referencia de la 0441: 2 de 7 en la 3.2.0.
  - O3: el indicio «espera de 2,4 a 6,9 min por pasada» se confirma si la mediana de las pasadas de la decisión 5 cae en ese rango y al menos el 75 % espera 6,9 min o menos. Una mediana por debajo de 2,4 se da como «mejor que el indicio».
  - O4: si un indicio no se confirma, qué features lo rompen y por qué, y una fila propuesta.
- **Decisión que desbloquea**: dar por buena la forma del cierre de la 0438, o abrir una fila para lo que falle.

## Approach

- A: copiar `orders.mjs` con otro `SPIKE_START`. Las cifras salen con el mismo método que las de la 0441 y se comparan una a una. Cuesta un fichero duplicado de unas 500 líneas en una carpeta de evidencia.
- B: añadir la fecha como parámetro al `orders.mjs` de la 0441. No duplica nada, pero cambia la evidencia de una feature cerrada, y al ejecutarlo pisaría su `out/orders.md` (Art. XI).
- C: escribir un medidor nuevo solo para la gate. Es más corto, pero sus cifras no serían comparables con las de la 0441.
- Elegido: A, porque comparar con la 0441 es el objeto del spike.

## Lo que se retira o cambia de forma

| Qué | Dónde aparece | Destino |
| --- | --- | --- |
| nada: el spike solo escribe en su carpeta de cambios | — | — |

- Filas que implementa: 0443 → `ROADMAP.md` (su estado lo marca el cierre) | comprobado con `git grep -n 0443 -- . ':!.docs/sdd/changes'`.
- Una pieza entra, otra sale (Art. I): no entra ni sale nada de las skills.

## Términos y ADR

- Términos resueltos: ninguno que salga de este spike; «esperar la gate en el guion» y «espera por pasada» son las decisiones 4 y 5.
- ADR candidatas: ninguna.

## Enmiendas

- 2026-12-23 — O2 y la decisión 4 miden la espera de la gate en el guion (más de 6,9 min) en vez de su relanzamiento; Task 1 — la calibración solo señaló la 1208: la 1224 lanzó una única gate, 6 s antes del guion, y la esperó dentro, así que lo que midió la 0441 era espera y no relanzamiento — aprobada: «1» (opción «Apruebo»)

## Aprobaciones

| Nombre | Fecha | Estado |
| --- | --- | --- |
| Àngel Delgado | 2026-12-23 | aprobada (opción «Apruebo») |
