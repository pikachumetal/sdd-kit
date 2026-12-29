# Lo que cuesta preparar otro worktree

Órdenes que crean un worktree de document-manager, en los transcripts modificados desde el 1 de diciembre de 2026. Generado por `worktree-cost.mjs`. Fuera, las que fallan, las que además pasan tests o compilan, y las de más de 500 caracteres, que mezclan otros trabajos.

| Qué prepara la orden | Órdenes | Mediana (min) | Mínimo | Máximo |
| --- | --- | --- | --- | --- |
| solo el worktree | 65 | 0,2 | 0,1 | 1 |
| worktree y dependencias | 9 | 0,6 | 0,3 | 1,1 |
| worktree, dependencias y entorno | 6 | 1,6 | 0,6 | 2,8 |
