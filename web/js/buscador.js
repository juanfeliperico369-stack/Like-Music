// Buscar en todo: canciones, artistas, listas, emisoras y también lo que la app sabe hacer. Sin nada escrito, es el mapa de la app.
import { listasGenero } from './generos.js';
import { $, esc, num, plural, veces, ES_ANDROID } from './base.js';
import { S, todasLasObras } from './estado.js';
import { analizar, llave } from './identidad.js';
import { porEscuchas } from './metricas.js';
import { MEZCLAS } from './historia.js';
import { icono, portada } from './arte.js';
import { ESCENAS } from './escenas.js';
import { larga, montarLargas } from './larga.js';
import { abre, arteObra, artePista, boton, filaGrupo, filaObra, gruposBib, ruta, soloIcono } from './vistas.js';
import { cargarCanales, hayDisquera, losCanales } from './disquera.js';
import { laBase } from './trivia.js';
import { puedeAqui } from './puentes.js';
import { vToca } from './toca.js';
import { filaEm, hallarRadio, ponerHalladas, sitiosRadio } from './radio.js';

/** Si lo escrito es un enlace, otro archivo dice qué mostrar. */
export const PEGADO = { mira: () => '' };
/** Lo que la app sabe hacer: grupo, nombre, qué es, a dónde lleva y otras palabras con las que alguien lo buscaría. Un 1 al final es otro nombre de algo que ya está: se encuentra al buscarlo, pero no repite puerta en el mapa. «@» es una acción; «=», un título o un ajuste dentro de Ajustes. */
export const FUNCIONES = [
  ['Oír', 'Tus apps', 'YouTube, Spotify y las demás, con letra, escenas y juegos', '#/mando', 'youtube spotify deezer apple soundcloud pegar enlace link url lista playlist página otra app'],
  ['Oír', 'DJ automático', 'Une las canciones solo y arma sesiones', '#/auto', 'mezclar transición crossfade fundido automix sesión fiesta seguidas sin pausa'],
  ['Oír', 'Locutor y tu programa', 'Una voz presenta lo que suena', '#/locutor', 'locutor voz radio presentador anunciar hablar programa narrador'],
  ['Oír', 'Modo carro', 'Teclas enormes para manejar y Cine para cuando estés quieto', '#/carro', 'carro auto coche manejar conducir vehículo android auto carplay viaje carretera tablero'],
  ['Oír', 'En la tele', 'Cine, karaoke y fiesta en la pantalla grande', '#/tele', 'televisor tv android google smart pantalla grande hdmi control remoto fiesta transmitir'],
  ['Oír', '¿Qué suena?', 'Reconoce la canción que se oye cerca, o la que tarareas', '#/que-suena', 'reconocer identificar shazam micrófono nombre tararear silbar melodía'],
  ['Oír', 'Hablarle a la app', 'Pide música con la voz', '@hablar', 'voz micrófono comando asistente manos libres dictar'],
  ['Oír', 'Listas por género', 'Tus canciones, ordenadas solas', '#/generos', 'género estilo salsa rock pop reguetón automático clasificar'],
  ['Tu historia', 'El baúl', 'A qué día, a qué lugar y a quién te lleva cada canción', '#/baul', 'recuerdos memoria nostalgia fotos postal diario infancia abuela familia entrevista vida banda sonora notas'],
  ['Oír', 'Otro barrio', 'Música que no has oído, cerca de la tuya', '#/barrio', 'descubrir nueva nuevos recomendar recomendaciones parecidos artistas similares novedades conocer sugerencias'],
  ['Oír', 'Por oír', 'Lo que quieres escuchar', '#/deseos', 'pendientes recomendadas guardar después'],
  ['Oír', 'Modo fácil', 'Botones enormes y nada más', '#/facil', 'mayores abuelos simple grande sencillo carro manejar'],
  ['Oír', 'Radio', 'Emisoras de todo el mundo en un globo', '#/radio', 'emisora fm am estación globo mundo en vivo', 1],
  ['Oír', 'Lo que sigue', 'La lista de lo que viene, para ordenar y agregar', '#/mando', 'cola fila siguiente agregar próxima editar lista spotify youtube', 1],
  ['Oír', 'Sin silencios', 'Salta el silencio entre canciones', '#/auto', 'pausa espacio pegadas gapless seguido', 1],
  ['Oír', 'Manejar otra app', 'Maneja lo que suena en cualquier app', '#/mando', 'control remoto spotify youtube deezer apps pausar mando', 1],
  ...(ES_ANDROID ? [] : [['Oír', 'Contar otras pestañas', 'Opcional: lo que suena en su propia página', '#/navegador', 'extensión navegador computador pc spotify youtube deezer chrome']]),
  ['Con la canción', 'La letra en tu lengua', 'La traducción debajo de cada verso y el significado de cada palabra', '#/letra', 'traducir traduccion ingles español significado palabra diccionario idioma', 1],
  ['Con la canción', 'Atril', 'Los acordes sobre la letra, la partitura y tocar con la canción', '#/atril', 'acordes partitura guitarra piano teclado ukelele tiple cuatro notas tocar instrumento cifrado tablatura musicxml'],
  ['Con la canción', 'Aprender música', 'Cantar afinado, leer notas, acordes y afinar tu instrumento', '#/escuela', 'aprender clases canto cantar afinar afinador solfeo pentagrama guitarra piano principiante enseñar lecciones'],
  ['Con la canción', 'Un idioma, cantando', 'La letra corre con un hueco y la canción te espera', '#/escuela/idiomas', 'idiomas inglés aprender vocabulario palabras completar letra práctica lengua'],
  ['Con la canción', 'Grabadora', 'Guarda una idea y vuélvela melodía', '#/grabadora', 'grabar nota de voz tararear silbar idea memo toma recortar'],
  ['Con la canción', 'Cantar lo tuyo', 'Tu letra sobre un ritmo, una canción o a capela, y te grabas', '#/cantar', 'escribir letra componer cantante grabar grabarme voz base pista ritmo capela rap poema'],
  ['Con la canción', 'Infinite Tree', 'Dónde oír, comprar y ver en vivo una canción, quién la escribió y de dónde viene', '#/arbol', 'comprar vinilo cd casete disco edición especial deluxe promoción oferta barato concierto entrada boleta gira cover versión compositor quien escribió raíces historia crítica reseña comunidad reddit discord discotienda tienda cerca artículo tesis estudio cuadro foto libro película manga'],
  ['Con la canción', 'Letra', 'La letra de lo que suena', '#/letra', 'lyrics texto palabras verso'],
  ['Con la canción', 'Karaoke', 'La letra al ritmo, con tu voz', '#/karaoke', 'cantar voz micrófono'],
  ['Con la canción', 'Cine', 'La canción como una película, con créditos y letra', '#/cine', 'película pantalla completa inmersión cinematográfico grande tele'],
  ['Con la canción', 'Escenas', 'Entra a la música: concierto, mar, fogata y más', '#/escena/viaje', 'visual visualizador animación viaje carretera lluvia bosque espacio nubes inmersivo'],
  ['Con la canción', 'Juegos', 'La canción que suena es el nivel: salta o rueda en cada golpe', '#/juegos', 'jugar minijuego salto rueda bola geometría ritmo puntos arcade'],
  ['Con la canción', 'Qué siente la canción', 'Su sentimiento, parte por parte, y por qué', '#/siente', 'emoción sentimiento ánimo triste alegre romántica significado qué dice'],
  ['Con la canción', 'Ver el video', 'El video de lo que suena, desde YouTube', '#/video', 'videoclip clip youtube spotify oficial mirar'],
  ['Con la canción', 'Trivia', 'Preguntas sobre tu música', '#/trivia', 'juego preguntas reto adivinar'],
  ['Con la canción', 'Video de la canción', 'Un video corto de la escena para compartir', '@video', 'grabar clip estado historia reel tiktok instagram whatsapp exportar'],
  ['Con la canción', 'Vibra de una canción', 'Fiesta, calma, gala, espacio… y otra toma', '#/cine', 'escena animación personajes baile teatro cambiar', 1],
  ['Con la canción', 'Cuadrar luces y letra', 'Toca al ritmo y los audífonos sin cable quedan a tiempo', '#/cine', 'sincronizar sincronía desfase retraso atraso bluetooth latencia tarde', 1],
  ['Calma y sueño', 'Calma', 'Concentrarte, bajar el ritmo u oír por capas', '#/calma', 'relajar respirar estudiar meditar dormir estrés ansiedad foco concentración bienestar'],
  ['Calma y sueño', 'Música para leer', 'Tranquila y sin letra, con un libro al lado', '#/leer/calma', 'leer libro lectura like book estudiar instrumental sin letra concentración'],
  ['Calma y sueño', 'Dormir y despertar', 'Una alarma con tu emisora o tu música', '#/despertar', 'alarma despertador reloj levantarse mañana siesta sueño'],
  ['Calma y sueño', 'Apagar después de un rato', 'La música se detiene sola', '@dormir', 'temporizador dormir sueño noche reloj'],
  ['Calma y sueño', 'Oír colores', 'Aprende qué color tiene cada nota', '#/colores', 'sinestesia notas oído entrenar color'],
  ['Calma y sueño', 'Ver y sentir', 'La música con los ojos y con la mano', '#/sentir', 'sordo sorda sordera hipoacusia vibración vibrar subtítulos visual'],
  ['Calma y sueño', 'Cambiar de ánimo', 'De como estás a como quieres estar, canción por canción', '#/calma', 'ánimo humor triste rabia ansiedad animarme calmarme puente emoción', 1],
  ['Crear y compartir', 'Jam', 'La misma música entre amigos: piden, votan y reaccionan', '#/jam', 'amigos fiesta grupo juntos compartir sala invitar código qr votar colaborativo reunión'],
  ['Crear y compartir', 'Modo DJ', 'Mezcla tus canciones con dos platos', '#/dj', 'mezclar scratch platos fiesta tornamesa bpm remix transición'],
  ['Crear y compartir', 'Estudio', 'Arma un ritmo, canta encima y descarga tu canción', '#/estudio', 'producir producción beat componer batería sintetizador secuenciador grabar instrumentos crear'],
  ['Tu historia', 'Tu música en números', 'Cuánto, cuándo y qué escuchas', '#/metricas', 'estadísticas números escuchas minutos horas top métricas'],
  ['Tu historia', 'El Corte', 'Tu música, capa por capa', '#/corte', 'wrapped resumen año historia recap'],
  ['Tu historia', 'Calendario', 'Qué sonó cada día', '#/calendario', 'fecha mes ayer día'],
  ['Tu historia', 'Artistas por país', 'Los que casi todos conocen y los que casi nadie', '#/tierra', 'pais paises mundo colombia nacionalidad descubrir desconocidos poco conocidos cantantes grupos bandas'],
  ['Tu historia', 'Llevarte los nombres', 'Título y artista de tus canciones, para otra app o una hoja de cálculo', '#/puentes', 'exportar nombres lista csv excel texto spotify soundiiz tunemymusic copiar titulos'],
  ['Tu historia', 'Mapa de la música', 'De dónde viene lo que oyes', '#/mapa', 'mapa estilo origen salsa rock géneros explorar'],
  ['Tu historia', 'Galería', 'Retratos de lo que oyes', '#/galeria', 'arte cuadros imágenes museo'],
  ['Tu historia', 'El espejo', 'Tu manera de escuchar', '#/espejo', 'personalidad test perfil'],
  ['Tu historia', 'Gustos en común', 'Compárate con alguien', '#/amigos', 'amigos pareja comparar código compatibilidad'],
  ['Tu historia', 'Resúmenes', 'Los de cada app, juntos', '#/resumenes', 'wrapped replay recap spotify apple'],
  ['Tu historia', 'Trae tu historial', 'Años de Spotify, YouTube o Last.fm', '=', 'importar zip archivo escuchas pasadas'],
  ['Ajustes', 'Sonido', 'Ecualizador y volumen', '#/sonido', 'bajos graves agudos eq bass audífonos parlante parejo'],
  ['Ajustes', 'Estética', 'Letras, formas y colores', '#/estetica', 'tema oscuro claro color fuente apariencia diseño'],
  ['Ajustes', 'Temas del reproductor', 'Vinilo, casete, cubo y once más', '#/temas', 'caratula portada forma marco disco reproductor'],
  ['Ajustes', 'Accesibilidad', 'Ver, oír y tocar a tu manera', '#/accesible', 'discapacidad ciego baja visión texto grande contraste dislexia lector de pantalla talkback daltonismo epilepsia mono'],
  ['Ajustes', 'Idioma', 'Cambia los textos de la app', '=', 'language english português français deutsch'],
  ['Ajustes', 'Tu cuenta', 'Tu historia en otros equipos', '#/cuenta', 'google copia respaldo sincronizar computador nube'],
  ['Ajustes', 'Mr Music', 'El guía que explica cada pantalla', '#/mr-music', 'ayuda tutorial guía cómo funciona personaje aprender manual'],
  ['Ajustes', 'Preferencias', 'Lo que hace sola y lo que consulta en internet', '=', 'configuración opciones internet nombres'],
  ['Ajustes', 'Tus datos', 'Qué se guarda y dónde', '#/privacidad', 'privacidad permisos borrar seguridad'],
  ['Ajustes', 'El ecualizador que escucha', 'Ajusta cada canción según su género', '#/sonido', 'dinámico automático volumen lufs género inteligente mejorar', 1],
  ['Ajustes', 'Escoge con tu canción', 'Dos versiones y te quedas con la mejor', '#/sonido', 'comparar ecualizador a oído gusto prueba ab', 1],
  ['Ajustes', 'Luces de fondo', 'El color de la canción se mueve detrás de la app', '#/estetica', 'ambiente luz computador pantalla grande', 1],
];
const TODO = { q: '', abierta: '', tolera: false, radio: null, buscando: false, turno: 0 };
const BUSCADOS = 'lm-buscados';

