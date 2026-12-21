# EVOLTIX by TECIMEL · Sistema de diseño «Tarifa» (versión 4)

Dirección elegida por Pablo el 21/12/2026 y ampliada en las fases 3.5, 3.6 y 4 (22/12/2026). La web es la **hoja de tarifa de un instalador**, con fuerza visual: papel blanco y tinta marino para leer y comparar, y franjas marino con el fondo animado «Corriente» donde la página tiene que impactar (el héroe y el formulario). Los precios se leen como en una tarifa, en cifras tabulares. Las fotos de obra son reales, nunca de banco.

Todos los valores viven en `css/styles.css` (`:root` y el bloque «Fase 4» al final). Las páginas usan siempre tokens, nunca colores ni tamaños sueltos.

## Principios

1. **Una tarifa con fuerza.** El producto y el precio mandan; el marino animado solo en el héroe y en la franja del formulario. El resto, fondo blanco o gris muy claro.
2. **Una acción principal por pantalla.** Botón relleno: «Ver cargadores y precios» en el héroe y «Enviar solicitud» en el formulario. El resto, en contorno o como enlace.
3. **Fotos reales y grandes.** Cada foto propia lleva una etiqueta «modelo · municipio» confirmada por Pablo. Sin municipio confirmado, solo el modelo. Las fotos de fabricante se presentan como producto, nunca como obra.
4. **Poco texto.** Titular, una línea y una acción. Alineado a la izquierda; nada centrado salvo casos puntuales.
5. **Sin señales de web hecha con IA:** ni etiquetas pequeñas en mayúsculas encima de titulares, ni iconos dentro de círculos, ni filas de tarjetas iguales con icono, ni pastillas, ni degradados decorativos, cristal o glow, ni emojis, ni cifras o testimonios inventados.

## Color

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | #FFFFFF | #0E1626 | Papel |
| `--card` | #FFFFFF | #131D31 | Tarjetas, ficha, desplegables |
| `--surface` | #F1F4F8 | #172338 | Franjas grises, fondo de foto |
| `--head` | #0F2F6A (marino del logo) | #E8EEF7 | Titulares, precios, botones en contorno |
| `--ink` | #1C2638 | #D5DDEA | Texto corrido |
| `--muted` | #4D5B73 | #A3B1C7 | Texto secundario |
| `--line` / `--line-strong` | #D5DCE6 / #AEBACB | #26334B / #3A4A66 | Líneas y bordes |
| `--green` | #07AF98 | #07AF98 | Señal: lo activo y lo que avanza |
| `--band` | #0F2F6A | #0A1120 | Franjas marino, pie |
| `--band-fg` | #FFFFFF | #E8EEF7 | Titulares sobre marino (blanco puro) |
| `--band-accent` | #7FEBD8 | #5FE0CB | Segunda frase del titular («Nosotros lo instalamos.»): 9,0:1 |
| `--band-muted` | #D6DFEC | #A3B1C7 | Textos secundarios sobre marino: 9,6:1. Nunca el gris azulado apagado |
| Botón sobre marino | #19C9B5, texto #0A1F47 | igual | 7,7:1; al pasar el ratón #45D9C8 |

- Todo el texto pasa WCAG AA en claro y oscuro, también con los pulsos de «Corriente» pasando por detrás (peor caso medido 7,5:1).
- **Logo:** sobre blanco, `img/logo.png`. Sobre marino (cabecera transparente del héroe, cabecera en modo oscuro y pie), la versión A en blanco, `img/logo-blanco.png`, sin placa.

## Tipografía (PROVISIONAL)

- **Archivo** (licencia OFL, `fonts/OFL-Archivo.txt`), autoalojada en woff2, solo subconjunto latino:
  - **«EVX Titular»** = Archivo Expanded 600, `fonts/archivo-expanded-600-latin.woff2` (13 KB): titulares, nombre de las tarjetas, pasos y precios destacados.
  - **«EVX Texto»** = Archivo 400-600, `fonts/archivo-latin.woff2` (34 KB): todo lo demás, incluidos botones y etiquetas pequeñas.
  - **Para cambiar de fuente** basta con tocar las dos reglas `@font-face` del principio de `styles.css` y los woff2 (y los `preload` de las páginas que los tienen). Los tokens `--display` y `--body` no cambian.
- **Pesos:** 400 texto, 500 botones y etiquetas, 600 titulares. Nunca 700.
- **Titulares:** 600, interlineado `--lh-titular` 1,1, tracking `--tr-titular` −0,015em, `text-wrap: balance`. En el héroe, como mucho 4 líneas en móvil (32 px a 375).
- **Escala:** `--t1` a `--t6` como antes (texto 1rem con interlineado 1,55; nada por debajo de 12 px).
- **Cifras:** tabulares en toda la página. Precios con punto de miles, coma decimal y espacio fino irrompible antes del €: 1.372,87 €.

## Espacio y forma

- Contenedor `--wrap` 1320 px; margen `--gut` clamp(16px, 4vw, 48px); cabecera de 68 px.
- Radios de 2 px en todo. Sin sombras salvo lo que flota (menús y sugerencias).
- **Botones:** 48 px de alto, texto de 16 px. Objetivos táctiles de 44 px como mínimo.

## Componentes

