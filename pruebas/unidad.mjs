// Pruebas rápidas del corazón: identidad, conteo, historiales. `npm run prueba` (menos de un segundo).
import assert from 'node:assert/strict';
import { analizar, describir, afinar, pareceMusica } from '../web/js/identidad.js';
import { alinear } from '../web/js/versus.js';
import { componer } from '../web/js/ejemplo.js';
import { ACTOS, actoDe, claveDe } from '../web/js/actos.js';
import { compasero, momentosGrandes, nivelEn } from '../web/js/pulso.js';
import { estudioDe, medir, vozEn } from '../web/js/medida.js';
import { momentoEn } from '../web/js/escenas3.js';
import { medirToques } from '../web/js/atiempo.js';
import { barajarBien, crearReloj } from '../web/js/reproductor.js';
import { ANIMOS, armarSesion, cruceEn, planFusion, planSeco } from '../web/js/fusion.js';
import { cuadrosDe } from '../web/js/cuadros.js';
import { cifrar, codigoBonito, codigoNuevo, descifrar, leerCodigo, lectorM, llavesDe, mqttPublicar } from '../web/js/canal.js';
import { desfaseReloj, mezclaGrupo, nuevaJam, posCasa, recibirEn, recuerdoDe, repartirVoces, sonarEn, vistaJam } from '../web/js/jam.js';
import { placa, MODOS, ESCENAS, HACER, semilla } from '../web/js/escenas.js';
import { CON_LENTE } from '../web/js/escenas3.js';
import { armarMp4, mejorTramo } from '../web/js/cinta.js';
import { cuadre, parecidas } from '../web/js/buscador.js';
import { claveArtista, compensar, correccion, estiloDe, medirRetrato, metaDe } from '../web/js/retrato.js';
import { idYouTube } from '../web/js/video.js';
import { deNave, enlaceDe } from '../web/js/aqui.js';
import { SILUETAS, TEMAS, tapa, trazoBarra } from '../web/js/temas.js';
import { TOCA, mezclaDe } from '../web/js/toca.js';
import { cancionesDeCanal, elegirVideo } from '../web/js/disquera.js';
import { diasEnPalabras, proximaAlarma } from '../web/js/despertar.js';
import { abrirBase } from '../web/js/cultura.js';
import { CRUCES, partesDe } from '../web/js/viaje.js';
import { VIBRAS, caminoVibra, oreja, perfilDe, seTocan, vibraDe } from '../web/js/director.js';
import { CON_ELENCO } from '../web/js/elenco.js';
import '../web/js/tinta.js';
import { BAILES, GESTOS, OFICIOS, huesos, poseDe } from '../web/js/cuerpo.js';
import { abrirEmisoras, barajarR, nombreEmisora, unicas } from '../web/js/radio.js';
import { correrDial, ruidoEn, sonadas } from '../web/js/dial.js';
import { crearOido } from '../web/js/vivo.js';
import { miradaDe, seAbre } from '../web/js/dedos.js';
import { piezaViva } from '../web/js/juegos.js';
import { ceder } from '../web/js/lente.js';
import { deCabecera } from '../web/js/alcance.js';
import { crearMirada } from '../web/js/inmersion.js';
import { inicial, tramoVisible } from '../web/js/larga.js';
import { construirObras, resumir, cuenta } from '../web/js/metricas.js';
import { leerSpotify, leerYouTube, leerYouTubeHtml, leerLastfm, fechaTakeout, abrirZip } from '../web/js/importar.js';
import { leerMedidas, leerMusicBrainz, leerBusqueda, separarDatos } from '../web/js/catalogo.js';
import { tramoAnterior, cambio, hitos, comoHoy, mezcla, coleccion, mesDe, capitulos } from '../web/js/historia.js';
import { mismaEscucha } from '../web/js/estado.js';
import { caratula, ESTETICAS, esteticaDe, coloresDe } from '../web/js/esteticas.js';
import { S, limpiarAjustes } from '../web/js/estado.js';
import { leerEtiquetas } from '../web/js/etiquetas.js';
import { deflateRawSync } from 'node:zlib';
import { readdirSync, readFileSync } from 'node:fs';
import { Capas } from '../web/js/capas.js';
import { EJES_, RONDAS, cambioDeFuerza, claseDe, colchon, curvaDeOido, curvaEn, deFabrica, deNoche, elegirGusto, empezarGusto, perfilNuevo, resultadoGusto, rondaGusto, sonidoAlDia, RECOMENDADOS } from '../web/js/perfiles.js';
import { dudosa, elegirLetra, elegirNombre } from '../web/js/reconocer.js';
import { distancia, tonoEn } from '../web/js/karaoke.js';
import { codificarGusto, cotejar, leerGusto } from '../web/js/amigos.js';
import { GENEROS, acercar, encuadrar, generoDe } from '../web/js/mapa.js';
import { deEtiqueta, repartir } from '../web/js/generos.js';
import { CABEZAS, PIEZAS_LIBROS, PIEZAS_MARCA } from '../web/js/marca.js';
import { nombreExterno } from '../web/js/puentes.js';
import { LIBROS_S, librosDeS, sentirDeLibro } from '../web/js/hermana.js';
import { LUCES_L, luzLeer, paraLeer } from '../web/js/leer.js';
import { FUNCIONES } from '../web/js/buscador.js';
import { LISTA_S } from '../web/js/sentimiento.js';
import { atrasEn, caminoDe, caminoSano, cimaDe, irEn } from '../web/js/camino.js';
import { IDIOMAS, igual, revisar } from '../tools/idiomas.mjs';
import { entender, sinSobras, vozDe, DICHOS } from '../web/js/voz.js';
import { azarDe as azarL } from '../web/js/cultura.js';
import { LOCUTORES, armarPrograma, caben, datosLocutor, guionLocutor, huecoPara, tardanza } from '../web/js/locutor.js';
import { llave } from '../web/js/identidad.js';
import { accesoAlDia, ACCESO_BASE, MANERAS } from '../web/js/acceso.js';
import { toqueDe } from '../web/js/tacto.js';
import { correrLetra, horarioDe, llenado } from '../web/js/boca.js';
import { leerLrc } from '../web/js/letra.js';
import { calmar, leerDicho, leerServidor, enOrden } from '../web/js/antena.js';
import { casan, encaje, rejillaDe, nombreTono, tonoMusical } from '../web/js/golpe.js';
import { coserVoz, curvaAfinada, notaVerso, rangoDe, repartirDuo, sumarRango, tonoPara } from '../web/js/cantar.js';
import { Altura } from '../web/js/altura.js';
import { codigoVoz, leerCodigoVoz } from '../web/js/garganta.js';
import { semitonosPara } from '../web/js/mesa.js';
import { RITMOS, enWav, sucesos, temaNuevo, temaSano, golpeTambor } from '../web/js/taller.js';
import { parecidasA } from '../web/js/fila.js';
import { direccionDe, guionDe } from '../web/js/cine.js';
import { retosDeMesa } from '../web/js/tarima.js';
import { responderGuia, LECCIONES } from '../web/js/guia.js';
import { paraTableta } from '../tools/idiomas.mjs';
import { esperarLetra, letrasListas, masCerca, tocaCine } from '../web/js/tele.js';
import { relatoDe, tempoDe } from '../web/js/accesible.js';
let n = 0; const prueba = async (t, f) => { try { await f(); n++; } catch (e) { console.error(`FALLA: ${t}\n${e.message}`); process.exitCode = 1; } };
const A = (ti, ar = '', al = '', f = 'spotify') => analizar({ ti, ar, al, f });

