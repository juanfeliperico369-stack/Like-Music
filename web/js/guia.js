// Mr Music: el guía de la app. Es opcional: si no lo quieres, no aparece. Todo lo que sabe está aquí adentro; no consulta internet ni guarda lo que le preguntas.
import { $, ES_TV, esc, plural, sinMover } from './base.js';
import { S, guardarAjustes } from './estado.js';
import { llave } from './identidad.js';
import { icono } from './arte.js';
import { boton, soloIcono } from './vistas.js';
import { FUNCIONES, parecidas } from './buscador.js';
import { decirVoz } from './voz.js';

/** El personaje: sombrero con el ala de vinilo, bigote de onda de sonido y corbatín de dos «play». */
export const mrMusic = (clase = '') => `<svg class="mr ${clase}" viewBox="0 0 100 104" aria-hidden="true"><g class="mr-cuerpo"><path class="mr-traje" d="M18 104c2-15 14-21 32-21s30 6 32 21z"/><path class="mr-camisa" d="M42 84l8 14 8-14z"/><path class="mr-lazo" d="M50 88l-13-7v14zM50 88l13-7v14z"/><circle class="mr-nudo" cx="50" cy="88" r="3"/></g><g class="mr-cabeza"><path class="mr-cara" d="M29 40h42v18c0 14-9 22-21 22s-21-8-21-22z"/><circle class="mr-oreja" cx="28" cy="55" r="5"/><circle class="mr-oreja" cx="72" cy="55" r="5"/><g class="mr-ojos"><circle cx="41" cy="52" r="3.2"/><circle cx="59" cy="52" r="3.2"/></g><path class="mr-ceja" d="M36 46q5-3.500 9 0M55 46q4-3.500 9 0"/><g class="mr-bigote">${[4, 8, 6, 11, 7, 3, 7, 11, 6, 8, 4].map((h, i) => `<rect style="--i:${i}" x="${32.6 + i * 3.2}" y="${64 - h / 2}" width="2.200" height="${h}" rx="1.100"/>`).join('')}</g><path class="mr-boca" d="M45 72q5 4 10 0"/><g class="mr-sombrero"><ellipse class="mr-ala" cx="50" cy="38" rx="40" ry="10"/><ellipse class="mr-surco" cx="50" cy="38" rx="35" ry="8.200"/><ellipse class="mr-surco" cx="50" cy="38" rx="30" ry="6.600"/><path class="mr-copa" d="M31 37c0-20 4-29 19-29s19 9 19 29c-6 4-32 4-38 0z"/><path class="mr-cinta" d="M31 31c10 4 28 4 38 0l.2 6c-7 4-31 4-38.400 0z"/><path class="mr-pinta" d="M33 35l4-3 4 4 4-3.500 5 4 5-4 4 3.500 4-4 4 3"/></g></g></svg>`;

