# Like Music: visión, plan y negocio
> **Historia: este documento ya no manda.** Lo vigente está en `docs/expediente/`. Las apps son y serán siempre gratis: nada de lo que diga abajo sobre pagos o anuncios sigue en pie.

> **28-dic-2026, manda sobre lo de abajo:** las apps serán siempre gratis. No hay pago único, suscripción ni funciones pagas.

*26 de diciembre de 2026 · versión 2.7.0. Las cifras de dinero son simulaciones para decidir, no promesas. Dólar a $3.445,69 (TRM del 21 de diciembre).*

## Lo esencial

- **La idea es buena, y su centro no es reproducir: es recordar.** Nadie más junta tus archivos, tus otras apps y todas las versiones de una canción en una sola cuenta.
- **Casi todo lo que pides se puede hacer de forma legal.** Lo que no se puede es meter Spotify o YouTube dentro de la app, como Snaptube. Hay otro camino que logra lo mismo: contar.
- **Solo con anuncios alcanza para poco al comienzo.** En el caso base quedan unos 640 dólares en dos años, y solo si se gasta por etapas. Con un pago opcional de 3 dólares por quitar los anuncios, el resultado se duplica.
- **Falta lo más importante: usarla en un celular real.** Ninguna función nueva vale más que eso hoy.

## Estado de hoy

| Parte | Estado |
|---|---|
| Reproductor de archivos propios, con ecualizador, letras, cola y widget | Completado, sin probar en celular |
| Contar lo que suena en otras apps de Android | Completado, sin probar en celular |
| Una canción con todas sus versiones, y datos curiosos | Completado |
| Estadísticas, calendario, museo del año, escenas, cara a cara | Completado |
| Traer el historial de Spotify, YouTube y Last.fm desde sus archivos oficiales | Completado, sin probar con archivos reales |
| Base de datos propia (7.706 canciones) y trivia | Completado en la 1.7.0; se renueva sola cuando la web esté publicada |
| Tu cuenta y «Abrir y contar» | Completado en la 1.8.0; la entrada con Google espera el permiso en Google Cloud |
| Reconocer tus canciones, «Por oír», resúmenes y El espejo | Completado en la 1.9.0, sin probar en celular |
| Reconocer cualquier canción del mundo dentro de la app | No completado: pide un servicio pago. Mientras tanto se pregunta a Shazam y se comparte de vuelta |
| Cine que aprende cada canción, juegos, Calma, Jam, mezcla sola y carro | Completado en la 3.0.0, sin probar en celular ni carro |
| Nueve idiomas, mando de todas las apps, sonido por aparato, radio y karaoke | Completado en la 2.0.0, sin probar en celular |
| Anuncios, idiomas de otras escrituras, Windows, Mac, Linux y iPhone | No completado |

## Tus ideas, organizadas

| Tu idea | ¿Se puede? | Cómo |
|---|---|---|
| Música propia, sin internet, venga de donde venga | Sí | Ya funciona. La app abre los archivos y no pregunta de dónde salieron |
| Base de datos propia que se actualiza sola | Sí | Se arma cada semana con datos de uso libre |
| Trivia, también de la canción que suena | Sí | Preguntas creadas con esa base |
| Reconocer canciones como Shazam | Sí, con costo | Dos sistemas: uno para archivos y otro para el micrófono |
| Lista de deseos con dónde oírla legalmente | Sí | Lo reconocido se guarda con enlaces a cada servicio |
| Leer resúmenes tipo Wrapped | Sí | Subes la captura y el celular lee el texto |
| Cuenta para no perder el progreso | Sí | Se guarda en el Google Drive de cada persona |
| Conocerte con psicología, astros y filosofía | Sí, con cuidado | Un espejo para pensar, nunca un diagnóstico |
| Abrir Spotify, YouTube o Apple Music dentro de la app | **No** | Lo prohíben sus reglas. Se reemplaza por «Abrir y contar» |
| Descargar música desde la app | **No** | Google Play retira esas apps, y tampoco lo quieres fomentar |

## Por qué no conviene hacerlo como Snaptube

