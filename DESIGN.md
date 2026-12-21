# EVOLTIX by TECIMEL · Sistema de diseño «Tarifa»

Dirección elegida por Pablo el 21/12/2026 (sustituye a «Cercano y claro»). La web es la **hoja de tarifa de un instalador**: papel blanco, tinta marino, filetes que ordenan y columnas que se alinean. Los precios se leen como en una tarifa impresa, en cifras tabulares. Las fotos son obras reales, nunca de banco. El verde del logo se usa poco y solo para marcar lo que avanza o está activo.

Todos los valores viven en `css/styles.css` (`:root`). Las páginas usan siempre los nombres de los tokens, nunca colores ni tamaños sueltos. Referencia visual: prototipo `rediseno/direcciones/d2-tarifa.html` (composición A del héroe).

## Principios

1. **Una tarifa, no un folleto.** El producto y el precio mandan. Cada fila de la tarifa muestra foto, marca, modelo, potencia, precio y una sola acción.
2. **Filetes en vez de cajas.** Las zonas se separan con líneas: un filete marino de 2 px bajo cada titular de sección y líneas finas entre filas. Sin tarjetas flotantes, sombras, degradados, cristal ni brillos.
3. **Una acción principal por pantalla.** El botón relleno es solo uno por pantalla («Ver cargadores y precios» en el héroe y «Enviar solicitud» en el formulario). El resto de botones van en contorno o como enlace.
4. **Obras reales con su etiqueta.** Cada foto propia lleva una etiqueta «modelo · municipio» con datos confirmados por Pablo. Si no está confirmado el municipio, solo el modelo.
5. **Alineado a la izquierda.** Nada centrado salvo casos puntuales; columnas que se alinean de una sección a otra.

## Color

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `--bg` | #FFFFFF | #0E1626 | Papel |
| `--card` | #FFFFFF | #131D31 | Ficha, desplegables, visor |
| `--surface` | #F1F4F8 | #172338 | Fila al pasar el ratón, zonas muy puntuales |
| `--surface-2` | #E6EBF2 | #1C2A42 | Fondo de foto mientras carga |
| `--head` | #0F2F6A (marino del logo) | #E8EEF7 | Titulares, precios, etiquetas, botones en contorno |
| `--ink` | #1C2638 | #D5DDEA | Texto corrido |
| `--muted` | #4D5B73 | #A3B1C7 | Texto secundario, «sin IVA · instalación aparte» |
| `--line` | #D5DCE6 | #26334B | Líneas entre filas |
| `--line-strong` | #AEBACB | #3A4A66 | Bordes de campos y botones secundarios |
| `--rule` | #0F2F6A | #8FA6CC | Filete de 2 px bajo cabecera y titulares de sección |
| `--accent` / `--accent-h` | #0F2F6A / #1A4290 | #07AF98 / #2FD3B9 | Botón principal (texto `--on-accent`: #FFFFFF / #04131B) |
| `--green` | #07AF98 (verde del logo) | #07AF98 | Señal: filete del héroe, línea del esquema que avanza |
| `--link` | #0F2F6A | #E8EEF7 | Enlaces, subrayados |
| `--band` | #0F2F6A | #0A1120 | Pie |
| `--ok` / `--err` | #00705F / #B42318 | #5FE0CB / #FDA29B | Formulario |
| `--focus` | #0F2F6A | #2FD3B9 | Anillo de foco de 2 px |

