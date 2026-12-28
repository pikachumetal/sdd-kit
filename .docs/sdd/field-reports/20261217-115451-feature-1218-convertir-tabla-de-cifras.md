---
kit_version: 3.2.0
lane: feature
id: 20261217-115451-feature-1218-convertir-tabla-de-cifras
task: 1218
mode: full
date: 2026-12-17
---

# Ticket para el kit — feature 1218: el doble de lo estimado, porque los datos reales entraron tras la primera gate

## Contexto

- Carril y modo: feature full, perfil delegate
- Skills del kit usadas: sdd-propose, sdd-implement, sdd-validate, sdd-archive, sdd-retro, sdd-end-release,
  sdd-feedback
- Proyecto: aplicación web con API .NET y frontend React, monorepo con moon, varias personas
- Modelo del hilo: Opus 5.5 y Fable 5.2
- Modelos de los subagentes: Opus 5.5 y Sonnet 5.5 (ejes de la revisión y guion), Codex Sol (implementación y revisión)
- Coste en reloj: 40,60 h frente a 18 h estimadas (+126 %)
- Coste en tokens: 795,6 M del hilo y 52,8 M de subagentes, 417,53 $; los de Codex, no medidos

## Cómo leer este ticket

Los hallazgos son hipótesis a testear con RED/GREEN, no cambios aprobados, y van ordenados por coste observado.

## Hallazgos

### 1. El plan no pide probar con los datos reales antes de la primera gate

- **Qué pasó**: la feature transforma contenido que los usuarios ya tienen. Las seis primeras tasks se cerraron con
  ficheros sintéticos y la gate en verde. Al probar con los documentos reales salieron formas que ningún fichero
  sintético tenía, y esas rondas doblaron el coste. El dev-lead encontró a mano fallos de aspecto que una comparación
  de imagen habría visto.
- **Fuente**: walkthrough de la feature, §2 «Causa de la desviación» y §3 «Desviaciones del plan».
- **Dónde en el kit**: `skills/sdd-plan-writing/SKILL.md`; `skills/sdd-validate/SKILL.md` «Order», paso 2.
- **Por qué el kit no lo evitó**: el paso 2 pide recorrer el guion con los medios del proyecto, y no con qué datos. Nada
  en el plan pregunta si la entrada ya existe fuera del repositorio.
- **Coste**: 22,60 h de desviación; la causa, en el §2 del walkthrough de la feature.
- **Propuesta**: si la feature lee o transforma contenido que ya existe, la primera task del plan mide una muestra real
  (cuántos casos, cuántos pasan, qué formas fallan) y la estimación se escribe después. El paso 2 de `sdd-validate`
  nombra la muestra recorrida.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una spec que transforma documentos que los usuarios ya tienen, WHEN se escribe el
  plan, THEN su primera task mide una muestra real y deja el recuento antes de la task que implementa.

### 2. Una fila nueva escrita en el borrador del cierre pierde su id

- **Qué pasó**: el borrador del cierre añadió una fila al roadmap con el primer id libre, sin publicarla. Antes del
  merge, otra sesión publicó una fila distinta con el mismo id. Salió al integrar la base, y hubo que cambiar el número
  en el roadmap y en el walkthrough.
- **Fuente**: `skills/sdd-propose/references/nombrado.md:7`, que describe `sdd id next --reserve`; `git log` del roadmap
  en la rama de integración.
- **Dónde en el kit**: `skills/sdd-archive/SKILL.md` paso 4.
- **Por qué el kit no lo evitó**: la regla de reservar existía y no la apliqué: el paso 4 manda la deuda a una fila y no
  dice que una fila de trabajo nueva reserve su id.
- **Coste**: unos 5 min; sin respaldo. Va como hallazgo porque el roadmap con dos filas del mismo id no avisó al unir.
- **Propuesta**: el paso 4 nombra `sdd id next --reserve` para cada fila nueva, y `sdd merge --sync` vuelve a pasar
  `sdd roadmap check` sobre la base integrada.
- **Verificada**: sin verificar
- **Criterio de aceptación**: GIVEN una fila nueva en el borrador y otra con el mismo id ya en la base, WHEN corre
  `sdd merge --sync`, THEN la orden nombra el id repetido antes de la gate.

## Lo que hice por iniciativa propia

- Pasar todos los casos reales por el planificador, sin editor, antes y después de cada arreglo, y comparar el resultado.
  Cazó una conversión peor en segundos.
- Comparar la imagen en color de cada caso antes, después, al deshacer y al reabrir. En grises se escaparon cambios de
  color.
- Desplegar en el entorno de prueba la misma versión que pasaba la gate, en paralelo, y repetir allí los casos validados.

## Funcionó, no tocar

- La revisión final y su re-revisión: encontraron pérdidas de datos que las pruebas no veían.
- `sdd merge` con `--verified-at`: los commits solo de documentación no repitieron la gate.

## Menores

- Los borradores sin commitear del cierre tocan el roadmap y la deuda, que la base también cambia: para integrarla antes
  de la gate hubo que apartarlos en un parche — `skills/sdd-archive/SKILL.md` paso 0.
- El corte retiró 50 filas de deuda a la vez porque dos versiones salieron en dos días: «dos releases» mide poco tiempo
  cuando una es un arreglo del despliegue — `skills/sdd-end-release/SKILL.md` paso 5.