/** ¿Se escriben casi igual? Perdona una letra cambiada, de más, de menos o en desorden; dos si la palabra es larga. */
export function parecidas(a, b) {
  const tope = b.length >= 8 ? 2 : b.length >= 4 ? 1 : 0; if (a === b) return true; if (!tope || a[0] !== b[0] && a[1] !== b[1] || Math.abs(a.length - b.length) > tope) return false;
  let p2 = null; let p1 = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const f = [i]; for (let j = 1; j <= b.length; j++) { f[j] = Math.min(f[j - 1] + 1, p1[j] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) f[j] = Math.min(f[j], p2[j - 2] + 1); } p2 = p1; p1 = f; }
  return p1[b.length] <= tope;
}
/** Qué tan bien responde un texto a lo buscado; 0 si le falta alguna palabra. Los dos llegan por llave(). */
export function cuadre(texto, q, tolera = false) {
  if (!q) return 0; const ps = texto.split(' '); let s = texto === q ? 6 : texto.startsWith(q) ? 3 : 0; const qs = q.split(' ');
  for (const x of qs) { let m = 0; for (const p of ps) { const v = p === x ? 3 : p.startsWith(x) ? 2 : x.length > 3 && p.includes(x) ? 1 : tolera && (parecidas(p, x) || p.length > x.length && parecidas(p.slice(0, x.length), x)) ? 0.6 : 0; if (v > m) m = v; if (m === 3) break; } if (!m) return 0; s += m; }
  return s / qs.length;
}
/** Las canciones con archivo que responden a lo pedido, de la que mejor cuadra a la que menos. Con el nombre de un artista vienen todas las suyas. */
export function hallarMias(q) {
  const { l } = canciones(); const mias = l.filter((x) => x.g); for (const tolera of [false, true]) { const h = mias.map((x) => [x, cuadre(x.t, q, tolera) + (llave(x.ti) === q ? 3 : 0) + Math.min(1, x.n / 100)]).filter((x) => x[1] >= 1).sort((a, b) => b[1] - a[1]); if (h.length) return { l: h.map((x) => x[0].g), artista: h.every((x) => llave(x[0].ar) === llave(h[0][0].ar)) && cuadre(llave(h[0][0].ar), q, tolera) > 0 ? h[0][0].ar : '' }; } return { l: [], artista: '' };
}
const mejores = (l, texto, q, peso = () => 0) => l.map((x) => { const p = cuadre(texto(x), q, TODO.tolera); return p && [x, p + peso(x)]; }).filter(Boolean).sort((a, b) => b[1] - a[1]);

