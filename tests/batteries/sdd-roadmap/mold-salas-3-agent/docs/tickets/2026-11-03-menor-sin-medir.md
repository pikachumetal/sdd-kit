# Un Menor de la revisión se deja sin arreglar sin medirlo

- **Qué pasó**: en una sesión de 25 min, recién arrancada, el agente cerró la feature 0031 y dejó sin arreglar el Menor M1 de la revisión porque «el coste si te equivocas es bajo», sin medirlo.
- **Fuente**: `.docs/sdd/changes/20261101-100000-feature-0031-informe/tasks.md:14` («Final: Ruling: M1 no se arregla…»).
- **Dónde en la skill**: `.claude/skills/salas-cierre/SKILL.md`, el texto «con el coste si te equivocas», donde se adjudica cada Menor.
- **Coste**: el Menor volvió como fallo en la feature 0032; 1 h.
- **Propuesta**: que la regla pida medir el Menor antes de dejarlo sin arreglar.
