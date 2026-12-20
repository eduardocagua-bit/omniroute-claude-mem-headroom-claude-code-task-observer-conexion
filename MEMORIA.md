# MEMORIA DEL PROYECTO (léela primero si la conversación se perdió)

Última actualización: 19 dic 2026 (v2 muestra).

## Quién es el usuario y cómo trabajar con él
- Habla **español**. No es técnico. Usa un Mac (usuario `elcreador`) con Chrome y la app de escritorio de Claude.
- Quiere pasos **muy cortos, uno por uno**. A menudo manda capturas de pantalla.
- Hace páginas web para **clientes**. Quiere webs "profesionales, muy hiper, futuristas", con movimiento, imágenes que se muevan y videos que corran siempre.
- **Nunca pedir keys en el chat**: las inyecta el proxy del entorno.

## Dónde está todo
- **Repo de GitHub (público):** `eduardocagua-bit/omniroute-claude-mem-headroom-claude-code-task-observer-conexion`, rama `main`.
  - Todo el trabajo se guarda aquí: commit y push a `main`.
- **Copia en el Mac:** `~/Documents/Fitnesso-Police`, que es un clon de este repo.
  - Para traer cambios, el usuario pega en la Terminal: `cd ~/Documents/Fitnesso-Police && git pull`
  - Para ver la web: `open ~/Documents/Fitnesso-Police/fitnesso/index.html`
  - Recuérdale el `git pull` después de cada push.
- **Artifact de Claude** "Fitnesso Police" (privado):
  - slug `a90848e6-32de-49fa-a738-8fa9d664965b`
  - URL https://claude.ai/artifact/MsdDvLBLkp19JY2rvuJVCe
  - Se actualiza con `publish_files`. Primero pide la versión actual con `get_artifact` o `list_files`.

## Herramientas conectadas (sesiones en la nube)
- **Imágenes gratis:** `gen-imagen "prompt en inglés" /ruta/salida.jpg` (Cloudflare FLUX).
  - Ejecútalo de **uno en uno**: usa archivos compartidos en /tmp y en paralelo se rompe.
  - FLUX a veces no respeta el prompt. Revisa cada imagen.
- **Texto:** `preguntar-gemini "pregunta"`. Para respuestas rápidas: `preguntar-gemini "..." gemini-3.5-flash-lite`.
- **Video:** no hay API gratis. Los videos se hacen con **ffmpeg** a partir de fotos:
  - Movimiento Ken Burns con `zoompan`.
  - Transiciones con `xfade` (fade o slideleft).
  - Salida libx264, crf 30, `+faststart`.
- **Retoque "neón" de fotos:** `herramientas/grade.py entrada salida [ancho alto]` (Python con numpy y PIL).
  - Recorta a ese tamaño y aplica: curva S, desaturado 30%, split-tone violeta/rosa, luz diagonal magenta→cian y viñeta.
  - Tamaños usados: tarjetas 880x1100, galería 900x900, frames de video 1920x1080.
- **Red:** `fitnesso.pl` y `www.fitnesso.pl` están permitidos en el entorno (para descargar la web vieja).
- **Pendientes de seguridad:**
  - Rotar el token de Cloudflare, porque el usuario lo pegó en el chat.
  - La key de OpenAI no es válida.
  - No hay acceso gratis a Gemini Pro ni a sus imágenes.
- **En el Mac** el usuario tiene instalados Claude Code, claude-code-setup, claude-mem y Gemini CLI. El login de Gemini CLI falló y el usuario no quiere Antigravity.

---

## PROYECTO 1: Fitnesso (fitnesso.pl), en curso

Cliente: club fitness para mujeres en Police, Polonia. La web vieja es muy simple. Se hizo una nueva, toda en **polaco**, con los datos de la vieja.

