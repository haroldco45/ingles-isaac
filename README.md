# Inglés con Isaac

App instalable (PWA) para aprender inglés: 20 lecciones en 3 niveles con palabras, frases, gramática, habla y conversación.
Empieza con 8 abiertas. Cada lección aprendida abre una nueva, da 8 palabras extra y alimenta el reto mezclado.
No usa IA, cuentas ni claves. El avance se guarda en el celular.

- `lecciones.js`: las 8 lecciones iniciales.
- `lecciones-2.js`: lecciones que se van abriendo y palabras extra. Para agregar más, suma una lección al final y sus 8 palabras en `EXTRA`.
- `app.js` y `estilo.css`: funcionamiento y diseño.
- `sw.js`: uso sin internet. `netlify.toml`: configuración de Netlify (sin comando de build).

La vista previa del enlace usa `https://ingles-isaac.netlify.app/og.png`. Si el sitio queda con otro nombre, cambia esa dirección en `index.html`.

## Exigencia

- **Prueba de nivel:** 3 rondas de 8 preguntas. Con 6 aciertos se pasa la ronda y se saltan las lecciones de ese nivel.
- **Modo Reto (viene activado):** escribir en vez de escoger, dictados, 15 segundos para completar y 85 % para aprobar. En Mi avance se cambia a Normal (70 %).

## Dibujos

`dibujos.js` tiene los dibujos en SVG, originales de esta app: Babi, la babilla (6 poses), y uno por lección. Si agregas una lección, agrega su dibujo en `DIB` con el mismo id.
