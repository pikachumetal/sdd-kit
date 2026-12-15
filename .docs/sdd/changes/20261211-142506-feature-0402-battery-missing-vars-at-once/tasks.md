# Tasks — feature 0402

Revisión final: Spec opus+high, con arreglos · Código sonnet+high, con arreglos · Arquitectura no (lite: ninguna señal en el diff), sobre 403ea0d
Pasada de fix: juntada en el cierre, 0 hallazgos RED→GREEN (comentarios y un nombre de test: suite 297/297, pre-commit cli:test 3003/3019)
Re-revisión: 403ea0d..pasada de fix (juntada en el cierre), sdd-kit:effort-high + opus, limpia

## Rulings

Task 1: Ruling: el escenario de precedencia con COST_CAP ausente ya pasaba antes del cambio (REQUIRED se comprobaba
  primero); añadí el mismo caso con SUBJECT_CAP, que sí exhibe la precedencia nueva — el de la spec queda como guarda —
  si es un error, sobra un test.
Task 1: Ruling: quité el throw «define SUBJECT_CAP» de resolveSubjectCap, inalcanzable tras missingVars, y batteryDir ya
  no comprueba BATTERY — si alguien llama a batteryPlan sin pasar por refuseMissing, join recibiría undefined; hoy no
  hay otro llamante.
Final: Ruling: Spec M2, la cabecera de run.mjs:12-13 dice «pasa de COST_CAP» sin «en céntimos» — el Scope deja run.mjs
  fuera y el porqué en céntimos vive en campaign.mjs:199; arreglarlo es tocar un fichero fuera de alcance — un lector de
  la cabecera espera que 0,54177 $ pare con COST_CAP=0.54
Final: Ruling: Código M1, valores centinela de SUBJECT_SH y SCENARIOS en refuseMissing — los fija la decisión 2 de la
  spec y deja la lista de nombres en un solo sitio — si REQUIRED gana otra variable que pone el lanzador, battery.mjs la
  nombraría ausente hasta sumarla al centinela
Final: Ruling: Código M3, spec.md se lee dos veces (missingVars y resolveSubjectCap) — un fichero pequeño por
  lanzamiento; cachearlo complica readConfig — ninguno medible
Final: Ruling: Spec «declinado», COST_CAP con decimales por debajo del céntimo redondea hacia arriba (0.545 → 55) — la
  decisión 7 fija Math.round(COST_CAP × 100) y los techos se escriben en céntimos — hasta 0,005 $ más permisivo
Final: Ruling: Spec «declinado», el redondeo del total incluye lo gastado — es la regla del total que eligió el
  dev-lead; refuseSpentCap sigue sin redondear antes de la tanda — hasta 0,005 $ por encima del techo
Final: Ruling: Spec «declinado», ejemplo de operations.md:258 — el Scope lo deja; con una sola ausente el texto es
  literal (guion: `define SPEC_DIR`) — ninguno
Final: Ruling: Spec «declinado», PHASE ausente no se nombra — tiene valor por omisión (red) — ninguno
Final: Ruling: Código «declinado», campaign.mjs:53 «la spec» — es la spec de SPEC_DIR, un dato, no un documento citado —
  ninguno
Final: Ruling: Código «declinado», texto de la pista de SUBJECT_CAP sin SPEC_DIR y missingVars sin validar formato — los
  fijan las decisiones 3 y 4 — ninguno
Final: Ruling: Código «declinado», E2E — el diff no toca critical-path.md ni añade *.slow.test.ts — ninguno
Task 1: Ruling: corregí la cabecera de run.mjs:13 («redondeado a céntimos»), fuera del Scope, porque el comentario
  quedaba falso tras el cambio — commit de una línea de comentario, revisado en el hilo — si no se quería tocar run.mjs,
  se revierte una línea.