### Archivos
- `fitnesso/index.html`: la web completa en un solo archivo HTML, con CSS y JS dentro.
- `fitnesso/img/`:
  - `hero.mp4` + `poster.jpg`: video del inicio. Mezcla fotos reales (88, 101, 100) con fotos IA (hero, zumba, sala).
  - `klub.mp4` + `klub-poster.jpg`: video de la sección Klub, con fotos reales 66, 65 y 103.
  - `real/`: fotos reales retocadas.
    - `c-*.webp`: tarjetas de clases (pilates, zumba, cross, boks, body, step, bpu, gim).
    - `g1..g20.webp`: galería.
    - `sala.webp`.
  - Los `*.webp` sueltos (boks, cross, hero, pilates, recepcja, sala, step, zumba) son imágenes IA viejas que ya no usa la web.
- `fitnesso/fotos-reales/`: 42 fotos originales del club que mandó el usuario.
  - **NO están en GitHub**: excluidas con `.git/info/exclude`.
  - Solo existen en la sesión de la nube, así que pueden perderse. Si hacen falta, pídeselas otra vez al usuario.
  - El usuario aprobó subir las fotos **editadas** con caras.
- `imagenes/`: imágenes IA de pruebas (Santa, gato) y las fuentes IA de Fitnesso.

### Diseño
- Fondo oscuro `#0a0612`, magenta `#ff2e93`, cian `#35f2ff`.
- Fuentes: Unbounded (títulos) y Manrope (texto).
- Efectos:
  - Video de fondo que corre siempre.
  - Rayos láser en canvas (`#laser`).
  - 4 hexágonos LED flotantes, que imitan las lámparas reales del club.
  - Cinta (marquee) con nombres de clases.
  - Ken Burns en las imágenes.
  - Brillo (`sh`) en las tarjetas.
  - Aparición al hacer scroll (`animation-timeline: view()`).
  - Galería con auto-avance cada 3,2 s. Se pausa con el ratón encima y se controla con flechas y botones.
  - Todo el movimiento se apaga con `prefers-reduced-motion`.
- Secciones en orden:
  1. nav
  2. hero "Poczuj energię Fitnesso", con cifras 2009 / 250m² / 15+ / 9–22
  3. ticker
  4. `#zajecia` (8 clases)
  5. `#grafik` (horario semanal; marca el día de hoy)
  6. `#cennik` (precios y 4 promociones)
  7. `#galeria` "Tak trenujemy"
  8. `#klub` (video)
  9. `#sala` (alquiler de sala)
  10. `#aktualnosci`
  11. `#kontakt`
  12. footer

### Datos del cliente (de la web vieja)
- **Dirección:** ul. Piłsudskiego 35, 72-010 Police.
- **Contacto:** tel 788 299 299, klub@fitnesso.pl, Facebook KLUB.FITNESSO.
- **Horario:** abierto de 9 a 22. Club fundado en 2009, 250 m².
- **Precios:**
  - 1 entrada: 40 zł.
  - 4 entradas: 99 / 95 / 90.
  - MAX: 170 / 165 / 160 / 155.
  - Entrenamiento personal (Adrian): 100.
  - Consulta de unas 2,5 h: 200.
  - Acepta las tarjetas Multisport, FitProfit y Medicover. Boks con tarjeta: +15 zł.
- **Horario de clases** (55 min cada una):
  - Lunes: 18 Body Shape (Adrian), 19 Gim. odchudzająca (Adrian), 20 Pilates (Adrian).
  - Martes: 9 Pilates (Adrian), 18 Fit Body Workout (Beata), 19 Zumba (Kasia/Alicja), 20 Cross Training (Adrian).
  - Miércoles: 18 BPU (Ewa), 19 Yoga Power (Ewa), 20 Boks (Kamil).
  - Jueves: 9 Trening funkcjonalny (Adrian), 18 Cross (Adrian), 19 Step&Shape (Adrian), 20 Trening funkcjonalny (Adrian).
  - Viernes: 18 BPU (Alicja).
  - Domingo: 10 Body Shape (Ewa/Alicja).

### Comprobaciones hechas
- Playwright en escritorio (1280 px) y móvil (390 px): sin errores y sin scroll horizontal.
- Bug arreglado: el gradiente del láser daba error con un tamaño 0. Se protegió con `W=0`.

### Qué le gustó al usuario
- "me gusta mucho la pagina".
- Quiere fotos reales modificadas, cuadradas, con movimiento y muy profesionales.