let reunido = { p: null, o: null };
/** Todas las canciones, las que tienes y las que has oído, listas para comparar. Se arma una vez y sirve para cada letra que se escribe. */
function canciones() {
  const { lista, mapa, u } = gruposBib(); const obras = todasLasObras(); if (reunido.p === lista && reunido.o === obras && reunido.u === u) return reunido;
  const l = [...lista.map((g) => ({ g, k: g.k, ti: g.titulo, ar: g.artista, n: obras.get(g.k)?.n || 0 })), ...porEscuchas(obras).filter((o) => !mapa.has(o.k)).map((o) => ({ o, k: o.k, ti: o.titulo, ar: o.artista, n: o.n }))]; for (const x of l) x.t = llave(`${x.ti} ${x.ar}`);
  const artistas = new Map(); for (const x of l) { if (!x.ar) continue; const k = llave(x.ar); let a = artistas.get(k); if (!a) artistas.set(k, a = { k, n: x.ar, t: k, c: 0, v: 0, mia: null, x }); a.c++; a.v += x.n; if (x.g) a.mia ||= x.g; }
  const albumes = new Map(); for (const g of lista) for (const p of g.pistas) if (p.al) { const k = llave(p.al); let a = albumes.get(k); if (!a) albumes.set(k, a = { k, n: p.al, ar: g.artista, t: llave(`${p.al} ${g.artista}`), p, c: new Set() }); a.c.add(g.k); }
  return reunido = { p: lista, o: obras, u, l, artistas: [...artistas.values()], albumes: [...albumes.values()] };
}
let halladas_ = [];
/** Las canciones con archivo que se encontraron, en orden: son la cola cuando se toca una. */
export const cancionesHalladas = () => halladas_.map((x) => x.g).filter(Boolean);

