/* =====================================================================
   ✏️  AQUÍ EDITAS TODO EL CALENDARIO
   ---------------------------------------------------------------------
   - Cambia los textos entre comillas "..." como quieras.
   - Para un salto de línea dentro de un texto escribe \n
   - Si quieres poner comillas dentro de un texto usa ‘ ’ o \"
   - No borres las comas del final de cada línea ni las llaves { }.

   TIPOS disponibles (cambian la etiqueta y el color de la tarjeta):
     "regalo"  🎁   "plan"  📅   "vale"  🎟️   "meme"  😂
     "carta"   💌   "reto"  🎯   "broma" 🤫   "juego" 🎮   "test" ❓   "elegir" 🤔   "memory" 🧠   "puzle" 🧩
   (escríbelos siempre en minúscula)

   MINIJUEGO (tipo "juego", mira el día 3):
     tituloJuego     → título de la pantalla del juego
     perro           → nombre del yorkie
     mensajeVictoria → el mensaje que le sale cuando gana

   TEST (tipo "test", mira el día 5):
     pregunta   → la pregunta
     opciones   → las 4 respuestas, en orden 1, 2, 3, 4
     correcta   → el número de la buena (1, 2, 3 o 4)
     respuesta  → lo que sale si acierta
     textoFallo → lo que sale si falla (encima del meme)
     memeFallo  → ruta del meme si falla (imagen o vídeo)

   TÚ ELIGES (tipo "elegir", mira el día 7): no hay respuesta buena,
   cada opción saca su propio mensaje al tocarla.
     pregunta → la pregunta de arriba
     opciones → lista de { texto: "...", mensaje: "..." }
                (puedes añadir imagen: "memes/x.jpg" a cualquiera)

   CAMPOS de cada día (todos opcionales salvo dia, tipo y titulo):
     emoji       → el dibujito que se ve al abrir la puerta
     titulo      → el título grande
     mensaje     → el texto
     imagen      → ruta a una foto/meme, ej: "memes/dia03.jpg"
                   (mete la imagen en la carpeta memes con ese nombre)
     video       → ruta a un vídeo, ej: "memes/dia02.mp4"
                   (mejor .mp4 y que pese poco, menos de 20 MB)
                   ¡OJO! la ruta va en "video", no en "titulo"
     enlace      → un link (canción de Spotify, vídeo, etc.)
     textoEnlace → el texto del link
     nota        → frase final en letra “a mano”
     condiciones → solo para los vales (la letra pequeña)

   PARA PROBARLO TÚ SIN ESPERAR:
     index.html?preview=CLAVE           → todas las puertas abiertas
     index.html?preview=CLAVE&dia=10    → como si fuera el 10 de diciembre
     index.html?reset=CLAVE             → vuelve a cerrar las puertas que TÚ
                                          hayas abierto en tu móvil
   (CLAVE es lo que pongas en claveVistaPrevia; no se la digas 😉)
   ===================================================================== */

window.CONFIG = {
  nombre: "María",
  anio: 2026,
  claveVistaPrevia: "chuleta-secreta",
  firma: "De parte de tu Mangapeste ♥",

  // Pantalla de bienvenida (lo primero que ve al entrar)
  bienvenidaTitulo: "Hola, María",
  bienvenidaTexto:  "Te he preparado una cosilla espero que te guste.\nCada día de diciembre se abre una puerta nueva, lo que viene siendo un calendario de adviento, pero sin chocolate jeje.",
  bienvenidaBoton:  "Empezar ✨",

  textoAntes:   "Faltan {n} para que empiece lo bueno…",
  textoDurante: "Hoy es {n} de diciembre: tienes una puerta nueva esperándote",
  textoDespues: "¡Feliz Navidad, mi amor! Puedes volver a abrir todas las puertas",

  // Lo que sale si intenta abrir una puerta antes de tiempo ({n} = días que faltan)
  frasesBloqueado: [
    "Quieta ahí, cotilla 👀 Faltan {n}",
    "Ese dia no es hoy Manga Faltan {n}",
    "Bruno lo haria mejor que tu... Faltan {n}",
    "Ni de Broma me hace gracia 😑 ({n})",
    "Error 404: paciencia no encontrada. Faltan {n}"
  ]
};