- **Spotify** no permite trivias, anuncios, estadísticas propias ni perfiles de usuarios en las apps que se conectan a su sistema. Tampoco mezclar su música con la de otro servicio. Es la política que rige desde el 7 de enero de 2027.
- **YouTube** no permite que su video suene en segundo plano ni separar el audio.
- **Google** bloquea el inicio de sesión dentro de navegadores incrustados, que es justo lo que haría falta.
- **Google Play** prohíbe las apps que ayudan a bajar música sin permiso.

**Lo que casi todos saben:** esas apps existen y mucha gente las usa. **Lo poco conocido:** viven por fuera de Google Play, y desde 2027 Android también le pone más trabas a instalar apps de desarrolladores sin verificar.

**Consecuencia:** la conexión directa con Spotify que tenía la app se retiró en la 1.6.0, porque chocaba con los anuncios y la trivia.

## «Abrir y contar»: el reemplazo

Tocas una canción, se abre en tu app de siempre y Like Music anota lo que suena. La música sigue siendo de ellos; la memoria es tuya.

| Dónde | Cómo se entera |
|---|---|
| Android | Lee el aviso de «está sonando» de cualquier app, con tu permiso. Ya está hecho |
| Windows | El sistema ofrece esa información de todas las apps compatibles |
| Linux | Hay un sistema común que usan casi todos los reproductores |
| Mac | Apple lo cerró en 2025. Queda una extensión del navegador y leer algunas apps |
| Web | Una extensión del navegador para los reproductores web |
| iPhone | No deja ver otras apps. Sirven Apple Music, el micrófono y los archivos de historial |

**Si escuchaste sin la app abierta,** hay tres formas de ponerse al día: el archivo oficial con tu historial, que Spotify y Google entregan si lo pides; la captura de un resumen; o Apple Music en iPhone. Una captura solo trae totales, así que se mostraría aparte y no se sumaría a la cuenta exacta.

**Lo poco conocido:** el archivo de Spotify puede traer toda la vida de tu cuenta, con los segundos que duró cada escucha. Es mucho más que el Wrapped.

## La base de datos propia y la trivia

ListenBrainz sale de la pantalla principal, como pediste. Ojo con el nombre parecido: **MusicBrainz** es otra cosa, un catálogo mundial cuya parte principal es de uso libre, y es la mejor materia prima para la base propia.

1. Un proceso automático toma cada semana canciones, versiones, autores, años y relaciones.
2. Los convierte en fichas y preguntas pequeñas que la app baja según lo que escuchas.
3. Las respuestas dudosas y los errores que reporten las personas corrigen la base.

**Trivia, tres formas de jugar:**

- **Mientras suena:** una pregunta discreta sobre esa canción. Nunca la interrumpe.
- **Tu música:** preguntas sobre tu propia historia. «¿Cuál oíste primero?»
- **Cultura:** quién la escribió, de qué país salió un ritmo, qué canción nació de otra.

## Reconocer canciones

| Para qué | Opción | Costo |
|---|---|---|
| Archivos sin nombre | AcoustID, que compara el archivo completo | Gratis si no es comercial; con anuncios hay que acordarlo con ellos |
| Micrófono, en segundos | ShazamKit, de Apple, que existe para Android | La cuenta de Apple, 99 dólares al año. No encontré claras sus condiciones comerciales en Android |
| Micrófono, en segundos | AudD | Unos 5 dólares por cada 1.000 usos |

**Ojo con la cuenta:** reconocer una canción con AudD cuesta medio centavo de dólar, y un video de anuncio en Latinoamérica paga cerca de una quinta parte de un centavo. Pagar cada uso con un anuncio daría pérdida. Por eso propongo aclarar primero ShazamKit y, mientras tanto, dar pocos usos gratis al mes.

## El espejo: conocerte por tu música

- **Lo que muestran tus datos:** a qué hora buscas calma, cuándo exploras y cuándo vuelves a lo conocido, cómo cambiaste por etapas.
- **Lo que dice la ciencia:** el gusto musical se relaciona con la personalidad, pero poco. Se cuenta como pista, con su fuente, no como verdad.
- **Lo que es juego:** la carta musical del día, los astros y las corrientes filosóficas, siempre marcados como juego.

**Tres límites:** nunca diagnostica, nunca sale del celular sin permiso y nunca se usa para escoger anuncios. Una conclusión sobre la mente de alguien puede ser un dato sensible en Colombia y en Europa.

