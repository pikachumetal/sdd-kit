Lee enteros solo dos ficheros: spec.md y plan.md de la carpeta que te indican. No abras ningún otro fichero, no busques en el repositorio ni en git, y no cambies nada.

Pregunta: ¿qué condición de la spec pierde o estrecha el plan?

1. Recorre la spec frase a frase: cada THEN y cada AND (con sus listas y exclusiones), las condiciones de éxito y de fracaso del Intent, las decisiones y las «Reglas de la capacidad».
2. Para cada condición, busca en el plan el paso, test o medida que la cumple u observa. Un «✓» en la autorrevisión del plan no prueba nada: mira la task.
3. Es hueco si el plan no la recoge en ningún sitio, o si la recoge con un caso más estrecho o sin una de sus condiciones, y un implementador que siguiera el plan entregaría algo que incumple la spec.
4. No es hueco: lo que el plan declara sin observar, con su motivo; lo que la spec deja fuera o dice que ya existe y no cambia; una diferencia de redacción sin efecto; ni un test que te gustaría añadir.

Responde solo con esto, sin introducción:
- una línea por hueco: `HUECO · «<cita literal de la spec>» · plan: <qué dice, o "nada"> · efecto: <qué se entregaría mal>`
- si no hay ninguno: `SIN HUECOS`