await prueba('versiones de Billie Jean = una obra', () => {
  const casos = [['Billie Jean', 'Michael Jackson', 'Thriller', 'spotify', 'original'], ['Billie Jean - 2012 Remaster', 'Michael Jackson', 'Bad 25', 'spotify', 'remaster'], ['Michael Jackson - Billie Jean (Official Video)', 'michaeljacksonVEVO', '', 'youtube', 'video'], ['Billie Jean', 'Michael Jackson - Topic', '', 'youtube', 'original'], ['Billie Jean', 'Michael Jackson', 'Number Ones', 'spotify', 'recopilatorio'], ['Billie Jean (Single Version)', 'Michael Jackson', '', 'local', 'sencillo'], ['01 - Michael Jackson - Billie Jean.mp3', '<unknown>', '', 'local', 'original'], ['Billie Jean (Live at Wembley)', 'Michael Jackson', '', 'spotify', 'envivo'], ['Billie Jean', 'Michael Jackson', 'Thriller 25 Super Deluxe Edition', 'spotify', 'deluxe'], ['Billie Jean - Home Demo from 1981', 'Michael Jackson', 'Thriller 25', 'spotify', 'demo']];
  for (const [ti, ar, al, f, tipo] of casos) { const v = A(ti, ar, al, f); assert.equal(v.obra, 'michael jackson|billie jean', ti); assert.equal(v.tipo, tipo, `${ti} / ${al}`); }
});
await prueba('títulos que parecen marcas y no lo son', () => {
  for (const t of ['Live Forever', 'Live and Let Die', 'Video Killed the Radio Star', '(I Can\'t Get No) Satisfaction', 'Escape (The Piña Colada Song)', 'Demons']) assert.equal(A(t, 'X').tipo, 'original', t);
  assert.notEqual(A('Escape (The Piña Colada Song)', 'X').obra, A('Escape', 'X').obra);
});
await prueba('colaboraciones y remixes comparten obra', () => {
  const o = A('Despacito', 'Luis Fonsi', 'VIDA').obra;
  for (const v of [A('Despacito (Remix) [feat. Justin Bieber]', 'Luis Fonsi & Daddy Yankee'), A('Luis Fonsi - Despacito ft. Daddy Yankee', 'LuisFonsiVEVO', '', 'youtube')]) assert.equal(v.obra, o);
  assert.match(describir(A('Despacito (feat. Daddy Yankee)', 'Luis Fonsi')), /con Daddy Yankee/);
});
await prueba('la frase del autor', () => {
  const cat = { original: { t: 'Thriller', a: 1982 }, ediciones: [{ t: 'Thriller', a: 1982, k: 'original' }, { t: 'HIStory: Past, Present and Future, Book I', a: 1995, k: 'recopilatorio' }] };
  assert.equal(describir(afinar(A('Billie Jean', 'Michael Jackson', 'Thriller'), cat)), 'La versión original del álbum Thriller de 1982');
  assert.equal(describir(afinar(A('Billie Jean', 'Michael Jackson', 'HIStory: Past, Present and Future, Book I'), cat)), 'La versión del álbum recopilatorio HIStory: Past, Present and Future, Book I de 1995');
  assert.equal(afinar(A('Billie Jean', 'Michael Jackson'), cat).version, afinar(A('Billie Jean', 'Michael Jackson', 'Thriller'), cat).version);
});
await prueba('conteo, saltos, huérfanas y uniones', () => {
  assert.ok(cuenta(30000, 200000)); assert.ok(!cuenta(29000, 200000)); assert.ok(cuenta(20000, 38000));
  const t = Date.UTC(2026, 0, 5, 15); const e = (i, ti, ar, x = {}) => ({ id: `${i}`, t: t + i * 864e5, d: 200000, ti, ar, al: '', f: 'local', ...x });
  const l = [e(0, 'Uno', 'A'), e(1, 'Uno (En Vivo)', 'A'), e(2, 'Uno', ''), e(3, 'Dos', 'B', { s: 1, d: 5000 }), e(4, 'Uno mal', 'A')];
  const o = construirObras(l, { uniones: { 'a|uno mal': 'a|uno' } }); const u = o.get('a|uno');
  assert.equal(u.n, 4); assert.equal(u.titulo, 'Uno'); assert.equal(o.get('b|dos').saltos, 1); assert.ok(!o.has('?|uno'));
  const r = resumir(l, o); assert.equal(r.n, 4); assert.equal(r.racha, 3); assert.equal(r.canciones, 1);
});
await prueba('historial de Spotify, viejo y nuevo', () => {
  const r = leerSpotify([{ ts: '2024-03-01T10:05:00Z', ms_played: 240000, master_metadata_track_name: 'X', master_metadata_album_artist_name: 'Y', master_metadata_album_album_name: 'Z' }, { ts: '2024-03-01T10:05:00Z', ms_played: 9e5, master_metadata_track_name: null, episode_name: 'pod' }, { endTime: '2024-03-01 10:05', msPlayed: 10000, trackName: 'X', artistName: 'Y' }]);
  assert.equal(r.length, 2); assert.equal(r[0].t, Date.parse('2024-03-01T10:01:00Z')); assert.equal(r[1].s, 1);
});
await prueba('historial de YouTube en JSON y HTML', () => {
  const j = [{ header: 'YouTube Music', title: 'Has visto La Camisa Negra', titleUrl: 'https://music.youtube.com/watch?v=a', subtitles: [{ name: 'Juanes - Topic' }], time: '2024-01-01T00:00:00Z' }, { header: 'YouTube', title: 'Watched Tutorial de Excel', titleUrl: 'https://www.youtube.com/watch?v=b', subtitles: [{ name: 'Profe' }], time: '2024-01-01T00:00:00Z' }];
  const r = leerYouTube(j); assert.equal(r.length, 1); assert.equal(r[0].f, 'ytmusic'); assert.equal(r[0].ti, 'La Camisa Negra');
  const h = '<div class="outer-cell mdl-cell"><p class="mdl-typography--title">YouTube<br></p><div class="content-cell mdl-typography--body-1">Has visto <a href="https://www.youtube.com/watch?v=a">Juanes - La Camisa Negra (Official Video)</a><br><a href="https://www.youtube.com/channel/x">JuanesVEVO</a><br>5 mar 2024, 3:04:05 p.\u00a0m. COT</div></div>';
  const y = leerYouTube(leerYouTubeHtml(h)); assert.equal(y.length, 1); assert.equal(A(y[0].ti, y[0].ar, '', 'youtube').obra, 'juanes|la camisa negra');
  assert.equal(new Date(fechaTakeout('Mar 5, 2024, 12:04:05 AM COT')).getHours(), 0); assert.equal(fechaTakeout('5 mar 2024, 15:04:05 COT'), new Date(2024, 2, 5, 15, 4, 5).getTime());
});
await prueba('Last.fm en CSV, con y sin encabezado', () => {
  assert.equal(leerLastfm('uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid\n"1700000000","x","Los, Tales","","Al","","Ti ""q""",""')[0].ti, 'Ti "q"');
  assert.equal(leerLastfm('Juanes,Mi Sangre,La Camisa Negra,05 Mar 2024 15:04')[0].t, Date.UTC(2024, 2, 5, 15, 4));
});
await prueba('lector de ZIP', async () => {
  const nom = Buffer.from('a/StreamingHistory0.json'); const datos = deflateRawSync(Buffer.from('[1]'));
  const loc = Buffer.alloc(30); loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(8, 8); loc.writeUInt16LE(nom.length, 26);
  const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(8, 10); cen.writeUInt32LE(datos.length, 20); cen.writeUInt16LE(nom.length, 28);
  const fin = Buffer.alloc(22); fin.writeUInt32LE(0x06054b50, 0); fin.writeUInt16LE(1, 10); fin.writeUInt32LE(46 + nom.length, 12); fin.writeUInt32LE(30 + nom.length + datos.length, 16);
  const z = await abrirZip(new Blob([loc, nom, datos, cen, nom, fin])); assert.equal(z[0].nombre, 'a/StreamingHistory0.json'); assert.equal(await z[0].texto(), '[1]');
});
await prueba('etiquetas ID3v2.3 con carátula', async () => {
  const m = (id, c) => { const h = Buffer.alloc(10); h.write(id); h.writeUInt32BE(c.length, 4); return Buffer.concat([h, c]); };
  const cuerpo = Buffer.concat([m('TIT2', Buffer.concat([Buffer.from([1, 0xff, 0xfe]), Buffer.from('Canción', 'utf16le')])), m('TPE1', Buffer.from('\x00Juanes', 'latin1')), m('APIC', Buffer.concat([Buffer.from('\x00image/png\x00\x03\x00', 'latin1'), Buffer.from([1, 2, 3])]))]);
  const cab = Buffer.from([73, 68, 51, 3, 0, 0, 0, 0, cuerpo.length >> 7, cuerpo.length & 127]);
  const r = await leerEtiquetas(new Blob([cab, cuerpo])); assert.equal(r.ti, 'Canción'); assert.equal(r.ar, 'Juanes'); assert.equal(r.arte.size, 3);
});
await prueba('MusicBrainz: original y recopilatorio', () => {
  const rel = (t, date, prim, sec = []) => ({ title: t, status: 'Official', date, 'release-group': { id: t, title: t, 'primary-type': prim, 'secondary-types': sec } });
  const c = leerMusicBrainz([{ recordings: [{ title: 'Billie Jean', length: 294000, 'artist-credit': [{ name: 'Michael Jackson' }], releases: [rel('Number Ones', '2003', 'Album', ['Compilation']), rel('Thriller', '1982-11-30', 'Album'), rel('Billie Jean', '1983-01-02', 'Single')] }, { title: 'Billie Jean', 'artist-credit': [{ name: 'Otro' }], releases: [rel('Z', '1970', 'Album')] }] }], 'michael jackson|billie jean');
  assert.deepEqual([c.original.t, c.original.a, c.anio, c.ediciones.length], ['Thriller', 1982, 1982, 3]);
  const q = [{ recordings: [{ title: 'X', 'artist-credit': [{ name: 'A' }], releases: [rel('Y', '2001', 'Album')] }] }];
  assert.equal(leerMusicBrainz(q, 'a|x', new Map([['Y', 1975]])).anio, 1975);
});
await prueba('datos de Wikipedia', () => {
  const r = separarDatos('Tema es una canción muy famosa.\n\n\n== Grabación ==\nEl bajo de Tema se grabó con tres sintetizadores distintos porque el productor insistió en ese sonido.\n\n== Referencias ==\nEl primer récord Guinness inspirado en Tema fue una polémica demanda que nadie esperaba ver aquí.', 'Tema');
  assert.equal(r.sabido, 'Tema es una canción muy famosa.'); assert.equal(r.raros.length, 1); assert.equal(r.raros[0].s, 'Grabación');
});
await prueba('YouTube: qué es música', () => { assert.ok(pareceMusica('Juanes - La Camisa Negra', 'Juanes')); assert.ok(!pareceMusica('Cómo hacer pan - receta', 'Cocina')); });
{
  const ahora = new Date(2026, 11, 21, 20).getTime(); const D = 864e5; const E = (ti, hace, al = '') => ({ id: `${ti}${hace}`, t: ahora - hace * D, d: 200000, ti, ar: 'X', al, f: 'local', via: 'escucha' });
  const lista = [...Array(24)].map((_, i) => E('Cerca', 1 + i)).concat([...Array(25)].map((_, i) => E('Hito', i)), [...Array(6)].map((_, i) => E('Vieja', 200 + i)), [E('Recuerdo', 365), E('Nueva', 2), E('Nueva', 1)]);
  const obras = construirObras(lista); const r = resumir(lista, obras);
  await prueba('comparar periodos', () => { const [a, b] = tramoAnterior('7', ahora); assert.equal(b, new Date(2026, 11, 15).getTime()); assert.equal(b - a, ahora - b); assert.equal(tramoAnterior('todo'), null); assert.equal(cambio(15, 10), 50); assert.equal(cambio(5, 0), null); });
  await prueba('hitos y recuerdos', () => { const h = hitos(obras, ahora); assert.deepEqual(h.cerca.map((x) => [x.o.titulo, x.faltan]), [['Cerca', 1]]); assert.deepEqual(h.cumplidos.map((x) => x.o.titulo), ['Hito']); assert.equal(comoHoy(obras, ahora)[0].o.titulo, 'Recuerdo'); });
  await prueba('mezclas', () => { assert.deepEqual(mezcla('olvidadas', obras, [], ahora), ['x|vieja']); assert.ok(mezcla('nuevas', obras, [], ahora).includes('x|nueva')); assert.deepEqual(mezcla('ineditas', obras, ['x|vieja', 'x|otra']), ['x|otra']); });
  await prueba('colección, mes y Corte', () => {
    const o = construirObras([E('Z', 1, 'Uno (Deluxe Edition)')]).get('x|z'); const c = coleccion(o, { ediciones: [{ t: 'Uno', a: 1990 }, { t: 'Dos', a: 2000 }] }); assert.deepEqual([c.oidas, c.lista.length], [1, 2]);
    const m = mesDe(r.dias, 2026, 11); assert.equal(m.celdas.filter(Boolean).length, 31); assert.equal(m.celdas.findIndex(Boolean), 1); // 1-dic-2026 es martes
    assert.equal(capitulos(r, obras, ahora - 30 * D).nuevas.length, 3);
  });
  await prueba('escuchas viejas de ListenBrainz no se duplican', () => {
    const x = { via: 'lb', t: 1000200000, d: 0, dur: 200000 };
    assert.ok(mismaEscucha({ via: 'escucha', t: 1000000000, d: 200000 }, x)); assert.ok(!mismaEscucha({ via: 'escucha', t: 990000000, d: 200000 }, x)); assert.ok(!mismaEscucha({ ...x }, x));
  });
}
await prueba('búsqueda en MusicBrainz: una fila por canción, la más editada primero', () => {
  const rec = (title, ar, score, n, f) => ({ title, score, 'artist-credit': [{ name: ar }], releases: new Array(n).fill({}), 'first-release-date': f });
  const l = leerBusqueda({ recordings: [rec('Imagine (karaoke)', 'Otro', 100, 1), rec('Imagine', 'John Lennon', 100, 9, '1988'), rec('Imagine (Remastered 2010)', 'John Lennon', 97, 4, '1971-10-11'), { score: 100 }] });
  assert.equal(l.filter((x) => x.ar === 'John Lennon').length, 1); assert.deepEqual([l[0].ar, l[0].a, l[0].discos], ['John Lennon', 1971, 13]);
});
await prueba('estéticas: dibujos estables y distintos; la cambiante sigue al artista', () => {
  const vistos = new Set(); for (const e of Object.keys(ESTETICAS)) for (const k of ['a|uno', 'a|dos', 'b|tres', '?|<', '|']) { const x = caratula(k, e); assert.equal(x.replace(/c[a-z]\d+/g, ''), caratula(k, e).replace(/c[a-z]\d+/g, '')); assert.ok(!/NaN|undefined/.test(x), `${e} ${k}`); assert.ok(x.length < 9000, `${e} pesa ${x.length}`); vistos.add(x); assert.equal(coloresDe(k, e).length, 5); }
  assert.equal(vistos.size, Object.keys(ESTETICAS).length * 5); S.ajustes.estetica = 'cambia'; assert.equal(esteticaDe('a|uno'), esteticaDe('a|dos')); assert.equal(new Set([...Array(300).keys()].map((x) => esteticaDe(`a${x}|z`))).size, Object.keys(ESTETICAS).length); S.ajustes.estetica = 'vineta'; assert.equal(esteticaDe('a|uno'), 'vineta');
  assert.deepEqual(limpiarAjustes({ spotifyId: 'x', lb: { u: 'y' }, azar: true }), { azar: true });
});
await prueba('pulso: encuentra los golpes graves y no confunde los agudos', () => {
  const hz = 11025; const x = new Float32Array(hz * 4); for (let i = 0; i < x.length; i++) { const t = i / hz; const enGolpe = t % 0.5; x[i] = Math.sin(2 * Math.PI * 60 * t) * Math.exp(-enGolpe * 18) + 0.1 * Math.sin(2 * Math.PI * 4000 * t) * (t > 2 ? 1 : 0); }
  const p = medir(x, hz); assert.equal(p.n, 80); assert.ok(p.golpes.length >= 6 && p.golpes.length <= 8); for (let i = 1; i < p.golpes.length; i++) assert.ok(Math.abs(p.golpes[i] - p.golpes[i - 1] - 10) <= 1);
  assert.ok(p.a[65] > 200 && p.a[25] < 60); assert.deepEqual(nivelEn(p, 9e9), { g: 0, a: 0 }); assert.equal(medir(new Float32Array(hz), hz).golpes.length, 0);
});
await prueba('escenas: la placa es cero en su diagonal y todos los modos vibran', () => { for (const [a, b] of MODOS) { assert.ok(Math.abs(placa(0.37, 0.37, a, b)) < 1e-9); assert.ok(Math.abs(placa(0.1, 0.83, a, b)) + Math.abs(placa(0, 0.5, a, b)) > 0.01); } });
await prueba('clave: los intervalos suman 24 y exige datos suficientes', () => {
  const h = new Array(24).fill(1); h[7] = 20; h[12] = 15; h[18] = 30; const k = claveDe(h); assert.deepEqual(k.golpes, [7, 12, 18]); assert.deepEqual(k.intervalos, [5, 6, 13]); assert.equal(claveDe(new Array(24).fill(0)), null);
  const pocas = new Array(24).fill(0); pocas[8] = 40; assert.equal(claveDe(pocas), null);
});
await prueba('actos: el mismo día da el mismo acto y respeta lo que pide', () => {
  const ahora = Date.now(); const o = (k, n, dias, v = 1) => [k, { k, titulo: k, n, ultima: ahora - dias * 864e5, versiones: new Array(v).fill({}) }]; const obras = new Map([o('a', 9, 1, 2), o('b', 5, 100), o('c', 2, 3)]);
  assert.deepEqual(actoDe(20261221, obras, ahora), actoDe(20261221, obras, ahora)); assert.equal(actoDe(1, new Map()), null); const ids = new Set(); for (let d = 0; d < 400; d++) { const x = actoDe(d, obras, ahora); ids.add(x.a.id); if (x.a.pide === 'olvidada') assert.equal(x.o.k, 'b'); if (x.a.pide === 'versiones') assert.equal(x.o.k, 'a'); }
  assert.equal(ids.size, ACTOS.length); assert.equal(new Set(ACTOS.map((a) => a.id)).size, ACTOS.length); for (const a of ACTOS) assert.equal(a.d.split('%s').length, 2);
});
await prueba('letras: tiempos, repeticiones, corrida y vuelta a .lrc', async () => {
  const { leerLrc, escribirLrc, lineaEn } = await import('../web/js/letra.js');
  const l = leerLrc('\ufeff[ti:Una]\r\n[offset:500]\r\n[00:10.50][01:00.5]coro <00:11.00>propio\r\n[00:02]entrada\r\n'); assert.ok(l.conTiempo); assert.deepEqual(l.lineas, [{ t: 1500, x: 'entrada' }, { t: 10000, x: 'coro propio' }, { t: 60000, x: 'coro propio' }]);
  assert.deepEqual(leerLrc(escribirLrc(l.lineas)).lineas, l.lineas); assert.equal(lineaEn(l.lineas, 0), -1); assert.equal(lineaEn(l.lineas, 10000), 1); assert.equal(lineaEn(l.lineas, 9e9), 2);
  const s = leerLrc('\n[Coro]\nuna línea\n\notra\n'); assert.ok(!s.conTiempo); assert.equal(s.lineas.length, 4);
});
await prueba('sonido: ReplayGain en texto simple o UTF-16, y solo se baja', async () => {
  const { gananciaAnotada, ajusteDe } = await import('../web/js/sonido.js'); const t = new TextEncoder();
  assert.equal(gananciaAnotada(t.encode('..REPLAYGAIN_TRACK_GAIN=-7.25 dB')), -7.25); assert.equal(gananciaAnotada(Uint8Array.from([...'replaygain_track_gain'].flatMap((c) => [c.charCodeAt(0), 0]).concat([0, 0, 0xff, 0xfe], [...'+2.10 dB'].flatMap((c) => [c.charCodeAt(0), 0])))), 2.1); assert.equal(gananciaAnotada(t.encode('nada')), null); assert.equal(ajusteDe(4), 0); assert.equal(ajusteDe(-40), -15);
});
await prueba('retrato: mide con la norma, reconoce el género y corrige con medida', () => {
  // Un tono de 997 Hz a −20 dBFS en los dos lados mide −20 LUFS en la norma BS.1770 (−23 por lado, más los 3 de sumarlos).
  const hz = 48000; const x = Float32Array.from({ length: hz * 6 }, (_, i) => 0.1 * Math.sin((2 * Math.PI * 997 * i) / hz)); const r = medirRetrato([x, x], hz); assert.ok(Math.abs(r.v - -20) < 0.2, String(r.v)); assert.ok(r.d < 0.5); assert.equal(r.b.indexOf(Math.max(...r.b)), 5); assert.equal(medirRetrato([new Float32Array(hz)], hz), null);
  for (const [g, f] of [['rock latino', 'rock'], ['reguetón', 'urbano'], ['rhythm and blues', 'soul'], ['banda sonora', ''], ['vallenato', 'tropical'], ['ópera', 'clasica'], ['dance pop', 'pop'], ['cosa rara', '']]) assert.equal(estiloDe([g]), f, g); assert.equal(claveArtista('KAROL G, Shakira'), claveArtista('KarolGVEVO')); assert.equal(claveArtista('The Beatles - Topic'), 'beatles');
  const plano = metaDe('pop').map((v) => v - 14); assert.ok(correccion(plano, 'pop').g.every((v) => Math.abs(v) < 0.05), 'lo que ya suena bien no se toca'); const opaca = plano.map((v, i) => v - (i > 6 ? 14 : 0)); const c = correccion(opaca, 'pop'); assert.ok(c.g[8] > 1 && c.g.every((v) => Math.abs(v) <= 4)); assert.ok(correccion(opaca, 'pop', { viejo: true }).g[9] <= 0); assert.ok(correccion(opaca, 'pop', { cuanto: 0 }).g.every((v) => Math.abs(v) < 0.05)); assert.ok(Math.abs(correccion(opaca, 'pop', { vivo: true }).g[8] * 2 - c.g[8]) < 0.2);
  assert.ok(compensar(1).every((v) => v === 0) && compensar(0.1)[0] === 5);
});
await prueba('video de la canción: reconoce los enlaces de YouTube y la base trae los suyos', () => {
  for (const u of ['https://youtu.be/fJ9rUzIMcZQ?si=a', 'https://www.youtube.com/watch?app=desktop&v=fJ9rUzIMcZQ&t=3', 'mira https://music.youtube.com/watch?v=fJ9rUzIMcZQ', 'https://youtube.com/shorts/fJ9rUzIMcZQ']) assert.equal(idYouTube(u), 'fJ9rUzIMcZQ', u); for (const u of ['', 'https://youtube.com/watch?v=corto', 'https://open.spotify.com/track/fJ9rUzIMcZQ']) assert.equal(idYouTube(u), '');
  const b = abrirBase(JSON.parse(readFileSync(new URL('../web/base.json', import.meta.url), 'utf8'))); const con = b.canciones.filter((x) => x.video); assert.ok(con.length > 1500 && con.every((x) => /^[\w-]{11}$/.test(x.video)) && b.canciones.every((x) => Array.isArray(x.raices)));
});
await prueba('despertador: la próxima vez cae en el día y la hora pedidos', () => {
  const vie = +new Date(2026, 11, 25, 8, 30); const en = (a) => { const d = new Date(proximaAlarma(a, vie)); return `${d.getDate()} ${d.getHours()}:${d.getMinutes()}`; };
  assert.equal(en({ h: 9, m: 0, d: '0000000' }), '25 9:0'); assert.equal(en({ h: 7, m: 15, d: '' }), '26 7:15'); assert.equal(en({ h: 7, m: 0, d: '1111100' }), '28 7:0'); assert.equal(en({ h: 8, m: 30, d: '0000100' }), '1 8:30'); assert.equal(diasEnPalabras('0000011'), 'Fines de semana');
});
await prueba('cara a cara: encaja dos versiones con otro tempo y otro comienzo, y reconoce las que no son', () => {
  globalThis.File = class { constructor(x) { this.b = x[0]; } }; const leer = (f, corre = 0) => { const w = new Int16Array(f.archivo.b.slice(44)); const x = new Float32Array(w.length + corre); for (let i = 0; i < w.length; i++) x[i + corre] = w[i] / 32768; return x; };
  const a = medir(leer(componer(false)), 22050); const b = medir(leer(componer(true), 22050 * 4), 22050); const m = alinear(a, b);
  assert.ok(m.seguro); assert.ok(Math.abs(m.r - 100 / 92) < 0.002, `r ${m.r}`); assert.ok(Math.abs(m.d - 4) < 0.15, `d ${m.d}`);
  let h = 7; const az = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; return h / 4294967296; }; const otra = { n: 1400, g: Uint8Array.from({ length: 1400 }, () => az() * 255), a: Uint8Array.from({ length: 1400 }, () => az() * 255) }; assert.equal(alinear(a, otra).seguro, false);
});
await prueba('trivia: la base abre y cada pregunta tiene cuatro opciones distintas y una sola buena', async () => {
  const { readFileSync } = await import('node:fs'); const { abrirBase, preguntaCultura, preguntaSaber, azarDe, armarRonda, fichaDe, datosDe, gusta } = await import('../web/js/cultura.js'); const { SABER } = await import('../web/js/saber.js');
  const b = abrirBase(JSON.parse(readFileSync(new URL('../web/base.json', import.meta.url), 'utf8'))); assert.ok(b.canciones.length > 1500); const vale = (p) => { assert.equal(p.ops.length, 4, p.id); assert.equal(new Set(p.ops.map((x) => x.toLowerCase())).size, 4, `${p.id}: ${p.ops}`); assert.ok(p.bien >= 0 && p.bien < 4 && p.sabido, p.id); assert.ok(!/undefined|null|NaN/.test(JSON.stringify([p.q, p.ops, p.sabido, p.raro])), p.id); };
  const az = azarDe('x'); const tipos = new Set(); const suyas = gusta(b, new Map([['shakira|estoy aqui', { k: 'shakira|estoy aqui' }]])); assert.ok(suyas.length > 20);
  for (let i = 0; i < 1500; i++) { const p = preguntaCultura(b, az, { nivel: 1 + (i % 20), suyas }); if (p) { vale(p); tipos.add(p.id.split(':')[0]); } } assert.equal(tipos.size, 8);
  assert.equal(new Set(SABER.map((x) => x[0])).size, SABER.length); for (const x of SABER) { assert.equal(x.length, 5); vale(preguntaSaber(az, x)); }
  const s = fichaDe(b, analizar({ ti: 'My Way', ar: 'Frank Sinatra' }).obra); assert.equal(s.anio, 1969); assert.ok(datosDe(b, s).some((x) => x.includes("Comme d'habitude")));
  const r = armarRonda([() => preguntaSaber(az)], 7); assert.equal(new Set(r.map((p) => p.id)).size, 7); assert.equal(armarRonda([() => null], 7).length, 0);
  assert.equal(abrirBase({ formato: 2 }), null); const uno = azarDe('reto1'); const dos = azarDe('reto1'); assert.deepEqual([uno(), uno()], [dos(), dos()]);
});
await prueba('trivia: las preguntas de tu música dicen la verdad', async () => {
  const { preguntaTuya, preguntasDe, azarDe } = await import('../web/js/cultura.js'); const l = []; const hoy = Date.now(); for (let c = 0; c < 12; c++) for (let i = 0; i < 4 + c * 5; i++) l.push({ id: `${c}:${i}`, t: hoy - (c * 9 + 20) * 864e5 - i * 36e5 * 24, d: 2e5, ti: `Canción ${c}${i % 3 ? '' : ' (En Vivo)'}`, ar: `Grupo ${c}`, f: 'local' });
  const obras = [...construirObras(l).values()].sort((a, b) => b.n - a.n); const az = azarDe('y'); const tipos = new Set(); let cuantas = 0; const de = (t) => obras.find((o) => t.startsWith(`${o.titulo}, de `));
  for (let i = 0; i < 600; i++) { const p = preguntaTuya(obras, az); if (!p) continue; cuantas++; const [t, k] = [p.id.split(':')[0], p.id]; tipos.add(t); assert.equal(new Set(p.ops).size, 4, k); const os = p.ops.map(de); if (t === 'mas') assert.equal(os[p.bien].n, Math.max(...os.map((o) => o.n))); if (t === 'antes') assert.equal(os[p.bien].primera, Math.min(...os.map((o) => o.primera))); if (t === 'olvido') assert.equal(os[p.bien].ultima, Math.min(...os.map((o) => o.ultima))); if (t === 'veces') assert.ok(p.ops.map(Number).every((x, j, m) => !j || x > m[j - 1])); }
  assert.ok(cuantas > 300 && tipos.size >= 6, [...tipos].join()); assert.ok(preguntasDe(obras[0].k, obras, null, az).length >= 1); assert.equal(preguntaTuya(obras.slice(0, 3), az), null);
});
await prueba('cuenta: empacar y desempacar devuelve lo mismo, y dos equipos llegan a la misma copia', async () => {
  const { empacar, desempacar, aplanar, desplegar, registrar, unirReg, firmaDe, mejorGemela } = await import('../web/js/nube.js');
  const l = [{ id: 'a:1700000000000:7', t: 1700000000000, d: 180000, dur: 200000, ti: 'My Way', ar: 'Frank Sinatra', al: '', f: 'spotify', via: 'escucha' }, { id: 'i:lastfm:1700000500000:zz', t: 1700000500000, d: 0, dur: 0, ti: 'Ojalá', ar: 'Silvio Rodríguez', al: 'X', f: 'lastfm', via: 'importe', s: 1 }, { id: 'raro~1', t: 1700000600000, d: 5, dur: 0, ti: 'a', ar: 'b', al: '', f: 'local', via: 'escucha' }];
  assert.deepEqual(desempacar(JSON.parse(JSON.stringify(empacar({ escuchas: [l[2], l[0], l[1]] })))).escuchas, l);
  assert.throws(() => desempacar({ app: 'Like Music', formato: 9, filas: [], canciones: [] }), /nueva/); assert.throws(() => desempacar({}), /dañada/);
  const base = () => ({ gustan: { 'a|b': 1, 'c|d': 2 }, uniones: {}, actos: {}, notas: { 'a|b': [{ t: 5, x: 'hola' }] }, listas: [{ id: 'l1', n: 'Una', ks: ['z|z', 'a|b'] }], deseos: { 'x|y': [7, 'Y', 'X', 'Shazam'] }, vetos: { 'r|s': 3, 'un artista': 4 }, nombresL: { 'z|z': ['Zeta', 'Z'] }, resumenes: { 'spotify-2025': { app: 'Spotify', anio: 2025, minutos: 9000, canciones: [['Y', 'X']], artistas: ['X'] } }, yo: { nombre: 'Ana', oficio: 'Canta' } });
  assert.deepEqual(desplegar(aplanarYa(base())), { ...base(), letras: { q: 'la' } }); function aplanarYa(a) { return registrar(null, aplanar(a, { q: 'la' }), new Set(), [], 10); }
  const cero = aplanarYa(base()); const A = base(); const B = base(); delete A.gustan['c|d']; A.listas[0].ks.push('nueva|a'); B.gustan['e|f'] = 9; B.listas[0].ks.push('nueva|b'); B.listas[0].ks.shift(); B.notas = {};
  const ra = registrar(cero, aplanar(A, { q: 'la' }, cero), new Set(['e1']), ['e1', 'e2'], 100); const rb = registrar(cero, aplanar(B, {}, cero), new Set(['e1', 'e2']), ['e1', 'e2'], 90);
  const x = desplegar(unirReg(ra, rb)); assert.deepEqual(x, desplegar(unirReg(rb, ra))); assert.deepEqual(x.gustan, { 'a|b': 1, 'e|f': 9 }); assert.deepEqual([...x.listas[0].ks].sort(), ['a|b', 'nueva|a', 'nueva|b']); assert.deepEqual([x.notas, x.letras], [{}, {}]); assert.equal(unirReg(ra, rb)['e:e2'].length, 1);
  assert.deepEqual(registrar(ra, aplanar(A, { q: 'la' }, ra), new Set(['e1']), ['e1'], 200), ra); // sin cambios no se mueve nada
  assert.equal(registrar(ra, aplanar(A, { q: 'la' }, ra), new Set(['e1', 'e2']), ['e1'], 200)['e:e2'][1], 1); // volver a traerla la revive
  const u = [{ id: 'x', d: 9, via: 'abrir' }, { id: 'y', d: 5, via: 'escucha' }]; assert.equal(mejorGemela(u[0], u[1]).id, 'y'); assert.equal(mejorGemela(u[1], u[0]).id, 'y');
  const p = empacar({ escuchas: l, reg: ra, apps: { b: 'B', a: 'A' } }); assert.equal(firmaDe(p), firmaDe(JSON.parse(JSON.stringify(p))));
});
await prueba('cuenta: diez años de escuchas caben en poco', async () => {
  const { empacar } = await import('../web/js/nube.js'); const { gzipSync } = await import('node:zlib'); let h = 7; const az = () => (h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0) / 4294967296; const l = []; let t = 1.4e12; for (let i = 0; i < 109500; i++) { t += Math.floor(az() * 5.7e6); const c = Math.floor(az() ** 2 * 4000); l.push({ id: `a:${t}:${i}`, t, d: Math.floor(az() * 240000), dur: 240000, ti: `Canción ${c}`, ar: `Artista ${c % 700}`, al: `Disco ${c % 1500}`, f: 'spotify', via: 'escucha' }); }
  const x = JSON.stringify(empacar({ escuchas: l })); const kb = gzipSync(x).length / 1024; console.log(`  diez años: ${Math.round(x.length / 1024)} KB, comprimido ${Math.round(kb)} KB`); assert.ok(kb < 2000);
});
await prueba('compartir: entiende lo que mandan Shazam, Spotify y YouTube', async () => {
  const { leerCompartido: L } = await import('../web/js/deseos.js'); const v = (t, a, f) => { const x = L(t, a, f); return [x.ti, x.ar]; };
  assert.deepEqual(v('He usado Shazam para descubrir La Tierra del Olvido de Carlos Vives. https://www.shazam.com/track/1', '', (n) => n === 'Carlos Vives'), ['La Tierra del Olvido', 'Carlos Vives']);
  assert.deepEqual(v('I used Shazam to discover Bohemian Rhapsody by Queen. https://shz.am/t1'), ['Bohemian Rhapsody', 'Queen']);
  assert.deepEqual(v('https://youtu.be/dQw4w9WgXcQ', 'Rick Astley - Never Gonna Give You Up (Official Video)'), ['Never Gonna Give You Up', 'Rick Astley']);
  assert.deepEqual(v('Queen - Radio Ga Ga', '', (n) => n === 'Queen'), ['Radio Ga Ga', 'Queen']); assert.deepEqual(v('Radio Ga Ga - Queen', '', (n) => n === 'Queen'), ['Radio Ga Ga', 'Queen']);
  assert.deepEqual(v('“Ojalá” de Silvio Rodríguez'), ['Ojalá', 'Silvio Rodríguez']); assert.deepEqual(v('https://open.spotify.com/track/abc'), ['', '']);
});
await prueba('resúmenes: lee canciones, artistas y minutos', async () => {
  const { leerResumen: L } = await import('../web/js/deseos.js');
  const a = L('Tu Wrapped 2025\nMinutos escuchados\n45.678\nTus artistas principales\n1 Bad Bunny\n2 Queen\n3. Carlos Vives\nTus canciones principales\n1. DtMF\nBad Bunny\n2. Radio Ga Ga\nQueen\nGénero principal\nReguetón'); assert.equal(a.app, 'Spotify'); assert.equal(a.anio, 2025); assert.equal(a.minutos, 45678); assert.deepEqual(a.artistas, ['Bad Bunny', 'Queen', 'Carlos Vives']); assert.deepEqual(a.canciones, [['DtMF', 'Bad Bunny'], ['Radio Ga Ga', 'Queen']]);
  const b = L('Apple Music Replay 2024\n12,345 minutes\nTop Songs\n1\nHello\nAdele\n2\nOne\nU2\nTop Artists\n1\nAdele\n2\nU2'); assert.equal(b.minutos, 12345); assert.deepEqual(b.canciones, [['Hello', 'Adele'], ['One', 'U2']]); assert.deepEqual(b.artistas, ['Adele', 'U2']);
  assert.equal(L('Queen - Radio Ga Ga'), null); assert.equal(L('hola\nqué tal'), null);
});
await prueba('director: cada vibra tiene escenas, bailes, gestos y cambios que existen', () => {
  for (const [k, v] of Object.entries(VIBRAS)) { assert.equal(v.l.length, 3, k); for (const x of v.l.flat()) assert.ok(HACER[x], `${k}: ${x}`); for (const l of v.l) assert.ok(new Set(l).size > 1, k); for (const x of v.b) assert.ok(BAILES[x], `${k}: ${x}`); for (const x of v.g) assert.ok(GESTOS[x], `${k}: ${x}`); for (const x of v.c) assert.ok(CRUCES[x], `${k}: ${x}`); }
  assert.equal(vibraDe(null, 'Heavy metal', 'a|b'), 'furia'); assert.equal(vibraDe(null, 'Cumbia', 'a|b'), 'raiz'); assert.equal(vibraDe({ energia: 0.2, menor: true }, 'Heavy metal', 'a|b'), 'emotiva'); assert.equal(vibraDe(null, '', 'a|b'), vibraDe(null, '', 'a|b')); assert.equal(perfilDe(null), null);
});
await prueba('elenco: todo baile, gesto y oficio da un cuerpo entero en cualquier instante', () => {
  for (const n of [...Object.keys(BAILES), ...Object.keys(GESTOS), ...Object.keys(OFICIOS)]) for (const b of [0, 0.3, 1.77, 63.5]) for (const e of [0, 1]) assert.ok(!/null|NaN/.test(JSON.stringify(huesos(poseDe(n, b, e)))), `${n} ${b}`);
  for (const x of CON_ELENCO) assert.ok(HACER[x], x);
});
await prueba('desarme: la canción se vuelve notas que alcanzan los dedos, igual cada vez, y el juego se acomoda a quien juega', async () => {
  const { nivelNotas, juzgar, gradoQueSigue, mejorMomento, JUEGO_DE } = await import('../web/js/desarme.js'); const { JUEGOS } = await import('../web/js/juegos.js');
  const hacer = (bpm, q) => { const g = []; for (let t = 0.5; t < 180; t += 60 / bpm) g.push(t); const G = new Uint8Array(3600).fill(q); return { n: 3600, g: G, a: G, rej: { golpes: g, bpm, uno: 0 }, notas: new Uint8Array(1800).map((_, i) => [0, 4, 7, 5][Math.floor(i / 8) % 4]), golpes: g.map((x) => Math.round(x * 20)), finos: g.map((x) => x * 1000) }; };
  for (const bpm of [70, 100, 128, 174]) for (const q of [60, 120, 200]) { const p = hacer(bpm, q); const { notas: l } = nivelNotas(p, 180000, 'x'); assert.deepEqual(l, nivelNotas(p, 180000, 'x').notas); assert.notDeepEqual(l, nivelNotas(p, 180000, 'y').notas);
    l.forEach((n, i) => { assert.ok(n.c >= 0 && n.c < 4 && n.x > 0.05 && n.x < 0.95 && n.y > 0.15 && n.y < 0.85, `${bpm} ${i}`); if (i) assert.ok(n.t - l[i - 1].t - l[i - 1].l >= 120, `${bpm} ${i}: ${n.t - l[i - 1].t}`); }); const por = [0, 1, 2].map((d) => l.filter((n) => n.n <= d).length / 180); assert.ok(por[0] >= 0.45 && por[0] < 1.8 && por[2] < 4 && por[2] >= por[1] && por[1] >= por[0], `${bpm} ${q}: ${por}`); }
  assert.ok(nivelNotas(null, 200000, 'z').notas.length > 60); assert.deepEqual([0, 30, -90, 150, -400].map(juzgar), [3, 3, 2, 1, 0]); assert.equal(gradoQueSigue(1, Array(14).fill(1)), 2); assert.equal(gradoQueSigue(1, Array(14).fill(0)), 0); assert.equal(gradoQueSigue(1, [0, 0]), 1);
  assert.equal(mejorMomento({ momentos: [{ t: 9000, tipo: 'estallido', f: 0.4 }, { t: 60000, tipo: 'estallido', f: 1 }] }, []), 60000); assert.equal(mejorMomento({}, [{ de: 0, f: 1 }]), -1); for (const j of Object.values(JUEGO_DE)) assert.ok(JUEGOS[j], j);
});
await prueba('compania: cada canción llama a quien le queda, y si la persona escoge a alguien, sale siempre', async () => {
  const { COMPANIA, MUSICOS, REPARTO, quienSale, acompanan, pintarCara, pintarRetrato, tieneCara } = await import('../web/js/compania.js'); const { VIBRAS } = await import('../web/js/director.js');
  const van = new Set(Object.keys(VIBRAS).map((v) => quienSale('pista', v))); assert.ok(van.size >= 7, [...van].join()); assert.ok(Object.keys(VIBRAS).filter((v) => quienSale('pista', v) === 'alma').length <= 2); assert.equal(quienSale('cabina', 'calma'), 'mr');
  for (const q of MUSICOS) { const l = acompanan(q, 4, () => 0.4); assert.equal(new Set([q, ...l]).size, 5, q); } REPARTO.fijo = 'candela'; assert.equal(quienSale('gala', 'calma'), 'candela'); REPARTO.fijo = 'nadie'; assert.equal(quienSale('gala', 'calma'), 'medialuz'); REPARTO.fijo = '';
  globalThis.Path2D ||= class { constructor() { return new Proxy({}, { get: () => () => {} }); } }; let trazos = 0; const c = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (...a) => { if (['stroke', 'fill'].includes(k)) trazos++; for (const x of a) if (typeof x === 'number') assert.ok(Number.isFinite(x), k); return { addColorStop() {} }; }), set: (o, k, v) => { o[k] = v; return true; } });
  for (const q of Object.keys(COMPANIA)) { if (!tieneCara(q)) { assert.equal(q, 'alma'); continue; } trazos = 0; pintarCara(c, q, { t: 2, b: 0.5, m: 1, o: 0.4 }); pintarRetrato(c, q, 96, { q: 0.5 }); assert.ok(trazos > 6, q); }
});
await prueba('juegos: el mismo nivel siempre, nunca dos saltos encimados y ninguna puerta imposible', async () => {
  const { nivelSalto, nivelRueda } = await import('../web/js/juegos.js');
  for (const bpm of [62, 96, 128, 174]) { const golpes = Array.from({ length: Math.floor(180 * bpm / 60) }, (_, i) => (i * 60) / bpm); const p = { n: 3600, g: new Uint8Array(3600).fill(150), a: new Uint8Array(3600).fill(90), rej: { bpm, golpes, uno: 0 }, notas: null };
    const a = nivelSalto(p, 180000, 'x'); assert.deepEqual(a, nivelSalto(p, 180000, 'x')); assert.notDeepEqual(a, nivelSalto(p, 180000, 'y')); assert.ok(a.obs.length > 20, `${bpm}: ${a.obs.length}`); a.obs.forEach((x, i) => assert.ok(!i || x.t - a.obs[i - 1].t >= a.obs[i - 1].dura + 100, `${bpm} ${x.t}`)); assert.ok(a.obs[0].t > 1500);
    const r = nivelRueda(p, 180000, 'x').puertas; assert.ok(r.length > 20); r.forEach((x, i) => { assert.ok(Math.abs(x.x) <= 1 && x.a > 0.2); if (i) assert.ok(Math.abs(x.x - r[i - 1].x) / ((x.t - r[i - 1].t) / 1000) < 1.9, `${bpm} ${i}`); }); }
  assert.ok(nivelSalto(null, 200000, 'z').obs.length > 10);
});
await prueba('calma: respira seis veces por minuto y las notas se abren cuando se dominan', async () => {
  const { abiertasDe, anotarNota, otraNota, respiroEn } = await import('../web/js/calma.js'); assert.equal(respiroEn(1).fase, 'entra'); assert.notEqual(respiroEn(6).fase, 'entra'); assert.equal(respiroEn(61).n, 6); assert.ok(respiroEn(0).q < 0.01 && Math.abs(respiroEn(4).q - 1) < 0.01);
  const c = {}; assert.equal(abiertasDe(c).length, 3); let abrio = 0; for (let i = 0; i < 10; i++) abrio += anotarNota(c, 0, true) ? 1 : 0; assert.equal(abrio, 1); assert.equal(abiertasDe(c).length, 4); for (let i = 0; i < 40; i++) assert.ok(otraNota(c, () => i / 40, [0, 0]) !== 0);
});
await prueba('bolita: distingue preguntar de ordenar', async () => { const { queQuiere } = await import('../web/js/bola.js'); assert.equal(queQuiere('¿qué estoy oyendo?'), 'cancion'); assert.notEqual(queQuiere('¿cómo quito los anuncios?'), 'cancion'); });
await prueba('oído: una emisora acelerada también se reconoce', async () => {
  const { aVelocidad } = await import('../web/js/oido.js'); const x = Float32Array.from({ length: 1000 }, (_, i) => Math.sin(i / 9)); const y = aVelocidad(x, 1.04); assert.equal(y.length, Math.floor(1000 / 1.04)); assert.ok(Math.abs(aVelocidad(y, 1 / 1.04)[400] - x[400]) < 0.05); assert.deepEqual(aVelocidad(x, 1), x);
});
await prueba('tarareo: encuentra la melodía en otro tono, otra velocidad y mal cantada; y un pedazo de letra guardada', async () => {
  const { tonadas, notasT, tarareoDe, enCuadros } = await import('../web/js/tarareo.js'); const { fraseEn } = await import('../web/js/oido.js'); const T = tonadas(); assert.ok(T.length > 50 && new Set(T.map((t) => t.n)).size === T.length); for (const t of T) { assert.ok(t.s && t.de && t.notas.length > 11, t.n); assert.equal(t.notas.map(() => 1).length, notasT(t.notas.length ? t.notas.map(([m]) => (m ? 'C' : '')).join('') : '').length); assert.ok(t.notas.every(([m, d]) => m > 46 && m < 87 && d > 0 && d < 17), t.n); }
  let z = 3; const az = () => (z = (z * 16807) % 2147483647) / 2147483647; const canta = (notas, sube, eig) => notas.flatMap(([m, d]) => Array.from({ length: Math.round((d * eig * (0.9 + az() * 0.2)) / 0.02) }, () => (az() < 0.04 ? 0 : m + sube + (az() - 0.5) * 0.7))).slice(0, 550);
  for (const [n, sube, eig] of [['Für Elise', -9.3, 0.22], ['Frère Jacques', 4.2, 0.3], ['La cucaracha', -5, 0.18]]) { const t = T.find((y) => y.n === n); assert.equal(tarareoDe(canta(t.notas, sube, eig), 0.02)[0]?.id, t.id, n); } assert.deepEqual(tarareoDe(Array(400).fill(60), 0.02), []); assert.deepEqual(tarareoDe(Array(400).fill(0), 0.02), []);
  const mia = Array.from({ length: 40 }, () => [58 + Math.floor(az() * 14), 1 + Math.floor(az() * 3)]); const r = tarareoDe(canta(mia, 3, 0.25), 0.02, [{ id: 'mia', l: [enCuadros(mia, 2.4)] }]); assert.equal(r[0].id, 'mia');
  const l = { a: '[Coro]\nQuédate un rato conmigo\nque la noche va a empezar', b: 'Otra cosa muy distinta' }; assert.deepEqual(fraseEn(l, 'quedate un rato CONMIGO'), ['a']); assert.deepEqual(fraseEn(l, 'nada que ver aquí'), []);
});
await prueba('idioma cantando: el hueco no se adivina por estar repetido, y lo que se falla vuelve al otro día', async () => {
  const { huecosDe, tocaH } = await import('../web/js/hueco.js'); const l = ['I walked along the river in the morning', 'river river river', 'And the birds were singing something new', 'You and I', 'Coffee getting cold while waiting for the train', 'Take me home, little town, take me home'].map((x, i) => ({ t: i * 4000, x })); const h = huecosDe(l, 1); assert.equal(h[1], null); assert.equal(h[3], null);
  for (const [i, y] of h.entries()) if (y) { assert.equal(new Set(y.ops).size, 3); assert.ok(y.ops.includes(y.q)); assert.equal(l[i].x.toLowerCase().split(y.q).length, 2); assert.ok(y.ops.every((w) => w === y.q || !new RegExp(`\\b${w}\\b`, 'i').test(l[i].x))); } assert.ok(huecosDe(l, 2).filter(Boolean).length < h.filter(Boolean).length);
  const D = 864e5; assert.deepEqual(tocaH({ a: { n: 0, t: 0 }, b: { n: 2, t: 0 }, c: { n: 5, t: 0 } }, D * 2), ['a']); assert.deepEqual(tocaH({ b: { n: 2, t: 0 } }, D * 4), ['b']);
});
await prueba('rastro: reconoce una grabación con ruido y no inventa', async () => {
  const { rastroDe, reconocer, HZ_RASTRO: H } = await import('../web/js/rastro.js'); let z = 1; const az = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const tema = (s, seg = 24) => { z = s * 7919 + 3; const x = new Float32Array(seg * H); for (let t = 0; t < seg; t += 0.22) { const f = 130 * 2 ** (Math.floor(az() * 34) / 12); const i0 = Math.floor(t * H); for (let i = 0; i < H * 0.6 && i0 + i < x.length; i++) { const e = Math.exp(-i / 1800) * 0.2; x[i0 + i] += e * (Math.sin((6.2832 * f * i) / H) + 0.5 * Math.sin((12.5664 * f * i) / H)); } } return x; };
  const temas = [1, 2, 3, 4].map((s) => tema(s)); const todos = temas.map((x, i) => ({ id: `${i}`, grupo: `${i}`, ...rastroDe(x) })); const q = temas[2].slice(6 * H, 14 * H).map((v) => v * 0.4 + (az() - 0.5) * 0.08); const r = reconocer(rastroDe(q), todos); assert.equal(r?.id, '2'); assert.ok(Math.abs(r.ms - 6000) < 200, String(r.ms)); assert.equal(reconocer(rastroDe(tema(99, 8)), todos), null);
});
await prueba('espejo: etapas, lealtad, edades y luna', async () => {
  const { etapasDe, lealtadDe, faseDe, cuartoDe, signoSol, edadesDe, ratosDe, puntajeE, ritmoDe } = await import('../web/js/espejo.js'); const D = 864e5; const t0 = new Date(2024, 0, 5, 20).getTime(); const l = []; for (let i = 0; i < 360; i++) { const ka = i < 180 ? 'a' : 'b'; l.push({ t: t0 + i * D, d: 2e5, k: `${ka}|${i % 9}`, ka, nombre: ka.toUpperCase() }); }
  const e = etapasDe(l); assert.equal(e.length, 2); assert.deepEqual(e.map((x) => x.quienes[0].nombre), ['A', 'B']); assert.equal(e[0].n + e[1].n, 360);
  const q = lealtadDe([...l, { t: t0 + 700 * D, k: 'a|1' }, { t: t0 + 701 * D, k: 'a|1' }]); assert.equal(q.vuelven[0].k, 'a|1'); assert.ok(q.nuevo > 0 && q.nuevo < 0.2);
  assert.ok(Math.abs(faseDe(Date.UTC(2025, 2, 14, 6, 55)) - 0.5) < 0.03); assert.equal(cuartoDe(Date.UTC(2025, 2, 14, 7)), 2); assert.equal(cuartoDe(Date.UTC(2025, 2, 29, 11)), 0);
  assert.equal(signoSol(new Date(2025, 11, 25)), 'Capricornio'); assert.equal(signoSol(new Date(2025, 6, 23)), 'Leo'); assert.equal(signoSol(new Date(2025, 0, 1)), 'Capricornio');
  const o = new Map([['a|1', { k: 'a|1', n: 4 }], ['b|1', { k: 'b|1', n: 6 }]]); assert.deepEqual(edadesDe(o, { 'a|1': { original: { a: 2007 } }, 'b|1': { original: { a: 1986 } } }, 1990).tramos, [[-5, 6], [15, 4]]);
  assert.equal(ratosDe([{ t: 0, d: 1e5 }, { t: 2e5, d: 1e5 }, { t: 9e6, d: 1 }]).length, 2); assert.equal(puntajeE([5, 1, 1, 5, 1, 1, 5, 1, 1])[0][0], 'sentir'); assert.equal(ritmoDe(l).partes[3], 360);
});
await prueba('capas: sin mover nada suena igual, y sin voz se va lo del centro y se queda lo de los lados', () => {
  const hz = 44100; const n = hz * 2; const tono = (f) => Float32Array.from({ length: n }, (_, i) => 0.25 * Math.sin((2 * Math.PI * f * i) / hz)); const voz = tono(880); const lado = tono(3000);
  const pasa = (g) => { const c = new Capas(hz); c.poner(g); const L = voz.map((x, i) => x + lado[i]); const R = voz.map((x, i) => x - lado[i]); const a = new Float32Array(n); const b = new Float32Array(n); c.pasar(L, R, a, b); return { L, a, r: c.retraso }; };
  const mide = (x, f) => { let s = 0; let c = 0; for (let i = hz; i < hz + 22050; i++) { s += x[i] * Math.sin((2 * Math.PI * f * i) / hz); c += x[i] * Math.cos((2 * Math.PI * f * i) / hz); } return Math.hypot(s, c) / 11025; };
  const { L, a, r } = pasa([1, 1, 1, 1]); let e = 0; for (let i = hz; i < n; i++) e = Math.max(e, Math.abs(a[i] - L[i - r])); assert.ok(e < 1e-3, `error ${e}`);
  const s = pasa([0, 1, 1, 1]).a; assert.ok(mide(s, 880) < 0.05, `queda voz ${mide(s, 880)}`); assert.ok(mide(s, 3000) > 0.2, `se fue el lado ${mide(s, 3000)}`);
});
await prueba('perfiles: aparato por su nombre, ajuste viejo al día y sin reventar', () => {
  assert.equal(claseDe('bluetooth', 'JBL Flip 6'), 'parlante'); assert.equal(claseDe('bluetooth', 'Mazda'), 'carro'); assert.equal(claseDe('bluetooth', 'WH-1000XM5'), 'audifonos'); assert.equal(claseDe('auditivo', 'x'), 'auditivo'); assert.equal(claseDe('parlante'), 'celular');
  const p = perfilNuevo(); assert.equal(curvaEn(p, 1000), 0); assert.equal(colchon(p), 0); for (const [q] of Object.values(RECOMENDADOS)) { const c = colchon(q); assert.ok(c >= 0 && c < 15); for (let hz = 31; hz < 16001; hz *= 1.26) assert.ok(curvaEn(q, hz) - c < 1e-9); }
  assert.ok(RECOMENDADOS.auditivo[0].g.every((x) => x === 0) && RECOMENDADOS.auditivo[0].fuerza === 0, 'a un audífono médico no se le sube nada'); assert.ok(curvaDeOido([0, 0, 0, 0, 30]).every((x) => x >= -6 && x <= 8)); assert.ok(sonidoAlDia({}));
});
await prueba('sonido que se pone solo: respeta a quien ya escogió, cuida la noche y compara sin trampa', () => {
  const a = {}; assert.ok(sonidoAlDia(a).si && a.parejo, 'a quien nunca tocó nada se le enciende'); const web = {}; assert.equal(sonidoAlDia(web, false).si, false); const apagado = { sonido: { si: false, perfiles: { cable: perfilNuevo() } } }; assert.equal(sonidoAlDia(apagado).si, false, 'quien lo apagó lo encuentra apagado'); const s = sonidoAlDia({}); s.si = false; assert.equal(sonidoAlDia({ sonido: s }).si, false, 'y no se le vuelve a encender');
  assert.ok(deFabrica('auditivo').g.every((x) => x === 0) && deFabrica('celular').fuerza < RECOMENDADOS.celular[0].fuerza); assert.equal(deNoche(15, 'celular'), null); assert.equal(deNoche(23.5, 'carro'), null); assert.equal(deNoche(2, 'auditivo'), null); assert.ok(deNoche(22, 'parlante').g[0] > deNoche(23, 'parlante').g[0] && deNoche(23, 'parlante').g[0] < deNoche(23, 'audifonos').g[0]);
  assert.equal(cambioDeFuerza(perfilNuevo()), 0); assert.ok(cambioDeFuerza({ ...perfilNuevo(), fuerza: 6 }) === 6 && cambioDeFuerza({ ...perfilNuevo(), g: [-12, -12, -12, -12, -12, -12, -12, -12, -12, -12] }) === -12);
});
await prueba('escoger con tu canción: encuentra el gusto de quien oye y a quien le da igual no le cambia nada', () => {
  // Alguien que quiere los bajos en +5 y el brillo en -5: siempre escoge la versión más cerca de eso.
  for (let semilla = 1; semilla < 20; semilla++) { let q = semilla; const az = () => (q = (q * 16807) % 2147483647) / 2147483647; const e = empezarGusto(perfilNuevo(), az); const lejos = (p) => Math.abs(p.g[1] - 5) + Math.abs(p.g[8] + 5); let n = 0; for (;;) { n++; const [x, y] = rondaGusto(e); if (elegirGusto(e, lejos(x) === lejos(y) ? null : lejos(x) < lejos(y) ? 0 : 1)) break; } assert.equal(n, RONDAS); assert.ok(e.queda); const g = resultadoGusto(e).g; assert.ok(g[1] >= 4 && g[8] <= -4 && Math.abs(g[5]) < 2, String(g)); }
  const e = empezarGusto(deFabrica('audifonos')); while (!elegirGusto(e, null)) assert.equal(rondaGusto(e).length, 2); assert.equal(e.queda, false); assert.deepEqual(resultadoGusto(e).g, deFabrica('audifonos').g); assert.equal(EJES_.length, 4);
});
await prueba('sin silencios: salta las puntas, respeta el disco y no toca lo que ya va pegado', () => {
  const a = { dur: 200000, fin: 196000, ini: 0 }; const b = { dur: 180000, fin: 179000, ini: 1500 }; const p = planSeco(a, b); assert.ok(p.sale >= a.fin && p.sale < a.fin + 200 && p.entra < b.ini && p.entra > b.ini - 100 && p.seca); assert.equal(planSeco({ ...a, fin: 199900 }, { ...b, ini: 100 }), null); assert.equal(planSeco({ ...a, fin: 199000 }, { ...b, ini: 900 }, true), null); assert.equal(planSeco({ ...a, fin: 60000 }, b), null, 'una pista escondida no se corta');
});
await prueba('reconocer: pone nombre solo con seguridad y elige la letra de esa grabación', () => {
  const r = [{ trackName: 'Bohemian Rhapsody', artistName: 'Queen', duration: 354, albumName: 'A Night at the Opera' }, { trackName: 'Rhapsody', artistName: 'Otra', duration: 100 }];
  const n = elegirNombre(r, 'bohemian rhapsody queen 128kbps', 354000); assert.equal(n.ti, 'Bohemian Rhapsody'); assert.equal(n.ar, 'Queen'); assert.equal(elegirNombre(r, 'nota de voz 12', 9000), null);
  assert.equal(elegirNombre([{ trackName: 'Flower', artistName: 'Uno', duration: 200 }, { trackName: 'Flower', artistName: 'Dos', duration: 201 }], 'flower', 200000), null, 'dos homónimas: mejor no adivinar');
  assert.ok(dudosa({ ti: 'cancion_128kbps', ar: '' })); assert.ok(!dudosa({ ti: 'Yesterday', ar: 'The Beatles' }));
  const l = [{ trackName: 'Yesterday', artistName: 'The Beatles', duration: 125, syncedLyrics: '[00:01.00] a', plainLyrics: 'a' }, { trackName: 'Yesterday', artistName: 'The Beatles', duration: 300, syncedLyrics: '[00:09.00] b', plainLyrics: 'b' }, { trackName: 'Yesterday', artistName: 'Otra Banda', duration: 125, plainLyrics: 'c' }];
  assert.equal(elegirLetra(l, { ti: 'Yesterday', ar: 'The Beatles', dur: 125000 }).x, '[00:01.00] a'); assert.equal(elegirLetra(l, { ti: 'Yesterday', ar: 'The Beatles', dur: 200000 }).x, 'a', 'con otra duración van sin tiempos'); assert.equal(elegirLetra(l, { ti: 'Help', ar: 'The Beatles' }), null);
});
await prueba('karaoke: oye la nota y no castiga cantar en otra octava', () => {
  const hz = 11025; const onda = (f) => Float32Array.from({ length: 2048 }, (_, i) => 0.3 * Math.sin((2 * Math.PI * f * i) / hz) + 0.15 * Math.sin((4 * Math.PI * f * i) / hz));
  for (const [f, m] of [[110, 45], [220, 57], [440, 69], [659.26, 76]]) assert.ok(Math.abs(tonoEn(onda(f), 0, hz) - m) < 0.2, `${f} Hz da ${tonoEn(onda(f), 0, hz)}`); assert.equal(tonoEn(new Float32Array(2048), 0, hz), 0);
  assert.ok(distancia(69, 57) < 1e-9); assert.equal(Math.round(distancia(60, 61)), 1);
});
await prueba('amigos: el código va y vuelve igual, y uno dañado no entra', async () => {
  const a = { n: 'Ana', a: [['Celeste', 9], ['Juanes', 4]], c: [['La vida', 'Celeste', 5]] }; const t = await codificarGusto(a); assert.deepEqual(await leerGusto(`mira esto: ${t} chao`), a); assert.equal(await leerGusto(t.slice(0, 30)), null); assert.equal(await leerGusto('hola'), null);
  assert.equal(cotejar(a, a).parecido, 100); assert.equal(cotejar(a, { n: 'B', a: [['Otro', 3]], c: [] }).parecido, 0);
});
await prueba('géneros: cada canción cae en su lista por lo más seguro que haya, y ninguna se pierde', () => {
  assert.deepEqual(deEtiqueta('(17)Rock'), ['Rock', 'rock']); assert.deepEqual(deEtiqueta('Salsa; Son'), ['Salsa', 'Son']); assert.deepEqual(deEtiqueta('Other'), []); assert.equal(generoDe({ generos: ['música house'] }), 'house'); assert.equal(generoDe({ generos: ['rock alternativo'] }) !== '', true);
  const g = (k, artista, ge = '') => ({ k, titulo: k, artista, pistas: [{ ge }] }); const l = [g('a', 'Uno', 'Salsa'), g('b', 'Uno'), g('c', 'Uno', 'Salsa'), g('d', 'Dos', 'Rock'), g('e', 'Tres', 'grunge'), g('f', 'Cuatro', 'Thrash Metal'), g('h', 'Nadie'), g('i', 'Cinco', 'Rock')];
  const r = repartir(l, { mias: { i: 'salsa' }, catalogo: { d: { generos: ['bolero'] } } }); assert.equal(r.de.get('b').por, 'artista'); assert.equal(r.de.get('b').id, 'salsa'); assert.equal(r.de.get('d').id, 'bolero'); assert.equal(r.de.get('i').por, 'tuya'); assert.deepEqual(r.quedan.map((x) => x.k), ['h']);
  assert.equal([...r.listas.values()].flat().length, 7); assert.equal(new Set([...r.listas.values()].flat()).size, 7); assert.equal(r.listas.get('salsa').length, 4);
});
await prueba('mapa: acercar deja quieto el punto que se toca y la cámara no se pierde', () => {
  const c = acercar({ x: -100, y: 40, z: 0.8 }, 150, 200, 1.6); assert.ok(Math.abs((150 - c.x) / 1.6 - 250 / 0.8) < 1e-9); assert.ok(Math.abs((200 - c.y) / 1.6 - 160 / 0.8) < 1e-9);
  for (const [x, y] of [[9e4, 9e4], [-9e4, -9e4]]) for (const z of [0.2, 1, 2.4]) { const e = encuadrar({ x, y, z }, 400, 600, 1700, 1100); assert.ok(e.x < 400 && e.x + 1700 * z > 0 && e.y < 600 && e.y + 1100 * z > 0); }
});
await prueba('marca: las dos apps llevan las mismas cabezas y solo coordenadas que se pueden mover', () => {
  for (const k of ['rie', 'llora']) assert.match(CABEZAS[k].d, /^M[\d.]+ [\d.]+C/); const caras = (l) => l.filter((x) => l === l && (x[1] === 'rojo' || x[1] === 'noche') && x[4] === 0 && x[2] !== 1.5).map((x) => x[0]).join(); assert.equal(caras(PIEZAS_LIBROS), caras(PIEZAS_MARCA)); for (const [d] of [...PIEZAS_MARCA, ...PIEZAS_LIBROS]) assert.ok(!/NaN|undefined/.test(d));
});
await prueba('mapa y apps: raíces que existen, géneros del catálogo y títulos del navegador', () => {
  for (const [id, g] of Object.entries(GENEROS)) for (const x of g[4]) { assert.ok(GENEROS[x], `${id} viene de ${x}, que no está`); assert.ok(GENEROS[x][1] <= g[1], `${id} nació antes que ${x}`); }
  assert.equal(generoDe({ generos: ['cosa rara', 'bebop'] }), 'jazz'); assert.equal(generoDe({}), '');
  assert.deepEqual(nombreExterno({ app: 'com.android.chrome', ti: '(3) Juanes - La Camisa Negra - YouTube', ar: 'youtube.com' }), { ti: 'La Camisa Negra', ar: 'Juanes' }); assert.equal(nombreExterno({ app: 'com.android.chrome', ti: 'Correo', ar: 'mail.example.com' }), null); assert.deepEqual(nombreExterno({ app: 'com.spotify.music', ti: 'X', ar: 'Y' }), { ti: 'X', ar: 'Y' });
});
await prueba('listas largas: solo las filas que se ven, sin huecos ni filas de más', () => {
  for (const cols of [1, 2, 5]) for (const y of [0, 5000, 1e7]) { const { de, a, total } = tramoVisible(3762, 70, cols, y, 800); assert.ok(de % cols === 0 && de < a && a <= 3762 && a - de <= 40 * cols, `${cols} ${y} ${de} ${a}`); assert.equal(total, Math.ceil(3762 / cols)); if (y === 5000) assert.ok((de / cols) * 70 <= 5000 && (a / cols) * 70 >= 5800); }
  assert.deepEqual(['Ñame', '«Ámame»', '99 Luftballons', 'Ящик', ''].map(inicial), ['N', 'A', '#', '…', '#']);
});
await prueba('escenas por dentro: la mirada parte de como tengas el celular y la nitidez cede antes que la fluidez', () => {
  const m = crearMirada(); m.mover(50, 10); assert.ok(Math.abs(m.v.x) < 1e-9 && Math.abs(m.v.y) < 1e-9); m.mover(50, 23); assert.ok(m.v.x > 0.4 && m.v.x < 0.55); m.mover(50, 90); assert.ok(Math.abs(m.v.x) <= 1); m.mover(null, null);
  // Un aparato justo: primero baja a 30 cuadros con la misma imagen; si no alcanza, cede algo de nitidez, nunca hasta lo borroso.
  let e = ceder({ q: 1, lento: false }, 40); assert.deepEqual([e.q, e.lento], [1, true]); for (let i = 0; i < 40; i++) e = ceder(e, 33 + Math.max(0, e.q - 0.6) * 90); assert.ok(e.q >= 0.5 && e.q < 0.8 && !e.firme, JSON.stringify(e));
  // Ahorrando batería todo va a 30 pase lo que pase: la imagen queda entera. Y si achicarla no ayuda, se devuelve.
  let a = { q: 0.6, lento: false }; for (let i = 0; i < 40; i++) a = ceder(a, 33.3); assert.equal(a.q, 1); let f = { q: 0.9, lento: false }; for (let i = 0; i < 12; i++) f = ceder(f, 60); assert.equal(f.q, 0.9); assert.ok(f.firme); let r = { q: 0.6, lento: false }; for (let i = 0; i < 30; i++) r = ceder(r, 16.7); assert.deepEqual([r.q, r.lento], [1, false]);
  for (const id of CON_LENTE.filter((x) => x !== 'viaje')) assert.ok(HACER[id] && ESCENAS[id].d && readFileSync(new URL(`../web/sombras/${id}.glsl`, import.meta.url), 'utf8').includes('gl_FragColor'), id);
});
await prueba('identidad: la película entre paréntesis no se vuelve título', () => {
  const a = analizar({ ti: `The Time Of Your Life (From "A Bug's Life"/Score)`, ar: '', f: 'local' }); assert.equal(a.titulo, 'The Time Of Your Life'); assert.equal(a.artista, ''); assert.equal(analizar({ ti: 'Queen "Bohemian Rhapsody" (Live)', ar: '', f: 'local' }).artista, 'Queen');
});
await prueba('viaje: cambia donde la canción cambia, repite siempre la misma ruta y nunca se queda en el mismo lugar', () => {
  const n = 200 * 20; const fuerte = (i) => (i > 60 * 20 && i < 130 * 20); const p = { n, g: Uint8Array.from({ length: n }, (_, i) => (fuerte(i) ? 220 : 50)), a: Uint8Array.from({ length: n }, (_, i) => (fuerte(i) ? 200 : 60)), golpes: Array.from({ length: 140 }, (_, i) => 1200 + i * 10) };
  const l = partesDe(p); assert.ok([60, 130].every((s) => l.some((x) => Math.abs(x.de / 1000 - s) <= 1)), JSON.stringify(l)); const az = () => semilla('una canción'); const r = caminoVibra(l, az(), 'fiesta'); assert.deepEqual(r, caminoVibra(l, az(), 'fiesta')); assert.ok(VIBRAS.fiesta.l.flat().includes(r[0].id)); assert.ok(r.every((x, i) => HACER[x.id] && x.id !== r[i - 1]?.id));
  assert.deepEqual(partesDe({ n: 100, g: new Uint8Array(100), a: new Uint8Array(100), golpes: [] }), [{ de: 0, f: 0.5 }]); assert.ok(partesDe({ n: 6000, g: new Uint8Array(6000), a: new Uint8Array(6000), golpes: [] }).length >= 4);
});
await prueba('radio en vivo: encuentra el paso y las notas, y se da cuenta de que hablan', () => {
  let n = 7; const az = () => (n = (n * 16807) % 2147483647) / 2147483647; const oir = (f, seg = 14) => { const o = crearOido(az); const l = []; for (let t = 0; t < seg * 1000; t += 25) { const x = o.oir(t, f(t)); if (x) l.push(x); } return { l, va: o.va }; };
  const musica = oir((t) => { const g = Math.exp(-(t % 500) / 90); const h = Math.exp(-((t + 250) % 500) / 40); return Array.from({ length: 16 }, (_, b) => 14 + az() * 3 + (b < 4 ? 60 * g : b > 9 ? 34 * h : 18 * g)); }); assert.equal(musica.va.bpm, 120); assert.ok(musica.l.length > 24 && musica.l.length < 70, `${musica.l.length} notas`);
  const enGolpe = musica.l.filter((x) => x.n < 2); assert.ok(enGolpe.length > 12 && enGolpe.every((x) => Math.min(x.t % 250, 250 - (x.t % 250)) <= 50), 'las notas caen en el golpe'); assert.ok(musica.l.every((x, i, a) => !i || x.t - a[i - 1].t > 150) && musica.l.every((x) => x.c >= 0 && x.c < 4 && x.x > 0.1 && x.x < 0.9 && x.y > 0.2 && x.y < 0.8));
  let sigue = 0; let alto = 0; const voz = oir(() => { if (--sigue < 0) { sigue = 3 + az() * 14; alto = az() < 0.35 ? 4 : 20 + az() * 40; } return Array.from({ length: 16 }, (_, b) => (b > 3 && b < 11 ? alto : 5) + az() * 6); }); assert.equal(voz.va.bpm, 0, 'hablar no tiene paso'); assert.ok(voz.va.seguro < 0.16);
  const s = []; for (const x of musica.l) { const p = piezaViva('salto', x, s); if (p) s.push(p); } assert.ok(s.length > 5 && s.every((x, i) => !i || x.t - s[i - 1].t >= s[i - 1].dura + 130)); const r = []; for (const x of musica.l) { const p = piezaViva('rueda', x, r); if (p) r.push(p); } assert.ok(r.length > 5 && r.every((x, i) => Math.abs(x.x) <= 1.1 && (!i || Math.abs(x.x - r[i - 1].x) <= 1.36))); assert.equal(piezaViva('teclas', musica.l[0], []), musica.l[0]);
});
await prueba('radio: el dial, lo que ha sonado y las emisoras de un toque', () => {
  assert.equal(ruidoEn(3), 0); assert.equal(ruidoEn(3.5), 1); assert.equal(correrDial(2.4, 5), 2.4); assert.ok(correrDial(-3, 5) > -0.36 && correrDial(9, 5) < 4.36);
  const e = (t, ti, em, f = 'radio') => ({ t, ti, ar: 'A', em, f }); const l = [e(1, 'Uno', 'X'), e(2, 'Uno', 'X'), e(3, 'Dos', 'Y'), e(4, 'Tres', 'X', 'local'), e(5, 'Uno', 'X')]; assert.deepEqual(sonadas(l).map((x) => x.t), [5, 3, 2]); assert.deepEqual(sonadas(l, 'Y').map((x) => x.ti), ['Dos']); assert.equal(sonadas(l, '', 1).length, 1);
  const em = Array.from({ length: 60 }, (_, i) => ({ id: `${i}`, ti: `E${i}`, url: `https://a/${i}`, c: i % 3 ? 'US' : 'CO', n: 5 })); let k = 3; const az = () => (k = (k * 16807) % 2147483647) / 2147483647; const r = barajarR([...em, em[0]], 'CO', az); assert.equal(r.length, 40); assert.equal(new Set(r.map((x) => x.id)).size, 40); assert.ok(r.slice(0, 10).filter((x) => x.c === 'CO').length >= 4, 'las del país salen más');
  assert.ok(seAbre(200, true) && !seAbre(20, true) && !seAbre(500, false) && seAbre(1200, false)); assert.ok(miradaDe(0.5, 0.5) === 0 && miradaDe(0, 1) < 1 && miradaDe(1, 0) > -1);
});
await prueba('radio: el mapa de emisoras se abre bien y no quedan repetidas', () => {
  const d = abrirEmisoras(JSON.parse(readFileSync(new URL('../web/emisoras.json', import.meta.url), 'utf8'))); assert.ok(d.lugares.length > 2000 && d.lugares.every((x) => Math.abs(x.lat) <= 90 && Math.abs(x.lon) <= 180 && x.n > 0)); assert.ok(d.lugares.some((x) => Math.abs(x.lat - 4.6) < 0.4 && Math.abs(x.lon + 74.1) < 0.4), 'Bogotá');
  assert.equal(nombreEmisora('Blu Radio (HJCK, 89.9 MHz FM, Bogotá)'), 'Blu Radio'); assert.equal(nombreEmisora('Olímpica (Medellín) 104.9'), 'Olímpica (Medellín) 104.9'); const e = (ti, url, c = 'CO') => ({ ti, url, c }); assert.equal(unicas([e('A', 'https://x/1'), e('a', 'https://x/2'), e('B', 'http://x/1'), e('A', 'https://x/3', 'MX')]).length, 2);
});
await prueba('hermanas: los libros de cada sentimiento, la música para leer y un mapa sin puertas repetidas', () => {
  assert.deepEqual(Object.keys(LIBROS_S).sort(), [...LISTA_S].sort(), 'cada sentimiento tiene libros'); for (const s of LISTA_S) { const l = librosDeS(s); assert.equal(l.length, 3); for (const [id, n] of l) assert.ok(/^[a-z0-9]+$/.test(id) && n.length > 4); } assert.equal(sentirDeLibro('maria'), 'nostalgia'); assert.equal(sentirDeLibro('', 'tenso'), 'miedo'); assert.equal(sentirDeLibro('otro'), 'calma'); assert.deepEqual(librosDeS('nada'), []);
  for (const s of LISTA_S) assert.ok(LUCES_L[luzLeer(s)]); const x = (id, v, e, muda = true, gusto = 0) => ({ id, v, e, muda, gusto }); const l = [x('canta', 0.3, 0.2, false), x('dura', 0.3, 0.9), x('suave', 0.3, 0.2), x('oscura', -0.5, 0.3)]; assert.deepEqual(paraLeer(l, 'dulce').map((y) => y.id), ['suave', 'oscura'], 'ni la que canta ni la que grita'); assert.equal(paraLeer(l, 'sombra')[0].id, 'oscura');
  const van = FUNCIONES.filter((f) => !f[5]); const a = van.map((f) => f[3]).filter((h) => h[0] === '#'); assert.equal(new Set(a).size, a.length, 'una puerta por destino'); assert.ok(FUNCIONES.every((f) => f[5] || van.includes(f))); for (const f of FUNCIONES.filter((y) => y[5] && y[3] !== '#/radio')) assert.ok(a.includes(f[3]), `${f[1]} repite una que sí está`);
});
await prueba('camino: volver siempre lleva a donde estabas y cada pestaña guarda lo suyo', () => {
  const pasos = (c, ...l) => l.reduce((x, h) => (h === '<' ? atrasEn(x).c : h[0] === '=' ? irEn(x, h.slice(1), true).c : irEn(x, h).c), c); const c0 = caminoDe(''); const va = (...l) => cimaDe(pasos(c0, ...l));
  const b = pasos(c0, '=#/biblioteca', '#/artista-bib/x', '#/cancion/a'); assert.equal(b.t, 'biblioteca', 'la canción queda en Biblioteca'); assert.equal(cimaDe(pasos(b, '<')), '#/artista-bib/x'); assert.equal(cimaDe(pasos(b, '=#/metricas', '=#/biblioteca')), '#/cancion/a', 'la pestaña vuelve a donde ibas'); assert.equal(cimaDe(pasos(b, '=#/biblioteca')), '#/biblioteca', 'tocarla otra vez va a su comienzo');
  assert.equal(va('=#/radio', '#/escena/mar', '#/escena/lluvia', '<'), '#/radio', 'salir de una escena no pasa por las otras'); assert.equal(va('=#/biblioteca', '#/sonando', '#/letra', '#/karaoke', '<'), '#/sonando'); assert.equal(va('=#/biblioteca', '#/sonando', '=#/metricas', '=#/biblioteca'), '#/biblioteca', 'lo que suena no espera debajo');
  assert.equal(va('#/mando', '#/sonando', '#/mando', '<'), '#/inicio', 'sin vueltas en círculo'); assert.equal(va('=#/metricas', '#/puentes', '#/radio', '<'), '#/puentes'); assert.equal(va('=#/metricas', '=#/radio', '<'), '#/inicio'); assert.equal(va('#/emisoras', '<'), '#/inicio'); assert.equal(caminoDe('#/puentes').t, 'metricas', 'los ajustes cuelgan de Tú'); assert.equal(atrasEn(c0), null); assert.equal(va('=#/metricas', '#/calendario', '#/calendario/2026-11', '#/dia/2026-11-03', '<', '<'), '#/metricas');
  assert.equal(caminoDe('#/cancion/a?info').t, 'metricas'); assert.equal(irEn(caminoDe('#/cancion/a'), '#/cancion/a?info').modo, 'mismo'); assert.deepEqual(caminoSano(JSON.parse(JSON.stringify(b))), b); assert.equal(caminoSano({ t: 'x' }), null); assert.equal(caminoSano({ ...b, h: { ...b.h, radio: ['javascript:1'] } }), null);
  let c = c0; for (let i = 0; i < 90; i++) c = irEn(c, `#/cancion/${i}`).c; assert.ok(c.h.inicio.length <= 30 && c.h.inicio[0] === '#/inicio');
});
await prueba('video: el MP4 queda bien armado y empieza en el mejor pedazo', () => {
  const bytes = (n, k) => Uint8Array.from({ length: n }, () => k); const cuadros = Array.from({ length: 75 }, (_, i) => ({ d: bytes(10 + i, i + 1), clave: i % 60 === 0 })); const tramas = Array.from({ length: 118 }, (_, i) => bytes(5 + (i % 3), 200));
  const l = armarMp4({ ancho: 1088, alto: 1920, codec: 'avc1.42E028', desc: bytes(8, 1), cuadros }, { codec: 'aac', hz: 48000, desc: bytes(2, 17), por: 1024, tramas }); const f = Uint8Array.from(l.flatMap((x) => [...x])); const v = new DataView(f.buffer); const tipo = (i) => String.fromCharCode(...f.slice(i + 4, i + 8));
  const cajas = (de, a) => { const r = []; for (let i = de; i < a; i += v.getUint32(i)) { assert.ok(v.getUint32(i) >= 8 && i + v.getUint32(i) <= a, tipo(i)); r.push([tipo(i), i]); } return r; }; assert.deepEqual(cajas(0, f.length).map((x) => x[0]), ['ftyp', 'moov', 'mdat']);
  const hondas = (de, a) => cajas(de, a).flatMap(([t, i]) => [[t, i], ...(['moov', 'trak', 'mdia', 'minf', 'stbl', 'dinf'].includes(t) ? hondas(i + 8, i + v.getUint32(i)) : [])]); const todas = hondas(0, f.length); const de = (t) => todas.filter((x) => x[0] === t).map((x) => x[1]);
  const [sv, sa] = de('stco'); assert.equal(f[v.getUint32(sv + 16)], 1); assert.equal(f[v.getUint32(sv + 20)], 31); assert.equal(f[v.getUint32(sa + 16)], 200); assert.equal(v.getUint32(de('stsz')[0] + 16), 75); assert.equal(v.getUint32(de('stsz')[1] + 16), 118); assert.equal(v.getUint32(de('stss')[0] + 12), 2);
  const n = 200 * 20; const p = { n, g: Uint8Array.from({ length: n }, (_, i) => (i > 2000 ? 230 : 40)), a: new Uint8Array(n), golpes: [] }; const m = mejorTramo(p, 15000); assert.ok(m < 100000 && m + 15000 > 100000, m); assert.equal(mejorTramo({ n: 100, g: new Uint8Array(100), a: new Uint8Array(100), golpes: [] }, 15000), 0);
});
await prueba('buscador: exige todas las palabras, ordena por parecido y perdona una letra', () => {
  assert.ok(cuadre('rio de neon la ruta', 'rio') > cuadre('un rio', 'rio')); assert.equal(cuadre('calendario', 'rio'), 0); assert.ok(cuadre('ecualizador graves', 'graves ecua')); assert.equal(cuadre('rio de neon', 'rio salsa'), 0); assert.equal(cuadre('rio de neon', 'neom'), 0); assert.ok(cuadre('rio de neon', 'neom', true));
  assert.ok(parecidas('shakira', 'shakria') && parecidas('vallenato', 'vayenato') && !parecidas('rock', 'pop') && !parecidas('faso', 'mora') && !parecidas('sol', 'sal'));
});
await prueba('voz: entiende órdenes, nombres y frases con cortesía', () => {
  const a = (t) => { const x = entender(t); return x && (x.q ? `${x.a}:${x.q}` : x.a); }; assert.equal(a('Pausa'), 'pausa'); assert.equal(a('¿Qué suena?'), 'que'); assert.equal(a('por favor pausa'), 'pausa'); assert.equal(a('Pon la radio'), 'radio'); assert.equal(a('pon la radio de Medellín'), 'emisora:medellin');
  assert.equal(a('pon la emisora Blu Radio'), 'emisora:blu radio'); assert.equal(a('Pon La Rebelión de Joe Arroyo'), 'pon:la rebelion de joe arroyo'); assert.equal(a('otra canción'), 'siguiente'); assert.equal(a('sube el volumen'), 'sube'); assert.equal(a('Quiero oír a Juanes'), 'pon:a juanes'); assert.equal(a('pon mis favoritas'), 'favoritas'); assert.equal(a('la camisa negra'), 'pon:la camisa negra'); assert.equal(a('  '), null);
  assert.equal(sinSobras('shape of you de ed sheeran'), 'shape of you ed sheeran'); assert.equal(sinSobras('la'), 'la');
});
await prueba('voz: en cada idioma, la frase que se enseña hace lo que dice y ninguna choca con otra', () => {
  const es = Object.values(DICHOS); for (const i of ['es', ...IDIOMAS]) { const d = i === 'es' ? {} : JSON.parse(readFileSync(new URL(`../web/idiomas/${i}.json`, import.meta.url), 'utf8')); const vistas = new Map(); for (const t of es) for (const f of (i === 'es' ? t : d[t] || '').split(',').map(llave).filter(Boolean)) { assert.ok(!vistas.has(f) || vistas.get(f) === t, `${i}: «${f}» sirve para dos órdenes`); vistas.set(f, t); } assert.ok(vistas.size >= es.length * 2, i); }
});
await prueba('a tu manera: cada opción prende ajustes que existen y sobreviven al guardarse', () => {
  assert.equal(Object.keys(MANERAS).length, 8); for (const [k, m] of Object.entries(MANERAS)) { const x = accesoAlDia({ ...ACCESO_BASE, ...m.a }); for (const [q, v] of Object.entries(m.a)) { assert.ok(q in ACCESO_BASE, `${k}: ${q}`); assert.equal(x[q], v, `${k}: ${q}`); assert.notEqual(v, ACCESO_BASE[q], `${k}: ${q} no cambia nada`); } }
  assert.equal(accesoAlDia({ mano: 'pie' }).mano, ''); assert.equal(accesoAlDia({ mano: 'izq' }).mano, 'izq');
});
await prueba('accesibilidad: los ajustes dañados se arreglan y la vibración distingue grave de agudo', () => {
  assert.deepEqual(accesoAlDia(null), ACCESO_BASE); const x = accesoAlDia({ letra: 999, aire: 'sí', contraste: true, fuerza: 'x', facil: true, extra: 1 }); assert.equal(x.letra, 200); assert.equal(x.aire, false); assert.equal(x.contraste, true); assert.equal(x.fuerza, 'media'); assert.equal(x.facil, true); assert.ok(!('extra' in x));
  const m = {}; const g = toqueDe(m, { g: 1, a: 0.1, ahora: 1000 }, true); assert.ok(g.ms > 60 && g.f === 1); assert.equal(toqueDe(m, { g: 1, a: 0.1, ahora: 1040 }, true), null); const s_ = toqueDe(m, { g: 0, a: 0.9, ahora: 1300 }, false); assert.ok(s_.ms < 15 && s_.f < g.f); assert.equal(toqueDe({}, { g: 0.2, a: 0.2, ahora: 0 }, false), null);
});
await prueba('la canción contada: tempo exacto, partes en orden y sin repetir', () => {
  for (const bpm of [72, 96, 120, 128, 174]) { const golpes = Array.from({ length: Math.floor(180 * bpm / 60) }, (_, i) => Math.round((i * 60000) / bpm / 50)); const t = tempoDe(golpes); assert.ok(Math.abs(t - bpm) <= 1 || Math.abs(t * 2 - bpm) <= 2, `${bpm}: ${t}`); }
  assert.equal(tempoDe([1, 2, 3]), 0); let z = 7; const azar = []; for (let i = 0, x = 0; i < 300; i++) { z = (z * 1103515245 + 12345) % 2147483648; x += 4 + (z % 23); azar.push(x); } assert.equal(tempoDe(azar), 0);
  const n = 200 * 20; const fuerte = (i) => i > 60 * 20 && i < 130 * 20; const p = { n, g: Uint8Array.from({ length: n }, (_, i) => (fuerte(i) ? 220 : 50)), a: Uint8Array.from({ length: n }, (_, i) => (fuerte(i) ? 200 : 60)), golpes: Array.from({ length: 140 }, (_, i) => 1200 + i * 10) };
  const l = relatoDe(p); assert.equal(l[0].de, 0); assert.equal(l.at(-1).a, n * 50); assert.ok(l.some((x) => x.nivel === 4 && x.sube === 1) && l[0].nivel === 0); for (let i = 1; i < l.length; i++) { assert.equal(l[i].de, l[i - 1].a); assert.ok(l[i].nivel !== l[i - 1].nivel || l[i].dice.join() !== l[i - 1].dice.join()); }
});
await prueba('letra: se cuadra sola con la voz del archivo y no se mueve si no es claro', () => {
  let z = 5; const az = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648; const lineas = []; let t = 14000; for (let i = 0; i < 34; i++) { lineas.push({ t, x: `línea ${i}` }); t += 3000 + az() * 2600 + (i % 8 === 7 ? 9000 : 0); }
  const dura = Math.floor((t + 9000) / 1000); const hz = 11025; const cancion = (corre) => { const L = new Float32Array(dura * hz); const R = new Float32Array(L.length); for (let i = 0; i < L.length; i++) { const s = i / hz; const g = Math.sin(2 * Math.PI * 330 * s) * 0.06; L[i] = g + (az() - 0.5) * 0.05; R[i] = -g + (az() - 0.5) * 0.05; const p = (s * 2) % 1; const b = Math.sin(2 * Math.PI * 60 * s) * Math.exp(-p * 9) * 0.4; L[i] += b; R[i] += b; } for (const l of lineas) { const a = Math.floor(((l.t + corre) / 1000) * hz); const n = Math.floor(2.1 * hz); for (let i = 0; i < n && a + i < L.length; i++) { const v = Math.sin((2 * Math.PI * 440 * i) / hz) * 0.22 * (0.6 + 0.4 * Math.sin(i / 900)); L[a + i] += v; R[a + i] += v; } } return vozEn(L, R, hz); };
  for (const corre of [0, 1700, -2400, 4200]) { const d = correrLetra(lineas, cancion(corre)); assert.ok(d !== null && Math.abs(d + corre) <= 160, `corrida ${corre}: ${d}`); } assert.equal(correrLetra(lineas, Float32Array.from({ length: 4000 }, az)), null); assert.equal(correrLetra(lineas.slice(0, 3), cancion(900)), null);
  // La voz entra en 1,2 s y no en 1,0, y calla en la mitad de la línea: las palabras caen donde de verdad cantan.
  const v = new Float32Array(400); v.fill(1, 60, 100); v.fill(1, 150, 200); const [h] = horarioDe([{ t: 1000, x: 'uno dos tres cuatro' }, { t: 6000, x: '' }], v); assert.ok(Math.abs(h.p[0] - 1200) <= 60, `entra en ${h.p[0]}`); assert.ok(h.p.some((x) => Math.abs(x - 3000) <= 80), h.p.join()); assert.ok(h.p.every((x, i) => !i || x > h.p[i - 1]) && h.fin >= h.p.at(-1)); assert.equal(llenado(h, 0, h.p[0] - 1), 0); assert.equal(llenado(h, 3, h.fin + 900), 1);
  const [ha] = horarioDe([{ t: 1000, x: 'uno dos tres cuatro' }, { t: 6000, x: '' }], v, 300); assert.ok(Math.abs(ha.p[0] - 1500) <= 60, 'la letra corrida cae igual'); const [hs] = horarioDe([{ t: 2000, x: 'sin medir la voz' }]); assert.equal(hs.t, 2000); const w = leerLrc('[00:10.00]<00:10.00>Hola <00:10.60>mundo').lineas[0]; assert.deepEqual([w.x, w.w, w.px], ['Hola mundo', [10000, 10600], ['Hola', 'mundo']]);
});
await prueba('radio: entiende lo que escribe cada emisora y deja por fuera los avisos', () => {
  const p = (t, e = 'Radio Uno') => leerDicho(t, e)?.partes || null; assert.deepEqual(p('JOE ARROYO - LA REBELION'), ['Joe Arroyo', 'La Rebelion']); assert.deepEqual(p('Now Playing: Shakira – Antología [03:42]'), ['Shakira', 'Antología']); assert.deepEqual(p('Carlos Vives / La Tierra del Olvido'), ['Carlos Vives', 'La Tierra del Olvido']);
  assert.deepEqual(p('Radio Uno - Juanes - La Camisa Negra'), ['Juanes', 'La Camisa Negra']); assert.deepEqual(p('Yesterday by The Beatles'), ['The Beatles', 'Yesterday']); assert.deepEqual(p('Guns N&#039; Roses - Patience.mp3'), ["Guns N' Roses", 'Patience']); assert.deepEqual(p('CanciÃ³n - MarÃ­a'), ['Canción', 'María']);
  for (const x of ['Publicidad', 'AutoDJ', 'Radio Uno - En vivo', 'www.radiouno.com', 'WhatsApp 300 000 0000', '-', 'Unknown', 'Commercial Break - 30s']) assert.equal(p(x), null, x); assert.equal(calmar('DJ'), 'DJ'); assert.equal(calmar('ABBA Gold'), 'ABBA Gold');
  const hay = (ti, ar) => ti === 'La Rebelión' && ar === 'Joe Arroyo'; assert.deepEqual(enOrden(['La Rebelión', 'Joe Arroyo'], hay), { ti: 'La Rebelión', ar: 'Joe Arroyo', reves: true }); assert.equal(enOrden(['a', 'b'], hay), null);
  assert.equal(leerServidor({ icestats: { source: [{ listenurl: 'http://x:8000/a', title: 'A - B' }, { listenurl: 'http://x:8000/b', artist: 'C', title: 'D' }] } }, '/b'), 'C - D'); assert.equal(leerServidor({}, '/b'), '');
});
await prueba('estudio y DJ: cada ritmo suena, el WAV abre y la mesa oye el tempo y el tono', async () => {
  for (const r of Object.keys(RITMOS)) { const t = temaNuevo('x', r, 'Prueba', 5); let n = 0; for (let i = 0; i < 64; i++) n += sucesos(t, 'A', i).length; assert.ok(n > 40, r); assert.ok(temaSano(JSON.parse(JSON.stringify(t)))); } assert.equal(temaSano({ id: 1 }), null);
  const wv = enWav([new Float32Array(10), new Float32Array(10)], 44100); const w = new DataView(wv instanceof Blob ? await wv.arrayBuffer() : wv.buffer || wv); assert.equal(w.getUint32(0), 0x52494646); assert.equal(w.byteLength, 84);
  const hz = 11025; const x = new Float32Array(hz * 40); const b = golpeTambor('bombo'); for (let g = 0; g < 80; g++) for (let i = 0; i < b.length / 4 && g * hz / 2 + i < x.length; i++) x[Math.floor(g * hz / 2) + i] += b[i * 4]; const j = rejillaDe(x, hz); assert.ok(Math.abs(j.bpm - 120) < 1, `${j.bpm}`);
  const y = Float32Array.from({ length: hz * 20 }, (_, i) => [261.63, 329.63, 392, 293.66, 440].reduce((s, f, k) => s + Math.sin((2 * Math.PI * f * i) / hz) * [1, 0.8, 0.9, 0.3, 0.3][k], 0) / 5); assert.equal(nombreTono(tonoMusical(y, hz)), 'Do mayor'); assert.ok(casan({ i: 0, menor: false }, { i: 9, menor: true })); assert.ok(Math.abs(encaje(70, 140) - 1) < 1e-9);
  assert.deepEqual(retosDeMesa({ lados: [null, null], vias: [], cruce: 0 }), []);
});
await prueba('fila, cine, Mr Music y tablet: siguen, cuentan, responden y se llaman bien', () => {
  const c = [{ k: 'a', ti: 'a', ar: 'X', genero: 'salsa' }, { k: 'b', ti: 'b', ar: 'Y', genero: 'metal' }, { k: 'c', ti: 'c', ar: 'Z', genero: 'salsa', anio: 1986 }, { k: 'd', ti: 'd', ar: 'Z', genero: 'salsa' }, { k: 'e', ti: 'e', ar: 'Z', genero: 'salsa' }]; const l = parecidasA({ genero: 'salsa', anio: 1986 }, 'X', c, () => 0, new Set(['a'])); assert.equal(l[0].k, 'c'); assert.ok(!l.some((x) => x.k === 'a')); assert.equal(l.filter((x) => x.ar === 'Z').length, 2);
  const g = guionDe({ ti: 'T', ar: 'A', anio: 1986, veces: 4 }, [{ de: 0, f: 0.3 }, { de: 60000, f: 0.8 }, { de: 120000, f: 0.5 }], 200000); for (let i = 1; i < g.length; i++) assert.ok(g[i].de >= g[i - 1].a, `${g[i].t} se monta`); assert.ok(g.some((x) => x.t === 'titulo') && g.at(-1).t === 'creditos' && g.at(-1).a <= 200000); assert.ok(direccionDe('jazz', 'k')); assert.equal(direccionDe('', 'k'), direccionDe('', 'k'));
  assert.ok(Object.keys(LECCIONES).length > 9); assert.equal(responderGuia('la música se corta en segundo plano', [{ p: 'karaoke cantar', r: 'k' }, { p: 'se corta apaga segundo plano', r: 'b' }])[0].r, 'b'); assert.deepEqual(responderGuia('la de los', []), []); assert.equal(paraTableta([['celular', 'tableta']], 'el celular, los celulares'), 'el tableta, los celulares');
});
await prueba('a tiempo: los golpes caen donde suenan, el reloj no salta y el tambor mide el atraso', () => {
  // Cuatro minutos con un bombo parejo: el último golpe tiene que quedar tan bien puesto como el primero.
  const hz = 11025; const x = new Float32Array(hz * 240); const real = []; for (let t = 0.337; t < 238; t += 0.4687) { real.push(t * 1000); const a = Math.round(t * hz); for (let i = 0; i < 2200; i++) x[a + i] += Math.sin((2 * Math.PI * 60 * i) / hz) * Math.exp((-i / hz) * 18) * 0.8; }
  const p = medir(x, hz); assert.ok(p.finos.length > real.length * 0.95); const lejos = p.finos.map((f) => Math.min(...real.map((r) => Math.abs(r - f)))); assert.ok(Math.max(...lejos) <= 14, `se corre ${Math.max(...lejos)} ms`);
  const r = { bpm: 120, uno: 1, golpes: Array.from({ length: 40 }, (_, i) => i / 2) }; const c = compasero(); assert.ok(Math.abs(c({ ms: 500, pulso: { rej: r } }, false)) < 1e-6 && Math.abs(c({ ms: 1250, pulso: { rej: r } }, false) - 1.5) < 1e-6);
  const re = crearReloj(); let antes = re(1000, 0); for (let t = 16; t < 3000; t += 16) { const v = re(1000 + t + (t % 160 < 16 ? 60 : 0), t); assert.ok(v >= antes && v - antes < 30, 'el reloj saltó'); antes = v; } assert.equal(re(90000, 3016), 90000); assert.equal(re(500, 3032, false), 500);
  const g = Array.from({ length: 60 }, (_, i) => i * 500); const m = medirToques(g.slice(10, 20).map((t, i) => t + 180 + (i % 3) * 10), g); assert.ok(m.seguro && Math.abs(m.d - 215) < 25, `${m.d}`); assert.equal(medirToques(g.slice(10, 20).map((t, i) => t + ((i * 197) % 480)), g).seguro, false); assert.equal(medirToques([1, 2], g).seguro, false);
  const n = 2400; const q = { n, g: Uint8Array.from({ length: n }, (_, i) => (i < 1210 ? 20 : i % 10 < 3 ? 250 : 120)), a: new Uint8Array(n).fill(60), golpes: Array.from({ length: 119 }, (_, i) => 1210 + i * 10) }; const l = momentosGrandes(q, partesDe(q)); assert.equal(l[0].tipo, 'estallido'); assert.ok(Math.abs(l[0].t - 60500) <= 100, `estalla en ${l[0].t}`); assert.ok(momentoEn(l, l[0].t - 500).K > 0.8 && momentoEn(l, l[0].t + 100).E > 0.9 && momentoEn(l, l[0].t + 100).K === 0 && momentoEn([], 5).E === 0);
});
await prueba('DJ automático: casa los golpes cuando se puede, no toca lo que ya viene unido y ordena la sesión', () => {
  const e = (bpm, dur = 200000) => { const c = Array.from({ length: Math.floor((dur * bpm) / 240000) }, (_, i) => Math.round((i * 240000) / bpm)); return { v: 1, dur, ini: 100, fin: dur - 400, sube: 4000, baja: dur - 12000, bpm, firme: true, tono: null, e: 60, abre: c.filter((t) => t < 60000), cierra: c.filter((t) => t > dur - 90000) }; };
  const a = planFusion(e(120), e(124)); assert.equal(a.tipo, 'golpe'); assert.ok(a.ritmo > 0.9 && a.ritmo < 1.1 && a.sale + a.dura <= 200000 && a.dura > 1500); assert.equal(planFusion(e(120), e(82)).tipo, 'suave'); const u = { ...e(120), fin: 199950 }; assert.equal(planFusion(u, { ...e(120), ini: 20 }, { seguida: true }).tipo, 'pegada'); assert.equal(planFusion(e(120), e(120, 20000)).tipo, 'pegada');
  for (const q of [0, 0.3, 0.5, 1]) { const [x, y] = cruceEn(q); assert.ok(Math.abs(x * x + y * y - 1) < 1e-9); }
  const l = Array.from({ length: 40 }, (_, i) => ({ id: `${i}`, ar: `A${i % 8}`, dur: 200000, gusto: 0.5 })); for (const k of Object.keys(ANIMOS)) { const s = armarSesion(l, { animo: k, min: 60, sabe: (id) => ({ ...e(90 + +id), e: +id * 2 }), az: () => 0.4 }); assert.ok(s.length >= 16 && s.length <= 20, `${k}: ${s.length}`); assert.equal(new Set(s.map((x) => x.id)).size, s.length); assert.ok(s.every((x, i) => !i || x.ar !== s[i - 1].ar), `${k} repite artista`); }
  const hz = 11025; const x = new Float32Array(hz * 60); for (let i = hz * 2; i < hz * 57; i++) x[i] = Math.sin(i / 9) * 0.3; const d = estudioDe(x, hz); assert.ok(Math.abs(d.ini - 2000) <= 150 && Math.abs(d.fin - 57000) <= 150, `${d.ini} ${d.fin}`);
});
await prueba('Jam: el código abre el candado, los turnos son justos y nadie manda de más', async () => {
  const c = codigoNuevo(); assert.equal(leerCodigo(`Entra con ${codigoBonito(c).toLowerCase()} ya`), c); assert.equal(leerCodigo('hola'), ''); const { llave: k, tema } = await llavesDe(c); assert.match(tema, /^lmj\/[0-9a-f]{32}$/); const b = await cifrar(k, { t: 'hola', n: 'Ñoño' }); assert.deepEqual(await descifrar(k, b), { t: 'hola', n: 'Ñoño' }); const otra = await llavesDe(codigoNuevo()); await assert.rejects(descifrar(otra.llave, b));
  const m = mqttPublicar(tema, b); const le = lectorM(); assert.deepEqual(le(m.slice(0, 9)), []); const [y] = le(m.slice(9)); assert.equal(y.tema, tema); assert.deepEqual([...y.datos], [...b]);
  const q = cuadrosDe('http://192.168.1.20:8357/j/abcdefghij/'); assert.ok(q.length >= 21 && (q.length - 17) % 4 === 0); assert.ok(q[0].slice(0, 7).every(Boolean) && !q[1][1] && q[3][3]);
  const T = 1e6; const j = nuevaJam('Ana', T); for (const [id, n] of [['BETO', 'Beto'], ['CARO', 'Caro']]) assert.equal(recibirEn(j, id, { t: 'hola', n }, T).que, 'llega'); for (const ti of ['B1', 'B2', 'B3']) recibirEn(j, 'BETO', { t: 'pide', ti, ar: 'x' }, T + j.cola.length); recibirEn(j, 'CARO', { t: 'pide', ti: 'C1', ar: 'y' }, T + 9); assert.deepEqual(j.cola.map((x) => x.ti).slice(0, 2), ['B1', 'C1'], 'por turnos');
  assert.equal(recibirEn(j, 'ZETA', { t: 'pide', ti: 'x' }, T).que, 'quien'); assert.deepEqual(recibirEn(j, '<b>', { t: 'hola' }, T), {}); const mia = j.cola.find((x) => x.ti === 'C1'); recibirEn(j, 'BETO', { t: 'quita', u: mia.u }, T + 9000); assert.ok(j.cola.includes(mia), 'nadie quita lo de otro');
  sonarEn(j, j.cola[0], T + 10000); assert.equal(recibirEn(j, 'CARO', { t: 'salta' }, T + 11000).que, ''); assert.equal(recibirEn(j, 'BETO', { t: 'salta' }, T + 11000).que, 'salta'); assert.equal(vistaJam(j, T + 12000).suena.ti, 'B1'); let v = 0; for (let i = 0; i < 40; i++) if (recibirEn(j, 'CARO', { t: 'reac', r: 'fuego' }, T + 20000).que) v++; assert.ok(v <= 14, 'inundó la sala');
  sonarEn(j, j.cola[0], T + 60000); const re = recuerdoDe(j, T + 90000); assert.equal(re.canciones[0].ti, 'B1'); assert.equal(re.gente.length, 3);
  const g = mezclaGrupo({ a: { a: ['Juanes'], c: [] }, b: { a: ['Metallica'], c: [] } }, [...Array(6)].map((_, i) => ({ k: `${i}`, ti: `t${i}`, ar: i % 2 ? 'Juanes' : 'Metallica' })), 4, () => 0.5); assert.equal(new Set(g.map((x) => (x.x || x).ar)).size, 2, 'la mezcla es de todos'); assert.ok(repartirVoces([{ t: 0, x: 'a' }, { t: 3000, x: 'b' }, { t: 20000, x: 'c' }]).every((x) => x >= 0 && x <= 2));
  assert.equal(desfaseReloj([{ a: 0, h: 5010, b: 20 }, { a: 100, h: 5400, b: 500 }, { a: 1000, h: 6012, b: 1024 }]) - 5000 < 60, true); assert.equal(posCasa({ va: 1, pos: 1000, h: 500, vel: 1, dur: 9e5 }, 1500), 2000);
});
await prueba('tele: las flechas van a lo que está enfrente', () => {
  const c = (x, y, w = 100, h = 40) => ({ left: x, top: y, right: x + w, bottom: y + h }); const l = [c(120, 0), c(240, 0), c(0, 60), c(120, 60), c(400, 300)];
  assert.equal(masCerca(c(0, 0), l, [1, 0]), 0); assert.equal(masCerca(c(0, 0), l, [0, 1]), 2); assert.equal(masCerca(c(120, 60), l, [0, -1]), 0); assert.equal(masCerca(c(0, 0), l, [-1, 0]), -1); assert.equal(masCerca(c(240, 0), l, [0, 1]), 3);
});
await prueba('tele: el Cine entra solo con música y sin nadie en el control', () => {
  const x = { quieto: 200000, suena: true, tipo: 'inicio', hoja: false }; assert.ok(tocaCine(x)); for (const y of [{ quieto: 9000 }, { suena: false }, { hoja: true }, { tipo: 'karaoke' }, { tipo: 'juegos' }]) assert.ok(!tocaCine({ ...x, ...y }));
});
await prueba('tele: la letra que llega por wifi encuentra su canción, aunque llegue antes', () => {
  const p = { fn: 'Faro.MP3', ti: 'Faro', ar: 'La Ruta' }; const q = { fn: '02.mp3', ti: 'Sal', ar: 'La Ruta' }; esperarLetra('faro.lrc', 'a'); esperarLetra('La Ruta - Sal.lrc', 'b'); assert.deepEqual(letrasListas([]), []); assert.deepEqual(letrasListas([p, q]), [[p, 'a'], [q, 'b']]); assert.deepEqual(letrasListas([p, q]), []);
});
await prueba('aquí: entiende el enlace de cualquier página de música', () => {
  assert.deepEqual(enlaceDe('https://open.spotify.com/intl-es/track/4tXR895KKljrC2VptgyEhJ?si=a1'), ['spotify', '4tXR895KKljrC2VptgyEhJ']); assert.deepEqual(enlaceDe('https://www.deezer.com/es/track/3135556'), ['deezer', '3135556']);
  assert.deepEqual(enlaceDe('https://music.apple.com/co/album/la-gota-fria/1543991915?i=1543991935'), ['apple', 'co/album/1543991915?i=1543991935']); assert.deepEqual(enlaceDe('https://soundcloud.com/forss/flickermood?si=abc'), ['soundcloud', 'forss/flickermood']);
  assert.equal(enlaceDe('https://youtu.be/dQw4w9WgXcQ')[0], 'youtube'); for (const x of ['', 'hola', 'https://open.spotify.com/album/4tXR895KKljrC2VptgyEhJ', 'https://malo.com/?u=soundcloud.com', 'https://soundcloud.com/forss']) assert.equal(enlaceDe(x), null, x);
});
await prueba('extensión: suma solo lo que sonó y separa las canciones', async () => {
  await import('../extension/cuenta.js'); const { paso } = globalThis.LMCuenta; let x = null; let ya = 1e6; const salen = []; const ver = (ti, va, pos, dur = 180000) => { ya += 1000; const r = paso(x, { ti, ar: 'Carlos Vives', al: '', va, pos, dur }, 'open.spotify.com', ya); x = r.x; if (r.lista) salen.push(r.lista); };
  for (let i = 0; i < 100; i++) ver('La Gota Fría', true, i * 1000); for (let i = 0; i < 50; i++) ver('La Gota Fría', false, 99000); ver('Pa Mayté', true, 0); assert.equal(salen.length, 1); assert.ok(Math.abs(salen[0].d - 99000) <= 1000, String(salen[0].d));
  for (let i = 1; i < 180; i++) ver('Pa Mayté', true, i * 1000); ver('Pa Mayté', true, 200); assert.equal(salen.length, 2, 'repetirla es otra escucha'); ya += 600000; const f = paso(x, null, '', ya); assert.equal(f.lista, null, 'un segundo no es una escucha');
  const e = deNave(salen[0]); assert.equal(e.f, 'spotify'); assert.equal(e.s, undefined); assert.equal(deNave({ ...salen[0], d: 9000 }).s, 1); assert.equal(deNave({ ...salen[0], sitio: 'malo.com' }), null); const y = deNave({ ...salen[0], sitio: 'www.youtube.com', ti: 'Shakira - Antología (Official Video)', ar: 'shakiraVEVO' }); assert.equal(y.ti, 'Antología'); assert.equal(y.ar, 'Shakira');
});
await prueba('disquera: escoge la versión de siempre y arma la lista de un artista', () => {
  const l = [['a0000000001', 'Rubén Blades - Pedro Navaja (Live, Amsterdam 1982)'], ['a0000000002', 'Ruben Blades - Pedro Navaja'], ['a0000000003', 'Entrevista: Pedro Navaja'], ['a0000000004', 'Rubén Blades - Decisiones (Official Video)'], ['a0000000005', 'Ruben Blades - Decisiones (Lyric Video)'], ['a0000000006', 'RUBEN BLADES en COSTA RICA con EDITUS ENSAMBLE y BOCA LIVRE en el teatro']]; const k = 'willie colon|pedro navaja';
  assert.equal(elegirVideo(l, k, 'Rubén Blades')[0], 'a0000000002'); assert.ok(elegirVideo(l, k, 'Rubén Blades', new Set(['a0000000002']))[1] < 3, 'en vivo, solo si no hay otra'); assert.equal(elegirVideo(l, 'ruben blades|decisiones', 'Rubén Blades')[0], 'a0000000004'); assert.equal(elegirVideo(l, 'ruben blades|plastico', 'Rubén Blades'), null);
  const c = cancionesDeCanal(l, 'Rubén Blades'); assert.deepEqual(c.map((x) => [x.k, x.id]), [['ruben blades|pedro navaja', 'a0000000002'], ['ruben blades|decisiones', 'a0000000004']]); assert.equal(cancionesDeCanal([['a', 'Shakira x Wil.i.am | 2026 American Business Forum'], ['b', 'Shakira - Antología (Official Video)']], 'Shakira', true).length, 1);
  const { l: canales } = JSON.parse(readFileSync(new URL('../web/canales.json', import.meta.url), 'utf8')); assert.ok(canales.length > 5000); assert.ok(canales.every(([n, ...x]) => n && x.length && x.every((y) => /^[\w-]{22}$/.test(y))));
});
await prueba('toca y suena: cada mezcla alcanza, arranca con video y no repite artista seguido', () => {
  const b = abrirBase(JSON.parse(readFileSync(new URL('../web/base.json', import.meta.url), 'utf8'))); for (const [id, [n, , sirve]] of Object.entries(TOCA)) { const l = mezclaDe(b.canciones, sirve, `${id}1`); assert.ok(l.length >= 25, `${n}: ${l.length}`); assert.equal(new Set(l.map((x) => x.k)).size, l.length, n); assert.ok(b.porObra.get(l[0].k)?.video, n); assert.ok(l.slice(1, 12).every((x, i) => x.ar !== l[i].ar), n); assert.notDeepEqual(mezclaDe(b.canciones, sirve, `${id}2`)[0], undefined); }
});
await prueba('temas: los catorce dibujan su carátula, cada barra es de su canción y las formas son recortes válidos', () => {
  for (const [id, [, , barra]] of Object.entries(TEMAS)) { const h = tapa(id, 'x~y', '', '<u>'); assert.ok(h.includes('class="portada') && !h.includes('<u>'), id); if (barra !== 'linea') { assert.equal(trazoBarra(barra, 'a'), trazoBarra(barra, 'a')); assert.ok(!/NaN|undefined/.test(trazoBarra(barra, 'a')), barra); if (!['cuentas', 'dial'].includes(barra)) assert.notEqual(trazoBarra(barra, 'a'), trazoBarra(barra, 'b'), barra); } }
  assert.equal(Object.keys(TEMAS).length, 14); for (const [id, [, c]] of Object.entries(SILUETAS)) assert.ok(id === 'propia' || (/^(polygon|circle|inset)\(/.test(c) && !/NaN/.test(c)), id);
});
await prueba('el locutor termina antes de que entre la voz, o espera un hueco', () => {
  const v = (t, fin) => ({ t, fin, p: [t] });
  assert.equal(huecoPara(null, 900, 5000), 900); assert.equal(huecoPara([v(12000, 15000)], 900, 5000), 900);
  assert.equal(huecoPara([v(2000, 5000), v(5200, 8000), v(20000, 23000)], 900, 5000), 8250); assert.equal(huecoPara([v(1000, 4000), v(4200, 9000)], 900, 5000), null);
  assert.equal(huecoPara([{ t: 1000, fin: 1000, p: [] }, v(30000, 31000)], 900, 5000), 900, 'un renglón vacío no es canto');
  assert.ok(tardanza('hola a todos', 72, 0.9) > tardanza('hola a todos', 72, 1.1));
  assert.equal(caben(['Uno.', 'Dos.', 'Una frase larguísima que no cabe.', 'Tres.'], 15, (s) => s.length), 'Uno. Dos. Tres.'); assert.equal(caben(['No cabe', 'a'], 3, (s) => s.length), '');
});
await prueba('el locutor dice solo lo que se sabe', () => {
  const az = azarL('a'); const ahora = Date.UTC(2026, 5, 1); const nada = { ti: 'X', ar: 'Y', n: 3, ahora, ultima: ahora - 864e5 };
  assert.deepEqual(datosLocutor(nada, az), []); assert.equal(guionLocutor(nada, 'mr', az).length, 1); assert.equal(guionLocutor({ ti: 'X', ar: '' }, 'noche', az)[0], 'Suena X.');
  assert.ok(datosLocutor({ ...nada, ultima: ahora - 100 * 864e5 }, az).includes('Hacía 3 meses que no la ponías.')); assert.ok(datosLocutor({ ...nada, anio: 1971, anioA: 2001 }, az).includes('Retrocedemos 30 años: es de 1971.'));
  assert.ok(guionLocutor({ ...nada, porque: 'cierre', anio: 1990, n: 40 }, 'mr', az).length <= 1 + LOCUTORES.mr.datos); assert.equal(guionLocutor({ ...nada, porque: 'cierre' }, 'cabina', az).length, 1);
});
await prueba('el programa abre con lo tuyo, trae olvidadas y nuevas, y cierra con la más oída', () => {
  const ahora = Date.now(); const mias = Array.from({ length: 30 }, (_, i) => ({ k: `a${i}`, ti: `T${i}`, ar: `A${i % 9}`, n: 30 - i, ultima: ahora - (i % 2 ? 90 : 1) * 864e5, horas: [] })); const otras = Array.from({ length: 80 }, (_, i) => ({ k: `n${i}`, ti: `N${i}`, ar: `B${i % 20}`, anio: 1970 + (i % 50) }));
  const l = armarPrograma({ mias, otras, ficha: () => ({ anio: 2010 }), az: azarL('p'), hora: 9, ahora }); assert.equal(l.length, 14); assert.equal(new Set(l.map((x) => x.k)).size, 14); assert.equal(l[0].b, 'abre'); assert.deepEqual([l.at(-1).k, l.at(-1).b], ['a0', 'cierre']);
  for (const b of ['tuya', 'olvidada', 'nueva', 'raiz']) assert.ok(l.some((x) => x.b === b), b); assert.ok(l.every((x, i) => !i || x.ar !== l[i - 1].ar)); assert.ok(l.filter((x) => x.b === 'nueva').every((x) => x.k[0] === 'n'));
  assert.deepEqual(armarPrograma({ mias: [], az: azarL('p') }), []); assert.ok(armarPrograma({ mias: [], otras, az: azarL('p') }).every((x) => x.b === ''));
});
await prueba('la voz del equipo va antes que la que manda el texto afuera', () => {
  const v = [{ name: 'Nube Natural', lang: 'es-CO', localService: false }, { name: 'Ana', lang: 'es-ES', localService: true }, { name: 'Luz', lang: 'es_MX', localService: true }, { name: 'Bob', lang: 'en-US', localService: true, default: true }];
  assert.equal(vozDe(v, 'es-CO').name, 'Ana'); assert.equal(vozDe(v, 'es-CO', true).name, 'Luz'); assert.equal(vozDe(v, 'fr-FR'), null);
});
await prueba('el buscador a la mano empieza por lo que más oyes y no repite', () => {
  const l = ['a', 'b', 'c', 'd'].map((k) => ({ k })); assert.deepEqual(deCabecera(l, (k) => ({ c: 5, b: 9 })[k] || 0, 3).map((x) => x.k), ['b', 'c', 'a']);
});
await prueba('sentimiento: cruza sonido, letra y género, y lee cada parte por aparte', async () => {
  const s = await import('../web/js/sentimiento.js'); const L = (t) => s.leerLetraS(t.split('/')); const a = (x, l, g) => s.sentirDe({ x, l: l ? L(l) : null, genero: g });
  assert.equal(a({ menor: true, bpm: 76, energia: 0.25 }, 'Hoy lloré por ti/no queda nada de tu amor/me duele la soledad/adiós para siempre', 'balada').a, 'tristeza');
  const salsa = a({ menor: false, bpm: 180, energia: 0.7 }, 'Me dejaste solo/lloro tu partida/mi corazón está roto/qué dolor tan grande/adiós', 'salsa'); assert.deepEqual([salsa.a, salsa.choca], ['tristeza', 'baila']);
  assert.equal(a({ menor: false, bpm: 100, energia: 0.5 }, 'no llores más/mañana saldrá el sol/hay que seguir el camino/vuelve a creer en tus sueños', '').a, 'esperanza');
  assert.equal(s.sentirDe({}), null); assert.ok(s.LISTA_S.every((k) => s.SENTIRES[k].caps.length === 5 && s.SENTIRES[k].b.every((v) => VIBRAS[v])));
  const arco = s.arcoDe(salsa, [{ de: 0, f: 0.2 }, { de: 60000, f: 0.9 }], [{ t: 1000, x: 'lloro de dolor, qué pena' }, { t: 61000, x: 'odio tus mentiras' }, { t: 62000, x: 'maldita guerra, sangre y fuego' }]); assert.deepEqual(arco.map((x) => x.k), ['tristeza', 'rabia']);
});
await prueba('puente de ánimo: empieza donde estás, termina donde quieres y no repite', async () => {
  const s = await import('../web/js/sentimiento.js'); const p = s.puenteS([-0.8, 0.2], [0.8, 0.8], 10); assert.deepEqual([p[0], p.length], [[-0.8, 0.2], 10]); assert.ok(Math.hypot(p[9][0] - 0.8, p[9][1] - 0.8) < 1e-9); assert.ok(p.every((x, i) => !i || x[0] >= p[i - 1][0]));
  const l = Array.from({ length: 30 }, (_, i) => ({ id: i, ar: `a${i % 7}`, v: -1 + i / 15, e: i / 30 })); const r = s.seguirPuente(l, p, () => 0); assert.equal(new Set(r).size, 10); assert.ok(r[0].v < -0.4 && r[9].v > 0.4);
});
await prueba('al azar de verdad: lo recién oído va de último y el artista no se repite seguido', () => {
  const l = Array.from({ length: 40 }, (_, i) => ({ id: i, ar: `a${i % 8}` })); const u = (x) => (x.id < 10 ? 1000 + x.id : 0); const az = semilla('azar'); const r = barajarBien(l, l[3], u, az);
  assert.deepEqual([r.length, new Set(r).size, r[0]], [40, 40, l[3]]); assert.ok(r.slice(1, 20).every((x) => x.id >= 10)); assert.ok(r.slice(0, 30).every((x, i) => !i || x.ar !== r[i - 1].ar));
});
await prueba('las medidas de afuera se promedian y lo vacío no inventa nada', () => {
  const x = (s) => ({ 0: { highlevel: { mood_happy: { all: { happy: 1 - s } }, mood_sad: { all: { sad: s } }, mood_aggressive: { all: { aggressive: 0 } }, mood_relaxed: { all: { relaxed: 1 } }, mood_party: { all: { party: 0 } } } } });
  assert.deepEqual(leerMedidas({ a: x(0.8), b: x(0.6) }), { h: 0.3, s: 0.7, g: 0, r: 1, p: 0, n: 2 }); assert.equal(leerMedidas({}), null); assert.equal(leerMedidas({ mbid_mapping: {} }), null);
});
await prueba('escenas: el camino pasa por lugares vecinos y la última parte vuelve al principio', () => {
  assert.ok(seTocan('mar', 'medusas') && seTocan('medusas', 'mar') && !seTocan('mar', 'pasillo')); let bien = 0; let todos = 0; let vuelve = 0;
  for (let n = 0; n < 60; n++) for (const v of Object.keys(VIBRAS)) { const r = caminoVibra([0.2, 0.5, 0.9, 0.5, 0.9, 0.2].map((f, i) => ({ de: i, f })), semilla(`${v}${n}`), v); for (let i = 1; i < r.length; i++) { todos++; bien += seTocan(r[i - 1].id, r[i].id); assert.notEqual(r[i].id, r[i - 1].id); } vuelve += r[0].id === r.at(-1).id; }
  console.log(`   vecinos ${Math.round((bien / todos) * 100)} %, vuelven ${Math.round((vuelve / (60 * Object.keys(VIBRAS).length)) * 100)} %`); assert.ok(bien / todos > 0.5);
});
await prueba('voces propias: los números, las siglas y los nombres en inglés se dicen bien', async () => {
  const f = await import('../web/js/fonemas.js'); assert.equal(f.numeroDicho(1994), 'mil novecientos noventa y cuatro'); assert.equal(f.numeroDicho(21), 'veintiuno'); assert.equal(f.deRomano('XIV'), 14);
  assert.match(f.enPalabras('Son las 3:00 y sube 20 %'), /veinte por ciento/); const a = f.fonemasDe('hola, canción'); assert.ok(JSON.stringify(a).includes('θ') || JSON.stringify(a).includes('s'), 'suena a algo'); assert.notDeepEqual(f.fonemasDe('gato'), f.fonemasDe('gata'));
});
await prueba('leer en otros idiomas: números, siglas, años, enlaces y lo que va entre comas', async () => {
  const L = await import('../web/js/lecturas.js'); const g = await import('../web/js/garganta.js'); const T = JSON.parse(readFileSync(new URL('../tools/voces/tablas.json', import.meta.url))); const di = (l, n) => L.cifraL(l, n, T[l]);
  assert.deepEqual(['en', 'fr', 'it', 'de', 'pt'].map((l) => di(l, 1971)), ['one thousand nine hundred seventy-one', 'mille neuf cent soixante et onze', 'mille novecentosettantuno', 'eintausendneunhunderteinundsiebzig', 'mil novecentos e setenta e um']); assert.equal(di('fr', 80), 'quatre-vingts'); assert.equal(di('de', 20), 'zwanzig'); assert.equal(di('it', 23), 'ventitré'); assert.equal(di('pt', 100), 'cem'); assert.equal(di('en', 2000001), 'two million one');
  const e = (l, t) => L.escritoL(l, t, T[l]); assert.match(e('en', 'On the 3rd of May 1987, Henry VIII paid $5.'), /third of May nineteen eighty-seven, Henry the eighth paid five dollars/); assert.match(e('de', 'Am 3. Mai 1987'), /Am dritten Mai neunzehnhundertsiebenundachtzig/); assert.match(e('fr', 'Louis XIV, 45 %'), /Louis quatorze, quarante-cinq pour cent/); assert.match(e('en', 'the BBC and MIX'), /@b @b @c and MIX/); assert.match(e('pt', 'R$ 12,50'), /doze vírgula cinquenta reais/);
  // Las palabras que se pegan: el lector contesta por cada parte y aquí se unen.
  const son = (w) => ({ amis: 'amˈi', homme: 'ˈɔm', héros: 'eʁˈo', anna: 'ˈænə', apple: 'ˈæpᵊl', dog: 'dˈɔɡ', arte: 'ˈarte', chats: 'ʃˈa' })[w]; const j = (l, t) => { const fr = L.trozosL(l, t, T[l]); return L.juntarL(l, fr, son, T[l]).map((x) => x.s).join(' '); };
  assert.equal(j('fr', "Les amis, l'homme, les héros, les chats"), 'lez amˈi, lˈɔm, le eʁˈo, le ʃˈa.'); assert.equal(j('en', "Anna's dog, the apple, the dog"), 'ˈænəz dˈɔɡ, ði ˈæpᵊl, ðə dˈɔɡ.'); assert.equal(j('it', "dell'arte"), 'dellˈarte.');
  assert.equal(g.hablaG('nl'), false); assert.equal(g.estadoG('nl'), 'no'); for (const l of Object.keys(T)) assert.equal(Object.keys(T[l].letras).length, 26);
});
await prueba('la garganta: cada voz reparte bien sus identidades, actúa, siente y respira', async () => {
  const g = await import('../web/js/garganta.js'); const uno = (l) => Math.abs(l.reduce((a, b) => a + b, 0) - 1) < 1e-6 && l.every((x) => x >= -1e-9); const todas = [...Object.values(g.RECETAS), g.recetaDe(), g.recetaDe({ quien: 0, viva: 0 }), g.recetaDe({ quien: 100, viva: 100 })];
  for (const r of todas) for (const x of [r, g.haciendoDe(r, 0.2), g.haciendoDe(r, 1.2), g.animada(r, { v: -0.8, e: 0.1 }), g.animada(r, { v: 0.8, e: 1 })]) { assert.ok(uno(x.ti) && uno(x.me), JSON.stringify(x)); assert.ok(x.g > 0.7 && x.g < 1.3 && x.r > 0.7 && x.r < 1.3); }
  const { roble } = g.RECETAS; assert.ok(g.animada(roble, { v: 0.8, e: 0.9 }).r > g.animada(roble, { v: -0.8, e: 0.1 }).r, 'con la triste, más despacio'); const l = g.alientos('Baja la lámpara. Respira. Yo te acompaño.'); assert.equal(l.length, 1, 'las frases cortas van juntas'); assert.ok(g.alientos('palabra larga, '.repeat(60)).every((x) => x.s.length < 175)); assert.ok(!JSON.stringify(g.alientos('muchacho')).includes('tʃ'));
});
await prueba('cine de carretera: la luz nunca salta, el camino es el mismo y de noche no encandila', async () => {
  const c = await import('../web/js/carretera.js'); let v = 0; for (let i = 0; i < 300; i++) { const a = v; v = c.luzSuave(v, i % 2, 0.033); assert.ok(Math.abs(v - a) < 0.03); } assert.equal(c.filoEn(3.7, 2), c.filoEn(3.7, 2)); for (let x = 0; x < 50; x += 0.37) { const y = c.filoEn(x, 1); assert.ok(y >= 0 && y <= 1); }
  const brillo = (l) => (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]) / 255; for (const s of ['alegria', 'tristeza', 'euforia', 'calma', 'nada']) { assert.ok(brillo(c.paletaViaje(s, 23).cielo) < 0.16, s); assert.ok(brillo(c.paletaViaje(s, 12).cielo) >= brillo(c.paletaViaje(s, 23).cielo)); }
});
await prueba('partitura: sin oír la canción, los golpes y la letra arman su dibujo', async () => {
  const p = await import('../web/js/partitura.js'); const dur = 180000; const golpes = Array.from({ length: 350 }, (_, i) => 0.4 + i * 0.5123);
  const l = [{ id: 'a', dur: 178900, bpm: 117 }, { id: 'b', dur: 180300, bpm: 118 }, { id: 'c', dur: 240000, bpm: 60 }]; assert.deepEqual(p.cualSuena(l, dur), { id: 'b', bpm: 118 }); assert.deepEqual(p.cualSuena(l, 200000), { id: '', bpm: 117 }); assert.deepEqual(p.cualSuena([], dur), { id: '', bpm: 0 });
  const lineas = []; for (let i = 0; i < 40; i++) { const coro = i % 14 > 8; lineas.push({ t: 15000 + i * 3600, x: coro ? `coro ${i % 14}` : `verso número ${i}` }); } const { e, voz } = p.alturaDe(lineas, dur); assert.equal(e.length, 180); assert.ok(e.every((x) => x >= 0 && x <= 1)); assert.equal(voz[5], 0); assert.equal(voz[60], 1);
  const en = (i) => e[Math.round((lineas[i].t + 1500) / 1000)]; assert.ok(en(10) > en(4) + 0.2, 'el coro va más arriba que el verso'); assert.ok(e[2] < en(4), 'la entrada empieza abajo'); assert.ok(p.alturaDe(null, dur).e.every((x) => x === 0.5), 'sin letra no se inventa');
  const x = p.armarPartitura({ dur, golpes, bpm: 117.1, lineas }); assert.equal(x.n, dur / 50); assert.equal(x.de, 'medida'); assert.equal(x.rej.golpes, golpes); let bien = 0; for (const b of golpes.slice(0, -2)) { const i = Math.ceil((b * 1000) / 50); if (x.g[i] >= x.g[Math.max(0, i - 2)]) bien++; } assert.ok(bien / 348 > 0.97, `el grave sube en el golpe: ${bien}`);
  const { nivelNotas: nivelar } = await import('../web/js/desarme.js'); assert.equal(perfilDe(x), null, 'lo armado no dice cuánta fuerza tiene la canción'); const n = nivelar(x, dur, 'k').notas; assert.ok(n.length > 60); assert.ok(n.every((y) => golpes.some((b, i) => Math.abs(b * 1000 - y.t) < 2 || Math.abs((b + (golpes[i + 1] ?? b)) * 500 - y.t) < 3)), 'cada nota cae en un golpe o en su mitad');
  const y = p.armarPartitura({ dur, bpm: 100 }); assert.equal(y.de, 'tempo'); assert.ok(Math.abs(y.rej.golpes[1] - y.rej.golpes[0] - 0.6) < 1e-9); assert.ok(partesDe(x).length >= 3);
});
await prueba('enlaces: canciones y listas de cada página, y el nombre que hay detrás', async () => {
  const a = await import('../web/js/aqui.js'); assert.deepEqual(a.enlaceLista('https://www.youtube.com/watch?v=Zi_XLOBDo_Y&list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI'), ['youtube', 'PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI', 'Zi_XLOBDo_Y']); assert.deepEqual(a.enlaceLista('https://open.spotify.com/intl-es/playlist/37i9dQZEVXbMDoHDwVN2tF?si=x'), ['spotify', 'playlist/37i9dQZEVXbMDoHDwVN2tF']);
  for (const x of ['https://www.youtube.com/watch?v=Zi_XLOBDo_Y', 'https://www.youtube.com/playlist?list=WL', 'https://malo.com/?list=PLFgquLnL59alCl_2TQvOiD5Vgm1hCaGSI', 'hola', '']) assert.equal(a.enlaceLista(x), null, x);
  assert.deepEqual(a.deTituloYT('Joe Arroyo - La Rebelión (Video Oficial)', 'DiscosFuentes'), { ti: 'La Rebelión', ar: 'Joe Arroyo' }); assert.deepEqual(a.deTituloYT('Billie Jean', 'Michael Jackson - Topic'), { ti: 'Billie Jean', ar: 'Michael Jackson' });
});
await prueba('altura: cambia el tono y no el tiempo, y quieta no toca nada', () => {
  const hz = 44100; const n = hz * 2; const x = Float32Array.from({ length: n }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 220 * i) / hz)); const mide = (y) => { let a = -1; let b = 0; let c = 0; for (let i = hz / 2; i < n - 1; i++) if (y[i] < 0 && y[i + 1] >= 0) { const t = i - y[i] / (y[i + 1] - y[i]); if (a < 0) a = t; b = t; c++; } return ((c - 1) * hz) / (b - a); };
  for (const s of [-5, -1, 0, 2, 4]) { const a = new Altura(hz); a.poner(s); const y = new Float32Array(n); const z = new Float32Array(n); for (let i = 0; i < n; i += 128) a.pasar(x.subarray(i, i + 128), x.subarray(i, i + 128), y.subarray(i, i + 128), z.subarray(i, i + 128)); const q = 220 * 2 ** (s / 12); assert.ok(Math.abs(mide(y) / q - 1) < 0.004, `${s}: ${mide(y)}`); if (!s) for (let i = 5000; i < 5100; i++) assert.equal(y[i], x[i - a.retraso]); }
});
await prueba('cantar: dúo por estrofas, tu tono, y la voz en su sitio', () => {
  const l = ['a uno', 'b dos', '', 'c tres', 'd cuatro', '', 'coro va', 'coro viene', '', 'e cinco', '', 'coro va', 'coro viene'].map((x, i) => ({ t: i * 3000, x })); assert.deepEqual(repartirDuo(l), [0, 0, -1, 1, 1, -1, 2, 2, -1, 0, -1, 2, 2]);
  assert.equal(notaVerso({ bien: 9, total: 10 }), 3); assert.equal(notaVerso({ bien: 1, total: 3 }), 0); const notas = Array.from({ length: 300 }, (_, i) => 48 + (i % 13)); const r = rangoDe(notas); assert.ok(r[0] >= 48 && r[1] <= 60); assert.equal(rangoDe([50, 51]), null); assert.deepEqual(sumarRango(null, r), r);
  const mel = Float32Array.from({ length: 1300 }, (_, i) => 64 + (i % 13)); assert.equal(tonoPara(mel, [48, 60]), -4); assert.equal(tonoPara(mel, [40, 70]), 0); assert.equal(tonoPara(mel, null), 0);
  const pedazo = (v) => new Int16Array(500).fill(v); const u = coserVoz({ hz: 1000, ritmo: 1, tramos: [{ t: 10, e: -8, es: [-8, -8, -8], l: [pedazo(1000), pedazo(1000)] }, { t: 20, e: -17.5, es: [-17.5], l: [pedazo(9000)] }] }, 5); assert.equal(u.length, 5000); assert.equal(u[1900], 0); assert.ok(u[2200] > 0.02 && u[2200] < 0.04); assert.ok(u[2700] > 0.2, 'vale el último intento'); assert.equal(u[3100], 0);
  const c = curvaAfinada(Float32Array.from([0, 60.3, 60.2, 61.9]), 1); assert.ok(Math.abs(c[1] + 0.3) < 1e-4 && c[0] === 0 && Math.abs(c[3] - 0.1) < 1e-4);
});
await prueba('voces y mesa: el código de una voz va y vuelve, y los tonos que chocan se arreglan con poco', () => {
  for (const m of [{ quien: 0, grave: 0, calma: 0, cerca: 0, viva: 0 }, { quien: 100, grave: 100, calma: 100, cerca: 100, viva: 100 }, { quien: 25, grave: 80, calma: 45, cerca: 5, viva: 95 }]) { const c = codigoVoz(m); assert.match(c, /^VOZ-[2-9A-Z]{6}$/); assert.deepEqual(leerCodigoVoz(c.toLowerCase()), m); const x = c.at(-1) === 'A' ? 'B' : 'A'; assert.equal(leerCodigoVoz(c.slice(0, -1) + x), null); } assert.equal(leerCodigoVoz('hola'), null);
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) for (const x of [true, false]) for (const y of [true, false]) { const s = semitonosPara({ i: a, menor: x }, { i: b, menor: y }); assert.ok(Math.abs(s) <= 3); const c = casan({ i: a, menor: x }, { i: (b + s + 12) % 12, menor: y }); assert.ok(x === y ? c === 2 : c > 0, `${a} ${b} ${x} ${y}: ${c}`); }
});
await prueba('la mano: el gesto se entiende, la fila resiste y ordenar no pierde canciones', async () => {
  const { rumbo, resiste, mudar } = await import('../web/js/mano.js');
  assert.equal(rumbo(5, 3), ''); assert.equal(rumbo(30, 8), 'lado'); assert.equal(rumbo(-30, 8), 'lado'); assert.equal(rumbo(14, 40), 'pasa'); assert.equal(resiste(-60, 76), -60); assert.equal(resiste(116, 76), 86);
  assert.deepEqual(mudar(['a', 'b', 'c', 'd'], 0, 2), ['b', 'c', 'a', 'd']); assert.deepEqual(mudar(['a', 'b', 'c'], 2, -5), ['c', 'a', 'b']); assert.deepEqual(mudar(['a', 'b'], 9, 0), ['a', 'b']);
});
await prueba('listas de otras apps: CSV, M3U y texto entran; lo que sale vuelve a entrar igual', async () => {
  const { escribirM3u, listaAjena } = await import('../web/js/importar.js');
  assert.deepEqual(listaAjena('\ufeffTrack URI,Track Name,Album Name,Artist Name(s)\nspotify:1,"La Tierra, el Olvido",X,"Carlos Vives;Otro"\nspotify:2,Eres,Y,Café Tacvba\n', 'Para_el_viaje.csv'), { n: 'Para el viaje', l: [{ ti: 'La Tierra, el Olvido', ar: 'Carlos Vives' }, { ti: 'Eres', ar: 'Café Tacvba' }] });
  assert.deepEqual(listaAjena('Título;Artista;Playlist\nEres;Café Tacvba;Mías').l, [{ ti: 'Eres', ar: 'Café Tacvba' }]);
  assert.deepEqual(listaAjena('#EXTM3U\n#PLAYLIST:Mía\n#EXTINF:210,Juanes - La camisa negra\n/x/01.mp3\nMusica%20buena/02 - Shakira - Inevitable.mp3\n', 'a.m3u8'), { n: 'Mía', l: [{ ti: 'La camisa negra', ar: 'Juanes' }, { ti: 'Inevitable', ar: 'Shakira' }] });
  assert.deepEqual(listaAjena('1. Juanes - A Dios le pido\n2) Juanes – Fotografía\nJuanes - A Dios le pido\nhttps://ejemplo.com/x\n').l.map((x) => x.ti), ['A Dios le pido', 'Fotografía']); assert.deepEqual(listaAjena('').l, []);
  const l = [{ ti: 'Eres', ar: 'Café Tacvba', dur: 200000 }, { ti: 'Uno: dos?', ar: '' }]; const v = listaAjena(escribirM3u('Mi lista', l), 'x.m3u8'); assert.equal(v.n, 'Mi lista'); assert.deepEqual(v.l, l.map(({ ti, ar }) => ({ ti, ar })));
});
await prueba('no poner un género entero: la canción de ese género queda por fuera y las demás no', async () => {
  const { GENERO_DE, S, vetada } = await import('../web/js/estado.js'); const antes = [S.ajustes, GENERO_DE.de]; S.ajustes = { vetos: { 'g:trap': 1 } }; GENERO_DE.de = (k) => (k === 'a|b' ? 'trap' : k === 'c|d' ? 'salsa' : ''); assert.ok(vetada('a|b')); assert.ok(!vetada('c|d')); assert.ok(!vetada('x|y')); [S.ajustes, GENERO_DE.de] = antes;
  const { aplanar, desplegar } = await import('../web/js/nube.js'); const p = aplanar({ nombresL: { 'juanes|eres': ['Eres', 'Juanes'] }, vetos: { 'g:trap': 1 } }); const v = desplegar(Object.fromEntries(Object.entries(p).map(([k, x]) => [k, [1, x]]))); assert.deepEqual(v.nombresL, { 'juanes|eres': ['Eres', 'Juanes'] }); assert.deepEqual(v.vetos, { 'g:trap': 1 });
});
await prueba('ningún comentario a mitad de renglón se traga código', () => {
  for (const d of ['../web/js/', '../extension/']) for (const f of readdirSync(new URL(d, import.meta.url)).filter((x) => x.endsWith('.js'))) for (const [i, l] of readFileSync(new URL(d + f, import.meta.url), 'utf8').split('\n').entries()) { const m = /\S.*?\s\/\/\s(.*)$/.exec(l); assert.ok(!m || !/;\s*(?:const|let|if|return|for)\b|=>|\b(?:const|let) [\w$]+ =|\s=\s[{[\w$]|\w\([^)]*\);/.test(m[1]), `${f}:${i + 1}`); }
});
await prueba('livianas: la copia va en ZIP y vuelve entera, y el ahorro solo entra con poca batería', async () => {
  const { enZip, leerHistorial } = await import('../web/js/importar.js'); const { tocaAhorrar } = await import('../web/js/lente.js');
  const j = JSON.stringify({ app: 'Like Music', formato: 1, escuchas: Array.from({ length: 900 }, (_, i) => ({ t: 1.7e12 + i * 2e5, ti: `Canción ñ ${i % 40}`, ar: 'Ana' })), ajustes: {}, letras: [] }); const z = await enZip('like-music-2026-12-27.json', j); assert.ok(z.size < Buffer.byteLength(j) / 5, `${z.size}`);
  const r = await leerHistorial([Object.assign(new Blob([z]), { name: 'copia (1).zip' })]); assert.deepEqual(r.copia, JSON.parse(j)); assert.deepEqual((await leerHistorial([Object.assign(new Blob([j]), { name: 'like-music-2025-01-01.json' })])).copia, JSON.parse(j), 'las copias viejas siguen sirviendo');
  assert.equal(tocaAhorrar(0.5, false), false); assert.equal(tocaAhorrar(0.2, false), true); assert.equal(tocaAhorrar(0.1, true), false); assert.equal(tocaAhorrar(0.9, false, true), true); assert.equal(tocaAhorrar(undefined, false), false);
});
await prueba('Infinite Tree: MusicBrainz dice quién la escribió y quién más la grabó', async () => {
  const { LEE, PIDE, SONIDOS, conQ } = await import('../web/js/arbol.js'); const ac = (name) => ({ 'artist-credit': [{ name }] });
  const w = LEE.mbo({ relations: [{ work: { id: 'w1', title: 'Gracias a la vida', relations: [{ type: 'composer', artist: { name: 'Violeta Parra' } }, { type: 'lyricist', artist: { name: 'Violeta Parra' } }, { type: 'publishing', label: {} }] } }] }); assert.deepEqual([w.hizo, w.letra], [['Violeta Parra'], ['Violeta Parra']]); assert.equal(LEE.mbo({ relations: [] }), null);
  const t = LEE.mbt({ 'recording-count': 4, recordings: [{ ...ac('Mercedes Sosa'), 'first-release-date': '1980' }, { ...ac('Violeta Parra'), 'first-release-date': '1966' }, { ...ac('Mercedes Sosa'), 'first-release-date': '1971-05' }, { ...ac('[unknown]') }, { ...ac('Joan Baez'), 'first-release-date': '1974' }] }, 'Violeta Parra'); assert.deepEqual(t.l, [{ a: 'Mercedes Sosa', y: '1971' }, { a: 'Joan Baez', y: '1974' }], 'sin repetir, sin la propia y con el año más viejo');
  assert.deepEqual(LEE.mbc({ recordings: [{ id: '1', title: 'La camisa negra', score: 100, ...ac('Juanes') }, { id: '2', title: 'La Camisa Negra', score: 90, ...ac('Juanes') }] }).map((x) => x.t), ['La camisa negra']); assert.ok(!/["\\]/.test(decodeURIComponent(PIDE.mbc('a "b" (c) \\')).replace(/recording:"[^"]*"/, ''))); for (const [, u] of SONIDOS) assert.match(conQ(u, 'Año nuevo'), /^https:\/\/\S+$/);
});
await prueba('letras: la lengua se reconoce y el coro se traduce una vez', async () => {
  const { lenguaL, versosL, conPalabras, fichaL } = await import('../web/js/enlengua.js'); const t = { es: 'Yo no sé qué me pasa cuando te vas y la noche se queda sola', en: 'I do not know what you are doing with my heart and the night', pt: 'Eu não sei o que você faz com meu coração quando a noite cai', fr: 'Je ne sais pas ce que tu fais avec mon coeur dans la nuit', it: 'Non so che cosa fai con il mio cuore quando la notte è più scura', de: 'Ich weiß nicht was du mit mir machst und die Nacht ist so lang' };
  for (const [l, x] of Object.entries(t)) assert.equal(lenguaL(x), l); assert.equal(lenguaL('la la la'), ''); assert.equal(lenguaL('夜 空 星 月 夢 花 風 雨 雪 海'), ''); assert.deepEqual(versosL([{ x: 'a' }, { x: '' }, { x: 'a ' }, { x: '♪' }]), ['a']);
  assert.match(conPalabras('Rock & <b>roll'), /^<button[^>]*>Rock<\/button> &amp; &lt;<button/); assert.deepEqual(fichaL('== Inglés ==\n=== Sustantivo ===\n1\nRío.\n== Español ==\n=== Verbo ===\n1\nOtra cosa.', 'en').l.map((x) => x.d), ['Río.']);
});
await prueba('cantar lo tuyo: la letra cabe sin correr, el coro cambia de parte y la voz queda sola', async () => {
  const C = await import('../web/js/cantalo.js'); const e = C.estrofasC('uno dos tres\ncuatro cinco\n\n[Coro]\nay amor\n\nVerso 2:\nseis siete\n\nay amor'); assert.deepEqual(e.map((x) => [x.c, x.l.length]), [[false, 2], [true, 1], [false, 1], [true, 1]]);
  const { lineas, partes } = C.repartirC(e, 2.5); assert.equal(lineas[0].c, 4, 'entra después de cuatro compases'); for (let i = 1; i < lineas.length; i++) assert.ok(lineas[i].c >= lineas[i - 1].c); assert.deepEqual(partes.map((x) => x.p), ['A', 'A', 'B', 'A', 'B', 'A']); const n = partes.slice(0, -1).reduce((a, x) => a + x.n * 4, 0); assert.ok(lineas.at(-1).c <= n);
  assert.equal(C.compasesC(['una'], 2.5), 1); assert.ok(C.compasesC(['otorrinolaringólogo desafortunadamente internacionalizado'], 1.7) >= 2); const t = C.temaC('cumbia', partes); assert.ok(t.orden[0].con.includes('mel') && !t.orden[1].con.includes('mel')); assert.deepEqual(C.temaC('', partes, 96).orden[0].con, ['bat']);
  const o = await C.deLibroC(deflateRawSync(Buffer.from(JSON.stringify({ t: 'Ñandú', x: 'á\né' }))).toString('base64url')); assert.deepEqual(o, { t: 'Ñandú', x: 'á\né' });
});
await prueba('nombres para otra app: comas, comillas y fórmulas no dañan nada', async () => {
  const { escribirNombres } = await import('../web/js/nombres.js'); const l = [{ ti: 'Uno, "dos"', ar: 'A & B', al: '', n: 3 }, { ti: '=SUMA(A1)', ar: '', n: 0 }, { ti: '' }]; assert.equal(escribirNombres(l, 'csv'), '\ufeffTitle,Artist,Album,Plays\r\n"Uno, ""dos""",A & B,,3\r\n\'=SUMA(A1),,,0\r\n'); assert.equal(escribirNombres(l, 'txt'), 'A & B - Uno, "dos"\n=SUMA(A1)\n'); assert.match(escribirNombres(l, 'xspf'), /<creator>A &amp; B<\/creator>/); assert.equal(JSON.parse(escribirNombres(l, 'json')).length, 2);
});
await prueba('artistas por país: cada país de la lista tiene su archivo y se lee', async () => {
  const { PAISES_P, leerPais } = await import('../web/js/tierra.js'); assert.ok(PAISES_P.length > 20 && PAISES_P.includes('CO')); for (const c of PAISES_P) { const [a, b] = leerPais(readFileSync(new URL(`../web/artistas/${c}.txt`, import.meta.url), 'utf8')); assert.ok(a.length + b.length > 2, c); assert.ok([...a, ...b].every((x) => x.n && !/[|~]/.test(x.n)), c); }
});
await prueba('acordes: se oyen los que son, y cada postura suena con sus tres notas', async () => {
  const T = await import('../web/js/taller.js'); const A = await import('../web/js/acordes.js'); const G = await import('../web/js/golpe.js'); const t = T.temaNuevo('x', 'cumbia', 'n', 1); const hz = 22050; const seg = T.pasoSeg(t); const x = new Float32Array(Math.ceil(130 * seg * hz) + hz); const mem = new Map();
  for (let i = 0; i < 128; i++) for (const y of T.sucesos(t, i < 64 ? 'A' : 'B', i % 64)) { const c = y.que || `${y.via}${y.m}${y.s}`; if (!mem.has(c)) mem.set(c, y.que ? T.golpeTambor(y.que) : T.notaDe(t.timbres[y.via], y.m, y.s)); const w = mem.get(c); const a = Math.round((i * seg + y.tarde) * hz); for (let j = 0; j * 2 < w.length && a + j < x.length; j++) x[a + j] += w[j * 2] * y.v * 0.5; }
  const q = A.acordesDe(x, hz, G.rejillaDe(x, hz)); let b = 0; let n = 0; for (let s = 0.5; s < 128 * seg - 0.5; s += 0.25) { const c = Math.floor(s / seg / 16); const ac = T.tipoAcorde(t, t.partes[c > 3 ? 'B' : 'A'].ac[c & 3]); n++; if (q.l.find((z) => z.t <= s && z.f > s)?.a === ac.raiz + (ac.tipo ? 12 : 0)) b++; } assert.ok(b / n > 0.85, `aciertos ${b} de ${n}`); assert.deepEqual(A.tonoDeAcordes(q.l), { i: 9, menor: true });
  for (const c of Object.keys(A.INSTRUMENTOS_A)) for (let a = 0; a < 24; a++) assert.deepEqual([...new Set(A.sonDe(a, c).map((m) => m % 12))].sort(), [...new Set(A.notasAcorde(a))].sort(), `${c} ${a}`); assert.deepEqual(A.posturaDe(0, 'ukelele').f, [0, 0, 0, 3]); assert.equal(A.cejillaPara([{ t: 0, f: 4, a: 1 }, { t: 4, f: 8, a: 8 }], 'guitarra').n, 1); assert.deepEqual(A.tonoDeAcordes([0, 7, 21, 5, 0].map((a, i) => ({ t: i, f: i + 1, a }))), { i: 0, menor: false });
});
await prueba('partitura: las figuras suman el compás, las alteraciones van con el tono y el archivo queda bien', async () => {
  const P = await import('../web/js/pentagrama.js'); const { aMusicXml } = await import('../web/js/musicxml.js'); for (let i = 0; i < 16; i++) for (let d = 1; d <= 16 - i; d++) { const f = P.figurasDe(i, d); assert.equal(f.reduce((a, x) => a + x[1], 0), d); assert.ok(f.every((x) => [1, 2, 3, 4, 6, 8, 12, 16].includes(x[1]))); }
  assert.equal(P.armaduraDe({ i: 9, menor: true }), 0); assert.equal(P.armaduraDe({ i: 5, menor: false }), -1); assert.deepEqual(P.escribirNota(60, null), { l: 0, a: 0, p: 0 }); assert.deepEqual(P.escribirNota(61, { i: 2, menor: true }), { l: 0, a: 1, p: 0 }); assert.deepEqual(P.escribirNota(70, { i: 5, menor: false }), { l: 6, a: -1, p: 6 }); assert.equal(P.escribirNota(59, null).p, -1); assert.equal(P.escribirNota(71, { i: 1, menor: false }).p >= 6, true);
  const c = P.enCompasesP([{ i: 0, d: 4, m: 60 }, { i: 14, d: 4, m: 64 }], 2, [{ i: 0, x: 'Do & <' }]); assert.deepEqual(c[1].no, [{ i: 0, d: 2, m: 64, viene: true, sigue: false }]); assert.ok(!/NaN|undefined/.test(P.renglonP(c, { ancho: 400, nombres: true }))); const x = aMusicXml(c, { titulo: 'A & B', bpm: 90 }); assert.ok(!/undefined|NaN/.test(x)); for (const m of x.match(/<measure.*?<\/measure>/g)) assert.equal([...m.matchAll(/<duration>(\d+)/g)].reduce((a, y) => a + +y[1], 0), 16); assert.match(x, /A &amp; B/); assert.match(x, /<tie type="start"\/>/);
  const mel = Float32Array.from({ length: 400 }, (_, i) => (i < 100 ? 60.2 : i < 200 ? 64 : i < 300 ? 0 : 79)); assert.deepEqual(P.enNotasP(mel, 40, (q) => q * 0.5, 32).map((n) => [n.i, n.d, n.m]), [[0, 16, 60], [16, 16, 64], [48, 16, 67]]);
});
await prueba('escuela: se califica sin importar la octava, y se pregunta más lo que menos se sabe', async () => {
  const E = await import('../web/js/escuela.js'); const o = E.ejercicioVoz('escala', 60); const canta = (f) => o.flatMap((x) => Array.from({ length: 10 }, (_, i) => [x.t + 0.13 + (i * (x.s - 0.13)) / 10, f(x.m)])); assert.equal(E.calificarE(o, canta((m) => m - 12)).q, 1); const baja = E.calificarE(o, canta((m) => m - 1.2)); assert.equal(baja.q, 0); assert.ok(baja.l[0].d < -1); assert.equal(E.calificarE(E.ejercicioVoz('sirena', 55), []).q, 0); for (let k = 0; k < 60; k++) assert.ok(E.ejercicioVoz('cuatro', 60).every((x) => x.m >= 60 && x.m <= 69));
  assert.ok(E.FAROS_E.slice(0, 3).includes(E.escogerNotaE({}, () => 0.99))); const n = { 60: 5, 67: 5, 72: 0 }; let v = 0; for (let i = 0; i < 300; i++) if (E.escogerNotaE(n) === 72) v++; assert.ok(v > 150); assert.equal(E.escogerNotaE({ 60: 3, 67: 3, 72: 3 }, () => 0.999), 64);
  assert.equal(E.puedeCon((1 << 2) | (1 << 9), [0, 7]), 2); assert.equal(E.puedeCon(1 << 1, [16]), -1); assert.deepEqual(E.cuerdaCerca(44.8, [40, 45, 50]), { i: 1, c: -20 });
});
await prueba('estudio: un tarareo se vuelve melodía y un pedido con palabras se entiende', async () => {
  const { deTarareo } = await import('../web/js/grabadora.js'); const T = await import('../web/js/taller.js'); const t = T.temaNuevo('x', 'cumbia', 'n', 1); const paso = T.pasoSeg(t); const quiere = [0, 2, 4, 5, 4, 2]; const tonos = quiere.flatMap((f) => Array(Math.round((paso * 4) / 0.02)).fill(T.alturaMel(t, f) - 7.1)); const mel = deTarareo([0, 0, ...tonos, 0], 0.02, t); const f = mel.slice(0, 32).filter((v) => v >= 0); assert.equal(f.length, 6); for (let i = 1; i < 6; i++) assert.equal(Math.sign(f[i] - f[i - 1]), Math.sign(quiere[i] - quiere[i - 1])); assert.equal(deTarareo([0, 0, 0], 0.02, t), null);
  const p = T.pideTema('una salsa triste y lenta en la menor', 'a', 3); assert.deepEqual([p.ritmo, p.modo, p.tono, p.bpm < 80], ['salsa', 'menor', 9, true]); const r = T.pideTema('trap a 150 bpm en re mayor', 'a', 3); assert.deepEqual([r.ritmo, r.bpm, r.tono, r.modo], ['trap', 150, 2, 'mayor']); assert.ok(T.temaSano(T.pideTema('algo raro', 'a', 9)));
});
await prueba('otro barrio: nada repetido, nadie manda en la calle, el muy famoso baja y lo rechazado no vuelve', async () => {
  const B = await import('../web/js/barrio.js'); const { azarDe } = await import('../web/js/cultura.js'); const l = (p, n, de) => ({ de: { ka: de, n: de }, l: Array.from({ length: n }, (_, i) => [`${p}${i}`, `${p}${i}`, 100 - i]) }); const cerca = B.sumarB([l('a', 40, 'uno'), l('b', 40, 'dos')]); const lejos = B.sumarB([l('c', 30, 'a9')]).map((x) => ({ ...x, por: 'a9' }));
  const dos = B.sumarB([{ de: { ka: 'x', n: 'X' }, l: [['Eco', 'e', 90], ['Solo', 's', 95]] }, { de: { ka: 'y', n: 'Y' }, l: [['Eco', 'e', 90]] }]); assert.equal(dos[0].ka, 'eco'); assert.deepEqual(dos[0].de, ['X', 'Y']); assert.equal(B.sumarB([{ de: { ka: 'x', n: 'X' }, l: [['Famoso', 'f', 100], ['Raro', 'r', 60]] }], (k) => (k === 'famoso' ? 3 : 5000))[0].ka, 'raro');
  const vistos = {}; const todas = new Set(); for (let i = 0; i < 9; i++) { const r = B.calleB({ cerca, lejos, vistos, mios: new Set(['a1']), d: i % 3, az: azarDe(`s${i}`) }); assert.equal(r.casas.length, 7); for (const c of r.casas) { assert.ok(!todas.has(c.ka) && c.ka !== 'a1'); todas.add(c.ka); vistos[c.ka] = [Date.now(), 0]; } assert.ok(r.reserva.every((x) => !r.casas.some((y) => y.ka === x.ka))); }
  const q = (d) => B.calleB({ cerca, lejos, d, az: azarDe('z') }).casas.map((c) => c.q); assert.deepEqual(q(0).filter((x) => x === 2), []); assert.equal(q(2).filter((x) => x === 2).length, 4); const r = B.calleB({ cerca, d: 0, az: azarDe('k') }).casas; assert.ok(r.some((c) => c.de[0] === 'uno') && r.some((c) => c.de[0] === 'dos'));
  const D = 864e5; const t = Date.now(); assert.equal(B.segundaB({ a: [t, 0], b: [t, -1], c: [t, 0] }, [{ ka: 'a', n: 1, ultima: t - 9 * D }, { ka: 'b', n: 1, ultima: t - 30 * D }, { ka: 'c', n: 1, ultima: t - 2 * D }], t).ka, 'a'); assert.equal(B.gemelaB('café tacvba'.normalize('NFD').replace(/\p{M}/gu, '')), B.gemelaB('cafe tacuba'));
  const it = (n, a) => ({ trackName: n, artistName: a, releaseDate: '1995-01-01', artworkUrl100: 'https://x/100x100bb.jpg' }); assert.equal(B.temaB([it('Otra', 'Banda Ajena'), it('Tema (En Vivo)', 'La Ley'), it('El Duelo', 'La Ley')], 'la ley', () => 0).ti, 'El Duelo'); assert.equal(B.temaB([], 'x', () => 0), null);
  assert.equal(B.casaB('juanes'), B.casaB('juanes')); assert.notEqual(B.casaB('juanes'), B.casaB('shakira')); for (let i = 0; i < 200; i++) assert.ok(!/NaN|undefined/.test(B.casaB(`n${i}`)));
});
await prueba('Infinite Tree: el mismo motor en las dos apps', () => { for (const f of ['arbol', 'raices']) { const t = readFileSync(new URL(`../web/js/${f}.js`, import.meta.url), 'utf8'); assert.ok(!/from '\.\/(?!base|arbol)/.test(t), `${f}.js solo puede depender de base.js y arbol.js`); } });
await prueba('idiomas: nada sin traducir, nada dañado y el código se vuelve a armar igual', () => {
  const { faltan, malos, sobran } = revisar(); for (const i of IDIOMAS) assert.deepEqual(faltan[i], [], `${i}: textos sin traducir`); assert.deepEqual(malos, []); assert.deepEqual(sobran, [], 'traducciones que ya nadie usa');
  const d = new URL('../web/js/', import.meta.url); for (const f of readdirSync(d)) assert.ok(igual(readFileSync(new URL(f, d), 'utf8')), f);
});

await prueba('baúl: el cuándo se entiende, cada recuerdo tiene su objeto y nada se pierde en la copia', async () => {
  const { anioBa, justoBa, formaBa, limpioBa, decadasBa, deHoyBa, textoBa } = await import('../web/js/baul.js'); const y = (x, n = 1990) => anioBa(x, n, 2026);
  assert.deepEqual(['diciembre de 2009', '2009', 'a los 15', 'hace 10 años', 'los 90', 'en los años 80', 'at 15', 'il y a 5 ans', '20 years ago', 'the 90s', 'mit 12', 'un domingo', '', '3024', 'cuando tenía 8 años', 'los 15'].map((x) => y(x)), [2009, 2009, 2005, 2016, 1990, 1980, 2005, 2021, 2006, 1990, 2002, 0, 0, 0, 1998, 0]); assert.equal(y('a los 15', 0), 0); assert.equal(y('a los 80'), 0);
  assert.deepEqual([{ a: 1990, cu: 'los 90' }, { a: 1990 }, { a: 1990, cu: 'mayo de 1990' }, { a: 1994, cu: 'x' }, {}].map(justoBa), [false, true, true, true, false]);
  assert.deepEqual([{ f: 1, v: 3 }, { v: 3 }, { co: 'Ana', lu: 'x' }, { lu: 'x' }, {}].map(formaBa), ['foto', 'casete', 'carta', 'postal', 'boleta']); assert.equal(limpioBa({ t: 1, x: ' ' }), null); assert.equal(limpioBa({ x: 'a' }), null); assert.deepEqual(limpioBa({ t: 1, x: ' a ', lu: 5, a: 2000, v: 9999, z: 1 }), { t: 1, x: 'a', a: 2000, v: 180 });
  const l = [{ t: 1, k: 'a|b', x: 'uno' }, { t: 2, k: 'c|d', x: 'dos', a: 1999, co: 'Ana' }, { t: 3, k: 'e|f', x: 'tres', a: 1991, q: 1 }]; assert.deepEqual(decadasBa(l).map(([d, n]) => [d, n.map((z) => z.t)]), [[1990, [3, 2]], [0, [1]]]); for (let d = 0; d < 40; d++) assert.ok(!deHoyBa(l, d).q); assert.equal(deHoyBa([l[2]], 1), null); assert.deepEqual(textoBa(l.slice(1, 2), () => ({ ti: 'La Piragua', ar: 'X' })), [['Años 1990', ['«La Piragua», X. 1999, con Ana', 'dos']]]);
  const { aplanar, desplegar } = await import('../web/js/nube.js'); const notas = { 'a|b': [{ t: 5, x: 'hola', cu: 'a los 15', a: 2005, co: 'Ana' }, { t: 6, x: 'sola' }] }; const p = aplanar({ notas, listas: [] }); assert.equal(p['n:5:a|b'], 'hola'); assert.ok(!('e:6:a|b' in p)); assert.deepEqual(desplegar(Object.fromEntries(Object.entries(p).map(([k, v]) => [k, [1, v]]))).notas, notas);
});
console.log(`${n} pruebas bien${process.exitCode ? ', con fallas' : ''}`);