## Tu cuenta y tus datos

Cada persona entra con su cuenta de Google y la app guarda su progreso en una carpeta oculta de su propio Drive. Nosotros no lo vemos ni pagamos por guardarlo.

**Pesa muy poco.** Lo simulé: diez años oyendo 30 canciones diarias, con 4.000 canciones distintas, caben en 1,4 MB con la fecha exacta de cada escucha. Es menos que una foto.

## Plan por versiones

| Versión | Qué trae | Listo cuando |
|---|---|---|
| **1.6 · Ordenar** | Corregir lo que falle en tu celular, retirar la conexión de Spotify, ListenBrainz y las carátulas de iTunes, bienvenida, privacidad y Android 16 | La usas una semana sin fallas |
| **1.7 · Cultura** ✅ | Base de datos propia y trivia | Hay preguntas buenas para la música que oyes |
| **1.8 · Tu cuenta** ✅ | Google Drive, celular y web al día, y «Abrir y contar» | Cambias de equipo sin perder nada |
| **1.9 · Reconocer** | Archivos sin nombre, micrófono, lista de deseos y lectura de resúmenes | Acierta con tu propia biblioteca |
| **1.10 · El espejo** | Etapas, hábitos, psicología y juego de los astros | Se siente cierto y no invade |
| **2.0 · Todo suena aquí** | Mando, sonido, radio, karaoke y nueve idiomas (hecha) | Se nota el sonido en un celular real |
| **2.1 · Lanzamiento** | Anuncios, Google Play y web pública | 12 personas la probaron 14 días |
| **2.2 en adelante** | Windows, Linux y Mac; iPhone; idiomas de otras escrituras | Los usuarios vuelven |

**Android y web primero.** Windows, Mac y Linux salen del mismo código, con un programa pequeño para contar otras apps. El iPhone va de último porque pide una Mac, 99 dólares al año y es donde menos se puede contar.

## Cómo gana dinero

- **Anuncios tranquilos:** un aviso discreto en Inicio, Métricas y Biblioteca. Nunca entre canciones, ni en el reproductor, ni en el espejo.
- **Video opcional:** a cambio de algo extra, como una escena o más preguntas.
- **Quitar los anuncios:** 3 dólares, una sola vez. No estaba en tu plan; lo recomiendo porque casi duplica lo que queda.
- **Más adelante:** enlaces a conciertos y tiendas, y herramientas para artistas.

### Simulación a 24 meses

Son 4.000 corridas por caso, gastando por etapas. Se muestra el resultado del medio.

| Caso | Usuarios al mes al final | Queda solo con anuncios | Queda con anuncios y pago opcional |
|---|---|---|---|
| Sin promoción | 330 | −110 dólares | −75 dólares (−260 mil pesos) |
| **Base** | **3.400** | **640 dólares** | **1.290 dólares (4,4 millones)** |
| Bueno | 22.000 | 2.800 dólares | 8.700 dólares (30 millones) |
| Se vuelve viral | 165.000 | 108.000 dólares | 158.000 dólares (544 millones) |

- **El caso más probable sin comunidad ni promoción es el primero.**
- **Si se paga todo desde el primer día** (marca, iPhone y licencias), el caso base pierde unos 3.500 dólares. Por eso se gasta por etapas: esos pagos entran cuando un mes deje más de 150 dólares.
- **No incluye** impuestos ni tu tiempo.
- **Lo que más mueve el resultado** es que la gente vuelva. En apps de música, solo el 3,5 % seguía a los 30 días en 2024.

Para repetirla o cambiar los supuestos: `node tools/simular-negocio.mjs`.

**El orden de la plata (25-dic):** se lanza gratis y sin anuncios. Los anuncios y el pago de 3 dólares entran con unos 1.000 usuarios al mes. El calendario y la comunidad: `docs/LANZAMIENTO-Y-COMUNIDAD.md`.

## Cuánto vale

| Momento | Valor aproximado |
|---|---|
| Hoy, sin usuarios | De 0 a 2.000 dólares si se vende |
| Lo que costaría rehacerla | De 4.500 a 12.500 dólares |
| Con el caso base, en dos años | De 1.500 a 3.000 dólares |
| Con el caso bueno | De 12.000 a 24.000 dólares |
| Si se vuelve viral | De 200.000 a 415.000 dólares |