window.DIAS = [
  { dia: 1, tipo: "carta", emoji: "💌",
    titulo: "Empieza la cuenta atrás",
    mensaje: "Durante 25 días vas a tener una sorpresa cada día grata o no tan grata. Algunas serán regalos, otras planes, otro meme o gilipolleces… pero todas son para ti.\n\nRegla número 1: no se vale abrir puertas antes de tiempo. (no hay mas reglas)",
    nota: "Te quiero muchísimo" },

  { dia: 2, tipo: "meme", emoji: "😂",
    titulo: "Antes de ayer no nos vimos pero mira esto",
    video: "memes/dia02.mp4",
    nota: "" },

  { dia: 3, tipo: "juego", emoji: "❤️",
    titulo: "Nuestro aniversarioooooo",
    mensaje: "Hoy es mi Cumpleaños quiero hacer algo extrañooo. Ayuda a Bruno a llegar hasta ti 🐶",
    // --- solo para el juego ---
    tituloJuego: "¡Ayuda a Bruno!",
    perro: "Bruno",
    mensajeVictoria: "¡Feliz aniversarioooo siempre juntos, mi amor! Eres la mejor novia del universo 3 años y los que quedan💕.",
    nota: "" },

  { dia: 4, tipo: "plan", emoji: "🍿",
    titulo: "Hoy nos vemoooooooh",
    imagen: "memes/dia4.webp",
    mensaje: "De aqui a 2 horas estamos durmiendo asi" },

  { dia: 5, tipo: "plan", emoji: "🎲",
    titulo: "Hoy es noche de rol",
    video: "memes/dia03.mp4",
    mensaje: "Hoy estamos juntitos(mañana a lo mejor hay regalito) y es noche de rol, bruno se esta preparando ya"},
  

  { dia: 6, tipo: "test", emoji: "🎁",
    titulo: "Regalitoooooo",
    mensaje: "Hoy puede ser puede ser puede seeeeeeeeeer, que haya un regalito… pero primero tienes que acertar esto, si lo fallas no hay regalo:",
    // --- el test ---
    pregunta: "¿Cual es mi juego favorito que hemos jugado juntos?",
    opciones: [
      "Heavy rain",
      "Dispatch",
      "Until Dawn",
      "Plate up ☠️"
    ],
    correcta: 2,                   // ✏️ el número de la opción buena (1, 2, 3 o 4)
    respuesta: "¡Correcto! Pues si tienes regalo",
    textoFallo: "eeeee hola?",
    memeFallo: "memes/Fallo1.webp" },  // imagen o vídeo (.jpg, .png, .gif, .webp o .mp4)

  { dia: 7, tipo: "elegir", emoji: "🏃",
    titulo: "Te dejo a tu elección",
    mensaje: "Hoy mandas tú. Elige lo que quieras (puedes cambiar de opinión, que te conozco).",
    // --- las opciones: cada una con el mensaje que sale al tocarla ---
    pregunta: "✏️ ¿Qué hacemos hoy?",
    opciones: [
      { texto: "Paseito por Ronda",        mensaje: " Hecho. Lo malo que Bruno no puede venir" },
      { texto: "Autistada",      mensaje: "LOL, balatrito, jueguecito" },
      { texto: "Ir por ahi a tomar por culo",        mensaje: "Dar paseito por la montaña" },
      { texto: "Lo que quiera uste",       mensaje: " Uuuuuuu continuuuuaaaaaa" }
    ] },

  { dia: 8, tipo: "meme", emoji: "🤣",
    titulo: "Hoy toca meme",
    imagen: "memes/dia7.gif",
    mensaje:"Maria en cuanto ve el tarot redondito"},

  { dia: 9, tipo: "memory", emoji: "🧠",
    titulo: "Jueguecito de memoria",
    mensaje: "Encuentra todas las parejas 👇",
    // --- el memory ---
    // Cada carta puede ser { emoji: "🐶", texto: "Bruno" } o una foto: "memes/foto1.jpg"
    // (máximo 8 cartas distintas; cada una sale 2 veces)
    cartas: [
      { imagen: "memes/Bruno.jpeg", texto: "Bruno" },
      { imagen: "memes/pies.jpeg", texto: "pie de mi niña" },
      { imagen: "memes/alepollito.jpeg", texto: "yo" },
      { imagen: "memes/Ale.jpeg", texto: "yox2" },
      { imagen: "memes/Maria.jpeg", texto: "Maria" },
      { imagen: "memes/Gata.jpeg", texto: "Gata" }
    ],
    mensajeVictoria: "No esta mal😒" },

  // (antes el día 9 era el "Reto: la foto más fea"; si lo quieres, pásalo a otro día)
  
  { dia: 10, tipo: "puzle", emoji: "🧩",
    titulo: "Puzle de nosotros",
    mensaje: "Toca dos piezas para cambiarlas de sitio. A ver cuánto tardas 😏",
    // --- el puzle ---
    foto: "memes/us.jpeg",
    piezas: 4,                     // 4 = 4×4 (16 piezas). Pon 5 para más difícil, 3 para más fácil
    mensajeVictoria: "we we we wekete" },

  // (antes el día 10 era "Nos vamos a la Casa de la Ciencia"; si lo quieres, pásalo a otro día:
  //  "Plan de cerebritos: visita a la Casa de la Ciencia. Prometo no hacerme el listo leyendo todos los carteles en voz alta.")

  { dia: 11, tipo: "vale", emoji: "🥐",
    titulo: "Vale por un desayuno a domicilio",
    condiciones: "Incluye cruasán, zumo y mucho amor. Cafetería o casero, tú decides." },

  { dia: 12, tipo: "broma", emoji: "🤫",
    titulo: "✏️ OTRA BROMA INTERNA",
    mensaje: "✏️ Cambia este texto en contenido.js" },

  { dia: 13, tipo: "meme", emoji: "🐸",
    titulo: "Meme terapéutico",
    imagen: "memes/dia13.jpg" },

  { dia: 14, tipo: "regalo", emoji: "🍫",
    titulo: "Un pequeño capricho",
    mensaje: "Tus chuches / chocolate favoritos. Porque te lo mereces y porque sé que te pones de mal humor con hambre.\n✏️ (Cámbialo por lo que le guste)" },

  { dia: 15, tipo: "plan", emoji: "🍷",
    titulo: "Cena fuera, tú y yo",
    mensaje: "Ponte guapa (más todavía, si se puede). Te llevo a cenar.\n✏️ (Pon el sitio o déjalo en sorpresa)",
    nota: "Invito yo, obviamente" },

  { dia: 16, tipo: "carta", emoji: "📝",
    titulo: "10 cosas que me encantan de ti",
    mensaje: "1. ✏️\n2. ✏️\n3. ✏️\n4. ✏️\n5. ✏️\n6. ✏️\n7. ✏️\n8. ✏️\n9. ✏️\n10. Que estés leyendo esto ahora mismo" },

  { dia: 17, tipo: "meme", emoji: "😹",
    titulo: "Hoy toca meme",
    imagen: "memes/dia17.jpg" },

  { dia: 18, tipo: "vale", emoji: "🏆",
    titulo: "Vale por ganar una discusión",
    condiciones: "Úsalo con cabeza: solo uno. Aunque ya sabemos que ganas casi todas igualmente." },

  { dia: 19, tipo: "plan", emoji: "✨",
    titulo: "Paseo por las luces de Navidad",
    mensaje: "Bien abrigados, con algo calentito en la mano y viendo las luces. Plan cursi pero obligatorio." },

  { dia: 20, tipo: "broma", emoji: "🤫",
    titulo: "✏️ BROMA INTERNA Nº 3",
    mensaje: "✏️ Cambia este texto en contenido.js" },

  { dia: 21, tipo: "reto", emoji: "👩‍🍳",
    titulo: "Reto MasterChef",
    mensaje: "Cocinamos algo juntos que no hayamos hecho nunca. Si sale mal, pedimos pizza y aquí no ha pasado nada." },

  { dia: 22, tipo: "meme", emoji: "🎶",
    titulo: "Hoy no te veo, así que te mando música",
    mensaje: "Una canción que me recuerda a ti.",
    enlace: "", textoEnlace: "Escúchala aquí",
    nota: "✏️ Pon el enlace de Spotify/YouTube arriba en ‘enlace’" },

  { dia: 23, tipo: "vale", emoji: "🃏",
    titulo: "Vale COMODÍN",
    condiciones: "Vale por lo que tú quieras (dentro de lo legal y de mi presupuesto 😅)." },

  { dia: 24, tipo: "regalo", emoji: "🎮",
    titulo: "¡Un mando de la Xbox ROSA!",
    mensaje: "Para que me ganes con estilo. Feliz Nochebuena, gamer.",
    nota: "Ahora ya no tienes excusa cuando pierdas" },

  { dia: 25, tipo: "carta", emoji: "🎄",
    titulo: "Feliz Navidad, María",
    mensaje: "✏️ Escribe aquí tu carta final. Este es el día para ponerte cursi del todo: lo que ha significado este año, lo que te gusta de ella, lo que tenéis pensado para el que viene…",
    nota: "Te quiero" }
];