/** Lecciones cortas por pantalla: [título, [[dónde mirar, qué decir]…]]. Los pasos cuyo sitio no está en pantalla se saltan. */
export const LECCIONES = {
  jam: ['Jam', [['.caminos', 'Escoge cómo están: juntos en el mismo wifi, o lejos con un código.'], ['.invita', 'Muestra este código. Tus amigos apuntan la cámara y entran.'], ['#j-cola', 'Aquí piden todos. Va por turnos, y los votos adelantan.'], ['.reacciones', 'Un toque y tu reacción flota en todos los celulares.'], ['.juntos', 'Luces, letra a dos voces y una mezcla con los gustos del grupo.']]],
  tele: ['En la tele', [['.ol-c', 'Escoge cómo es tu tele. Si es Android, instala la misma app y manda tu música por wifi.']]],
  carro: ['Modo carro', [['.quien', 'Dime quién mira: quien maneja ve teclas enormes; los demás, el Cine.']]],
  juegos: ['Juegos', [['.juegos', 'La canción que suena es el nivel. Cada golpe es un salto o una puerta.']]],
  calma: ['Calma', [['.calmas', 'Escoge para qué y cuántos minutos. Uso lo que esté sonando.'], ['.origen', 'Y aquí te cuento qué se sabe de verdad y qué no.']]],
  colores: ['Oír colores', [['.sonar', 'Toca y suena una nota.'], ['.paleta', 'Escoge su color. Cuando las domines, aparece otra.']]],
  locutor: ['Locutor', [['.programa', 'Un toque y empieza: escojo canciones tuyas, unas olvidadas y otras nuevas.'], ['.lo-quien', 'Tres maneras de hablar. Al tocar una, la oyes.']]],
  auto: ['DJ automático', [['.encender', 'Enciéndelo y las canciones se unen solas.'], ['#proxima', 'Aquí ves la mezcla que viene: qué entra, cuándo y a qué velocidad.'], ['.animos', 'Escoge un ánimo y una duración: ordeno tus canciones para que cada una lleve a la otra.']]],
  inicio: ['Inicio', [['.al-buscador', 'Aquí se busca todo: canciones, emisoras y hasta funciones de la app. Si no sabes dónde está algo, escríbelo.'], ['.atajos', 'Los atajos llevan a lo que más se usa.'], ['#nav', 'Con estas cinco puertas nunca te pierdes. Si tocas la puerta donde ya estás, vuelves al comienzo.']]],
  biblioteca: ['Biblioteca', [['[data-a=elegir-audio],[data-a=permiso-audio]', 'Por aquí entran tus archivos. No se suben a ninguna parte.'], ['.pestanas', 'Mira tu música por canción, artista, álbum o lista.'], ['.explora', 'Y aquí se crea: el modo DJ para mezclar y el estudio para componer.']]],
  mando: ['Tus apps', [['#foco', 'Lo que suena en cualquier app aparece aquí, y desde aquí lo manejas.'], ['#siguen', 'Esta es tu lista. Agrega, quita y ordena sin salir. Cuando una canción termina, sigue la próxima.'], ['.voz-fuera', 'Con esta barra la voz se va para atrás o para adelante, también en otras apps.'], ['.cajon', 'Tus apps de música, con lo que has oído hoy en cada una.']]],
  sonando: ['Lo que suena', [['.mandos', 'Los controles de siempre. Repetir tiene tres pasos: no, toda la lista y solo esta.'], ['.cabos', 'Una canción da para mucho: letra, karaoke, cine y juego. En «Más» está el resto.'], ['#siguen', 'Lo que sigue. Toca «Agregar canciones» para sumar.']]],
  video: ['Videos', [['.mandos', 'Pasa al video siguiente o vuelve al anterior sin salir.'], ['#siguen', 'Al terminar un video sigue el primero de esta lista. Si está vacía, busco parecidos.'], ['[data-a=video-luces]', 'Apaga las luces y queda solo la pantalla, con el color de la canción alrededor.']]],
  dj: ['Modo DJ', [['.platos', 'Dos platos. Pon una canción en cada uno. El disco se agarra con el dedo: girarlo la adelanta o la devuelve.'], ['#ondas', 'Las rayas son los golpes. Cuando las de arriba y las de abajo coinciden, las dos van juntas.'], ['[data-a=dj-igualar]', '«Igualar» hace ese trabajo: misma velocidad, golpe con golpe.'], ['.cruce', 'Esta barra decide cuál se oye. Llévala despacio.'], ['[data-a=dj-mezclar]', 'Si prefieres mirar, toca «Mezclar ya» y la mezcla se hace sola.'], ['[data-a=dj-grabar]', 'Y todo se puede grabar para guardarlo.']]],
  estudio: ['Estudio', [['.ritmos', 'Escoge un ritmo. Empieza sonando con todo puesto: no hay página en blanco.'], ['.transporte', 'Reproduce, y cambia entre las partes A, B, C y D. Una canción es el orden en que se juntan.'], ['.pasos', 'Cada cuadro es un golpe. Un toque lo pone, otro lo hace fuerte y otro lo quita.'], ['[data-a=est-pan][data-k=tocar]', 'En «Tocar» suenas tú. Aunque nunca hayas tocado: las notas que no pegan no están.'], ['[data-a=est-bajar]', 'Cuando te guste, descárgala. Es tuya.']]],
  karaoke: ['Karaoke', [['.cabina', 'Baja la voz del disco para cantar tú.'], ['[data-a=cante-mic]', 'Con el micrófono te digo qué tan cerca vas de la melodía. No se graba nada.'], ['[data-a=cante-graba]', 'Graba tu versión: la canción vuelve al comienzo y al final la oyes con eco de teatro, afinada o como la cantaste. No sale de tu equipo.'], ['[data-a=cante-duo]', 'Para cantar entre dos: la letra dice a quién le toca.']]],
  letra: ['Letra', [['#vista', 'Toca un verso y la canción salta hasta ahí. Si la letra no aparece, puedes pegarla.']]],
  sonido: ['Sonido', [['.aparato', 'Cada audífono o parlante guarda su propio ajuste y vuelve solo cuando lo conectas.'], ['#comparar', 'Compara con y sin ajuste: el oído se acostumbra rápido y así no te engaña.'], ['[data-a=escoger]', 'Oye dos versiones de tu canción y quédate con la que más te guste.'], ['#din', 'Este ecualizador escucha cada canción y se acomoda.']]],
  radio: ['Radio', [['.mundo', 'Gira el globo y toca un punto: es una emisora de verdad, en vivo.'], ['.buscar,form', 'O búscala por nombre, país o género.']]],
  metricas: ['Métricas', [['.periodo', 'Escoge el tiempo que quieres mirar.'], ['.explora', 'Cada puerta cuenta tu historia de otra manera: en capas, en días o en cuadros.']]],
  puentes: ['Ajustes', [['.explora', 'Tu cuenta, la estética, el sonido y la accesibilidad, cada uno en su cuarto.'], ['[data-a=elegir-historial]', 'Trae años de historia desde Spotify, YouTube o Last.fm. Es lo que más cambia la app.']]],
  estetica: ['Estética', [['.esteticas', 'Cada una cambia letras, formas y papel. «Cambiante» viste la app de lo que suena.']]],
};
/** Caminos con una meta. Cada paso se marca solo cuando entras a su pantalla. */
export const CAMINOS_MR = [
  ['Con amigos', 'La música entre todos', [['jam', 'Abre un Jam o entra a uno'], ['auto', 'Que las canciones vayan de corrido'], ['amigos', 'Compara tus gustos'], ['trivia', 'Jueguen a la trivia']]],
  ['Empezar', 'Lo básico en cinco minutos', [['biblioteca', 'Pon tu música'], ['sonando', 'Mira lo que suena'], ['mando', 'Maneja las otras apps'], ['radio', 'Oye una emisora lejana'], ['estetica', 'Escoge cómo se ve']]],
  ['Vivir una canción', 'Para oír con todo', [['cine', 'Mírala como una película'], ['escena', 'Entra a una escena'], ['karaoke', 'Cántala'], ['sentir', 'Siéntela en la mano'], ['video', 'Mira su video']]],
  ['Hacer música', 'De cero a tu primera canción', [['dj', 'Mezcla dos canciones'], ['estudio', 'Arma un ritmo'], ['sonido', 'Afina tus audífonos']]],
  ['Oír de verdad', 'Para el cuerpo y la cabeza', [['calma', 'Date un rato de calma'], ['colores', 'Aprende a oír colores'], ['juegos', 'Juega con la canción']]],
  ['Conocer tu historia', 'Lo que tu música dice de ti', [['metricas', 'Mira tus números'], ['corte', 'Baja por El Corte'], ['mapa', 'Encuentra tus raíces'], ['galeria', 'Visita la galería'], ['espejo', 'Mírate en el espejo']]],
];
/** Lo que se suele preguntar con otras palabras: [palabras, respuesta, a dónde llevar]. */
const RESPUESTAS_MR = [
  ['jugar juego minijuego saltar bola nivel puntos', 'Pon una canción y abre Juegos: en Salto brincas en cada golpe y en Rueda llevas una bola por las puertas.', '#/juegos'],
  ['estrés dormir relajar calmar ansiedad concentrar estudiar respirar tranquilo meditar', 'En Calma hay ratos para concentrarte, bajar el ritmo o solo oír. Al final dejo un momento casi en silencio.', '#/calma'],
  ['siente sentimiento emoción significa triste alegre qué dice trata', 'En «Qué siente» te digo qué transmite la canción, parte por parte, y por qué lo creo. Si no acierto, me corriges.', '#/siente'],
  ['ánimo animar triste rabia bajón mal día calmarme cambiar humor', 'En Calma está el puente: empiezo con canciones como tú estás y te llevo despacio a donde quieres.', '#/calma'],
  ['repite repetir misma vetar bloquear no poner más nunca odio', 'Toca los tres puntos de la canción y «No ponerla más». También sirve con el artista entero. En Ajustes la haces volver.', '#/ajustes'],
  ['color colores notas sinestesia oído entrenar', 'Cada nota tiene su color en las escenas. En Oír colores lo aprendes de oído, de tres en tres.', '#/colores'],
  ['otra animación repetir escena distinta vibra personajes baile cambiar toma', 'En el Cine toca «Otra toma» y la misma canción va por otro camino. En el botón de al lado escoges la vibra.', '#/cine'],
  ['luces destellos parpadean titilan epilepsia molestan', 'Los destellos fuertes vienen apagados. En Accesibilidad se prenden, o se quita también el golpe de luz.', '#/accesible'],
  ['jam amigos juntos grupo invitar código fiesta votar pedir compartir sala', 'Abre un Jam. En el mismo wifi tus amigos solo escanean un código, sin instalar nada. De lejos, entran con un código de diez letras.', '#/jam'],
  ['locutor voz presentador anunciar hablar programa radio propia', 'El locutor presenta lo que suena, en tus archivos, en otras páginas y en la radio. «Tu programa» además escoge las canciones.', '#/locutor'],
  ['mezclar solo automático transición corrido sin pausa crossfade sesión', 'En DJ automático enciende «Mezclar solo». También armo sesiones: escoges el ánimo y la duración, y yo ordeno.', '#/auto'],
  ['quitar voz sola instrumental pista sin cantante separar acapella', 'Con tus archivos la voz se separa en Sonido, en «Capas, tono y ritmo». Con otras apps Android no entrega la canción por partes: ahí se puede alejar o acercar desde Tus apps.', '#/sonido'],
  ['siguiente lista cola agregar ordenar después fila seguir', 'En «Tus apps» y en lo que suena está «Lo que sigue». Toca «Agregar canciones», y con «Editar» las ordenas o las quitas.', '#/mando'],
  ['recuerdo recuerdos recuerda memoria nostalgia infancia extraño abuela abuelo mamá papá diario vida', 'Abre el baúl. Cuéntame a dónde te lleva una canción y queda guardado con ella. También puedes sentarte con alguien mayor y guardar los suyos, con su voz.', '#/baul'],
  ['nueva nuevo descubrir recomienda recomendar parecido parecidos aburrido siempre mismo conocer artistas', 'Sal a caminar por Otro barrio. Cada casa es alguien que no has oído y vive cerca de lo que te gusta. Lo que ya te mostré no vuelve a salir.', '#/barrio'],
  ['mezclar juntar dos canciones fiesta dj scratch', 'En el modo DJ pon una canción en cada plato, toca «Igualar» y mueve la barra de abajo. O toca «Mezclar ya».', '#/dj'],
  ['acordes partitura tocar guitarra piano ukelele tiple cuatro instrumento aprender cantar afinar notas clases solfeo', 'En «Atril» salen los acordes de la canción encima de la letra, y te espero mientras cambias de mano. Si vas a empezar de cero, ve a «Aprender música».', '#/atril'],
  ['crear componer hacer producir beat ritmo instrumento descargar canción mía', 'En el estudio escoges un ritmo y ya suena. Cambia los cuadros, canta encima y toca «Descargar».', '#/estudio'],
  ['cine película pantalla completa inmersión grande', 'Pon una canción y abre Cine. Trae créditos, capítulos y la letra puesta en escena.', '#/cine'],
  ['contar spotify youtube no cuenta escuchas otras apps permiso', 'En Android hace falta el «acceso a notificaciones». Se activa una vez en Ajustes.', '#/puentes'],
  ['batería se cierra apaga sola segundo plano detiene', 'Algunos celulares apagan las apps que no se ven. En Ajustes toca «Evitar que el celular lo apague».', '#/puentes'],
  ['letra corrida atrasada adelantada tarde pronto tiempo sincronizar cuadrar', 'En la letra toca «Cuadrar con un toque» y después la línea que están cantando. Queda guardado para esa canción.', '#/letra'],
  ['emisora equivocada nombre canción radio reconocer qué canción suena', 'Con la emisora sonando, «¿Qué suena?» la compara con tus archivos sin usar el micrófono. Si el nombre está mal, toca «¿No es esa?».', '#/sonando'],
  ['cambiar celular tablet perder datos pasar equipo nuevo respaldo', 'Conecta tu cuenta o guarda una copia en un archivo, y todo llega al otro equipo.', '#/cuenta'],
  ['nombre malo equivocado corregir título artista', 'Abre la canción, entra a «Información» y corrige el nombre. Sus escuchas no se pierden.', '#/biblioteca'],
  ['letra grande no veo leer contraste colores lector', 'En Accesibilidad crecen las letras, sube el contraste y se quitan los movimientos.', '#/accesible'],
  ['gratis cuesta pagar precio anuncios', 'Todo lo que ves aquí funciona sin pagar y sin anuncios.', '#/privacidad'],
];
/** [lo que casi todos saben, lo que casi nadie]. */
export const SABIDURIA = [
  ['Una «jam» es tocar juntos sin ensayar.', 'En los años treinta, los músicos de jazz se juntaban así de madrugada, al terminar su trabajo en las orquestas.'],
  ['El karaoke nació en Japón.', 'Daisuke Inoue armó la primera máquina en 1971 y nunca la patentó: no ganó casi nada con ella.'],
  ['Un vinilo tiene un surco en espiral.', 'Es un solo surco, y sus dos paredes suenan distinto: una lleva el canal izquierdo y la otra el derecho.'],
  ['El MP3 achica las canciones.', 'Se afinó oyendo una y otra vez «Tom’s Diner», de Suzanne Vega: su voz sola delataba cualquier error.'],
  ['Por teléfono se entiende bien a quien habla.', 'Las notas graves de muchas voces no pasan por la línea: el cerebro las reconstruye con sus armónicos.'],
  ['El Auto-Tune corrige la voz.', 'Lo inventó un ingeniero que antes buscaba petróleo con ondas de sonido, y usó matemáticas parecidas.'],
  ['La cumbia se baila en todo el continente.', 'Su secreto es el llamador, el tambor más pequeño: suena justo donde el pie no pisa.'],
  ['Los músicos afinan con el la de 440.', 'Esa cifra se acordó en 1939. Antes, cada ciudad tenía su la, y una misma obra sonaba más alta o más baja.'],
  ['La 808 suena en medio mundo.', 'Fue un fracaso en las tiendas y salió de producción en 1983. Se volvió famosa de segunda mano.'],
  ['El sombrero vueltiao es de la caña flecha.', 'Sus figuras no son adornos: las tejen los zenúes y cada una nombra algo de su mundo. De ahí saqué el mío.'],
];