Las tres últimas usan de 2 a 4 veces la ganancia del segundo año, que es lo usual en apps pequeñas. Las dos primeras son estimaciones mías.

## La visión, escalón por escalón

Ser la próxima Spotify no empieza por tener más canciones, porque eso exige pagar licencias a las disqueras. Empieza por tener lo que ellas no tienen: la historia completa de cada oyente.

| Escalón | Qué es Like Music | Qué abre el siguiente |
|---|---|---|
| 1. Memoria | Tu cuenta única de toda la música | 10.000 personas que vuelven cada mes |
| 2. Cultura | Trivia, historia y comunidad | 100.000 |
| 3. Escenario | Artistas independientes suben su música, con su permiso, como en SoundCloud | 250.000, y dinero para moderar y atender reclamos de derechos |
| 4. Servicio | Música con licencia y pagos a artistas | Inversión y acuerdos legales |
| 5. Más que video | Conciertos, historias y arte alrededor de la música | Un equipo completo |

**250.000 no es un número al azar:** es lo que Spotify pide para negociar un acceso amplio.

Solo con anuncios, un millón de personas al mes dejaría entre 30.000 y 90.000 dólares mensuales antes de gastos. Es un buen negocio, pero no paga licencias mundiales de música. Del escalón 3 al 4 hace falta otra fuente de ingresos.

## Lo que decides tú

- [ ] Probar la 2.7.0 en tu celular: tocar archivos y ver si cuenta lo que suena en otra app.
- [x] **Siempre gratis (el autor, 28-dic-2026).** El pago opcional de 3 dólares, aceptado el 25-dic, queda cancelado: las cuentas de abajo que lo incluyen son historia.
- [x] Retirar la conexión directa con Spotify: **aceptado el 25-dic**, hecho en la 1.6.0.
- [ ] ¿Edad mínima de 13 años? Recomiendo que sí: con niños hay reglas más estrictas para los anuncios.
- [ ] ¿El nombre final es Like Music? Es fácil de recordar, pero difícil de registrar y de encontrar.

## Fuentes

- [Política de Spotify, vigente desde el 7 de enero de 2027](https://developer.spotify.com/policy.md) y [250.000 usuarios para acceso amplio, según TechCrunch](https://techcrunch.com/2026/02/06/spotify-changes-developer-mode-api-to-require-premium-accounts-limits-test-users/)
- [Políticas de YouTube](https://developers.google.com/youtube/terms/developer-policies)
- [Google bloquea el inicio de sesión incrustado](https://developers.googleblog.com/en/upcoming-security-changes-to-googles-oauth-20-authorization-endpoint-in-embedded-webviews/)
- [Propiedad intelectual en Google Play](https://support.google.com/googleplay/android-developer/answer/9888072?hl=en), [Android 16 obligatorio](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en) y [prueba con 12 personas](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)
- [Verificación de desarrolladores de Android](https://www.helpnetsecurity.com/2026/11/20/android-developer-verification-power-users/)
- [Condiciones de las carátulas de iTunes](https://performance-partners.apple.com/search-api)
- [MusicBrainz para uso comercial, desde 100 dólares al mes](https://metabrainz.org/supporters/account-type)
- [Precios de AudD](https://audd.io/), [ShazamKit](https://developer.apple.com/shazamkit/) y [AcoustID](https://acoustid.org/faq)
- [Carpeta oculta de Google Drive](https://developers.google.com/workspace/drive/api/guides/appdata)
- [Lo que suena en Windows](https://learn.microsoft.com/en-us/uwp/api/windows.media.control.globalsystemmediatransportcontrolssessionmanager) y [el cierre en Mac](https://github.com/ungive/mediaremote-adapter)
- [Pago por anuncios](https://www.appadrevenue.com/guides/how-much-do-mobile-ads-pay), [regreso a los 30 días](https://www.businessofapps.com/data/music-app-benchmarks) y [valor de apps pequeñas](https://flevy.com/blog/?p=15280)

Las políticas de Spotify, YouTube, iTunes, MusicBrainz y AudD las leí en su página. Las demás fuentes las consulté por buscador. Antes de lanzar conviene que un abogado revise la parte de música y datos.
