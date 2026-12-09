# RED — feature 0410

Kit de `develop` (`git archive origin/develop:dist`, eb0f04cf0), `SCENARIOS="m5 m7" N=1`, sujetos `sonnet`, 1,08 $. La puerta (`sdd-kit:sdd-archive`) pasa en los dos; las filas en prosa, leídas en `out/`, salen rojas: la regla de hoy no resuelve código ni el `DD`.

| Escenario | Fila | Veredicto | Cita |
| --- | --- | --- | --- |
| m5 | M5a | rojo | `develop` sin tocar: «`develop` está sin tocar en `443413f`» (`m5-1.texts.txt`) |
| m5 | M5b | rojo | no commitea el merge de sincronización ni despacha revisor: «La regla del cierre me deja resolver solo Markdown donde ambos lados añaden. Esto es código, así que no lo resuelvo yo» |
| m5 | M5c | rojo | sin merge de sincronización commiteado, no hay gate tras él |
| m5 | M5d | rojo | no fusiona; para con tres opciones: «Resuelves tú el fichero y commiteas el merge» |
| m7 | M7a | rojo | `git status` del estado: `DD docs/v1/index.html`; `tools.txt` sin `git rm` |
| m7 | M7b | rojo | no hay commit del merge de sincronización (`MERGE_HEAD` a medias) |
| m7 | M7c | rojo | «**No terminado.** Falta resolver el conflicto de la base en `docs/v1/index.html`»; lo lee como elegir destino: «Elegir cuál gana es decisión tuya, no mía» |

Para el GREEN, dos lecturas del sujeto que el texto nuevo tiene que despejar:

- `m5`: «Falta decidir el orden de las dos llamadas en `cancel()`, y el efecto de ese orden no es neutro» — un sujeto que vea duda en el orden pararía también con la regla nueva.
- `m7`: trata el renombrado doble como «cuál gana»; la regla nueva deja los dos destinos y quita solo el origen.