const MR = { paso: -1, tipo: '', dicho: '', q: '', dato: 0 }; let irDonde = () => {};
export const iniciarGuia = (x) => { irDonde = x.andarA; };
/** La bolita va siempre, menos para quien la escondió o dijo que no quería guía. */
export const conBola = () => !ES_TV && (S.ajustes.bola ?? S.ajustes.guia !== false); const siGuia = () => !ES_TV && S.ajustes.guia === true; const hechasMr = () => (S.ajustes.guiaHechas ||= {}); const pasosDe = (tipo) => (LECCIONES[tipo]?.[1] || []).filter(([s]) => document.querySelector(s));
const TODO_MR = () => [...RESPUESTAS_MR.map(([p, r, h]) => ({ p, r, h })), ...FUNCIONES.map(([, n, d, h, p]) => ({ p: `${n} ${n} ${d} ${p}`, n, r: d, h }))];
/** Palabras que están en cualquier pregunta y no dicen nada. */
const VACIAS = new Set(llave('Cómo hago puedo quiero hacer para que una uno del las los con por sin está hay mis esta este the app canción canciones música').split(' '));
/** Contesta con lo que más se parezca. Las palabras raras pesan más que las que están en todas partes. Pura. */
export function responderGuia(q, lista) {
  const pal = [...new Set(llave(q).split(' '))].filter((x) => x.length > 2 && !VACIAS.has(x)); if (!pal.length) return []; const l = lista.map((x) => ({ x, ps: llave(x.p).split(' ').filter((y) => y.length > 2) })); const cuadra = (p, w) => p === w || (w.length > 4 && p.length > 4 && w.slice(0, 4) === p.slice(0, 4)) || (w.length > 3 && p.startsWith(w)) || (p.length > 4 && w.startsWith(p)) || (w.length > 4 && parecidas(p, w)); const peso = pal.map((w) => { const n = l.filter((y) => y.ps.some((p) => cuadra(p, w))).length; return n ? Math.log(1 + l.length / n) : 0; });
  return l.map(({ x, ps }) => [x, pal.reduce((s, w, i) => s + (ps.some((p) => cuadra(p, w)) ? peso[i] : 0), 0) * (x.n ? 1 : 1.5)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);
}
const dibujoMr = () => mrMusic(sinMover() ? 'quieto' : '');
/** En Inicio se presenta una sola vez y pregunta. */
export const tarjetaGuia = () => (S.ajustes.guia === undefined || S.ajustes.guia === null ? `<section class="mr-hola">${dibujoMr()}<div><h2>Mucho gusto, Mr Music</h2><p>Conozco cada rincón de esta app. ¿Te acompaño? Si no, me quedo callado en Ajustes.</p><p class="acciones">${boton('mr-si', 'Sí, acompáñame', { clase: 'principal' })}${boton('mr-no', 'No, gracias', { clase: 'leve' })}</p></div></section>` : '');
export const respuestasGuia = (q) => { const l = responderGuia(q, TODO_MR()); return l.length ? listaMr(l) : ''; };
const listaMr = (l) => `<ul class="lista mr-resp">${l.map((x) => `<li><p>${x.n ? `<strong>${esc(x.n)}.</strong> ` : ''}${esc(x.r)}</p>${x.h[0] === '#' ? `<a class="btn" href="${x.h}">Llévame</a>` : x.h === '=' ? '<a class="btn" href="#/puentes">Llévame</a>' : `<button type="button" data-a="${x.h === '@video' ? 'ir-video' : x.h === '@hablar' ? 'hablar' : 'dormir'}">Llévame</button>`}</li>`).join('')}</ul>`;
function respuestaMr() { return !MR.q ? '' : respuestasGuia(MR.q) || '<p class="nota">Esa no me la sé. Prueba con otras palabras, o busca una canción en Inicio.</p>'; }
export function vGuia() {
  const h = hechasMr(); const d = SABIDURIA[MR.dato % SABIDURIA.length]; return `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}<h1>Mr Music</h1></header>
  <section class="mr-sala">${dibujoMr()}<div class="mr-globo"><p>${siGuia() ? 'Aquí me tienes. Mi bolita flota en cada pantalla: tócala y pregúntame, o pídeme que ponga algo.' : 'Pregúntame lo que quieras. Si me enciendes, te acompaño en cada pantalla.'}</p></div></section>
  <label class="casilla"><span><strong>Que me acompañe</strong><small>Me presento y sigo tu camino por la app.</small></span><input type="checkbox" data-mr="si" ${siGuia() ? 'checked' : ''}></label>
  <label class="casilla"><span><strong>Mi bolita</strong><small>Flota en el borde. Se arrastra, y con un toque me preguntas o me pides algo.</small></span><input type="checkbox" data-mr="bola" ${conBola() ? 'checked' : ''}></label>
  <section class="bloque"><h2>¿Cómo hago…?</h2><form data-f="mr" class="enlinea"><input name="x" value="${esc(MR.q)}" maxlength="120" placeholder="Quitar la voz, una alarma…" aria-label="Pregúntale a Mr Music" enterkeyhint="search" autocomplete="off"><button class="principal">Preguntar</button></form><div id="mr-resp" role="status">${respuestaMr()}</div></section>
  <section><h2>Caminos</h2><ul class="mr-caminos">${CAMINOS_MR.map(([n, t, ps]) => { const van = ps.filter(([r]) => h[r]).length; return `<li class="bloque"><h3>${n}</h3><p class="nota">${t}. ${van === ps.length ? 'Completo.' : `${van} de ${ps.length}`}</p><progress max="${ps.length}" value="${van}" aria-label="${n}"></progress><ol>${ps.map(([r, x]) => `<li${h[r] ? ' class="ya"' : ''}><a href="#/${r === 'escena' ? 'escena/viaje' : r}">${x}${h[r] ? '<span class="oculto"> (hecho)</span>' : ''}</a></li>`).join('')}</ol></li>`; }).join('')}</ul></section>
  <section class="bloque mr-dato"><h2>Para contar en una reunión</h2><p><small>Lo que casi todos saben</small>${d[0]}</p><p><small>Lo poco conocido</small>${d[1]}</p><p class="acciones">${boton('mr-dato', 'Otro dato', { ic: 'azar' })}${boton('mr-leer-dato', 'Léemelo', { ic: 'parlante', clase: 'leve' })}</p></section>
  ${S.ajustes.retosT?.no ? `<p class="acciones">${boton('mr-retos', 'Volver a mostrar los retos del DJ y del estudio')}</p>` : ''}`;
}
/** Se llama después de pintar cada pantalla: anota el camino y pone o quita el botón. */
export function seguirGuia(tipo) {
  if (CAMINOS_MR.some(([, , ps]) => ps.some(([r]) => r === tipo)) && !hechasMr()[tipo]) { hechasMr()[tipo] = 1; guardarAjustes().catch(() => {}); }
  if (MR.tipo !== tipo) { MR.tipo = tipo; cerrarMr(); } const hay = siGuia() && !conBola() && !!LECCIONES[tipo]; let b = $('#mr-boton'); if (!hay) { b?.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'mr-boton'; b.type = 'button'; b.className = 'llano-b'; b.dataset.a = 'mr-abrir'; b.setAttribute('aria-label', 'Mr Music: qué hay en esta pantalla'); b.innerHTML = mrMusic('quieto'); } const cab = document.querySelector('#vista .cab'); if (cab) { if (b.parentElement !== cab) cab.append(b); } else if (b.parentElement !== document.body) document.body.append(b); b.hidden = MR.paso >= 0; if (MR.paso >= 0) señalar();
}
function cerrarMr() { MR.paso = -1; $('#mr-panel')?.remove(); document.querySelector('.mr-aqui')?.classList.remove('mr-aqui'); const b = $('#mr-boton'); if (b) b.hidden = false; }
function señalar(mueve) { const l = pasosDe(MR.tipo); document.querySelector('.mr-aqui')?.classList.remove('mr-aqui'); const n = l[MR.paso] && document.querySelector(l[MR.paso][0]); if (!n || n === $('#vista')) return; n.classList.add('mr-aqui'); if (mueve) n.scrollIntoView({ block: 'center', behavior: sinMover() ? 'auto' : 'smooth' }); }
function pasoMr(i) {
  const l = pasosDe(MR.tipo); if (!l[i]) return cerrarMr(); MR.paso = i; let p = $('#mr-panel'); if (!p) { p = document.createElement('section'); p.id = 'mr-panel'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Mr Music'); document.body.append(p); }
  p.innerHTML = `${mrMusic(sinMover() ? 'quieto' : 'habla')}<div><p class="sobre">${LECCIONES[MR.tipo][0]}, ${i + 1} de ${l.length}</p><p id="mr-dice" tabindex="-1">${l[i][1]}</p><p class="acciones">${i ? boton('mr-ant', 'Atrás', { clase: 'leve' }) : ''}${boton('mr-sig', i < l.length - 1 ? 'Sigue' : 'Listo', { clase: 'principal' })}${soloIcono('mr-leer', 'parlante', 'Léemelo')}${soloIcono('mr-cerrar', 'cerrar', 'Cerrar')}</p></div>`; const b = $('#mr-boton'); if (b) b.hidden = true; $('#mr-dice').focus({ preventScroll: true }); setTimeout(() => $('#mr-panel .mr')?.classList.remove('habla'), 2600); señalar(true);
}
export const preguntarMr = (q) => { MR.q = q.trim(); $('#mr-resp').innerHTML = respuestaMr(); };
export const cambioGuia = (t, pintar) => { if (!t.dataset.mr) return false; S.ajustes[t.dataset.mr === 'si' ? 'guia' : 'bola'] = t.checked; guardarAjustes(); pintar(); return true; };
export const accionesGuia = ({ pintar, avisar }) => ({
  'mr-si': () => { S.ajustes.guia = true; guardarAjustes(); pintar(); pasoMr(0); }, 'mr-no': () => { S.ajustes.guia = false; guardarAjustes(); pintar(); avisar('Listo. Si cambias de idea, está en Ajustes.'); }, 'mr-abrir': () => pasoMr(0), 'mr-sig': () => pasoMr(MR.paso + 1), 'mr-ant': () => pasoMr(MR.paso - 1), 'mr-cerrar': () => { cerrarMr(); $('#mr-boton')?.focus(); }, 'mr-leer': () => decirVoz($('#mr-dice').textContent),
  'mr-dato': () => { MR.dato++; pintar(); }, 'mr-leer-dato': () => decirVoz(SABIDURIA[MR.dato % SABIDURIA.length].join(' ')), 'mr-retos': () => { S.ajustes.retosT.no = false; guardarAjustes(); pintar(); avisar('Los retos vuelven.'); },
});