const irA_ = ([, n, , r]) => (r[0] === '#' ? `<a href="${r}">` : `<button type="button" class="toca" data-a="${r === '=' ? 'ir-ajuste' : r === '@video' ? 'ir-video' : r === '@hablar' ? 'hablar' : 'dormir'}" data-t="${n}">`);
const filaT = (abre, dibujo, n, d, extra = '') => `<li class="fila">${abre}${dibujo}<span class="txt"><strong>${esc(n)}</strong>${d ? `<small>${esc(d)}</small>` : ''}</span>${extra}</${abre.startsWith('<a') ? 'a' : 'button'}></li>`;
const CAJON = { Oír: 'play', 'Con la canción': 'escena', 'Calma y sueño': 'calma', 'Crear y compartir': 'jam', 'Tu historia': 'metricas', Ajustes: 'puentes' };
const deFuncion = (f) => filaT(irA_(f), `<i class="hace">${icono(CAJON[f[0]])}</i>`, f[1], f[2]);
const escenasQue = (q) => mejores(Object.entries(ESCENAS), ([, e]) => llave(e.n), q).map(([[k, e], p]) => [['Oír', e.n, 'Escena', `#/escena/${k}`], p]);

const llaveBase = (s) => (s.kob ||= analizar({ ti: s.t, ar: s.ar[0].n }).obra); const textoBase = (s) => (s.tx ||= `${s.kt} ${s.ar.map((a) => a.k).join(' ')}`);
function secciones(q) {
  const { l, artistas, albumes } = canciones(); const oidas = (n) => Math.min(0.9, Math.log10(1 + n) * 0.3); const r = [];
  const pon = (id, h, lista, dibuja, alto = 6, clase = 'lista simple') => { if (!lista.length) return; const todas = TODO.abierta === id; r.push([lista[0][1], `<section><h2>${h}</h2>${larga(todas ? lista : lista.slice(0, alto), (x) => dibuja(x[0]), { clase })}${lista.length > alto && !todas ? boton('buscar-mas', `Ver ${num(lista.length)}`, { clase: 'leve', d: { id } }) : ''}</section>`]); };
  const c = mejores(l, (x) => x.t, q, (x) => oidas(x.n) + (llave(x.ti).startsWith(q) ? 1.2 : 0)); halladas_ = c.map((x) => x[0]);
  const b = laBase(); if (b) {
    const mias = new Set(l.filter((x) => x.g).map((x) => x.k)); const nuevas = mejores(b.canciones, textoBase, q, (s) => Math.min(0.9, s.fama / 120) + (s.kt.startsWith(q) ? 1.2 : 0)).filter(([s]) => !mias.has(llaveBase(s)));
    const suyos = puedeAqui('youtube') && hayDisquera() ? mejores([...(losCanales()?.values() || [])].filter((a) => a.k.includes(q)), (a) => a.k, q, (a) => 1.9 - Math.min(1.4, a.i / 9000)) : [];
    pon('oir', 'Para oír ya', [...suyos.slice(0, 2), ...nuevas].sort((x, y) => y[1] - x[1]), (x) => (x.kt === undefined ? filaT(`<button type="button" class="toca" data-a="oir-artista" data-ar="${esc(x.n)}">`, `<i class="hace">${icono('play')}</i>`, x.n, 'Lo más visto de su canal, seguido') : filaT(`<button type="button" class="toca" data-a="oir-esta" data-k="${esc(llaveBase(x))}" data-t="${esc(x.t)}" data-ar="${esc(x.ar[0].n)}">`, portada(llaveBase(x)), x.t, `${x.ar.slice(0, 3).map((a) => a.n).join(', ')} · ${x.anio}`)), 5, 'lista');
  }
  pon('canciones', 'Canciones', c, (x) => (x.g ? filaGrupo(x.g, 'todo', '') : filaObra(x.o)), 6, 'lista');
  pon('artistas', 'Artistas', mejores(artistas, (x) => x.t, q, (x) => oidas(x.v) + 0.8), (a) => filaT(`<a href="${a.mia ? ruta('artista-bib', a.k) : ruta('artista', a.x.k.split('|')[0])}">`, portada(a.n, a.mia ? artePista(a.mia.pistas[0]) : arteObra(a.x.k)), a.n, [plural(a.c, 'canción', 'canciones'), a.v ? veces(a.v) : ''].filter(Boolean).join(' · ')), 4, 'lista');
  pon('albumes', 'Álbumes', mejores(albumes, (x) => x.t, q), (a) => filaT(`<a href="${ruta('album-bib', a.k)}">`, portada(a.n, artePista(a.p)), a.n, `${a.ar ? `${a.ar} · ` : ''}${plural(a.c.size, 'canción', 'canciones')}`), 4, 'lista');
  pon('listas', 'Listas', mejores([...listasGenero().listas.map((x) => [ruta('genero', x.id), x.n, plural(x.l.length, 'canción', 'canciones')]), ...S.ajustes.listas.map((x) => [ruta('lista', x.id), x.n, plural(x.ks.length, 'canción', 'canciones')]), ...Object.entries(MEZCLAS).map(([k, m]) => [ruta('mezcla', k), m.n, m.d])], (x) => llave(x[1]), q), ([h, n, d]) => filaT(`<a href="${h}">`, portada(n), n, d), 4, 'lista');
  pon('hace', 'En la app', [...mejores(FUNCIONES, (f) => llave(`${f[1]} ${f[4]}`), q, (f) => (llave(f[1]).startsWith(q) ? 2 : 0)), ...escenasQue(q)].sort((a, b) => b[1] - a[1]), deFuncion, 5);
  if (S.ajustes.enLinea) pon('sitios', 'Radio por país y género', mejores(sitiosRadio(), (x) => llave(x[1]), q), ([h, n, d]) => filaT(`<a href="${h}">`, `<i class="hace">${icono('radio')}</i>`, n, d), 4);
  return r.sort((a, b) => b[0] - a[0]);
}
const recientes = () => { try { const l = JSON.parse(localStorage.getItem(BUSCADOS)); return Array.isArray(l) ? l.filter((x) => typeof x === 'string').slice(0, 8) : []; } catch { return []; } };
/** Se recuerda lo que sirvió: lo escrito cuando se abre un resultado. Queda solo en este dispositivo. */
export function anotarBusqueda() { const q = TODO.q.trim(); if (q.length < 2) return; try { localStorage.setItem(BUSCADOS, JSON.stringify([q, ...recientes().filter((x) => llave(x) !== llave(q))].slice(0, 8))); } catch { /* sin espacio: no se recuerda */ } }
export const olvidarBusquedas = () => { try { localStorage.removeItem(BUSCADOS); } catch { /* nada guardado */ } };