- **Cabecera:** transparente con texto y logo blancos sobre el héroe; al bajar, sólida, más baja y con línea inferior.
- **Héroe (portada):** fondo «Corriente». A la izquierda, titular («Carga tu coche en casa. *Nosotros lo instalamos.*»), una línea, botón principal y «desde 568,70 € IVA incluido» (calculado del catálogo). A la derecha, el mosaico de obras (una foto grande y dos verticales, una alterna cada 5,6 s). En móvil, el texto y debajo las fotos.
- **«¿Dónde va el cargador?»:** justo debajo del héroe. Tres tarjetas grandes con foto (Casa o chalet · Garaje comunitario · Empresa), título con flecha y una línea; toda la tarjeta es el enlace. En móvil, foto pequeña a la izquierda. La de Empresa lleva foto de fabricante sobre blanco hasta que haya obra propia.
- **Barra de marcas:** siluetas de las 6 marcas en bucle lento; se para con el ratón; quieta con movimiento reducido.
- **Cargadores con precio (portada) y catálogo:** rejilla de tarjetas agrupadas (base y cable juntos), accesos por uso, buscador tolerante y ficha con selector de salida y versiones.
- **Instalaciones:** galería grande de 3 fotos sobre marino con visor `<dialog>`.
- **«Cómo trabajamos»:** la foto de la plaza 8 queda fija y los 5 pasos pasan al bajar; las marcas de la foto (contador, protecciones, línea, cargador, plaza) se encienden con su paso. En móvil, pasos en horizontal.
- **Formulario en dos pasos** sobre «Corriente», campos blancos.
- **Pie:** marino, 4 columnas, logo blanco.

## Fondo «Corriente»

- `js/corriente.js` (motor + dibujo, sin librerías). Se activa con `class="… corriente"` en la sección y `<canvas class="fondo-c" aria-hidden="true">` como primer hijo.
- Haz de 28 líneas finas (14 en móvil) que ondulan, con pulsos de luz que las recorren.
- **Contraste:** un velo marino oscuro y difuminado solo detrás de `h1, h2, .lead, .heroe-cta` y de lo marcado con `data-calma`. Las líneas no se atenúan.
- **Rendimiento:** pausa fuera de pantalla (IntersectionObserver) y con la pestaña oculta; densidad de píxel máxima 1,5; unos 1,4 ms por fotograma con la CPU de móvil frenada ×4.
- **Movimiento reducido:** una imagen fija con las mismas líneas.
- **Dónde:** solo en el héroe de cada página y en la franja del formulario.

## Movimiento

- **Curvas:** `--ease-out` cubic-bezier(.16, 1, .3, 1); `--e-ease` cubic-bezier(.23, 1, .32, 1).
- **Propiedades:** solo `transform`, `opacity` y `clip-path`.
- **Lista cerrada** (`js/movimiento.js` y `js/portada.js`):
  1. cabecera transparente → sólida;
  2. fotos con miniatura borrosa mientras cargan y cortinilla al entrar (mosaico, galería, «Cómo trabajamos», tarjetas «¿Dónde va?», fotos de las páginas);
  3. brillo verde muy suave que sigue al ratón en tarjetas y franjas marino (solo con ratón);
  4. frase que se enciende palabra a palabra al bajar;
  5. botones que se hunden al pulsar y preguntas frecuentes con altura animada;
  6. transición de la foto de la tarjeta a la ficha (View Transitions);
  - además: «Corriente», fundido del mosaico, barra de marcas, pasos de «Cómo trabajamos», cuenta del precio en la ficha.
- **Movimiento reducido:** todo quieto y en su estado final.

## Imágenes e iconos

- **Obras:** solo fotos reales de TECIMEL, optimizadas en `img/obras/`; nunca los originales. QR, números de serie, matrículas, caras y datos de clientes difuminados. Nada de fotos oscuras, movidas o con luz roja fuerte, ni la de la nave.
- **Producto:** fotos de fabricante en `img/productos/`, sin tocar, sobre blanco.
- **Iconos:** de trazo, en `currentColor`; nunca dentro de círculos ni cuadrados de color.

## Texto

- Titular de 8 palabras como máximo; frase de apoyo de 20 como máximo; poco texto por sección.
- **Nunca:** «soluciones integrales», «líderes», «de calidad», «innovador», «tu socio de confianza»; cifras, plazos, opiniones ni certificaciones que Pablo no haya confirmado.
- **Cada afirmación nueva sobre la empresa se consulta.** Frases aprobadas: «Del contador a tu plaza, con un solo instalador.» (21/12/2026); «más de 25 años de oficio».

## Comprobaciones

- Anchos 375, 768, 1024, 1280 y 1440, en claro y oscuro: sin desbordes, sin errores, sin imágenes rotas, con las dos fuentes cargadas.
- Herramientas en `rediseno/tools/`:
  - `fase3.js` (capturas, desbordes, errores);
  - `contraste.js` (AA de `main` y pie, claro y oscuro);
  - `contraste-corriente.js` (AA sobre «Corriente» en 12 momentos, fps y pausa fuera de pantalla);
  - `coste-corriente.js` (ms por fotograma con la CPU frenada);
  - `cuadre.js` (foto y precio de todas las tarjetas y fichas).