- Contraste: todo el texto pasa WCAG AA en claro y oscuro. `--muted` sobre blanco da 6,9:1.
- Fotos de producto sobre blanco puro también en oscuro (placa `--plate` #FFFFFF con borde `--line`).
- El logo en oscuro va sobre una placa blanca.

## Tipografía

- **IBM Plex Sans**, la única familia. Es variable, solo con el subconjunto latino, con pesos 400, 500 y 600. El archivo es propio, `fonts/ibm-plex-sans-latin.woff2`, con licencia OFL en `fonts/OFL-IBMPlexSans.txt`, sin servicios externos.
- **Pesos:**
  - 400: texto.
  - 500: titulares, precios, modelos, botones y etiquetas.
  - 600: solo los títulos del pie y el título de tablas.
  - Nunca 700.
- **Escala**, de 6 tamaños:

  | Token | Tamaño | Uso |
  |---|---|---|
  | `--t1` | clamp(2.25rem, 1.4rem + 2.4vw, 3.5rem) | h1, interlínea 1.05, tracking −0,025em |
  | `--t2` | clamp(1.875rem, 1.3rem + 1.8vw, 3rem) | h2, tracking −0,02em |
  | `--t3` | 1.375rem | Precio en fila, h3 |
  | `--t4` | 1rem | Texto, interlínea 1.55. Entradilla `.lead`: 1.125rem en `--muted`, máximo 48ch |
  | `--t5` | .9375rem | Secundario |
  | `--t6` | .8125rem | «desde», «IVA incl.», «sin IVA · instalación aparte», etiquetas de obra |

- **Cifras:**
  - `font-variant-numeric: tabular-nums` en toda la página.
  - Precios siempre con punto de miles y coma decimal, con espacio fino irrompible antes del €: 1.981,35 €.
  - Los céntimos solo aparecen si no son cero, salvo en la ficha mientras cuenta.
- **Titulares:** `text-wrap: balance`. Sin etiquetas en mayúsculas pequeñas encima de los titulares.

## Espacio y forma

- Contenedor `--wrap` 1320px; margen `--gut` clamp(16px, 4vw, 48px); cabecera 68px con filete inferior de 2 px.
- Secciones `--sec` clamp(56px, 7vw, 104px). Separaciones en múltiplos de 4.
- **Radios:** 2 px en todo (`--r`), sin píldoras.
- **Sombras:** ninguna, salvo los desplegables del menú y las sugerencias del buscador, que flotan sobre el contenido.
- Objetivos táctiles de 44 px como mínimo y campos de 48 px.

## Componentes

- **Cabecera:**
  - logo, menú (Cargadores, Garaje comunitario, Empresas, Instalaciones ▾ y Más ▾), teléfono y «Pedir presupuesto» en contorno;
  - por debajo de 1080 px, botón de menú.
- **Héroe (portada), composición A:**
  - **Izquierda:** filete verde que se dibuja al cargar, h1, entradilla, botón principal y «desde 568,70 € IVA incluido». La cifra se calcula del catálogo.
  - **Debajo:** tabla «¿Dónde va el cargador?» con Casa, Garaje comunitario y Empresa.
  - **Derecha, mosaico de obras:** una foto grande (3fr) y dos verticales (2fr). Una de las verticales alterna entre dos fotos cada 5,6 s con un fundido de 1,4 s. La etiqueta sale en 0,25 s y la nueva entra cuando la foto ya ha cambiado, así que nunca coinciden dos.
  - **En móvil:** texto, foto grande y dos pequeñas debajo.
- **Barra de marcas** (solo en la portada):
  - siluetas de las 6 marcas en `--head`, en un bucle de 80 s, con los bordes en fundido;
  - se para con el ratón;
  - con movimiento reducido, quieta y sin duplicado.
- **Tarifa (catálogo):**
  - **Filas:**
    - foto de 96 px sobre blanco;
    - marca y modelo;
    - potencia, red y tomas, que nunca pasan de 2 líneas;
    - precio «desde X € IVA incl.» en una línea, con «Y € sin IVA · instalación aparte» debajo;
    - botón en contorno «Ver opciones», todos de 152 px.
  - Base y cable se agrupan solo en la presentación.
  - **Buscador:**
    - encuentra por potencia, red, tomas, salida, prestaciones y marca, con tolerancia a erratas y tildes;
    - sugerencias, número de resultados, botón para borrar y alternativas cuando no hay resultados;
    - teclado completo;
    - orden por precio y potencia;
    - en móvil, los filtros no tapan los resultados.
- **Ficha:**
  - al cambiar de opción, el precio cuenta hasta el nuevo valor (420 ms) y la foto cambia con un fundido (300 ms);
  - el anuncio para lectores de pantalla va en `aria-live`;
  - el foco no se mueve.
- **Esquema «del contador a tu plaza»:**
  - símbolos de esquema unifilar (contador o cuarto de contadores, protecciones, línea, cargador, plaza) unidos por una línea verde que avanza con el scroll, con los pasos numerados debajo;
  - en vertical por debajo de 720 px;
  - va en la portada («Cómo trabajamos») y en Garaje comunitario.
- **Obras:**
  - con menos de 4 fotos, rejilla de 3 columnas; con 4 o más, carrusel con scroll-snap y flechas;
  - etiqueta de obra con perforación;
  - al tocar, visor `<dialog>` con flechas y teclado;
  - no repite las fotos del héroe.
- **Formulario en dos pasos:**
  - **Paso 1, «Tu instalación»:** qué necesita (con instalación o solo el equipo), tipo, municipio, cargador y «Si lo sabes (opcional)» con placas, suministro y distancia.
  - **Paso 2, «Tus datos»:** nombre, teléfono o correo (basta uno), comentarios, casilla sin marcar y la primera capa de protección de datos literal.
  - Sin JavaScript se ve todo en una sola página.
- **Pie:**
  - marino, en 4 columnas: empresa; dónde estamos (NAP, horario, mapa); servicios e instalaciones (Molina de Segura, Murcia); información y redes;
  - pasa a 2 columnas por debajo de 1080 px y a 1 por debajo de 600 px.

## Movimiento

- **Curvas:** `--ease-out` cubic-bezier(.16, 1, .3, 1) para entradas y `--ease-draw` cubic-bezier(.65, 0, .35, 1) para lo que se dibuja.
- **Propiedades:** solo `transform` y `opacity` (y `stroke-dashoffset` en el esquema).
- **Lista cerrada:**
  - filete del héroe (1,1 s, una vez);
  - fundido del mosaico;
  - barra de marcas;
  - esquema con el scroll;
  - cuenta del precio y fundido de la foto en la ficha;
  - visor que se amplía (280 ms);
  - flecha de la fila que avanza 4 px con el ratón.
- **Movimiento reducido:** con `prefers-reduced-motion`, todo queda quieto y en su estado final, y el mosaico no rota.

## Imágenes e iconos

- **Obras:**
  - solo fotos reales de instalaciones de TECIMEL, optimizadas en `img/obras/`;
  - nunca se suben los originales;
  - QR, números de serie, matrículas, caras y datos de clientes, siempre difuminados;
  - nada de fotos oscuras, movidas o con luz roja fuerte, ni la de la nave;
  - la de Iberdrola y Wallbox está descartada.
- **Producto:**
  - fotos de fabricante en `img/productos/`, sin tocar, sobre blanco;
  - JPG de 500 × 500 px, con el producto centrado al 82 % del lado mayor.
- **Iconos:**
  - de trazo, de 1,6 a 1,8 de grosor, en `currentColor`;
  - nunca dentro de círculos ni cuadrados de color;
  - el esquema unifilar es el único dibujo decorativo.

## Texto

- **Extensión por sección:**
  - titular de 8 palabras como máximo;
  - frase de apoyo de 20 como máximo;
  - 60 palabras visibles en total, fuera de las legales.
- **Nunca:**
  - «soluciones integrales», «líderes», «de calidad», «innovador», «tu socio de confianza», «experiencia única»;
  - cifras, plazos, opiniones ni certificaciones que Pablo no haya confirmado.
- **Cada afirmación nueva sobre la empresa se consulta.** Frases aprobadas:
  - «Del contador a tu plaza, con un solo instalador.» (21/12/2026);
  - «más de 25 años de oficio».

## Comprobaciones

- Anchos de 375, 768, 1024 y 1440 px, en claro y oscuro (más 360 y 390 px en la fase 6).
- Sin desbordes, sin errores de consola, sin imágenes rotas y con todos los controles en IBM Plex Sans.
- Las 43 tarjetas con su foto y su precio, y las 15 búsquedas de prueba.
- Scripts:
  - `rediseno/direcciones/capturas2.js` (prototipo);
  - `rediseno/tools/fase3.js` (antes y después de cada parte).
