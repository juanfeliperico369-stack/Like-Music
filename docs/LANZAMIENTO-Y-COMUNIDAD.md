# Like Music: lanzamiento y comunidad
> **Historia: este documento ya no manda.** Lo vigente está en `docs/expediente/`. Las apps son y serán siempre gratis: nada de lo que diga abajo sobre pagos o anuncios sigue en pie.

*25 de diciembre de 2026 · versión 1.10.0. Las fechas suponen empezar el 26 de diciembre. Si una etapa se corre, las demás se corren con ella.*

## La regla que manda en el calendario
Las cuentas personales de Google Play creadas después del 13 de noviembre de 2023 tienen que hacer una **prueba cerrada con mínimo 12 personas inscritas 14 días seguidos** antes de publicar. Si alguien se sale y vuelve, sus 14 días empiezan otra vez. Google también pregunta qué tanto usaron la app, qué opinaron y qué se cambió; puede pedir más prueba si la usaron poco. [Página de Google](https://support.google.com/googleplay/android-developer/answer/14151465?hl=es-419)

## Calendario
| Etapa | Fechas | Qué hace el autor | Se pasa cuando |
|---|---|---|---|
| 0. Tu celular | 26 dic – 1 ene | Probar la APK, activar la web, abrir la cuenta de Play | La usa 3 días sin fallas graves |
| 1. Sembrar | 2 – 15 ene | Un video al día y cinco invitaciones personales | Hay 25 personas en el grupo |
| 2. Prueba cerrada | 16 – 30 ene | Una misión al día y arreglar lo que reporten | 12 o más llevan 14 días seguidos |
| 3. Permiso | 31 ene – 8 feb | Llenar el formulario de producción | Google aprueba (dice que suele tardar 7 días o menos) |
| 4. Lanzamiento | Desde el 9 feb | Publicar, avisar a la comunidad y pedir reseñas honestas | 100 instalaciones |
| 5. Dinero | Con 1.000 usuarios al mes | ⏹ Cancelado el 28-dic: siempre gratis | Los ingresos cubren licencias y cuentas |

**Dos lanzamientos, no uno.** La web no necesita permiso de nadie: se activa Pages y ese mismo día hay un enlace para compartir, que también abre en iPhone. Sirve para mostrar la app en los videos y reunir gente mientras corre la prueba de Google Play. En la web no funcionan contar otras apps ni el widget.

**Se lanza gratis y sin anuncios.** Con pocos usuarios darían centavos, y traen formularios, consentimiento y licencias comerciales de datos.

## Google Play, paso a paso
1. **Cuenta.** En https://play.google.com/console, cuenta **personal**. Cuesta 25 dólares una sola vez y no acepta tarjetas prepago. Piden ser mayor de 18 años, documento de identidad y verificar un celular Android. Si el autor es menor, la abre un adulto a su propio nombre.
2. **Correo público.** Uno nuevo, solo para la app: Google lo muestra a todos.
3. **Crear la app.** Nombre, idioma principal español, aplicación, gratis. El paquete `com.likemusic.app` no se puede cambiar después.
4. **Prueba interna.** Subir `LikeMusic-1.10.0.aab` y poner el propio correo. Sirve para ver que instala bien. No cuenta para los 14 días.
5. **Contenido de la app:**
   - Privacidad: `https://juanfeliperico369-stack.github.io/Like-Music/privacidad.html` (necesita la web activa).
   - Anuncios: no. Público: 13 años o más.
   - Servicio en primer plano: **reproducción de medios**. Pide un video corto: abrir la app, tocar una canción, bloquear la pantalla y que siga sonando.
   - Seguridad de los datos: los nombres de canciones salen hacia MusicBrainz y Wikipedia para buscar información. Hay que contestar con eso a la vista; no marcar a la ligera «no sale nada».
6. **Ficha.** Textos e imágenes del paquete de lanzamiento, en tres idiomas.
7. **Prueba cerrada.** Crear un Grupo de Google (`…@googlegroups.com`) con la lista de miembros oculta y ponerlo como lista de probadores. Cada persona: entra al grupo, abre el enlace de prueba, toca «Participar» e instala.
8. **Producción.** Al cumplir los 14 días, «Solicitar acceso». Las respuestas salen de la tabla de comentarios (abajo).

La APK sirve para pasarla de mano en mano. **Google Play pide el AAB.** Play vuelve a firmar la app, así que quien tenga la APK suelta puede tener que desinstalarla para pasar a la de la tienda: primero se guarda una copia desde Puentes. Por eso **a los probadores se les da solo el enlace de Play o la web, nunca la APK**. Si la APK ya se repartió mucho, al crear la app se puede escoger «proporcionar una copia de tu clave de firma» en lugar de la que genera Google, y así las dos quedan con la misma. [Firma de apps](https://support.google.com/googleplay/android-developer/answer/9842756?hl=es-419)

**Repartir la APK por fuera.** Durante 2027 Android empieza a pedir que el desarrollador esté verificado, en todo el mundo. Hay una cuenta gratis de distribución limitada, para un máximo de 50 celulares. [Verificación](https://support.google.com/android-developer-console/answer/16561738?hl=es-419)

## Comunidad: «Los Fundadores»
**La idea:** no se buscan favores, se buscan personas a las que ya les importa contar o descubrir música. Se les da un papel: son los primeros, deciden y su nombre queda.

| Pieza | Para qué | Cuál |
|---|---|---|
| Vitrina | Que lleguen desconocidos | Un video corto, el mismo en TikTok, Reels y Shorts |
| Casa | Que vuelvan cada día | Un solo grupo pequeño de WhatsApp o Discord. En WhatsApp se ven los números: hay que avisarlo |
| Puerta | Entrar a la prueba | El enlace del Grupo de Google |

### Qué se ofrece
- Su nombre en una pantalla «Fundadores» dentro de la app, si quieren.
- Un voto cada semana: qué se arregla o se agrega primero.
- Ver su reporte resuelto con su nombre en las novedades.

Nada de plata por reseñas ni pedir cinco estrellas: Google lo sanciona.

### De dónde salen 25 personas
| Lugar | Meta | Cómo |
|---|---|---|
| Gente que comparte sus estadísticas de Last.fm, stats.fm o Wrapped | 8 | Contestarle algo real sobre su música y luego invitar |
| Grupos de vallenato, salsa, rock en español, vinilos o cantantes | 6 | Llevar una historia de una canción, sin enlace; el enlace, a quien pregunte |
| Desarrolladores que necesitan probadores | 6 | Intercambio: uno prueba la suya 14 días. Son relleno: suelen usar poco la app |
| Colegio, universidad, SENA, coro, escuela de música, tienda de discos | 5 | Un cartel con código QR, o cinco minutos con permiso del profesor |

La cuenta: de 100 invitaciones personales pueden entrar unas 25, y quedarse la mitad los 14 días. Es una estimación. **Por eso se busca el doble de 12.** Antes de publicar en una comunidad se leen sus reglas; muchas prohíben la promoción.

### Rutina de 40 minutos al día
1. **15 min:** grabar y subir un video.
2. **15 min:** cinco conversaciones de una en una.
3. **10 min:** contestar todo en el grupo y anotar los fallos.

Un día a la semana se descansa: se dejan videos listos.

## Catorce videos: «¿De quién era esta canción?»
Formato de 20 segundos: la pregunta, lo que casi todos creen, lo que casi nadie sabe, y la ficha en la app. Cierre: «¿Cuál versión has oído más? Yo sí sé la mía».

| Día | Canción | Casi todos piensan en | Lo poco conocido |
|---|---|---|---|
| 1 | I Will Always Love You | Whitney Houston | Es de Dolly Parton, 1974 |
| 2 | Girls Just Want to Have Fun | Cyndi Lauper | La escribió y grabó Robert Hazard en 1979 |
| 3 | Bésame mucho | Un bolero de un hombre a una mujer | Es de la pianista mexicana Consuelo Velázquez |
| 4 | Hurt | Johnny Cash | Es de Nine Inch Nails, 1994 |
| 5 | Torn | Natalie Imbruglia | Ednaswap la sacó en 1995 |
| 6 | Respect | Aretha Franklin | Otis Redding la grabó en 1965 |
| 7 | Twist and Shout | The Beatles | The Top Notes, 1961 |
| 8 | Nothing Compares 2 U | Sinéad O'Connor | La escribió Prince |
| 9 | Killing Me Softly | Fugees o Roberta Flack | Lori Lieberman, 1972 |
| 10 | Hallelujah | Jeff Buckley o Shrek | Leonard Cohen, 1984 |
| 11 | Tainted Love | Soft Cell | Gloria Jones, 1965 |
| 12 | I Love Rock 'n' Roll | Joan Jett | Arrows, 1975 |
| 13 | Lambada | Kaoma | Sale de «Llorando se fue», de Los Kjarkas, de Bolivia, grabada en 1981 |
| 14 | Chan Chan | Buena Vista Social Club | La escribió Compay Segundo |

Los datos del 1 al 10 y el 14 están en la base de la app (Wikidata). Los del 11 al 13 se confirmaron en Wikipedia. En el 13 no muestres el año de la ficha: la base trae uno equivocado. **Música en el video:** para promocionar una app, la canción original necesita permiso aunque la red la ofrezca. Lo seguro es hablar encima de la pantalla de la app o usar la biblioteca comercial de cada red.

## Las catorce misiones de la prueba
Un mensaje cada mañana. Ninguna pasa de tres minutos, y juntas recorren toda la app.

| Día | Misión |
|---|---|
| 1 | Abre una canción tuya, o toca «ver un ejemplo». ¿Qué fue lo primero que pensaste? |
| 2 | Permite contar otras apps y oye algo en Spotify o YouTube |
| 3 | Juega las siete preguntas de hoy y pasa tu puntaje |
| 4 | Entra a la ficha de tu canción favorita. ¿Sabías ese dato? |
| 5 | Cambia la estética. ¿Cuál se queda? |
| 6 | Pon una canción, bloquea el celular y contrólala desde ahí |
| 7 | Media prueba: ¿qué fue lo más confuso? |
| 8 | Trae tu historial de Spotify o Last.fm, si lo tienes |
| 9 | Lee El espejo. ¿Acertó? |
| 10 | Prueba «¿Qué suena?» con una canción de tu biblioteca |
| 11 | Comparte un cuadro de tu museo |
| 12 | Guarda una copia desde Ajustes |
| 13 | Pon el widget en la pantalla de inicio |
| 14 | Tres preguntas: ¿qué usarías mañana?, ¿qué quitarías?, ¿a quién se la mostrarías? |

**Tabla de comentarios** (Google pregunta por esto): fecha · quién · qué dijo · qué se cambió · versión.

## Mensajes listos
**Invitar a alguien:** «Hola, vi que llevas la cuenta de lo que escuchas. Hice una app que suma todas las versiones de una canción, no solo una. Busco 25 fundadores que la usen dos semanas, tres minutos al día, y me digan sin pena qué está mal. ¿Te animas?»

**Bienvenida:** «Eres fundador número __. Quédate inscrito los 14 días aunque un día no la abras: Google los cuenta seguidos. Aquí lo que más sirve es lo que no te guste.»

**A quien se apagó, una sola vez:** «¿Se te olvidó o te aburrió? Las dos respuestas me sirven.»

**In English:** "I built an app that adds up every version of a song you play. I'm looking for 25 founders to use it for two weeks, three minutes a day, and tell me what's wrong. In?"

**Em português:** "Fiz um app que soma todas as versões de uma música que você ouve. Procuro 25 fundadores para usar por duas semanas, três minutos por dia, e me dizer o que está ruim. Topa?"

## Cómo saber si va bien
| Señal | Bien | Hay que cambiar algo |
|---|---|---|
| Vuelven el día 2 | 4 de cada 10 | Menos de 2 de cada 10 |
| Vuelven el día 7 | 2 de cada 10 | Menos de 1 de cada 10 |
| Mensajes sin que se les pregunte | Uno al día | Ninguno en tres días |

Son metas propuestas, no promedios de la industria. Si no vuelven, se arregla la app antes de buscar más gente.

## Ficha de Google Play
### Español
- **Nombre:** Like Music: cuenta tu música
- **Corta:** Suma todas las versiones de una canción y descubre lo que nadie te contó.
- **Larga:** Una canción puede tener original, en vivo, acústica, remix y versiones de otros. Like Music las junta y te dice cuántas veces la has oído de verdad.

  • Toca tus propios archivos, sin internet: cola, ecualizador, letras y widget.
  • Con tu permiso, anota lo que suena en tus otras apps de música.
  • Historia de cada canción: lo que casi todos saben y lo que está escondido.
  • Trivia de cultura musical y de tu propia historia.
  • Tu año pintado mes a mes, y cuatro estéticas dibujadas a mano.

  Tus datos quedan en tu celular. Sin cuenta obligatoria y sin anuncios. Like Music no descarga música ni está afiliada a otros servicios.

### English
- **Title:** Like Music: count your plays
- **Short:** Adds up every version of a song and tells you the story nobody told you.
- **Full:** A song can have an original, a live take, an acoustic one, a remix and covers. Like Music brings them together and shows how many times you have really played it.

  • Plays your own files, offline: queue, equalizer, lyrics and widget.
  • With your permission, logs what plays in your other music apps.
  • The story of each song: what most people know and what stays hidden.
  • Trivia about music culture and your own history.
  • Your year painted month by month, and four hand-drawn styles.

  Your data stays on your phone. No required account, no ads. Like Music does not download music and is not affiliated with other services.

### Português
- **Título:** Like Music: conte sua música
- **Curta:** Soma todas as versões de uma música e conta a história que ninguém contou.
- **Completa:** Uma música pode ter original, ao vivo, acústica, remix e versões de outros. O Like Music junta todas e mostra quantas vezes você ouviu de verdade.

  • Toca seus próprios arquivos, sem internet: fila, equalizador, letras e widget.
  • Com sua permissão, anota o que toca nos seus outros apps de música.
  • A história de cada música: o que quase todos sabem e o que fica escondido.
  • Quiz de cultura musical e da sua própria história.
  • Seu ano pintado mês a mês, e quatro estilos desenhados à mão.

  Seus dados ficam no seu celular. Sem conta obrigatória e sem anúncios. O Like Music não baixa músicas nem é afiliado a outros serviços.