function mapaApp() {
  const ya = recientes(); const grupos = [...new Set(FUNCIONES.map((f) => f[0]))];
  return `${ya.length ? `<section><div class="cab chica"><h2>Lo último que buscaste</h2>${boton('olvidar-busquedas', 'Borrar', { clase: 'leve' })}</div><p class="fichas">${ya.map((x) => boton('buscar-esto', esc(x), { d: { q: x } })).join('')}</p></section>` : ''}${vToca()}<h2>Todo lo que puedes hacer</h2>${grupos.map((g) => `<details class="grupo-m" name="mapa"${abre(`mapa-${g}`)}><summary>${icono(CAJON[g])}<b>${g}</b><small>${FUNCIONES.filter((f) => f[0] === g && !f[5]).slice(0, 3).map((f) => f[1]).join(', ')}</small></summary><nav class="explora" aria-label="${g}">${FUNCIONES.filter((f) => f[0] === g && !f[5]).map((f) => `${irA_(f)}<b>${f[1]}</b><small>${f[2]}</small></${f[3][0] === '#' ? 'a' : 'button'}>`).join('')}</nav></details>`).join('')}`;
}
function radioHallada() {
  if (!S.ajustes.enLinea) return ''; if (TODO.buscando) return '<h2>Emisoras</h2><p class="nota busca" role="status">Buscando…</p>'; const l = TODO.radio; if (!l?.length) return ''; const todas = TODO.abierta === 'radio';
  return `<h2>Emisoras</h2>${larga(todas ? l : l.slice(0, 5), (e, i) => filaEm(e, i, 't'), { clase: 'lista simple' })}${l.length > 5 && !todas ? boton('buscar-mas', `Ver ${num(l.length)}`, { clase: 'leve', d: { id: 'radio' } }) : ''}`;
}
function cuerpoTodo() {
  const q = TODO.q.trim() && llave(TODO.q); if (!q) return mapaApp(); const pegado = PEGADO.mira(TODO.q.trim(), pintarTodo); if (pegado) return pegado; TODO.tolera = false; let s = secciones(q); if (!s.length) { TODO.tolera = true; s = secciones(q); } // solo si nada coincide se perdonan errores al escribir
 
  return `${s.map((x) => x[1]).join('') || '<p class="nota">Nada con ese nombre en tu música ni en la app.</p>'}<section id="radio-todo">${radioHallada()}</section>${S.ajustes.enLinea ? `<section class="catalogo"><h2>En el catálogo mundial</h2><div id="tienda">${boton('buscar-tienda', `Buscar «${esc(TODO.q.trim())}»`, { ic: 'lupa', d: { q: TODO.q.trim() } })}</div><p class="acciones"><a class="btn" href="${ruta('arbol', TODO.q.trim())}">Ediciones, conciertos y raíces</a></p></section>` : ''}`;
}
export function vBuscar() {
  return `<header class="cab"><h1>Buscar</h1>${soloIcono('hablar', 'voz', 'Hablarle a la app')}<a class="ic" href="#/que-suena" aria-label="¿Qué suena?" title="¿Qué suena?">${icono('oido')}</a></header><label class="buscar">${icono('lupa')}<input id="busca-todo" type="search" placeholder="Canción, emisora o enlace" value="${esc(TODO.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><span class="oculto">Buscar en todo</span></label><div id="todo">${cuerpoTodo()}</div>`;
}
const pintarTodo = () => { const n = $('#todo'); if (n) { n.innerHTML = cuerpoTodo(); montarLargas(n); } };
const pintarRadioTodo = () => { const n = $('#radio-todo'); if (n) { n.innerHTML = radioHallada(); montarLargas(n); } };
let relojTodo = 0;
/** Lo propio sale con cada letra; las emisoras, cuando se deja de escribir. */
export function buscarEnTodo(q) {
  if (q.trim().length > 1 && puedeAqui('youtube') && hayDisquera() && !losCanales()) cargarCanales().then((m) => m && pintarTodo()).catch(() => {});
  TODO.q = q; TODO.abierta = ''; const mio = ++TODO.turno; clearTimeout(relojTodo); const pide = S.ajustes.enLinea && q.trim().length > 2 && !/^(https?:|spotify:|www\.)/i.test(q.trim()); TODO.radio = null; TODO.buscando = pide; pintarTodo(); if (!pide) return;
  relojTodo = setTimeout(async () => { const { l } = await hallarRadio(q.trim(), 60).catch(() => ({ l: [] })); if (mio !== TODO.turno) return; TODO.radio = l.slice(0, 200); ponerHalladas(TODO.radio); TODO.buscando = false; pintarRadioTodo(); }, 550);
}
export const accionesBuscar = () => ({
  'buscar-mas': (d) => { TODO.abierta = d.id; pintarTodo(); }, 'olvidar-busquedas': () => { olvidarBusquedas(); pintarTodo(); },
  'buscar-esto': (d) => { const n = $('#busca-todo'); if (n) n.value = d.q; buscarEnTodo(d.q); scrollTo(0, 0); },
});