### Versión 2 (muestra, 19 dic 2026) — `fitnesso/v2/`
- Petición: subpáginas separadas, más contenido, diseño **minimalista**, imágenes **a sangre (de extremo a extremo)**, botones con movimiento, títulos muy profesionales, **fotos en movimiento 3D**.
- Ejemplos del usuario: awwwards "marketing-saas-3d-website-curated-media" y Studio.909 (webflow, https://studio-909-awwward-site.webflow.io): webs inmersivas 3D. Regla: **solo tomar ideas de movimiento y estilo, no copiar diseños**.
- Archivos: `v2/index.html` (Start), `v2/zajecia.html` (Zajęcia + grafik), `v2/style.css`, `v2/app.js` (motor de movimiento sin librerías), `v2/img/w*.webp` (fotos reales panorámicas con retoque cinematográfico suave).
- Efectos: hero con video que se inclina hacia atrás en 3D al hacer scroll (sticky + rotateX) con suelo de rejilla; títulos que entran letra a letra en 3D; texto que se ilumina palabra a palabra; imágenes a sangre con parallax y recorte que se abre; carrusel 3D giratorio de clases (arrastrable); tarjetas apiladas que se inclinan; botones magnéticos con relleno desde el cursor y texto que rueda; tarjetas con inclinación 3D al pasar el ratón; filtros de clases.
- Paleta: negro #0b0b0d, crema #f3f0ea, un solo acento magenta #ff2e93. Fuentes Unbounded (300/700) + Inter.
- Artifact de la muestra: slug `ce93e5f3-1850-406d-a37d-bd5834bf53d3`, https://claude.ai/artifact/SWXcDuzsBmHjHRoEg9DnC2 (en el artifact las rutas `../img/` apuntan a `img/` de la raíz).
- Cambios 20 dic 2026 (pedidos por el usuario): portada = video nuevo `v2/img/hero2.mp4` (22 s en bucle, 1920x1080, solo fotos reales de mujeres entrenando en la sala: 101, 88, 67, 97, 62, 75, 70, 83; render en Python con zoom/paneo suave y fundidos, script en scratchpad `vid/render.py`), video a todo el ancho sin inclinación 3D ni espacio negro; textos "Siła. Rytm. Ty." abajo a la izquierda.
- **Logo oficial del cliente** (lo mandó el usuario): `v2/img/logo-cliente-original.jpg` (ilustración 3D con pesas, kettlebell, esterilla y texto FITNESSO, fondo blanco). Derivados: `logo-word.png` (solo la palabra, en blanco, para fondo oscuro: menú, portada, marca de agua, CTA) y `logo-full.webp` (completo, recortado, sobre panel crema en el pie y en la pantalla de carga). El logo viejo de fitnesso.pl ya no se usa.
- **WhatsApp**: icono verde animado (anillos + vibración) junto a cada teléfono, botón flotante abajo a la derecha; enlaces `https://wa.me/48788299299`.
- Pendiente: el usuario debe aprobar la muestra; faltan subpáginas Cennik, Galeria, Klub, Wynajem sali, Kontakt. **Logo**: el usuario tiene el logo en la carpeta del Mac "Cliente 1 Allegro"; hay que pedirle que lo arrastre al chat (el Mac no está conectado a la sesión). (Resuelto: ya mandó el logo.)

### Ideas o pendientes posibles
- Mostrar la web al cliente.
- Publicarla en un hosting real.
- Más secciones: opiniones, formulario de reserva, mapa.

---

## Cómo retomar (para Claude)
1. Lee este archivo.
2. Trabaja dentro de este repo. Para cambiar la web, edita `fitnesso/index.html`.
3. Comprueba los cambios con Playwright (ya instalado).
4. Actualiza el artifact con `publish_files`.
5. Haz commit y push a `main`.
6. Dile al usuario: `cd ~/Documents/Fitnesso-Police && git pull`.
7. **Actualiza esta MEMORIA.md** con lo nuevo de cada sesión: proyectos, decisiones y pendientes.
8. Para un cliente nuevo: crea una carpeta nueva al nivel de `fitnesso/` y añade aquí una sección "PROYECTO N".
