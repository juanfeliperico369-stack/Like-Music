// Arranque, rutas y acciones.
import { $, $$, ES_ANDROID, ES_TV, IDIOMA, enLista, esc, veces, num, plural, reloj, espera, sinMover, WEB } from './base.js';
import { S, AJUSTES_BASE, cargarEstado, guardarAjustes, vetar, guardarAnalisis, invalidar, datos, todasLasObras, pistasDe, obraDePista, agregarEscuchas, votosAlDia } from './estado.js';
import { db } from './almacen.js';
import { analizar, describir, llave, olvidarAnalisis } from './identidad.js';
import { PERIODOS, porEscuchas } from './metricas.js';
import { identificar, buscarEnCatalogo, wikiAlDia } from './catalogo.js';
import { leerEtiquetas } from './etiquetas.js';
import { enZip, VIDEOS_LEIDOS, escribirM3u, leerHistorial, listaAjena } from './importar.js';
import { accionesMano, escogerVarias, hojaListas, iniciarMano, ordenando, sacarDe, soltarMano } from './mano.js';
import { R, actual, agachar, alCambiar, tocar, alternar, avanzar, buscar, irA, oirEmisora, ponerDespues, cambiarRepetir, cambiarAzar, dormirEn, crearReloj, ritmoAhora, agregarPistas, quitarDeCola, subirEnCola, vaciarCola, refrescarSonido } from './reproductor.js';
import { entrarInmersion, salirInmersion, mostrarMandos, alternarMandos } from './inmersion.js';
import { montarLargas, moverLargas, irAFila } from './larga.js';
import { SERVICIOS, puedeAqui, conectarNativo, drenarNativo, OYENTES, enFoco, posFoco, buscarFoco, alternarFoco, avanzarFoco, sumarRadio } from './puentes.js';
import { tarjeta, portada, icono, tonoDe, mineralDe } from './arte.js';
import { ESTETICAS, esteticaDe } from './esteticas.js';
import { vEstetica, vPrivacidad, vPresenta, JUNTAR, LLAVE_IDIOMA } from './acogida.js';
import { APORTA, vCortada, vInicio, vBiblioteca, vResultados, vMetricas, vPuentes, vCancion, vArtista, vGrupo, grupoBib, vTodas, vSonando, suelta, vMini, vMasCancion, vSigue, otraDeHoy, gruposBib, listaVisible, listasOrdenadas, ordenarG, ruta } from './vistas.js';
import { compartirTextoJ, accionesJam, alJam, avisoJam, buscarJam, cambioJam, esVisita, formasJam, iniciarJam, pasoJam, vJam } from './juntos.js';
import { accionesCorrido, cambioCorrido, iniciarCorrido, moverCorrido, pasoCorrido, vCorrido } from './corrido.js';
import { vCorte, vCalendario, vDia, vMezcla, datosCorte, nombrePeriodo } from './relatos.js';
import { vSonido, moverAjena, moverSala, soltarSala, conectarComparar, llegoSalida, accionesSala, moverOido, cerrarOido } from './sala.js';
import { mandarNativo } from './sonido.js';
import { vDinamico, mandarFamilias, moverDinamico, refrescarRetrato, soltarDinamico } from './dinamico.js';
import { accionesDespertar, iniciarDespertar, llegoAlarma, vDespertar } from './despertar.js';
import { ponerNombres, reconocerBiblioteca, corregirPistas } from './reconocer.js';
import { accionesKaraoke, entrarKaraoke, iniciarKaraoke, moverCabina, moverToma, salirKaraoke, soltarTonoToma, vKaraoke, SALTO_K, melodiaDe, tonoEn } from './karaoke.js';
import { enCuadros } from './tarareo.js';
import { alturaMel, pasoSeg } from './taller.js';
import { alistarBase, laBase } from './trivia.js';
import { fichaDe } from './cultura.js';
import { accionesAntena, escribirAntena, iniciarAntena, oirAntena, seguirAntenaWeb } from './antena.js';
import { vRadio, vEmisora, vEmisoras, vHaSonado, montarGlobo, montarRadio, otraEmisora, accionesRadio, agregarEmisora, buscarRadio, filtrarEmisoras, hallarRadio } from './radio.js';
import { moverTema, recorteDe, vTemas } from './temas.js';
import { hayToca, vToca, armarToca } from './toca.js';
import { accionesPrestada, cambioPrestada, formaPegada, iniciarPrestada, prestado, vDeApp, vPrestada } from './prestada.js';
import { abrirAqui, acomodarAqui, ponerArtista, ponerMezcla, accionesAqui, dichoNave, formaAqui, iniciarAqui, vNavegador } from './aqui.js';
import { dibujoCuadros } from './cuadros.js';
import { vMapa, accionesMapa, centrarMapa } from './mapa.js';
import { accionesGenero, gruposGenero, listasGenero, nombreGenero, tarjetasGenero, vGenero, vGeneros } from './generos.js';
import { vAmigos, formasAmigos, accionesAmigos } from './amigos.js';
import { vLetra, conectarLetra, seguirLetra, cargarLetras, ponerLetra, sumarLetras, textoLetra, pistaLetra, ACCIONES_LETRA, corrimiento, tocarLinea } from './letra.js';
import { mezcla, MEZCLAS, ROCAS } from './historia.js';
import { ACTOS, actoDe, claveDe } from './actos.js';
import { pulsoDe, ponerVivo, vivoAhora } from './pulso.js';
import { limpiarVivo, ponerLuego, vivoVa } from './vivo.js';
import { AHORRO, tocaAhorrar, hayLente } from './lente.js';
import { ESCENAS, abrirEscena, cartelEscena, cerrarEscena, escenaActiva, fotoEscena } from './escenas.js';
import { iniciarVoz, accionesVoz, ordenEscrita, hablarle, llegoVoz, terminoVoz, cerrarVoz, decirVoz, sinSobras } from './voz.js';
import { manerasFuera, ponerManera, sinAfan, ponerAcceso, aplicarAcceso, rige } from './acceso.js';
import { APARATO, moverTacto } from './tacto.js';
import { vAcceso, vSentir, vFacil, entrarSentir, salirSentir, cambioAcceso, moverLetraAcceso, accesoCargado, tablaAtajos } from './accesible.js';
import { HACE_Y, iniciarFicha, vPerfilY } from './ficha.js';
import { recibirRegreso, iniciarCuenta, cuentaActiva, desconectar, copiaDePaquete, vCuenta, avisoCuenta, resumenCuenta, ACCIONES_CUENTA } from './cuenta.js';
import { iniciarSalida, salirA, faltaOido } from './salida.js';
import { ponerEjemplo, quitarEjemplo } from './ejemplo.js';
import { vGaleria, vActos, vEscena, mandoEscena, tarjetaActo, pintarGaleria, cartelObra, hoyClave, vMuseo, cartelMuseo, salasDe, vVersus, caraDe } from './galeria.js';
import { vTrivia, accionesTrivia, tarjetaReto, fichaCultura, salirRonda, rondaVieja, unirTrivia, renovarBase } from './trivia.js';
import { vDeseos, vResumenes, accionesDeseos } from './deseos.js';
import { vOido, accionesOido, callarOido, buscarFrase, fraseEn, olvidarRastro } from './oido.js';
import { vEspejo, accionesEspejo, ponerNacio } from './espejo.js';
import { deseoValido, resumenValido } from './nube.js';
import { vBuscar, accionesBuscar, buscarEnTodo, anotarBusqueda, olvidarBusquedas, cancionesHalladas, hallarMias, cuadre } from './buscador.js';
import { accionesCinta, moverCinta, pasarArchivo } from './cinta.js';
import { NITIDEZ } from './lente.js';
import { CON_ALCANCE, accionesAlcance, buscarAlcance, iniciarAlcance } from './alcance.js';
import { accionesFila, alAcabar, anotarOida, buscarFila, cambioFila, encolar, gastarFila, mandarReserva, iniciarFila, refrescarFila, relevoExterno, vFila } from './fila.js';
import { vMando, refrescarMando, accionesMando, vMiniExterna } from './mando.js';
import { loDelVideo, accionesVideo, anotarVideos, cerrarVideo, iniciarVideo, pintarVideo, videoPedido } from './video.js';
import { accionesATiempo } from './atiempo.js';
import { encenderCarretera } from './carretera.js';
import { accionesCarro, avisoCarro, enRuta, iniciarCarro, mandarCarro, salirCarro, vCarro } from './carro.js';
import { accionesTele, botonMedio, enfocarPrimero, esperarLetra, iniciarTele, letrasListas, llegoCancion, llegoPuerta, refrescarFiesta, refrescarTele, vFiesta, vLlevar, vTele } from './tele.js';
import { partesDe } from './viaje.js';
import { sabida } from './partitura.js';
import { aprendiz, otraToma, perfilDe, tomaDe } from './director.js';
import { crearVelo } from './velo.js';
import { abrirObertura } from './obertura.js';
import { PIEZAS_MARCA, TINTAS_MARCA, marcaChica } from './marca.js';
import { accionesLeer, empezarLeer, iniciarLeer, pidioLibro, seFueLibro, vLeer, vLibroAsi, volverAlLibro } from './leer.js';
import { abrirHermana, alDiaWeb, contarH, iniciarHermana } from './hermana.js';
import { cambioAtril, entrarAtril, iniciarAtril, salirAtril, vAtril } from './atril.js';
import { alAbrirEscuela, iniciarEscuela, salirEscuela, vEscuela } from './escuela.js';
import { iniciarGrabadora, moverG, nombrarG, salirGrabadora, vGrabadora } from './grabadora.js';
import { buscarC, escribirC, iniciarCantar, vCantar } from './cantalo.js';
import { alAbrirTierra, cambioTierra, iniciarTierra, vTierra } from './tierra.js';
import { FORMAS_N, escribirNombres, vNombres } from './nombres.js';
import { iniciarEnLengua } from './enlengua.js';
import { HACE_R, alAbrirR, iniciarRaices, vArbol, vObraR } from './raices.js';
import { accionesEmocion, iniciarEmocion, porqueS, sentirAhora, vPuente, vSiente } from './emocion.js';
import { SENTIRES, sentidoDe } from './sentimiento.js';
import { accionesCine, empezarCine, enCine, escenaCine, generoCine, salirCine, vCine, vestirCine } from './cine.js';
import { accionesRetos, contarReto, iniciarRetos } from './tarima.js';
import { accionesDj, entrarDj, iniciarDj, moverDj, salirDj, soltarDj, vDj } from './dj.js';
import { accionesEstudio, entrarEstudio, guardarTema, hojaAudio, iniciarEstudio, moverEstudio, nombrarTema, pedirTema, salirEstudio, soltarEstudio, temasMios, vEstudio } from './estudio.js';
import { ponerFusion } from './fusion.js';
import { buscarBaul, callarBa, colgarBa, guardarBaul, iniciarBaul, limpioBa, mediosBaul, sentarseBa, tarjetaBaul, traerMediosBa, vBaul } from './baul.js';
import { accionesBarrio, alAbrirBarrio, frescasB, iniciarBarrio, tarjetaBarrio, unirBarrio, vBarrio } from './barrio.js';
import { accionesLocutor, ajusteLocutor, anunciarPrograma, cambioLocutor, esLocalPrograma, iniciarLocutor, pasoLocutor, prenderLocutor, presentarYa, miPrograma, tarjetaPrograma, vLocutor } from './locutor.js';
import { accionesGuia, cambioGuia, iniciarGuia, preguntarMr, seguirGuia, tarjetaGuia, vGuia } from './guia.js';
import { accionesCalma, accionesColores, entrarCalma, iniciarCalma, salirCalma, salirColores, vCalma, vColores } from './calma.js';
import { accionesJuegos, dejarJuego, enJuego, escenaConJuego, seccionElenco, sinEscena, vJuegos } from './juegos.js';
import { MUSICOS, REPARTO, presentarCompania, quienSale } from './compania.js';
import { moverAmbiente } from './ambiente.js';
import { accionesBola, iniciarBola, ponerBola, preguntarBola } from './bola.js';
import { PESTANAS, caminoDe, caminoSano, cimaDe, irEn, atrasEn, sinEncima } from './camino.js';
import { abrirDuelo, cerrarDuelo, dueloActivo, posDuelo, alternarDuelo, irDuelo, pasarA } from './versus.js';

const vista = $('#vista'); let pestana = 'metricas'; let rutaActual = ''; const alturas = new Map();
/** El lugar de cada pantalla. La biblioteca guarda uno por pestaña: volver a «Artistas» te deja donde ibas en «Artistas». */
const lugarDe = (h) => (h.startsWith('#/biblioteca') ? `${h}|${S.filtroBib}` : h || '#/inicio');
const irAltura = (y) => { scrollTo(0, y); moverLargas(); };
const recordarAltura = () => { alturas.set(lugarDe(rutaActual), scrollY); if (alturas.size > 60) alturas.delete(alturas.keys().next().value); };
/** Si la app se cierra y se abre el mismo día, sigue en la misma pantalla, a la misma altura y con lo que había debajo. */
let cuantasHubo = 0; const LUGAR = 'lm-lugar'; const DURA_LUGAR = 12 * 36e5; const SIN_REGRESO = ['juegos', 'calma', 'video', 'bienvenida', 'escena', 'karaoke', 'versus', 'que-suena', 'trivia', 'cuenta'];
let CAMINO = caminoDe(''); const rotulos = new Map();
function guardarLugar() { if (rutaActual !== location.hash) return; recordarAltura(); try { localStorage.setItem(LUGAR, JSON.stringify({ t: Date.now(), h: location.hash, c: CAMINO, n: [...rotulos].slice(-40), f: S.filtroBib, q: S.busqueda, a: [...alturas].slice(-20) })); } catch { /* sin espacio: abre en Inicio */ } }
const anotarCamino = (nueva) => history[nueva ? 'pushState' : 'replaceState']({ c: CAMINO }, '', cimaDe(CAMINO));
function volverAlLugar() {
  if (location.search) return; let x = null; try { x = JSON.parse(localStorage.getItem(LUGAR)); } catch { /* dañado: se empieza en Inicio */ } if (!x || !(Date.now() - x.t < DURA_LUGAR) || !/^#\//.test(x.h)) x = null;
  if (x) { for (const [k, y] of x.a || []) alturas.set(k, +y || 0); for (const [k, n] of x.n || []) rotulos.set(k, String(n)); S.filtroBib = x.f || 'canciones'; S.busqueda = x.q || ''; }
  if (location.hash) { if (!/^#\//.test(location.hash)) return; const c = caminoSano(history.state?.c); CAMINO = c && cimaDe(c) === location.hash ? c : caminoDe(location.hash); }
  else if (x) { CAMINO = caminoSano(x.c) || caminoDe(x.h); CAMINO = { ...CAMINO, h: { ...CAMINO.h, [CAMINO.t]: sinEncima(CAMINO.h[CAMINO.t], SIN_REGRESO) } }; }
  anotarCamino(false);
}
/** Todo cambio de pantalla pasa por aquí. */
function andarA(h, barra = false) {
  const r = irEn(CAMINO, h, barra); if (r.modo === 'arriba') { if ($('#hoja').open) cerrarHoja(); if (cimaDe(CAMINO) === '#/buscar') $('#busca-todo')?.focus({ preventScroll: true }); return scrollTo({ top: 0, behavior: sinMover() ? 'auto' : 'smooth' }); }
  CAMINO = r.c; anotarCamino(['entra', 'sube', 'pestana'].includes(r.modo)); alNavegar(r.modo, barra);
}
function volver() { if ($('#hoja').open) return cerrarHoja(); if (enJuego()) return dejarJuego(); const r = atrasEn(CAMINO); if (!r) { if (ES_ANDROID) window.LMAndroid.orden('{"o":"salir"}'); return; } CAMINO = r.c; anotarCamino(false); alNavegar(r.modo); }
/** Toques firmes: el segundo toque seguido en lo mismo es del pulso, no de la persona. Donde se toca al ritmo no se mete. */
let toqueP = { n: null, t: -1e4 }; document.addEventListener('click', (e) => { if (!rige('pulso') || !e.detail || ['escena', 'dj', 'estudio', 'karaoke'].includes(document.documentElement.dataset.v)) return; const n = e.target.closest('button,a,summary'); if (n && n === toqueP.n && e.timeStamp - toqueP.t < 600) { e.preventDefault(); e.stopImmediatePropagation(); } toqueP = { n, t: e.timeStamp }; }, true);
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/"]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); andarA(a.getAttribute('href'), !!a.closest('#nav')); });
/** Los botones del navegador, y las acciones que cambian la dirección a mano. */
function alHistorial(e) { const c = caminoSano(e.state?.c); if (c) { CAMINO = c; return alNavegar('vuelve'); } if (!/^(#\/.*)?$/.test(location.hash)) return; const r = irEn(CAMINO, location.hash || '#/inicio'); CAMINO = r.c; anotarCamino(false); alNavegar(r.modo); }
/** Entrar va hacia un lado, volver hacia el otro, y lo que suena sube desde abajo: el movimiento dice dónde estás. */
const PASOS_V = { entra: 'translateX(26px)', vuelve: 'translateX(-26px)', sube: 'translateY(38px)', pestana: 'translateY(8px)', baja: 'none', cambia: 'none' };
// El video de la página se mide otra vez al llegar: medido durante el viaje quedaba corrido.
function moverVista(modo, tipo) { if (!PASOS_V[modo] || sinMover() || ['escena', 'versus', 'karaoke'].includes(tipo)) return; vista.animate([{ opacity: 0, transform: PASOS_V[modo] }, { opacity: 1, transform: 'none' }], { duration: modo === 'sube' ? 240 : 170, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.then(acomodarAqui, () => {}); }
function marcarPestana() { for (const a of $$('#nav a:not(.marca)')) if (a.dataset.r === CAMINO.t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
/** El botón de volver dice a dónde lleva. Cada pantalla se llama como su título. */
function ponerHilo(tipo) {
  const aqui_ = cimaDe(CAMINO).split('?')[0]; const t = PESTANAS.includes(tipo) ? $(`#nav [data-r=${tipo}] span`)?.textContent : tipo === 'sonando' ? 'Lo que suena' : vista.querySelector('h1')?.textContent; if (t) { rotulos.delete(aqui_); rotulos.set(aqui_, t.trim()); if (rotulos.size > 80) rotulos.delete(rotulos.keys().next().value); }
  if (tipo === 'facil') return; const b = vista.querySelector('.cab>[data-a=volver]'); const r = b && atrasEn(CAMINO); if (!r) return; const h = cimaDe(r.c).split('?')[0]; const n = rotulos.get(h) || $(`#nav [data-r="${h.slice(2)}"] span`)?.textContent; if (!n) return;
  b.setAttribute('aria-label', `Volver a ${n}`); if (b.closest('.trivia')) return; b.classList.add('hilo-v'); b.insertAdjacentHTML('beforeend', `<span>${esc(n)}</span>`); if (b.parentElement.querySelector('h1')) b.insertAdjacentHTML('afterend', '<i class="salto-v"></i>');
}

function leerRuta() {
  const [r, extra] = (location.hash.slice(2) || 'inicio').split('?'); const [tipo, ...k] = r.split('/');
  let clave = ''; try { clave = decodeURIComponent(k.join('/')); } catch { /* enlace dañado: se va al inicio */ }
  return { tipo, k: clave, info: extra === 'info' };
}
/** Lo que esta app ya sabe de una obra que se encontró en Infinite Tree. */
function tengoR(x) { if (x.k === 'libro') return `<p class="acciones">${boton('r-libro', 'Abrir Like Book', { ic: 'afuera' })}</p>`; if (x.k !== 'cancion') return ''; const ar = x.a.split(',')[0]; const k = analizar({ ti: x.t, ar }).obra; const mia = pistasDe(k).length || todasLasObras().get(k)?.n; return `<p class="acciones">${mia ? `<a class="btn" href="${ruta('cancion', k)}">${icono('play')}Está en tu música</a>` : ''}${S.ajustes.deseos[k] ? '' : boton('deseo-de', 'Guardar en Por oír', { d: { ti: x.t, ar } })}</p>`; }
const PRINCIPALES = { baul: vBaul, atril: vAtril, escuela: vEscuela, grabadora: vGrabadora, cantar: vCantar, tierra: vTierra, leer: vLeer, sono: vHaSonado, siente: (k) => vSiente(k, vLibroAsi), juegos: vJuegos, calma: vCalma, colores: vColores, carro: vCarro, jam: vJam, auto: vCorrido, locutor: vLocutor, dj: vDj, estudio: vEstudio, 'mr-music': vGuia, accesible: vAcceso, sentir: vSentir, facil: vFacil, deseos: vDeseos, resumenes: vResumenes, espejo: vEspejo, 'que-suena': vOido, tele: vLlevar, fiesta: vFiesta, inicio: () => ES_TV ? vTele() : avisoJam() + avisoCarro() + vCortada() + vInicio(tarjetaActo(), tarjetaReto(), tarjetaGuia() + avisoCuenta(), tarjetaPrograma() + tarjetaBaul() + tarjetaBarrio() + (S.escuchas.length > 40 ? '' : vToca())), buscar: vBuscar, galeria: vGaleria, actos: vActos, museo: vMuseo, biblioteca: vBiblioteca, metricas: vMetricas, todas: vTodas, puentes: () => vPuentes(resumenCuenta()), app: vDeApp, sonando: () => { const f = prestado(); return f ? vPrestada(f) : vSonando(vEmisora, vFila); }, sonido: () => vSonido(vDinamico()), despertar: vDespertar, karaoke: vKaraoke, radio: vRadio, emisoras: vEmisoras, mando: () => avisoJam() + vMando(), mapa: vMapa, navegador: vNavegador, generos: vGeneros, genero: vGenero, barrio: vBarrio, amigos: vAmigos, letra: vLetra, corte: vCorte, calendario: vCalendario, estetica: () => vEstetica() + seccionElenco(), temas: () => vTemas(arteObra), privacidad: vPrivacidad, bienvenida: () => vPresenta(), trivia: vTrivia, arbol: (k) => (k === '-/obra' ? vObraR() : vArbol(k === '-' ? '' : k)), cuenta: vCuenta, perfil: () => `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}</header>${vPerfilY(S.ajustes.yo)}` };
/** El acto del día se escoge una vez y no cambia aunque sigas escuchando. */
function escogerActo() {
  const dia = hoyClave(); if (S.ajustes.acto?.dia === dia && todasLasObras().has(S.ajustes.acto.k)) return;
  const x = actoDe(dia, todasLasObras()); const nuevo = x && { dia, id: x.a.id, k: x.o.k }; if (!nuevo && !S.ajustes.acto) return; S.ajustes.acto = nuevo; guardarAjustes().catch(() => {});
}
/** Dónde va la canción, cuadro a cuadro, venga de donde venga. */
/** ms es lo que se está oyendo de verdad; crudo, la posición del archivo. Se mira un poco adelante porque la pantalla tarda dos cuadros en mostrar. */
const PANTALLA = 34;
function lectorDe(f) { const fino = crearReloj(); return () => { const y = f.tipo === 'local' ? null : enFoco(); const suena = y ? !!y.suena : f.tipo === 'local' && R.sonando; const crudo = fino(posFoco(), performance.now(), suena, f.tipo === 'local' ? ritmoAhora() : S.externa?.vel > 0 ? S.externa.vel : 1); return { crudo, ms: Math.max(0, crudo + corrimiento() + (suena ? PANTALLA : 0)), dur: f.tipo === 'local' ? R.dur : y?.dur || f.dur, suena }; }; }
const alumno = aprendiz(); const guardarAprendida = () => { const l = alumno.listo(); if (!l) return; const llave_ = `oida:${l.k}`; delete l.k; db.guardar('varios', l, llave_).catch(() => {}); };
/** Mientras suena una, se estudia la que sigue: al cambiar, la escena nueva arranca ya aprendida. */
let relojEstudio = 0; function estudiarSiguiente() { clearTimeout(relojEstudio); relojEstudio = setTimeout(() => { const p = R.cola[R.i + 1]; if (p && !p.url && !document.hidden) pulsoDe(p); }, 3500); }
/** Lo que comparten las escenas y el cine al abrir. */
/** Lo que siente la canción, puesto en la escena: tiñe la luz, llena el aire y lleva un hilo de principio a fin. */
const sentirEn = (f, k, x, partes) => sentirAhora(k, x, partes, f.p?.ti || '', f.p?.ar || ''); const estudiarSentir = (f, k, pulso) => { if (!pulso) return; const l = partesDe(pulso); sentirEn(f, k, perfilDe(pulso, l), l); };
function mundoDe(f, k, foto, conVelo) { const golpe = f.tipo !== 'local' ? (() => { let v = 0; return (t) => { const si = t.g > v * 1.35 + 0.12; v += (t.g - v) * 0.08; return si; }; })() : null; const sentir = (x, l) => sentirEn(f, k, x, l); return { k0: k, sentir, velo: conVelo ? crearVelo({ k, sentir, quieto: sinMover(), alHilo: (s, n) => { const x = sentidoDe(k); if (n === 1 && x) avisar(`${SENTIRES[s].n}. ${porqueS(x)[0]?.replace(/<[^>]+>/g, '') || SENTIRES[s].d}`); } }) : null, genero: generoCine(k), toma: tomaDe(k), desde: foto, radio: f.tipo === 'radio', charla: () => (R.radio?.ti ? 0 : undefined), alVibrar: (v, x) => vestirCine(k, x), paso: golpe && ((t) => { if (t.b && t.suena) alumno.anotar(k, t.ms, t.dur, t, golpe(t)); }) }; }
/** El cine: la misma canción sigue en pantalla aunque cambie la cola; con otra canción empieza otra función. */
async function pintarCine() {
  NITIDEZ.maxima = !!S.ajustes.nitida;
  const f = enFoco(); const k = f?.k; const viva = escenaActiva(); document.documentElement.dataset.v = 'escena'; if (f && enCine() && viva?.k === k && viva.lienzo.isConnected) { const b = $('#mando-escena'); const foco = document.activeElement === b; b.outerHTML = mandoEscena(); if (foco) $('#mando-escena').focus(); return pintarMini(); }
  const foto = fotoEscena(); const callados = $('.tablas.cine')?.classList.contains('sola'); guardarAprendida(); cerrarEscena(); salirCine(); if (!f) { vista.innerHTML = '<section class="vacio"><cara-de quien="alma"></cara-de><h1>La sala está lista</h1><p>Pon una canción, aquí o en otra app, y vuelve: empieza sola.</p><a class="btn" href="#/biblioteca">Ir a la biblioteca</a></section>'; pintarMini(); return salirInmersion(); }
  const { ti, ar } = f.tipo === 'local' ? nombres(k) : f.p; vista.innerHTML = `<div class="tablas cine" data-escena="cine" style="${tonoDe(k)}"><canvas id="lienzo" role="img" aria-label="${esc(ti)}, como una película"></canvas>${vCine(k)}<p id="pie-escena" class="oculto"></p><footer>${soloIcono('foco-ant', 'ant', 'Anterior')}${mandoEscena()}${soloIcono('foco-sig', 'sig', 'Siguiente')}</footer></div>`; pintarMini(); entrarInmersion(); if (callados) $('.tablas').classList.add('sola'); anotarOida(k);
  const leer = lectorDe(f); const mundo = mundoDe(f, k, foto, true); const e = abrirEscena($('#lienzo'), escenaCine(k), { ...mundo, k, titulo: ti, veces: todasLasObras().get(k)?.n || 0, leer, buscar: buscarFoco, alTocar: alternarMandos, alLlegar: () => {}, sinLente: () => {} }); e.pista = f.p?.id; oidoWeb(); e.alPaso = mundo.paso; empezarCine({ k, ti, ar: ar || '', leer, escena: escenaActiva }); escenaConJuego(leer); const pulso = await sabida(f); if (escenaActiva() === e) { estudiarSentir(f, k, pulso); e.pulso = pulso; } estudiarSiguiente();
}
/** Escenario: el lienzo se conserva mientras no cambien la canción ni la escena; solo se refresca el botón. */
let turnoEscena = 0;
async function pintarEscena(id) {
  NITIDEZ.maxima = !!S.ajustes.nitida;
  const f = enFoco(); const p = f?.p; const k = f?.k; const viva = escenaActiva(); document.documentElement.dataset.v = 'escena'; if (ESCENAS[id] && S.ajustes.escena !== id) { S.ajustes.escena = id; guardarAjustes().catch(() => {}); }
  if (p && viva?.id === id && viva.k === k && viva.pista === p.id && viva.lienzo.isConnected) { const b = $('#mando-escena'); const foco = document.activeElement === b; b.outerHTML = mandoEscena(); if (foco) $('#mando-escena').focus(); return; }
  const corrida = $('.tablas .corrida')?.scrollLeft; const foto = fotoEscena(); const callados = viva?.id === id && $('.tablas')?.classList.contains('sola'); guardarAprendida(); cerrarEscena(); vista.innerHTML = vEscena(id); const c = $('.tablas .corrida'); if (c) { if (corrida !== undefined) c.scrollLeft = corrida; const b = c.querySelector('[aria-current]'); if (b && (b.offsetLeft < c.scrollLeft || b.offsetLeft + b.offsetWidth > c.scrollLeft + c.clientWidth)) c.scrollLeft = b.offsetLeft - 24; } pintarMini(); if (!p || !ESCENAS[id]) return salirInmersion(); entrarInmersion(); if (callados) $('.tablas').classList.add('sola');
  const mio = ++turnoEscena; const llaveLuz = `luz:${k}`; const gesto = id === 'luz' ? await db.leer('varios', llaveLuz).catch(() => null) || [] : []; if (mio !== turnoEscena || !$('#lienzo')) return;
  // Android avisa la posición de a ratos; entre aviso y aviso se calcula con el reloj para que el dibujo no salte.
  const leer = lectorDe(f);
  let relojLuz = 0; const guardar = () => { clearTimeout(relojLuz); relojLuz = 0; db.guardar('varios', gesto, llaveLuz).catch(() => {}); };
  const mundo = mundoDe(f, k, foto, id === 'viaje'); const e = abrirEscena($('#lienzo'), id, { ...mundo, k, titulo: f.tipo === 'local' ? nombres(k).ti : p.ti, veces: todasLasObras().get(k)?.n || 0, gesto, leer, buscar: buscarFoco, alGrabar: () => { relojLuz ||= setTimeout(guardar, 800); }, dejar: () => { if (relojLuz) guardar(); }, alTocar: alternarMandos, alLlegar: (x, callado) => { const n = $('#pie-escena'); if (n && !callado) { n.textContent = ESCENAS[x].n; n.classList.remove('llega'); void n.offsetWidth; n.classList.add('llega'); } }, sinLente: () => { $('#pie-escena').textContent = 'Este dispositivo no puede mostrar esta escena. Prueba otra de la lista.'; } });
  e.pista = p.id; e.alPaso = mundo.paso; if (id !== 'luz') escenaConJuego(leer); e.limpiar = () => { e.e.borrar(); guardar(); };
  const pie = $('#pie-escena'); if (id === 'luz') pie.textContent = gesto.length ? 'Tu luz vuelve con la canción. Toca para sumar más.' : 'Toca y arrastra mientras suena.'; else pie.textContent = 'Midiendo el sonido…';
  const pulso = await sabida(f); if (escenaActiva() !== e) return; estudiarSentir(f, k, pulso); e.pulso = pulso; estudiarSiguiente();
  if (f.tipo !== 'local') pie.textContent = id === 'luz' ? pie.textContent : id === 'partitura' ? 'La partitura solo sale de tus archivos.' : ES_ANDROID ? '' : 'La escena sigue el tiempo de la canción.';
  oidoWeb(); if (f.tipo !== 'local' && ES_ANDROID) setTimeout(() => { if (escenaActiva() === e && !vivoAhora() && enFoco()?.suena && !pie.textContent) pie.textContent = 'La escena sigue el tiempo. Con el permiso de micrófono sigue el sonido; no se graba nada.'; }, 2500);
  else if (id !== 'luz' && f.tipo === 'local') pie.textContent = pulso ? '' : id === 'partitura' ? 'Este archivo no se pudo medir, así que no hay partitura.' : 'Este archivo no se pudo medir: la escena sigue el tiempo de la canción.';
}
/** Cara a cara: E guarda qué dos archivos se comparan y si el juego es a ciegas. */
let E = null; let relojVersus = 0;
function pintarVersus(k) {
  document.documentElement.dataset.v = 'escena'; document.documentElement.style.cssText = tonoDe(k); const ps = pistasDe(k);
  if (E?.k !== k) { cerrarVersus(); const uno = ps[0]; const otro = ps.find((p) => uno && caraDe(p).version !== caraDe(uno).version) || ps[1]; E = { k, par: [uno, otro], orden: [0, 1], ciego: false, revelado: false, error: '' }; if (otro) { if (R.sonando) alternar(); prepararVersus(); } }
  const foco = document.activeElement?.dataset; const cual = foco?.a && `[data-a="${foco.a}"]${foco.i ? `[data-i="${foco.i}"]` : ''}`; vista.innerHTML = vVersus(k, ps, E); $('#mini').hidden = true; if (cual) $(cual)?.focus({ preventScroll: true });
  clearInterval(relojVersus); relojVersus = setInterval(() => { const a = $('#avance-versus'); if (!a || moviendoVersus || !dueloActivo()?.suena) return; a.value = posDuelo() * 1000; $('#vpos').textContent = reloj(+a.value); }, 200);
}
let moviendoVersus = false;
async function prepararVersus() { const yo = E; yo.error = ''; try { await abrirDuelo(yo.k, yo.par, () => { if (E === yo) pintarVersus(yo.k); }); } catch (e) { if (E === yo) yo.error = /minutos|celular|permiso|minutes|phone|permission|permissão/.test(e.message) ? e.message : 'Uno de los archivos no se pudo abrir en este dispositivo.'; } if (E === yo && leerRuta().tipo === 'versus') pintarVersus(yo.k); }
function cerrarVersus() { clearInterval(relojVersus); cerrarDuelo(); E = null; moviendoVersus = false; }
/** Al repintar, el foco vuelve al mismo botón o enlace aunque no tenga id: con teclado o lector de pantalla nadie pierde el lugar. */
function recordarFoco() {
  const n = document.activeElement; if (!n || !vista.contains(n)) return () => {}; if (n.id) return () => document.getElementById(n.id)?.focus({ preventScroll: true });
  const señas = n.tagName + [...n.attributes].filter((a) => a.name === 'href' || a.name.startsWith('data-')).map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join(''); const cual = $$(señas, vista).indexOf(n); return () => { const l = $$(señas, vista); const x = l[cual] || l[0]; if (x) x.focus({ preventScroll: true }); else if (ES_TV) enfocarPrimero(); };
}
/** El nombre de la pantalla, en el título de la página y en el contenido: es lo primero que dice un lector de pantalla. */
function titular() { const { tipo, k } = leerRuta(); const t = (tipo === 'escena' && ESCENAS[k]?.n) || rotulos.get(cimaDe(CAMINO).split('?')[0]) || vista.querySelector('h1')?.textContent.trim() || ''; document.title = t ? `${t} · Like Music` : 'Like Music'; if (t) vista.setAttribute('aria-label', t); else vista.removeAttribute('aria-label'); }
const seguirGuiaLuego = () => queueMicrotask(() => { document.body.dataset.r = leerRuta().tipo; seguirGuia(leerRuta().tipo); ponerBola(leerRuta().tipo, leerRuta().k); });
function pintar() {
  const { tipo, k } = leerRuta();
  if (tipo === 'versus') { cerrarEscena(); salirInmersion(); return pintarVersus(k); }
  cerrarVersus(); if (tipo !== 'karaoke') salirKaraoke(); if (tipo !== 'cine' && tipo !== 'escena') sinEscena(); if (tipo !== 'calma' || !k) salirCalma(); if (tipo !== 'colores') salirColores(); if (tipo !== 'sentir') salirSentir(); if (tipo !== 'cine') salirCine(); if (tipo !== 'dj') salirDj(); if (tipo !== 'estudio' || !k) salirEstudio(); if (tipo !== 'atril') salirAtril(); if (tipo !== 'escuela' || !k) salirEscuela(); if (tipo !== 'grabadora') salirGrabadora(); callarBa(); seguirGuiaLuego();
  if (tipo !== 'video') cerrarVideo(); if (tipo === 'escena') return pintarEscena(k); if (tipo === 'cine') { salirRonda(); return pintarCine(); } if (!entera()) salirInmersion();
  if (tipo === 'video') { cerrarEscena(); salirRonda(); document.documentElement.dataset.v = 'video'; const nuevo = !$('#caja-video'); pintarVideo(vista, k, nombres); if (nuevo || !vista.querySelector('.hilo-v')) { marcarPestana(); ponerHilo(tipo); } return pintarMini(); }
  if (tipo !== 'trivia' || !k || rondaVieja()) salirRonda();
  cerrarEscena(); if (tipo === 'inicio' || tipo === 'actos') escogerActo();
  const y = scrollY; const foco = recordarFoco();
  let h;
  if (PRINCIPALES[tipo]) h = PRINCIPALES[tipo](k);
  else if (!k) h = PRINCIPALES.inicio();
  else if (tipo === 'cancion') h = vCancion(k, pestana, pestana === 'info' ? fichaCultura(k) : '');
  else if (tipo === 'artista') h = vArtista(k, laBase()?.arts.find((a) => a.k === k)?.n);
  else if (tipo === 'dia') h = vDia(k);
  else if (tipo === 'mezcla') h = vMezcla(k);
  else if (['lista', 'artista-bib', 'album-bib'].includes(tipo)) h = vGrupo(tipo, k, tipo === 'lista' && ordenando() === k);
  else h = PRINCIPALES.inicio();
  if (tipo !== 'carro') salirCarro(); vista.innerHTML = h; if (tipo === 'carro') encenderCarretera(); document.documentElement.dataset.v = tipo === 'carro' && enRuta() ? 'ruta' : entera() && vista.querySelector('.tablas') ? 'escena' : tipo; if (entera()) { entrarInmersion(); entrarCalma(); }
  marcarPestana(); ponerHilo(tipo);
  foco();
  montarLargas(vista); acomodarAqui(); irAltura(y); pintarMini(); vigilarSigue(); vigilarPestanas(); if (tipo === 'radio') montarGlobo(); montarRadio(); if (tipo === 'arbol' && k !== '-/obra') alAbrirR(); if (tipo === 'barrio') alAbrirBarrio(k); colgarBa(vista); if (tipo === 'karaoke') entrarKaraoke(); if (tipo === 'sentir') entrarSentir(); if (tipo === 'dj') entrarDj(); if (tipo === 'estudio') entrarEstudio(); if (tipo === 'atril') entrarAtril(); if (tipo === 'escuela') alAbrirEscuela(); centrarMapa(); if (tipo === 'galeria') pintarGaleria(vista); if (tipo === 'inicio') guardarEntrada();
}
addEventListener('resize', () => { if (leerRuta().tipo === 'galeria') pintarGaleria(vista); });
/** Lo que manda en el color: la canción que suena o, si no suena nada, la última que oíste. */
const queViste = () => { const f = enFoco(); if (f) return f.k; const e = S.escuchas[S.escuchas.length - 1]; return e ? analizar(e).obra : '?'; };
let vestida = ''; let barras_ = ''; const OSCURAS = ['sonando', 'escena', 'cine', 'versus', 'karaoke']; const entera = () => { const { tipo, k } = leerRuta(); return tipo === 'calma' && !!k; };
function vestir() {
  const k = queViste(); const e = esteticaDe(k); const t = S.ajustes.tema; const o = t === 'oscuro' || (t === 'propia' && ESTETICAS[e].noche) || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const raiz = document.documentElement; raiz.style.cssText = tonoDe(k) + recorteDe(); raiz.classList.toggle('con-forma', !!recorteDe()); raiz.classList.toggle('en-pausa', !R.sonando); const cambio = vestida !== `${e}${o}`; vestida = `${e}${o}`; raiz.dataset.e = e; raiz.classList.toggle('oscuro', o);
  // En las pantallas oscuras, las barras del celular también se oscurecen.
  const honda = (OSCURAS.includes(leerRuta().tipo) || entera()) && !$('#vista > .vacio'); const fondo = getComputedStyle(raiz).getPropertyValue(honda ? '--p0' : '--fondo').trim(); if (barras_ !== `${fondo}${o || honda}`) { barras_ = `${fondo}${o || honda}`; $('meta[name=theme-color]').content = fondo; if (ES_ANDROID) window.LMAndroid.tema(o || honda, fondo); } return cambio;
}
function pintarMini() { const m = $('#mini'); const f = enFoco(); const de = leerRuta().tipo; const fuera = f?.tipo === 'ext'; m.setAttribute('role', 'region'); m.setAttribute('aria-label', 'Lo que suena'); m.innerHTML = fuera ? vMiniExterna(f) : vMini(); m.hidden = !f || OSCURAS.includes(de) || entera() || ['video', 'carro', 'facil', 'sentir', 'dj', 'estudio'].includes(de) || esVisita || de === 'mando' || ((fuera || ES_TV) && de === 'inicio') || de === 'fiesta'; if (ES_TV) refrescarTele(); vestir(); moverAmbiente(de); const adentro_ = ['escena', 'cine', 'sentir', 'juegos', 'calma'].includes(de) || !!$('#ambiente.va'); const vibra = moverTacto(adentro_); nivelesVivos(adentro_ || vibra || charlaVa()); anunciarPista(f); pasoLocutor(); }
/** Con el ajuste puesto, dice cada canción que empieza: por el lector de pantalla o con la voz de la app. */
let anunciada = ''; function anunciarPista(f) { const que = f?.suena && f.p.ti ? `${f.p.ti}|${f.p.ar || ''}` : anunciada; if (que === anunciada) return; anunciada = que; const como = rige('anuncia'); if (como === 'no' || (como === 'voz' && ajusteLocutor().si)) return; const t = dichoDe(f); if (como === 'voz') return void decirVoz(t); $('#anuncio').textContent = t; }
const dichoDe = (f) => (f.p.ar ? `Suena ${f.p.ti}, de ${f.p.ar}.` : `Suena ${f.p.ti}.`);
/** En Android, las escenas oyen lo que sale del celular aunque venga de otra app. */
/** Menos charla: cuando la emisora deja la música y se pone a hablar, baja; cuando vuelve la música, vuelve. */
let bajoCharla = false; const charlaVa = () => !!(S.ajustes.radio.charla && actual()?.url && R.sonando);
function pasoCharla() { const si = charlaVa() && !!vivoVa()?.hablan; if (ES_ANDROID) { if (si || bajoCharla) window.LMAndroid.orden(JSON.stringify({ o: 'charla', si })); } else if (si || bajoCharla) agachar(si); bajoCharla = si; }
setInterval(() => { if (bajoCharla || charlaVa()) pasoCharla(); }, 1500);
let vivos = false; function nivelesVivos(si) { si = si && enFoco()?.tipo !== 'local'; if (!ES_ANDROID || vivos === si) return; vivos = si; window.LMAndroid.orden(JSON.stringify({ o: 'vista', si })); if (!si) ponerVivo(null); }
function alNavegar(modo = 'vuelve', barra = false) {
  recordarAltura(); const antes = rutaActual; rutaActual = location.hash; if (antes.startsWith('#/que-suena') && antes !== rutaActual) callarOido();
  const r = leerRuta(); pestana = r.info ? 'info' : 'metricas';
  if ($('#hoja').open) $('#hoja').close();
  // Lo nuevo empieza arriba; a donde vuelves, donde lo dejaste.
  const aBuscar = r.tipo === 'buscar' && modo === 'pestana' && !barra; if (aBuscar) buscarEnTodo(''); if (modo === 'entra' || modo === 'cambia') S.buscaGrupo = '';
  if (modo !== 'mismo' && vista.contains(document.activeElement)) document.activeElement.blur(); if (modo !== 'mismo') soltarMano();
  pintar(); if (aBuscar && !ES_TV && !matchMedia('(pointer:coarse)').matches) $('#busca-todo')?.focus({ preventScroll: true }); if (modo !== 'mismo') { irAltura(['entra', 'sube', 'cambia'].includes(modo) ? 0 : alturas.get(lugarDe(rutaActual)) || 0); moverVista(modo, r.tipo); }
  titular(); if (modo !== 'mismo' && document.activeElement === document.body) { const h = vista.querySelector('h1'); if (h) h.tabIndex = -1; (h || vista).focus({ preventScroll: true }); } if (ES_TV && modo !== 'mismo') enfocarPrimero();
  if (r.tipo === 'cancion' && r.k) informar(r.k);
}
/** Repinta sin estorbar: no mientras se escribe ni con la pantalla apagada. */
let pendiente = 0; let relojG = 0;
function repintar() { clearTimeout(pendiente); pendiente = setTimeout(() => { if (document.hidden || (document.activeElement?.matches('input:not([type=range]):not([type=checkbox]),select') && vista.contains(document.activeElement))) return; pintar(); }, 60); }
history.scrollRestoration = 'manual'; addEventListener('pagehide', guardarLugar);
document.addEventListener('visibilitychange', () => { if (document.hidden) guardarLugar(); else { repintar(); drenarNativo().then((n) => n && repintar()); } });

let relojAviso = 0;
/** Con una hoja abierta, el aviso va adentro: lo que queda detrás de ella ni se ve ni lo lee un lector de pantalla. */
let vuelta_ = null;
function avisar(t, volver_ = null) { const a = $('#aviso'); const d = $('#hoja'); const casa = d.open ? d : document.body; if (a.parentElement !== casa) { a.textContent = ''; casa.append(a); } vuelta_ = volver_; a.classList.toggle('con-vuelta', !!volver_); setTimeout(() => { if (volver_) a.innerHTML = `<span>${esc(t)}</span><button type="button" data-a="deshace">Deshacer</button>`; else a.textContent = t; }, 30); a.classList.add('ve'); clearTimeout(relojAviso); relojAviso = setTimeout(() => { if (a.contains(document.activeElement)) return; a.classList.remove('ve'); vuelta_ = null; }, (volver_ ? 7000 : 4200) * (sinAfan() ? 2.2 : 1)); }
function abrirHoja(titulo, html) { const d = $('#hoja'); const a = $('#aviso'); if (d.contains(a)) document.body.append(a); d.innerHTML = `<header><h2 id="t-hoja">${esc(titulo)}</h2><button type="button" class="ic" data-a="cerrar-hoja" aria-label="Cerrar">${icono('cerrar')}</button></header>${html}`; if (!d.open) d.showModal(); if (ES_TV) enfocarPrimero(); }
const cerrarHoja = () => $('#hoja').close();
$('#hoja').addEventListener('click', (e) => { if (e.target === e.currentTarget) cerrarHoja(); });

const nombres = (k) => { const o = todasLasObras().get(k); const g = gruposBib().mapa.get(k); const x = suelta(k); const b = !o && !g && !x && fichaDe(laBase(), k); return { ti: o?.titulo || g?.titulo || x?.ti || (b && b.t) || k.split('|')[1], ar: o?.artista || g?.artista || x?.ar || (b && b.ar[0].n) || '' }; };
async function informar(k, forzar = false) {
  const { ti, ar } = nombres(k); if (!S.ajustes.enLinea || S.ajustes.ejemplo) return;
  if (!forzar && wikiAlDia(S.catalogo[k])) return;
  S.buscandoInfo = k; if (pestana === 'info') pintar();
  try { await identificar(k, ti, ar, { datos: true, forzar }); invalidar(); } catch { /* la vista explica qué pasó */ }
  if (S.buscandoInfo === k) S.buscandoInfo = ''; const r = leerRuta(); if (r.tipo === 'cancion' && r.k === k) pintar();
}
/** Reconoce de a poco las canciones más escuchadas para afinar versiones, años y épocas. */
async function reconocerFondo() {
  for (;;) {
    await espera(S.prisa ? 1300 : 4000);
    if (document.hidden || !S.ajustes.enLinea || !navigator.onLine || S.buscandoInfo || S.ajustes.ejemplo) continue;
    const o = porEscuchas(todasLasObras()).slice(0, 300).find((x) => !S.catalogo[x.k] && x.k[0] !== '?' && !fallidas.has(x.k)) || porReconocer();
    if (!o) { S.prisa = false; await espera(20000); continue; }
    try { await identificar(o.k, o.titulo, o.artista); invalidar(); if (['inicio', 'metricas', 'biblioteca', 'generos'].includes(leerRuta().tipo)) repintar(); } catch { fallidas.add(o.k); await espera(30000); }
  }
}
const fallidas = new Set();
/** Primero las que no tienen género; después, si hay permiso para fotos, todas las demás de la biblioteca. */
function porReconocer() { if (!todasLasObras().size) return null; const sirve = (x) => x.artista && !S.catalogo[x.k] && x.k[0] !== '?' && !fallidas.has(x.k); return listasGenero().quedan.find(sirve) || (S.ajustes.fotos && gruposBib().lista.find(sirve)); }

// ---- Archivos ----
const elegir = (id) => { const i = $(id); i.value = ''; i.click(); };
const ES_AUDIO = /\.(mp3|m4a|aac|flac|ogg|oga|opus|wav|webm)$/i;
async function meterAudios(entradas, archivos = []) {
  if (!entradas.length) return avisar('No había archivos de audio.');
  const antes = S.pistas.length;
  try { await agregarPistas(entradas, leerEtiquetas, (n, t) => { if (t > 8 && n % 5 === 0) avisar(`Leyendo ${n} de ${t}…`); }); const n = S.pistas.length - antes; avisar(n ? `${plural(n, 'canción agregada', 'canciones agregadas')}.` : 'Esas canciones ya estaban.'); } catch (e) { avisar(e.name === 'QuotaExceededError' ? 'No queda espacio en el navegador para más canciones.' : 'No se pudieron guardar las canciones.'); }
  await unirLetras(entradas, archivos);
  invalidar(); pintar(); arreglarNombres();
}
$('#f-audio').onchange = (e) => meterAudios([...e.target.files].filter((f) => ES_AUDIO.test(f.name) || f.type.startsWith('audio/')).map((f) => ({ f })), [...e.target.files]);
$('#f-carpeta').onchange = $('#f-audio').onchange;
async function elegirCarpeta() {
  if (!window.showDirectoryPicker) return elegir('#f-carpeta');
  let dir; try { dir = await showDirectoryPicker({ id: 'musica', startIn: 'music' }); } catch { return; }
  const r = []; const letras = []; const andar = async (d, n) => { for await (const h of d.values()) { if (h.kind === 'file') { if (ES_AUDIO.test(h.name)) r.push({ f: await h.getFile(), manejador: h }); else if (/\.lrc$/i.test(h.name)) letras.push(await h.getFile()); } else if (n < 6) await andar(h, n + 1); } };
  avisar('Buscando música en la carpeta…'); await andar(dir, 0); await meterAudios(r, letras);
}
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => { e.preventDefault(); const l = [...(e.dataTransfer?.files || [])]; const a = l.filter((f) => ES_AUDIO.test(f.name)); if (a.length) meterAudios(a.map((f) => ({ f })), l); else if (l.length) importarHistorial(l); });

const estadoImporte = (t) => { S.importe = t; const n = $('#avance-importe'); if (n) n.textContent = t; };
async function importarHistorial(archivos) {
  estadoImporte('Leyendo los archivos…'); await espera(30);
  try {
    const { escuchas, copia, ignorados } = await leerHistorial(archivos, S.ajustes.soloMusicaYT);
    let r = { entran: 0, repetidas: 0 };
    if (copia) r = await abrirCopia(copia);
    if (VIDEOS_LEIDOS.length) anotarVideos(VIDEOS_LEIDOS.splice(0)).catch(() => {}); if (escuchas.length) { estadoImporte(`Sumando ${num(escuchas.length)} escuchas…`); await espera(30); const x = await agregarEscuchas(escuchas); r = { entran: r.entran + x.entran, repetidas: r.repetidas + x.repetidas }; }
    if (!copia && !escuchas.length) return estadoImporte(ignorados.length ? 'Ese archivo no es un historial que Like Music conozca.' : 'No encontramos canciones adentro.');
    if (r.entran) { S.ajustes.periodo = 'todo'; await guardarAjustes(); }
    estadoImporte(`Listo: ${plural(r.entran, 'escucha nueva', 'escuchas nuevas')}${r.repetidas ? `; ${num(r.repetidas)} ya estaban` : ''}.`); invalidar(); pintar();
  } catch (e) { estadoImporte(e.message?.startsWith('El ZIP') ? e.message : 'No se pudo leer el archivo. Puede estar dañado o incompleto.'); }
}
/** Una lista que llega: cada canción se busca entre las tuyas y, si no está, queda con su nombre para ponerla en línea. */
async function recibirLista({ n, l }, nombre = '') {
  if (!l.length) return avisar('No encontré canciones ahí.'); const ks = []; const { mapa } = gruposBib(); let mias = 0;
  for (const x of l) { const a = analizar({ ti: x.ti, ar: x.ar, al: '', f: 'importe' }); const k = obraDe({ ti: x.ti, ar: x.ar, al: '', f: 'importe' }); if (ks.includes(k)) continue; ks.push(k); if (mapa.has(k)) mias++; else if (!todasLasObras().has(k)) S.ajustes.nombresL[k] = [a.titulo || x.ti, a.artista || x.ar]; }
  const y = { id: Date.now().toString(36), n: (nombre || n || 'Lista traída').slice(0, 60), ks }; S.ajustes.listas.push(y); await guardarAjustes(); cerrarSiAbierta(); andarA(ruta('lista', y.id)); avisar(mias === ks.length ? `${plural(ks.length, 'canción', 'canciones')}, y todas las tienes.` : `${plural(ks.length, 'canción', 'canciones')}. En tus archivos hay ${num(mias)}; las demás suenan en línea.`);
}
$('#f-lista').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 8e6) return avisar('Ese archivo es muy grande para ser una lista.'); recibirLista(listaAjena(await f.text(), f.name)); };
$('#f-historial').onchange = (e) => importarHistorial([...e.target.files]);
async function abrirCopia(c) {
  await traerMediosBa(c.baul); if (c.formato > 1) c = copiaDePaquete(c); // la que mantiene sola la cuenta
  const validas = (Array.isArray(c.escuchas) ? c.escuchas : []).filter((e) => typeof e.id === 'string' && Number.isFinite(e.t) && typeof e.ti === 'string').map((e) => ({ id: e.id, t: e.t, d: +e.d || 0, dur: +e.dur || 0, ti: e.ti, ar: String(e.ar || ''), al: String(e.al || ''), f: String(e.f || 'local'), via: String(e.via || 'importe'), ...(e.s ? { s: 1 } : {}) }));
  const a = c.ajustes || {}; const m = S.ajustes; await sumarLetras(c.letras);
  m.gustan = { ...m.gustan, ...a.gustan }; m.uniones = { ...a.uniones, ...m.uniones }; m.generos = { ...a.generos, ...m.generos }; m.enlaces = { ...a.enlaces, ...m.enlaces }; m.actos = { ...a.actos, ...m.actos };
  for (const [k, l] of Object.entries(a.notas || {})) if (Array.isArray(l)) { const mias = m.notas[k] ||= []; for (const x of l.map(limpioBa)) if (x && !mias.some((y) => y.t === x.t)) mias.push(x); }
  for (const [k, x] of Object.entries(a.nombresL || {})) if (typeof x?.[0] === 'string' && typeof x[1] === 'string') m.nombresL[k] ||= [x[0].slice(0, 300), x[1].slice(0, 300)];
  for (const [k, d] of Object.entries(votosAlDia(a.duelos))) for (const [v, x] of Object.entries(d || {})) if (Number.isFinite(x?.n)) { const mio = m.duelos[k] ||= {}; if (!(mio[v]?.n >= x.n)) mio[v] = { t: String(x.t), n: x.n }; }
  for (const [k, x] of Object.entries(a.deseos || {})) if (deseoValido(x)) m.deseos[k] ||= x; for (const [k, x] of Object.entries(a.resumenes || {})) if (resumenValido(x)) m.resumenes[k] ||= x;
  m.apps = { ...a.apps, ...m.apps }; unirTrivia(a.trivia); unirBarrio(a.barrio);
  for (const l of Array.isArray(a.listas) ? a.listas : []) if (!Array.isArray(l.ks)) continue; else { const ya = m.listas.find((x) => x.id === l.id); if (ya) ya.ks = [...new Set([...ya.ks, ...l.ks])]; else m.listas.push({ id: String(l.id), n: String(l.n), ks: l.ks }); }
  await guardarAjustes(); return agregarEscuchas(validas);
}
function ponerAhorro(si) { if (AHORRO.si === si) return; AHORRO.si = si; moverAmbiente(document.documentElement.dataset.v); dispatchEvent(new Event('resize')); }
async function entregar(blob, nombre, texto = '', guardar = false) {
  if (ES_ANDROID && /^(video|audio)\//.test(blob.type)) { await pasarArchivo(blob, nombre); return window.LMAndroid.compartirArchivo(nombre, blob.type.split(';')[0], texto); }
  if (ES_ANDROID) { const b = await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(l.result.split(',')[1]); l.readAsDataURL(blob); }); return window.LMAndroid.compartir(b, nombre, blob.type.split(';')[0], texto); }
  if (window.LM_ENLACE) { const d = await window.claude?.use?.('downloads').catch(() => null); if (!d) return avisar('Este enlace no puede guardar archivos.'); try { await d.save({ filename: nombre, data: blob }); } catch { avisar('No se guardó el archivo.'); } return; }
  const f = new File([blob], nombre, { type: blob.type });
  if (!guardar && /^(image|video)\//.test(blob.type) && navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ files: [f], text: texto }); } catch (e) { if (e.name === 'AbortError') return; }
  const u = URL.createObjectURL(blob); const a = Object.assign(document.createElement('a'), { href: u, download: nombre }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); avisar(`Se guardó ${nombre}.`);
}

// ---- Acciones de los botones ----
/** Varias que no están en el equipo, una tras otra. */
const ponerVarias = (l) => { if (!l.length) return undefined; if (ES_ANDROID) { encolar(l.slice(1)); S.vistaSuelta = l[0]; return andarA(ruta('video', l[0].k)); } return ponerMezcla(l); };
const tocarGrupos = (gs, k, azar) => { const l = []; let i = 0; for (const g of gs) if (g.pistas.length) { if (g.k === k) i = l.length; l.push(g.pistas[0]); } if (l.length) tocar(l, azar ? Math.floor(Math.random() * l.length) : i, azar); };
const gruposDe = (tipo, k) => {
  const { lista, mapa } = gruposBib();
  if (tipo === 'mezcla') return mezcla(k, todasLasObras(), lista.map((g) => g.k)).map((x) => mapa.get(x)).filter(Boolean);
  if (tipo === 'todo') return cancionesHalladas(); if (tipo === 'genero') return gruposGenero(k);
  if (tipo === 'lista') return (S.ajustes.listas.find((x) => x.id === k)?.ks || []).map((x) => mapa.get(x)).filter(Boolean);
  return grupoBib(tipo, k);
};
const textoDe = (k) => { const { ti, ar } = nombres(k); return `${ti} ${ar}`.trim(); };
const opcion = (a, t, d = {}) => `<li><button type="button" data-a="${a}"${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${t}</button></li>`;

const cerrarSiAbierta = () => { if ($('#hoja').open) cerrarHoja(); };
const salirYa = async (d) => { await salirA(d.s, { k: d.k, texto: d.t || textoDe(d.k), ...(d.t ? {} : nombres(d.k)) }); pintar(); };
const ACCIONES = {
  volver, 'cerrar-hoja': cerrarHoja, 'otra-hoy': () => { otraDeHoy(); const n = $('#hoy'); if (!n) return; const y = scrollY; pintar(); irAltura(y); $('#hoy button')?.focus({ preventScroll: true }); },
  'seguir-oyendo': (d) => tocarGrupos(gruposBib().lista, d.k, false), 'mas-cancion': () => { const f = enFoco(); if (f) abrirHoja('Con esta canción', vMasCancion(f, f.tipo === 'radio' ? !f.cancion : ['youtube', 'ytmusic'].includes(prestado()?.s))); },
  periodo: (d) => { S.ajustes.periodo = d.p; guardarAjustes(); pintar(); }, filtro: (d) => { recordarAltura(); S.filtroBib = d.f; pintar(); irAltura(alturas.get(lugarDe(rutaActual)) || 0); },
  pestana: (d) => andarA(`${ruta('cancion', leerRuta().k)}${d.p === 'info' ? '?info' : ''}`),
  'elegir-audio': () => elegir('#f-audio'), 'elegir-carpeta': elegirCarpeta, 'elegir-historial': () => elegir('#f-historial'),
  'permiso-audio': () => window.LMAndroid.pedir('audio'), 'permiso-oido': () => window.LMAndroid.pedir('oido'), 'info-app': () => window.LMAndroid.pedir('info'), bateria: () => window.LMAndroid.pedir('bateria'), proyectar: () => window.LMAndroid.pedir('proyectar'),
  'tocar-bib': (d) => { const l = listaVisible(); tocarGrupos(l, l[+d.i].k); }, 'ir-a-suena': () => { const p = actual(); irAFila(p ? listaVisible().findIndex((g) => g.k === obraDePista(p)) : -1); }, 'tocar-todo': () => tocarGrupos(listaVisible(), '', false), 'azar-todo': () => tocarGrupos(listaVisible(), '', true),
  'tocar-grupo': (d) => { const g = ordenarG(gruposDe(d.tipo, d.k), false); if (g.some((x) => x.pistas.length)) { tocarGrupos(g, d.de || ''); if (d.tipo === 'lista' && !d.de) { const faltan = (S.ajustes.listas.find((x) => x.id === d.k)?.ks || []).filter((k) => !pistasDe(k).length); if (faltan.length) encolar(faltan.map((k) => ({ k, ...nombres(k) }))); } return undefined; } const l = (S.ajustes.listas.find((x) => x.id === d.k)?.ks || []).map((k) => ({ k, ...nombres(k) })); if (!l.length) return undefined; if (ES_ANDROID) { encolar(l.slice(1)); S.vistaSuelta = l[0]; return andarA(ruta('video', l[0].k)); } return ponerMezcla(l); }, 'tocar-obra': (d) => tocar(pistasDe(d.k), 0, false), 'tocar-pista': (d) => { const p = S.pistas.find((x) => x.id === d.id); if (p) tocar([p]); },
  alternar, siguiente: () => avanzar(1), anterior: () => avanzar(-1), ir: (d) => irA(+d.i), azar: cambiarAzar, repetir: cambiarRepetir,
  dormir: () => abrirHoja('Apagar la música en', `<ul class="opciones">${[15, 30, 45, 60, 90].map((m) => opcion('dormir-en', `${m} minutos`, { m })).join('')}${enFoco()?.tipo === 'local' ? opcion('dormir-en', 'Al terminar esta canción', { m: -1 }) : ''}${R.dormir ? opcion('dormir-en', 'No apagar', { m: 0 }) : ''}</ul><p><a class="ver" href="#/despertar">Despertar con música</a></p>`),
  'dormir-en': (d) => { dormirEn(+d.m); if ($('#hoja').open) cerrarHoja(); if (leerRuta().tipo === 'despertar') pintar(); avisar(+d.m < 0 ? 'La música se apaga al terminar esta canción.' : +d.m ? `La música se apaga en ${d.m} minutos.` : 'La música no se apagará sola.'); },
  gusta: (d) => { if (S.ajustes.gustan[d.k]) delete S.ajustes.gustan[d.k]; else S.ajustes.gustan[d.k] = Date.now(); guardarAjustes(); pintar(); },
  'abrir-en': (d) => { cerrarSiAbierta(); if (faltaOido()) return abrirHoja('Para contarla, un permiso', `<p>Like Music puede anotar lo que suena en ${esc(SERVICIOS[d.s].n)}. Android lo permite con el «acceso a notificaciones»; solo mira los controles de música.</p><p class="acciones"><button type="button" class="principal" data-a="permiso-oido">Activar</button><button type="button" data-a="abrir-sin" data-s="${esc(d.s)}" data-k="${esc(d.k || '')}" data-t="${esc(d.t || '')}">Abrir sin contar</button></p>`); return (puedeAqui(d.s) && d.k && nombres(d.k).ti ? abrirAqui(d.s, { k: d.k, ...nombres(d.k) }) : salirYa(d)); },
  'abrir-sin': async (d) => { S.ajustes.contarIda = false; await guardarAjustes(); cerrarSiAbierta(); return salirYa(d); },
  programa: async () => { const l = miPrograma(); if (l.length < 3) return avisar('Pon algo de música primero y te armo el programa.'); await anunciarPrograma(l); if (esLocalPrograma()) { S.ajustes.azar = false; if (S.ajustes.repetir === 'una') S.ajustes.repetir = 'no'; await ponerFusion({ si: true }); return tocar(l.map((x) => pistasDe(x.k)[0]), 0, false); } if (ES_ANDROID) { encolar(l.slice(1)); S.vistaSuelta = l[0]; return andarA(ruta('video', l[0].k)); } return ponerMezcla(l); },
  'toca-mezcla': (d) => ponerVarias(armarToca(d.id)),
  'oir-artista': (d) => { cerrarSiAbierta(); return ponerArtista(d.ar); }, 'oir-esta': (d) => { S.vistaSuelta = { k: d.k, ti: d.t, ar: d.ar }; return ACCIONES.escuchar({ k: d.k }); },
  escuchar: (d) => ACCIONES['abrir-en']({ ...d, s: S.ajustes.casa || 'youtube' }),
  'otros-servicios': (d) => abrirHoja('Escuchar en', `<ul class="opciones">${Object.entries(SERVICIOS).filter(([, s]) => s.url).map(([s, x]) => opcion('abrir-en', esc(x.n), { s, k: d.k, t: d.t || '' })).join('')}</ul>`),
  fuente: (d) => { S.fuente = d.f; pintar(); },
  cantar: (d) => { tocar(pistasDe(d.k), 0, false); location.hash = '#/karaoke'; },
  'radio-genero': async (d) => { location.hash = '#/radio'; await espera(50); await buscarRadio(d.g, pintar); },
  menu: (d) => {
    const p = pistasDe(d.k); const { ti } = nombres(d.k); const unida = Object.entries(S.ajustes.uniones).some(([, v]) => v === d.k);
    abrirHoja(ti, `<ul class="opciones">${p.length ? opcion('despues', 'Poner después de esta', { k: d.k }) : ''}${opcion('a-lista', 'Agregar a una lista', d)}${ES_TV || !document.querySelector(`li.fila[data-ob="${CSS.escape(d.k)}"]`) ? '' : opcion('escoger-desde', 'Escoger varias', { k: d.k })}${p.length ? opcion('genero-de', 'Cambiar el género', { k: d.k }) : ''}${opcion('vetar', S.ajustes.vetos?.[d.k] ? 'Que vuelva a sonar' : 'No ponerla más', { k: d.k })}${d.k[0] !== '?' && nombres(d.k).ar ? opcion('vetar', S.ajustes.vetos?.[d.k.split('|')[0]] ? `Que vuelva ${esc(nombres(d.k).ar)}` : `No poner a ${esc(nombres(d.k).ar)}`, { k: d.k.split('|')[0] }) : ''}${opcion('deseo-de', S.ajustes.deseos[d.k] ? 'Ya está en Por oír' : 'Guardar en Por oír', { ti, ar: nombres(d.k).ar })}${opcion('ver-info', 'Ver información', d)}${opcion('unir', 'Es la misma que otra canción…', d)}${unida ? opcion('separar', 'Deshacer uniones', d) : ''}${opcion('corregir', 'Corregir título o artista', d)}${p.length && !ES_ANDROID ? opcion('quitar-archivo', 'Quitar de mi biblioteca', d) : ''}</ul>`);
  },
  despues: (d) => { ponerDespues(pistasDe(d.k)[0]); cerrarHoja(); avisar('Suena después de esta.'); },
  'ver-info': (d) => { cerrarHoja(); location.hash = `${ruta('cancion', d.k)}?info`; },
  'a-lista': (d) => abrirHoja('Agregar a', `${S.ajustes.listas.length > 8 ? `<label class="buscar">${icono('lupa')}<input id="busca-lista" type="search" placeholder="Buscar lista" aria-label="Buscar lista"></label>` : ''}<ul class="opciones marcables" id="mis-listas">${listasOrdenadas().map((l) => `<li><button type="button" data-a="en-lista" data-id="${esc(l.id)}" data-k="${esc(d.k)}" aria-pressed="${l.ks.includes(d.k)}"><span>${esc(l.n)}</span><small>${plural(l.ks.length, 'canción', 'canciones')}</small></button></li>`).join('')}</ul><form data-f="lista" data-k="${esc(d.k)}" class="enlinea"><label class="oculto" for="nl">Nombre</label><input id="nl" name="n" placeholder="Lista nueva" required maxlength="60"><button>Crear</button></form>`),
  'en-lista': (d) => { const l = S.ajustes.listas.find((x) => x.id === d.id); const si = !l.ks.includes(d.k); if (si) l.ks.push(d.k); else l.ks = l.ks.filter((x) => x !== d.k); guardarAjustes(); const n = $(`#mis-listas [data-id="${CSS.escape(d.id)}"]`); if (n) { n.setAttribute('aria-pressed', si); n.lastElementChild.textContent = plural(l.ks.length, 'canción', 'canciones'); } avisar(si ? `Agregada a ${l.n}.` : `Quitada de ${l.n}.`); },
  vetar: async (d) => { const si = !S.ajustes.vetos?.[d.k]; await vetar(d.k, si); if ($('#hoja').open) cerrarHoja(); avisar(si ? d.k.startsWith('g:') ? `No vuelve a sonar solo: ${nombreGenero(d.k.slice(2))}.` : 'No vuelve a sonar sola. Si la buscas tú, sí.' : 'Puede volver a sonar.', si ? async () => { await vetar(d.k, false); pintar(); } : null); if (si && enFoco()?.tipo === 'local' && enFoco().k === d.k && R.i + 1 < R.cola.length) avanzar(1); pintar(); },
  'nueva-lista': () => abrirHoja('Nueva lista', '<form data-f="lista" class="enlinea"><label class="oculto" for="nl">Nombre</label><input id="nl" name="n" placeholder="Nombre de la lista" required maxlength="60"><button class="principal">Crear</button></form>'),
  'quitar-de-lista': (d) => sacarDe(S.ajustes.listas.find((x) => x.id === d.id), [d.k]),
  deshace: async () => { const f = vuelta_; vuelta_ = null; $('#aviso').classList.remove('ve'); if (!f) return; await f(); avisar('Quedó como estaba.'); },
  'escoger-desde': (d) => { cerrarHoja(); escogerVarias(d.k); },
  charla: async () => { const si = !S.ajustes.radio.charla; S.ajustes.radio.charla = si; await guardarAjustes(); pintar(); oidoWeb(); pasoCharla(); avisar(!si ? 'La emisora suena siempre igual.' : !ES_ANDROID && !soltarWeb ? 'Esta emisora no deja medir su sonido. Con otra, sí.' : 'Cuando hablen o pasen anuncios, baja sola. Vuelve con la música.'); },
  'menu-lista': (d) => { const l = S.ajustes.listas.find((x) => x.id === d.id); abrirHoja(l.n, `<ul class="opciones">${opcion('renombrar-lista', 'Cambiar el nombre', d)}${l.ks.length > 1 ? opcion('lista-ordenar', 'Ordenar a mano', d) : ''}${l.ks.length ? opcion('sacar-lista', 'Llevarla a otra app', d) : ''}${opcion('borrar-lista', 'Borrar la lista', d)}</ul>`); },
  'renombrar-lista': (d) => { const l = S.ajustes.listas.find((x) => x.id === d.id); abrirHoja('Cambiar el nombre', `<form data-f="renombrar" data-id="${esc(l.id)}" class="enlinea"><label class="oculto" for="nl">Nombre</label><input id="nl" name="n" value="${esc(l.n)}" required maxlength="60"><button class="principal">Guardar</button></form>`); $('#nl').select(); },
  'sacar-lista': (d) => { const l = S.ajustes.listas.find((x) => x.id === d.id); cerrarHoja(); return entregar(new Blob([escribirM3u(l.n, l.ks.map((k) => { const p = pistasDe(k)[0]; return { ...nombres(k), dur: p?.dur, archivo: p?.id.startsWith('w:') ? p.id.split(':')[1] : '' }; }))], { type: 'audio/x-mpegurl' }), `${l.n.replace(/[\\/:*?"<>|]/g, '').trim() || 'lista'}.m3u8`); },
  'traer-lista': () => abrirHoja('Traer una lista', `<p>Abre el archivo que te dio la otra app (CSV o M3U) o pega las canciones, una por renglón: artista, guion y título.</p><p class="acciones">${boton('elegir-lista', 'Abrir un archivo', { clase: 'principal' })}</p><form data-f="traer-lista" class="apilado"><label>Nombre<input name="n" maxlength="60" placeholder="Mi lista"></label><label>Canciones<textarea name="x" rows="6" required placeholder="Carlos Vives - La tierra del olvido"></textarea></label><button>Traer</button></form><details class="nota-v"><summary>Cómo sacarla de Spotify, YouTube o Apple Music</summary><p>Esas apps no dejan bajar tus listas. Páginas como Exportify, TuneMyMusic o Soundiiz, que son de otros, te entregan el archivo CSV. También puedes escribirlas aquí.</p></details>`),
  'elegir-lista': () => elegir('#f-lista'),
  'borrar-lista': (d) => { const antes = S.ajustes.listas; S.ajustes.listas = antes.filter((x) => x.id !== d.id); guardarAjustes(); cerrarSiAbierta(); andarA('#/biblioteca'); avisar('Lista borrada. Tus canciones siguen ahí.', () => { S.ajustes.listas = antes; guardarAjustes(); pintar(); }); },
  unir: (d) => { const cand = porEscuchas(todasLasObras()).filter((o) => o.k !== d.k); const { ti } = nombres(d.k); abrirHoja('¿Con cuál se une?', `<p class="nota">Las escuchas de «${esc(ti)}» se suman a la que elijas. Puedes deshacerlo después.</p><label class="buscar">${icono('lupa')}<input id="busca-unir" type="search" placeholder="Buscar canción" data-k="${esc(d.k)}"></label><ul class="opciones" id="unir-lista">${filasUnir(cand, d.k, ti)}</ul>`); },
  'unir-con': async (d) => { S.ajustes.uniones[d.k] = d.con; if (S.ajustes.uniones[d.con] === d.k) delete S.ajustes.uniones[d.con]; if (S.ajustes.gustan[d.k]) { S.ajustes.gustan[d.con] = S.ajustes.gustan[d.k]; delete S.ajustes.gustan[d.k]; } await guardarAjustes(); invalidar(); cerrarHoja(); location.replace(ruta('cancion', d.con)); avisar('Ahora cuentan como la misma canción.'); },
  separar: async (d) => { for (const [a, b] of Object.entries(S.ajustes.uniones)) if (b === d.k) delete S.ajustes.uniones[a]; await guardarAjustes(); invalidar(); cerrarHoja(); pintar(); avisar('Las canciones vuelven a contar por separado.'); },
  corregir: (d) => { const { ti, ar } = nombres(d.k); abrirHoja('Corregir nombre', `<form data-f="corregir" data-k="${esc(d.k)}" class="apilado"><label>Título<input name="ti" value="${esc(ti)}" required></label><label>Artista<input name="ar" value="${esc(ar)}" required></label><button class="principal">Guardar</button></form>`); },
  'reintentar-info': (d) => informar(d.k, true),
  'quitar-archivo': async (d) => { const ps = pistasDe(d.k); const ids = ps.map((p) => p.id); await db.borrar('pistas', ids); await olvidarRastro(ps); S.pistas = S.pistas.filter((p) => !ids.includes(p.id)); cerrarHoja(); pintar(); avisar('Quitada de la biblioteca. El archivo original y tus escuchas siguen intactos.', async () => { for (const p of ps) await db.guardar('pistas', p); S.pistas = [...S.pistas, ...ps]; pintar(); }); },
  'borrar-escucha': async (d) => { const x = S.escuchas.find((e) => e.id === d.id); await db.borrar('escuchas', d.id); S.escuchas = S.escuchas.filter((e) => e.id !== d.id); invalidar(); pintar(); if (x) avisar('Escucha borrada.', async () => { await db.guardar('escuchas', x); S.escuchas = [...S.escuchas, x].sort((a, b) => a.t - b.t); invalidar(); pintar(); }); },
  compartir: async (d) => { const o = todasLasObras().get(d.k); if (!o?.n) return avisar('Escúchala primero para compartir tu cuenta.'); entregar(await tarjeta({ antes: 'Escuchaste', grande: o.titulo, n: o.n, tras: o.n === 1 ? 'vez' : 'veces', semilla: o.k, despues: `La versión que más escuchaste fue: ${describir(o.versiones[0])}`, versiones: o.versiones }), 'like-music-cancion.png', `Escuché ${o.titulo} ${veces(o.n)}`); },
  'compartir-resumen': async () => { const { resumen: r } = datos(); const o = r.lista[0]; const p = PERIODOS.find((x) => x[0] === S.ajustes.periodo)[1]; entregar(await tarjeta({ antes: 'Mi música', grande: p, n: r.n, tras: 'escuchas', semilla: o.k, despues: `${num(r.canciones)} canciones. La más escuchada: ${o.titulo}, ${veces(o.n)}. Artista del periodo: ${r.artistas[0]?.nombre || o.artista}.`, versiones: r.lista.flatMap((x) => x.versiones) }), 'like-music-resumen.png'); },
  'compartir-corte': async () => { const { r, c } = datosCorte(); const o = r.lista[0]; const x = ROCAS[c.roca]; entregar(await tarjeta({ antes: `Mi música en ${nombrePeriodo().replace('toda tu', 'toda mi')} es`, grande: x.n, n: r.n, tras: 'escuchas', semilla: o.k, despues: `Son ${num(r.canciones)} canciones. La capa más gruesa: ${o.titulo}${o.artista ? `, de ${o.artista}` : ''}, ${veces(o.n)}.`, versiones: r.lista.flatMap((y) => y.versiones) }), 'like-music-corte.png'); },
  'versus-pasar': (d) => { if (dueloActivo()?.listo) { if (!dueloActivo().suena) { pasarA(+d.i); alternarDuelo(); } else pasarA(+d.i); } }, 'versus-alternar': () => dueloActivo()?.listo && alternarDuelo(),
  'versus-ciego': () => { E.ciego = !E.ciego; E.revelado = false; E.orden = E.ciego && Math.random() < 0.5 ? [1, 0] : [0, 1]; if (E.ciego && dueloActivo()?.listo && Math.random() < 0.5) pasarA(1 - dueloActivo().cual); pintarVersus(E.k); if (E.ciego) avisar('No sabrás cuál es cuál hasta que escojas.'); },
  'versus-prefiero': async () => { const d = dueloActivo(); if (!d?.listo) return; const c = caraDe(E.par[d.cual]); const m = S.ajustes.duelos[E.k] ||= {}; m[c.version] = { t: c.t, n: (m[c.version]?.n || 0) + 1 }; await guardarAjustes(); const ciego = E.ciego && !E.revelado; E.revelado = true; pintarVersus(E.k); avisar(`${ciego ? 'Era esta: ' : 'Anotado: '}${c.t}. La has preferido ${veces(m[c.version].n)}.`); },
  'versus-elegir': () => { const ps = pistasDe(E.k); abrirHoja('Comparar', `<form data-f="versus" class="apilado">${['Primera', 'Segunda'].map((t, i) => `<label>${t}<select name="v${i}">${ps.map((p) => `<option value="${esc(p.id)}" ${p.id === E.par[i].id ? 'selected' : ''}>${esc(caraDe(p).t)}</option>`).join('')}</select></label>`).join('')}<button class="principal">Comparar</button></form>`); },
  'compartir-sala': async (d) => { const s = salasDe(+d.anio)[+d.m]; entregar(await tarjeta({ antes: `${s.mes[0].toUpperCase()}${s.mes.slice(1)} de ${d.anio}`, grande: s.titulo, n: s.n, tras: s.n === 1 ? 'vez' : 'veces', semilla: s.semilla, despues: `La canción de mi mes${s.artista ? `, de ${s.artista}` : ''}.`, versiones: s.versiones }), `like-music-${s.mes}-${d.anio}.png`); },
  'compartir-museo': async (d) => entregar(await cartelMuseo(+d.anio), `like-music-museo-${d.anio}.png`),
  'compartir-obra': async (d) => entregar(await cartelObra(d.o), `like-music-${d.o === 'clave' ? 'clave' : 'partitura'}.png`), 'oir-clave': oirClave,
  sentir: (d, b) => { S.ajustes.sentir = !S.ajustes.sentir; guardarAjustes(); b.setAttribute('aria-pressed', S.ajustes.sentir); if (S.ajustes.sentir) navigator.vibrate?.(35); mostrarMandos(); pintarMini(); avisar(S.ajustes.sentir ? 'El celular vibra con los golpes. Gasta un poco más de batería.' : 'Sin vibración.'); }, 'sobre-escena': (d) => abrirHoja(ESCENAS[d.id].n, `<p>${ESCENAS[d.id].d}</p><p class="nota">${ESCENAS[d.id].de}</p>`),
  'ir-ajuste': (d) => { andarA('#/puentes'); const n = $$('h2,strong', vista).find((x) => x.textContent === d.t); if (!n) return; const m = n.closest('.casilla') || n.closest('section') || n; m.scrollIntoView({ block: 'center', behavior: sinMover() ? 'auto' : 'smooth' }); m.classList.add('mira'); setTimeout(() => m.classList.remove('mira'), 2200); },
  'ir-video': async () => { if (!enFoco()) return avisar('Pon una canción y vuelve: el video sale de lo que suena.'); andarA(hayLente() ? '#/escena/viaje' : '#/escena/vinilo'); for (let i = 0; i < 80 && $('#pie-escena')?.textContent === 'Midiendo el sonido…'; i++) await espera(100); if (leerRuta().tipo === 'escena') ACCIONES['video-escena'](); },
  'compartir-escena': async () => { const e = escenaActiva(); if (!e) return; const { ti, ar } = nombres(e.k); entregar(await cartelEscena({ titulo: ti, artista: ar }), `like-music-${e.id}.png`); },
  'borrar-luz': () => { escenaActiva()?.limpiar?.(); $('#pie-escena').textContent = 'Toca y arrastra mientras suena.'; },
  'acto-hecho': async (d) => { const a = S.ajustes.actos; if (a[d.dia]) delete a[d.dia]; else { a[d.dia] = S.ajustes.acto.id; avisar(`«${ACTOS.find((x) => x.id === a[d.dia]).t}» quedó entre tus actos.`); } await guardarAjustes(); pintar(); },
  'poner-ejemplo': async (d, b) => { b.disabled = true; avisar('Componiendo el ejemplo…'); await espera(30); await ponerEjemplo(); pintar(); scrollTo(0, 0); }, 'quitar-ejemplo': async () => { if (R.sonando) alternar(); await quitarEjemplo(); R.cola = []; R.i = -1; pintar(); avisar('Ejemplo quitado. Ahora sí, tu música.'); },
  'guardar-mezcla': async (d) => { const ks = mezcla(d.id, todasLasObras(), gruposBib().lista.map((g) => g.k)); const n = `${MEZCLAS[d.id].n}, ${new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}`; S.ajustes.listas.push({ id: Date.now().toString(36), n, ks }); await guardarAjustes(); avisar(`Guardada como «${n}».`); },
  'buscar-tienda': async (d) => {
    const q = (d.q || S.busqueda).trim(); const n = $('#tienda'); n.innerHTML = '<p class="nota">Buscando…</p>';
    try {
      const l = await buscarEnCatalogo(q); if (!n.isConnected) return; S.tienda = new Map(l.map((x) => [x.k, x]));
      n.innerHTML = l.length ? `<ul class="lista">${l.slice(0, 15).map((x) => `<li class="fila"><button type="button" class="toca" data-a="ver-tienda" data-k="${esc(x.k)}">${portada(x.k)}<span class="txt"><strong>${esc(x.ti)}</strong><small>${esc(x.ar)}${x.a ? ` · ${x.a}` : ''}</small></span></button>${puedeAqui('youtube') ? soloIcono('oir-esta', 'play', `Escuchar ${x.ti}`, { k: x.k, t: x.ti, ar: x.ar }) : ''}</li>`).join('')}</ul>` : '<p class="nota">No hay resultados con ese nombre.</p>';
    } catch { if (n.isConnected) n.innerHTML = '<p class="nota">El catálogo no respondió. Intenta en un momento.</p>'; }
  },
  'ver-tienda': (d) => { const x = S.tienda.get(d.k); S.vistaSuelta = { k: d.k, ti: x.ti, ar: x.ar }; location.hash = `${ruta('cancion', d.k)}?info`; },
  
  exportar: async () => { const letras = await cargarLetras(); const n = `like-music-${new Date().toISOString().slice(0, 10)}`; const t = JSON.stringify({ app: 'Like Music', formato: 1, cuando: new Date().toISOString(), escuchas: S.escuchas, ajustes: S.ajustes, letras, baul: await mediosBaul() }); const z = await enZip(`${n}.json`, t); entregar(z || new Blob([t], { type: 'application/json' }), `${n}.${z ? 'zip' : 'json'}`); },
  'borrar-todo': () => abrirHoja('¿Borrar todas tus escuchas?', `<p>Se borran ${plural(S.escuchas.length, 'escucha', 'escuchas')} de este dispositivo. ${cuentaActiva() ? 'También se desconecta de tu cuenta, para que la copia de allá quede intacta.' : 'No se puede deshacer si no tienes una copia.'}</p><p class="acciones"><button type="button" data-a="exportar">Guardar copia primero</button><button type="button" class="peligro" data-a="borrar-seguro">Borrar escuchas</button></p>`),
  manera: async (d) => { const si = await ponerManera(d.k); moverTacto(false); pintar(); $(`[data-a=manera][data-k=${d.k}]`)?.focus({ preventScroll: true }); avisar(si ? 'Listo, así quedó.' : 'Volvió a como estaba.'); }, 'manera-fuera': async () => { await manerasFuera(); moverTacto(false); pintar(); $('h1')?.focus({ preventScroll: true }); avisar('Todo quedó como venía.'); },
  'poner-marco': async (d) => { S.ajustes.marco = d.id; document.querySelectorAll('[data-a=poner-marco]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === d.id)); await guardarAjustes(); },
  'poner-forma': async (d) => { S.ajustes.forma = d.id; document.querySelectorAll('[data-a=poner-forma]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === d.id)); vestir(); await guardarAjustes(); },
  estetica: async (d) => { S.ajustes.estetica = d.cual; vestir(); await guardarAjustes(); pintar(); $(`[data-cual="${d.cual}"]`)?.focus({ preventScroll: true }); },
  juntar: (d) => { const i = +d.i; S.juntas = S.juntas.includes(i) ? (i ? S.juntas.filter((x) => x !== i) : S.juntas) : [...S.juntas, i]; pintar(); $(`[data-a=juntar][data-i="${i}"]`)?.focus({ preventScroll: true }); if (S.juntas.length === JUNTAR.length) navigator.vibrate?.(20); },
  idioma: (d) => cambiarIdioma(d.i),
  empezar: async () => { S.ajustes.visto = 1; await guardarAjustes(); if (leerRuta().tipo === 'bienvenida') volver(); else { pintar(); scrollTo(0, 0); $('#vista').focus({ preventScroll: true }); } },
  'ver-bienvenida': () => { S.juntas = [0]; location.hash = '#/bienvenida'; },
  'borrar-app': () => abrirHoja('¿Borrar todo?', '<p>No se puede deshacer si no tienes una copia.</p><p class="acciones"><button type="button" data-a="exportar">Guardar copia primero</button><button type="button" class="peligro" data-a="borrar-app-si">Borrar todo</button></p>'),
  'borrar-app-si': async () => { if (R.sonando) alternar(); await desconectar(); for (const a of ['escuchas', 'pistas', 'catalogo', 'varios']) await db.vaciar(a); clearTimeout(relojEntrada); removeEventListener('pagehide', guardarLugar); try { localStorage.removeItem(ENTRADA); localStorage.removeItem(LUGAR); } catch { /* nada guardado */ } olvidarBusquedas(); location.hash = '#/inicio'; location.reload(); },
  'borrar-seguro': async () => { await desconectar(); await db.vaciar('escuchas'); await db.borrar('varios', 'analisis'); olvidarAnalisis(); S.escuchas = []; guardarEntrada(); invalidar(); cerrarHoja(); pintar(); avisar('Escuchas borradas.'); },
};
const deseos = accionesDeseos({ pintar, avisar, abrirHoja, cerrarHoja }); const videos_ = accionesVideo({ volver, avisar, repintarVideo: () => pintar() }); const alarmas_ = accionesDespertar({ pintar: () => { if (leerRuta().tipo === 'despertar') pintar(); }, avisar, abrirHoja, cerrarHoja });
Object.assign(deseos.formas, videos_.formas, alarmas_.formas);
/** Lo compartido: primero el video que alguna canción estaba pidiendo; si no, una canción por oír. */
const compartieron = async (texto, asunto) => { const k = await videoPedido(texto); if (k) { andarA(ruta('video', k)); return avisar('Video guardado para esa canción.'); } deseos.recibir(texto, asunto); };
const amigos_ = formasAmigos({ pintar, avisar }); $('#hoja').addEventListener('close', cerrarOido); $('#hoja').addEventListener('close', cerrarVoz); $('#hoja').addEventListener('close', () => { const a = $('#aviso'); if ($('#hoja').contains(a)) document.body.append(a); });
// ---- La voz y el modo fácil hacen lo mismo: poner algo sin buscarlo ----
const ponerRadio = (e) => { const r = S.ajustes.radio; r.recientes = [e, ...r.recientes.filter((x) => x.id !== e.id)].slice(0, 12); guardarAjustes(); tocar([e], 0, false); };
function ponerAlgo(que) {
  const { lista, mapa } = gruposBib(); const radio = S.ajustes.radio.favs[0] || S.ajustes.radio.recientes[0];
  if (que === 'favoritas') { let l = Object.keys(S.ajustes.gustan).map((k) => mapa.get(k)).filter(Boolean); if (!l.length) l = porEscuchas(todasLasObras()).slice(0, 40).map((o) => mapa.get(o.k)).filter(Boolean); if (l.length) { tocarGrupos(l, '', true); return { deja: true }; } return { t: 'Todavía no hay favoritas en este equipo. Toca el corazón de una canción y queda aquí.', di: true }; }
  if (que === 'azar' && lista.length) { tocarGrupos(lista, '', true); return { deja: true }; }
  if (radio) { ponerRadio(radio); return { deja: true }; } andarA('#/radio'); return { t: 'Escoge una emisora: la próxima vez suena de una.', di: true, abierta: true };
}
function cambiarVolumen(n) { const s = S.salida; if (!s?.max) return false; s.vol = Math.max(0, Math.min(s.max, s.vol + n)); window.LMAndroid.orden(JSON.stringify({ o: 'volumen', v: s.vol })); return true; }
/** Cumple una orden dicha o escrita. `antes`: la música sonaba cuando se abrió el micrófono. */
async function hacerVoz(a, q, antes) {
  if (a === 'barrio') { andarA('#/barrio'); return {}; } if (a === 'jam') { andarA('#/jam'); return {}; } if (a === 'carro') { andarA('#/carro'); ACCIONES['carro-ruta'](); return {}; } if (a === 'corrido') { ACCIONES['mezcla-sola'](); return {}; } if (a === 'locutor') { await prenderLocutor(); return {}; } if (a === 'programa') { await ACCIONES.programa(); return { deja: true }; }
  const f = enFoco(); const nada_ = { t: 'No suena nada ahora.', di: true };
  if (a === 'pausa') return { t: 'En pausa.', deja: true }; if (a === 'sigue') { if (!f) return ponerAlgo('azar'); if (!antes) alternarFoco(); return {}; }
  if (a === 'siguiente' || a === 'anterior') { if (!f) return nada_; if (antes) { alternarFoco(); await espera(250); } avanzarFoco(a === 'siguiente' ? 1 : -1); return { deja: true }; }
  if (a === 'sube' || a === 'baja') return cambiarVolumen(a === 'sube' ? 2 : -2) ? {} : { t: 'Desde aquí no se puede cambiar el volumen: usa el de tu equipo.', di: true };
  if (a === 'que') return f ? { t: dichoDe(f), di: true } : nada_; if (a === 'gusta') { if (!f) return nada_; S.ajustes.gustan[f.k] ||= Date.now(); await guardarAjustes(); return { t: 'Quedó en tus favoritas.' }; }
  if (['favoritas', 'azar', 'radio'].includes(a)) return ponerAlgo(a); if (a === 'letra' || a === 'facil') { andarA(`#/${a}`); return {}; } if (a === 'escena') { andarA(`#/escena/${S.ajustes.escena || 'viaje'}`); return {}; }
  if (a === 'maestro') { S.ajustes.guia = true; await guardarAjustes(); andarA('#/mr-music'); return {}; } if (['dj', 'estudio', 'cine'].includes(a)) { andarA(`#/${a}`); return {}; } if (a === 'fila') { andarA('#/mando'); return {}; }
  if (a === 'dormir') { dormirEn(30); return { t: 'La música se apaga en 30 minutos.', di: true }; }
  if (a === 'pon') { const h = hallarMias(sinSobras(q)); if (h.l.length) { tocarGrupos(h.l, h.l[0].k, !!h.artista); return { deja: true }; } const e = S.ajustes.radio.favs.find((x) => cuadre(llave(x.ti), sinSobras(q), true)); if (e) { ponerRadio(e); return { deja: true }; } andarA('#/buscar'); $('#busca-todo').value = q; buscarEnTodo(q); return { t: `No tienes «${q}» en este equipo. Mira lo que apareció.`, di: true }; }
  if (!S.ajustes.enLinea) return { t: 'La radio necesita «Reconocer canciones en línea», en Ajustes.', di: true }; const fav = S.ajustes.radio.favs.find((x) => cuadre(llave(x.ti), q, true)); if (fav) { ponerRadio(fav); return { deja: true }; }
  const l = await hallarRadio(q, 40).catch(() => []); if (l.length) { ponerRadio(l[0]); return { t: `Sintonizando ${l[0].ti}.`, deja: true }; } return { t: `No encontré la emisora «${q}».`, di: true };
}
iniciarAlcance({ avisar, abrirHoja, cerrarHoja, jam: alJam, andarA, buscar: (q) => { const n = $('#busca-todo'); if (n) n.value = q; buscarEnTodo(q); }, puesta: () => { if (leerRuta().tipo === 'mando') scrollTo(0, 0); } }); iniciarFila({ avisar, abrirHoja, vaciarCola, jam: alJam, verVideo: (k) => andarA(ruta('video', k)) }); iniciarVideo({ nombres, avisar, irCine: () => andarA('#/cine'), mover: andarA }); iniciarRetos(avisar); iniciarGuia({ andarA }); iniciarPrestada({ avisar, andarA, buscar: (q) => { andarA('#/buscar'); const n = $('#busca-todo'); if (n) { n.value = q; n.focus(); } buscarEnTodo(q); }, salir: (s, q) => { const u = /^https?:/i.test(q) ? q : `https://open.spotify.com/${q.split(':').slice(1).join('/')}`; if (ES_ANDROID) window.LMAndroid.abrirEn(SERVICIOS[s].pkg, '@', u, '', ''); else window.open(u, '_blank', 'noopener'); } }); iniciarEmocion({ nombrar: nombres, avisar, foco: enFoco, pintar: () => { if (['siente', 'calma'].includes(leerRuta().tipo)) pintar(); }, aqui: () => leerRuta().tipo === 'siente' && !leerRuta().k, dur: () => R.dur, medir: async (f, k) => { const p = await sabida(f); if (!p || enFoco()?.k !== k) return; estudiarSentir(f, k, p); if (leerRuta().tipo === 'siente') pintar(); } }); iniciarCalma({ puente: vPuente, aviso: avisar, pintar, sesion: (animo) => { ACCIONES.animo({ k: animo }); return ACCIONES.sesion(); } }); iniciarBola({ andarA, hacer: hacerVoz, abrirHoja, cerrarHoja, avisar, alternar: alternarFoco, leccion: () => ACCIONES['mr-abrir'](), toma: () => { if (leerRuta().tipo === 'cine') return ACCIONES['cine-toma'](); const f = enFoco(); if (!f) return; otraToma(f.k); escenaActiva().k = ''; pintarEscena(leerRuta().k); }, buscar: (q) => { andarA('#/buscar'); $('#busca-todo').value = q; buscarEnTodo(q); } });
iniciarKaraoke({ pintar, avisar, abrirHoja, cerrarHoja, guardar: hojaAudio, sonido: () => { if (!ES_ANDROID) refrescarSonido(); } }); iniciarDj({ presentar: presentarYa, temas: temasMios, abrirHoja, cerrarHoja, avisar, pintar, guardar: hojaAudio }); iniciarEstudio({ pintar, avisar, abrirHoja, cerrarHoja, entregar, leer: leerEtiquetas });
iniciarVoz({ foco: enFoco, alternar: alternarFoco, abrirHoja, cerrarHoja, avisar, hacer: hacerVoz }); deseos.formas.orden = ordenEscrita;
APORTA.listas = tarjetasGenero; APORTA.genero = nombreGenero; APORTA.sinArchivo = () => ES_ANDROID || puedeAqui('youtube');
iniciarMano({ avisar, abrirHoja, cerrarHoja, pintar: repintar, nombres, pasar: (n) => avanzarFoco(n), genero: (k) => ACCIONES['genero-de']({ k }), todas: () => { const { tipo, k } = leerRuta(); const l = tipo === 'biblioteca' ? listaVisible().map((g) => g.k) : ['lista', 'artista-bib', 'album-bib', 'genero'].includes(tipo) ? (tipo === 'lista' ? S.ajustes.listas.find((x) => x.id === k)?.ks || [] : gruposDe(tipo, k).map((g) => g.k)) : []; return l.length ? l : [...new Set([...document.querySelectorAll('li.fila[data-ob]')].map((x) => x.dataset.ob))]; } }); Object.assign(ACCIONES, accionesMano);
Object.assign(ACCIONES, { invitar: () => abrirHoja('Invita a tus amigos', `<div class="invita"><div>${dibujoCuadros(WEB, 'Código para abrir Like Music')}<p>Que apunten la cámara aquí, o mándales el enlace.</p><p class="nota dir">${esc(WEB)}</p></div></div><p class="acciones">${boton('mandar-invitacion', 'Mandar el enlace', { ic: 'compartir', clase: 'principal' })}</p>`), 'mandar-invitacion': () => compartirTextoJ(`Mira Like Music: tu música con escenas que bailan al compás. ${WEB}`) });
Object.assign(ACCIONES, accionesBarrio, accionesAqui, accionesPrestada, accionesMapa, accionesGenero({ abrirHoja, cerrarHoja, avisar, pintar: repintar, tocarGrupos }), accionesVoz, {
  'facil-poner': (d) => { const x = ponerAlgo(d.que); if (x.t) avisar(x.t); }, 'facil-volumen': (d) => { cambiarVolumen(+d.n * 2); avisar(`Volumen: ${Math.round((S.salida.vol / S.salida.max) * 100)} %`); }, 'acceso-android': () => window.LMAndroid.pedir('accesibilidad'),
  atajos: () => abrirHoja('Atajos del teclado', `${tablaAtajos()}<p class="nota">Se apagan en <a href="#/accesible">Accesibilidad</a>.</p>`),
}, accionesFila, accionesAlcance, accionesLocutor, accionesCalma(), accionesJuegos({ andarA, pintar, avisar }), accionesEmocion, accionesLeer, accionesColores({ pintar }), accionesBola, { 'luces-no': () => { cerrarHoja(); pintar(); }, 'luces-si': async () => { (S.ajustes.acceso ||= {}).intensas = true; S.ajustes.acceso.liso = false; await guardarAjustes(); cerrarHoja(); pintar(); avisar('Luces intermitentes prendidas.'); } }, accionesJam, accionesCorrido, accionesAntena, { 'corte-visto': async () => { S.ajustes.corteVisto = Date.now(); await guardarAjustes(); pintar(); } }, accionesRetos, accionesDj, accionesEstudio, accionesATiempo({ abrirHoja }), accionesCarro({ andarA }), accionesTele, accionesCine({ pintar, otraEscena: () => { const f = enFoco(); if (f) escenaActiva().k = ''; pintarCine(); }, abrirHoja, vFila, avisar }), accionesGuia({ pintar, avisar }), videos_.acciones, alarmas_.acciones, { 'medir-ajenas': () => window.LMAndroid.pedir('microfono') }, deseos.acciones, accionesSala({ pintar, avisar, abrirHoja, cerrarHoja }), accionesKaraoke, accionesRadio({ pintar, avisar }), accionesBuscar(), accionesCinta({ abrirHoja, avisar, entregar, escena: escenaActiva, pistaDe: (id) => { const p = S.pistas.find((x) => x.id === id); return p && !p.url ? p : null; }, textoDeCinta: (k) => { const { ti, ar } = nombres(k); return { titulo: ti, artista: ar }; } }), accionesMando({ pasar: { alternar: alternarFoco, avanzar: avanzarFoco } }), accionesAmigos({ pintar }), accionesOido({ pintar, avisar, abrirHoja, tocar, buscar, tonoEn, melodiaDe, saltoMel: SALTO_K / 1000, temas: async () => (await temasMios()).map((t) => ({ id: t.id, n: t.n, d: enCuadros([...t.partes.A.mel, ...t.partes.B.mel].flatMap((f, i, l) => { if (!(f >= 0)) return []; let d = 1; while (d < 8 && i + d < l.length && !(l[i + d] >= 0)) d++; return [[alturaMel(t, f), d]]; }), pasoSeg(t) * 10) })) }), { 'frase-fuera': (d) => { cerrarHoja(); buscarFrase(d.x); } }, accionesEspejo({ pintar }), ACCIONES_LETRA, accionesTrivia({ pintar, abrirHoja, cerrarHoja, entregar, tarjeta, avisar }), {
  'voz-mia': (d) => { const p = pistasDe(d.k)[0]; const ms = posFoco(); const f = enFoco(); if (!p) return; if (f?.tipo === 'ext' && f.suena) alternarFoco(); tocar([p], 0, false); setTimeout(() => buscar(ms), 400); if (!d.aqui && leerRuta().tipo !== 'karaoke') andarA('#/karaoke'); }, 'quitar-cola': (d) => quitarDeCola(+d.i), 'subir-cola': (d) => subirEnCola(+d.i),
  'saltar-a': (d) => { if (tocarLinea(+d.t)) return; buscarFoco(+d.t); if (!enFoco()?.suena) alternarFoco(); setTimeout(seguirLetra, 60); },
  'escribir-letra': () => { const p = pistaLetra(); if (!p) return; abrirHoja('Letra', `<form data-f="letra" class="apilado"><label>Pega aquí la letra<textarea name="x" rows="12" maxlength="60000">${esc(textoLetra())}</textarea></label><button class="principal">Guardar letra</button></form>`); },
  'elegir-lrc': () => elegir('#f-lrc'),
});
$('#f-lrc').onchange = async (e) => { const p = pistaLetra(); const f = e.target.files[0]; if (!p || !f) return; if (f.size > 200000) return avisar('Ese archivo no parece una letra.'); await ponerLetra(p, await f.text()); pintar(); };
/** Los .lrc que vienen junto a la música se guardan solos cuando se llaman igual que la canción. */
async function unirLetras(entradas, archivos) {
  const base = (n) => n.replace(/\.[^.]+$/, '').toLowerCase(); const l = new Map(archivos.filter((f) => /\.lrc$/i.test(f.name) && f.size < 200000).map((f) => [base(f.name), f])); let n = 0;
  if (l.size) for (const { f } of entradas) { const x = l.get(base(f.name)); const p = x && S.pistas.find((y) => y.id === `w:${f.name}:${f.size}`); if (p) { await ponerLetra(p, await x.text()); n++; } }
  if (n) avisar(`${plural(n, 'letra guardada', 'letras guardadas')}.`);
}
/** La clave, tocada: 24 pulsos, dos vueltas, con el golpe más agudo en la primera hora. */
let clavando = 0;
function oirClave() {
  const k = claveDe(datos().resumen.horas); if (!k) return; if (R.sonando) alternar(); const mio = ++clavando; const Ctx = window.AudioContext || window.webkitAudioContext; const c = new Ctx(); const p = 0.13; const t0 = c.currentTime + 0.1;
  const toc = (t, f, v, d) => { const o = c.createOscillator(); const g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02); };
  for (let i = 0; i < 48; i++) { const h = i % 24; if (k.golpes.includes(h)) toc(t0 + i * p, h === k.golpes[0] ? 1150 : 860, 0.5, 0.12); else toc(t0 + i * p, 300, 0.05, 0.03); if (h % 6 === 0) toc(t0 + i * p, 82, 0.4, 0.2); }
  let antes = -1; const seguir = () => { const i = Math.floor((c.currentTime - t0) / p); if (mio !== clavando || i >= 48 || leerRuta().tipo !== 'galeria') { c.close(); if (mio === clavando) pintarGaleria(vista); return; } if (i !== antes && i >= 0) { antes = i; const l = $('canvas[data-obra=clave]'); if (l) pintarGaleria(l.parentElement, i % 24); } requestAnimationFrame(seguir); }; seguir();
}
function filasUnir(cand, k, texto) { const t = texto.toLowerCase(); const l = cand.filter((o) => `${o.titulo} ${o.artista}`.toLowerCase().includes(t)); return (l.length ? l : cand).slice(0, 40).map((o) => opcion('unir-con', `<strong>${esc(o.titulo)}</strong><small>${esc(o.artista)} · ${veces(o.n)}</small>`, { k, con: o.k })).join('') || '<li class="nota">No hay otras canciones escuchadas todavía.</li>'; }

document.addEventListener('click', (e) => {
  if (e.target.closest('.tablas[data-escena] :is(header,footer)')) mostrarMandos();
  if (e.target.closest('#todo :is(.fila a,.fila button)')) anotarBusqueda();
  const b = e.target.closest('[data-a]'); if (b) { const f = ACCIONES[b.dataset.a]; if (f) { contarReto(b.dataset.a); if (b.closest('.mas-c')) cerrarHoja(); (async () => f(b.dataset, b))().catch((x) => { console.error(x); avisar('Eso no funcionó. Intenta otra vez.'); }); } return; }
  leer(e);
});
const leer = (e) => { const b = e.target.closest?.('[data-lee]'); if (b) b.closest('figure').querySelector('output').textContent = b.dataset.lee; };
document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') leer(e); }); document.addEventListener('focusin', leer);
/** Llevarse los nombres: toda la biblioteca, lo que te gusta, una lista o lo que has oído. */
const cualesNombres = () => { const { lista, mapa } = gruposBib(); const oidas = porEscuchas(todasLasObras()); return [['todas', 'Tu biblioteca', lista.map((g) => g.k)], ['oidas', 'Todo lo que has oído', oidas.map((o) => o.k)], ['gustan', 'Las que te gustan', Object.keys(S.ajustes.gustan)], ['deseos', 'Por oír', Object.keys(S.ajustes.deseos)], ...S.ajustes.listas.map((l) => [`l:${l.id}`, l.n, l.ks])].filter((x) => x[2].length).map((x) => [...x, mapa]); };
const HACE_N = { nombres: () => { const l = cualesNombres(); if (!l.length) return avisar('Todavía no hay canciones.'); return abrirHoja('Llevarte los nombres', vNombres(l.map(([k, n, ks]) => [k, n, ks.length]))); }, 'nombres-ya': async (d) => {
  const de = $('#nom-de').value; const [, n, ks] = cualesNombres().find(([k]) => k === de); const o = todasLasObras(); const l = ks.map((k) => ({ ...nombres(k), al: pistasDe(k)[0]?.al || '', n: o.get(k)?.n || 0 })); if (d.k === 'copia') { try { await navigator.clipboard.writeText(escribirNombres(l, 'txt')); cerrarHoja(); avisar('Copiados. Ya los puedes pegar.'); } catch { avisar('No se pudo copiar. Usa «Texto».'); } return undefined; }
  cerrarHoja(); return entregar(new Blob([escribirNombres(l, d.k)], { type: FORMAS_N[d.k][2] }), `${n.replace(/[\\/:*?"<>|]/g, '').trim() || 'canciones'}.${d.k}`); } };
document.addEventListener('input', (e) => {
  if (escribirC(e.target) || buscarC(e.target) || buscarBaul(e.target) || moverG(e.target)) return;
  if (moverToma(e.target) || moverAjena(e.target) || buscarFila(e.target) || buscarAlcance(e.target) || buscarJam(e.target) || moverCorrido(e.target) || moverDj(e.target) || moverEstudio(e.target)) return; if (moverDinamico(e.target) || moverSala(e.target) || moverLetraAcceso(e.target)) return; if (e.target.id === 'nivel-oido') moverOido(+e.target.value);
  if (e.target.dataset.k && e.target.closest('.cabina')) { e.target.nextElementSibling.textContent = moverCabina(e.target.dataset.k, +e.target.value); refrescarSonido(); }
  if (e.target.id === 'busca-grupo') { S.buscaGrupo = e.target.value; clearTimeout(relojG); relojG = setTimeout(() => { pintar(); const n = $('#busca-grupo'); n?.focus({ preventScroll: true }); n?.setSelectionRange(n.value.length, n.value.length); }, 220); return; }
  if (e.target.id === 'busca-lista') { const q = llave(e.target.value); for (const n of $$('#mis-listas li')) n.hidden = !!q && !llave(n.textContent).includes(q); return; }
  if (e.target.id === 'busca-todo') return buscarEnTodo(e.target.value); if (moverCinta(e.target)) return;
  if (e.target.id === 'busca') { S.busqueda = e.target.value; $('#resultados').innerHTML = vResultados(); montarLargas(vista); }
  if (e.target.id === 'filtro-radio') filtrarEmisoras(e.target.value);
  if (e.target.id === 'busca-unir') { const { k } = e.target.dataset; $('#unir-lista').innerHTML = filasUnir(porEscuchas(todasLasObras()).filter((o) => o.k !== k), k, e.target.value); }
  if (e.target.id === 'avance-versus') { moviendoVersus = true; $('#vpos').textContent = reloj(+e.target.value); }
  if (e.target.id === 'avance') { arrastrando = true; moverTema((e.target.value / e.target.max) * 100); $('#tpos').textContent = reloj(+e.target.value); }
});
let arrastrando = false;
document.addEventListener('change', async (e) => {
  if (await cambioTierra(e.target) || await cambioAtril(e.target)) return;
  const t = e.target; if (t.id === 'avance-versus') { moviendoVersus = false; return irDuelo(+t.value / 1000); } if (t.id === 'avance') { arrastrando = false; return buscar(+t.value); }
  if (t.id === 'avance-mando') return buscarFoco(+t.value); if (t.dataset.ajena !== undefined || soltarTonoToma(t) || cambioPrestada(t) || cambioFila(t) || cambioJam(t) || cambioLocutor(t) || await cambioCorrido(t) || cambioGuia(t, pintar) || soltarDj(t) || soltarEstudio(t)) return; if (t.dataset.ac === 'intensas' && t.checked) { t.checked = false; return abrirHoja('Luces intermitentes', `<p>Los destellos repetidos pueden causar convulsiones en personas con epilepsia fotosensible, incluso si nunca han tenido una.</p><p>Si alguien se marea o ve raro, apaga la pantalla. No las uses con niños ni mientras alguien maneja.</p><p class="acciones">${boton('luces-no', 'Dejarlas apagadas', { clase: 'principal' })}${boton('luces-si', 'Entiendo, prenderlas', { clase: 'leve' })}</p>`); } if (await cambioAcceso(t, (k) => { pintar(); if (k === 'mono') refrescarSonido(); }) || await alarmas_.cambio(t) || await soltarDinamico(t) || await soltarSala(t, pintar)) return;
  const c = t.dataset.c; if (!c) return; if (c === 'idioma') return cambiarIdioma(t.value);
  if (c === 'app') S.ajustes.apps[t.dataset.p].si = t.checked; else S.ajustes[c] = t.type === 'checkbox' ? t.checked : t.value;
  if (c === 'tema') vestir(); if (c === 'ambiente') pintarMini(); if (c === 'fotos' || c === 'ordenG') pintar(); await guardarAjustes(); if (c === 'parejo') refrescarSonido(); if (c === 'reconocer' && t.checked) arreglarNombres();
});
document.addEventListener('submit', (e) => { mandaron(e).catch((x) => { console.error(x); avisar('Eso no funcionó. Intenta otra vez.'); }); });
async function mandaron(e) {
  e.preventDefault(); const f = e.target; const d = Object.fromEntries(new FormData(f)); if (f.dataset.f === 'aqui') return formaAqui(d); if (f.dataset.f === 'pegada') return formaPegada(d); if (deseos.formas[f.dataset.f]) return deseos.formas[f.dataset.f](d, f.dataset); if (amigos_[f.dataset.f]) return amigos_[f.dataset.f](d); if (f.dataset.f === 'radio') { document.activeElement?.blur(); return buscarRadio(d.q, pintar); } if (f.dataset.f === 'radio-propia') { document.activeElement?.blur(); return agregarEmisora(d, avisar, pintar); }
  if (formasJam[f.dataset.f]) return formasJam[f.dataset.f](d); if (f.dataset.f === 'bola') return preguntarBola(d.x); if (f.dataset.f === 'ba-busca') { document.activeElement?.blur(); return andarA(ruta('barrio', d.x.trim())); } if (f.dataset.f === 'baul') return guardarBaul(d); if (f.dataset.f === 'baul-con') return sentarseBa(d.x); if (f.dataset.f === 'mr') { document.activeElement?.blur(); return preguntarMr(d.x); } if (f.dataset.f === 'pide-tema') return pedirTema(d.x); if (f.dataset.f === 'nombre-g') return nombrarG(d.x); if (f.dataset.f === 'tema') { nombrarTema(d.x); return; }
  if (f.dataset.f === 'antena') return escribirAntena(f);
  if (f.dataset.f === 'frase') { const l = fraseEn(await cargarLetras(), d.x).map((x) => x.split('#')[0]); if (!l.length) { cerrarHoja(); return buscarFrase(d.x); } return abrirHoja('Un pedazo de la letra', `<ul class="opciones">${l.map((o) => `<li><a class="btn" href="${ruta('cancion', o)}">${esc(todasLasObras().get(o)?.titulo || o.split('|')[1] || o)}</a></li>`).join('')}</ul><p class="acciones">${boton('frase-fuera', 'Ninguna: buscar en internet', { ic: 'afuera', d: { x: d.x } })}</p>`); }
  if (f.dataset.f === 'nacio') { document.activeElement?.blur(); if (!ponerNacio(d.x)) avisar('Escribe un año válido.'); return pintar(); }
  if (f.dataset.f === 'versus') { if (d.v0 === d.v1) return avisar('Escoge dos versiones distintas.'); const ps = pistasDe(E.k); E.par = [d.v0, d.v1].map((id) => ps.find((p) => p.id === id)); E.revelado = false; cerrarHoja(); cerrarDuelo(); pintarVersus(E.k); prepararVersus(); }
  if (f.dataset.f === 'letra') { const p = pistaLetra(); if (p) await ponerLetra(p, d.x); cerrarHoja(); pintar(); }
  if (f.dataset.f === 'lista') { const l = { id: Date.now().toString(36), n: d.n.trim(), ks: f.dataset.k ? f.dataset.k.split('\n') : [] }; S.ajustes.listas.push(l); await guardarAjustes(); cerrarHoja(); pintar(); avisar(`Lista «${l.n}» creada.`); }
  if (f.dataset.f === 'renombrar') { const l = S.ajustes.listas.find((x) => x.id === f.dataset.id); if (l && d.n.trim()) { l.n = d.n.trim(); await guardarAjustes(); } cerrarHoja(); return pintar(); }
  if (f.dataset.f === 'traer-lista') return recibirLista(listaAjena(d.x), d.n.trim());
  if (f.dataset.f === 'corregir') {
    const k = f.dataset.k; const nk = analizar({ ti: d.ti, ar: d.ar }).obra; cerrarHoja();
    if (nk === k) return informar(k, true);
    // Corregir es una unión: la obra mal escrita apunta a la bien escrita, y se puede deshacer.
    S.vistaSuelta = { k: nk, ti: d.ti.trim(), ar: d.ar.trim() }; S.ajustes.uniones[k] = nk; delete S.ajustes.uniones[nk]; await guardarAjustes(); invalidar(); const ps = pistasDe(k); if (ps.length) await corregirPistas(ps, d.ti.trim(), d.ar.trim()); location.replace(ruta('cancion', nk));
  }
}
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'busca-todo') { e.target.blur(); const n = $('#todo .fila button.toca, #todo .fila a'); if (n && !ES_ANDROID && e.target.value.trim()) n.click(); return; } if (e.target.closest('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey || !rige('atajos')) return; const letra_ = e.key.toLowerCase(); if (letra_ === 'u' && vuelta_) return ACCIONES.deshace(); if (!$('#hoja').open && 'npv?'.includes(letra_) && letra_.length === 1) { if (letra_ === '?') return ACCIONES.atajos(); if (letra_ === 'v') return hablarle(); if (enFoco()) avanzarFoco(letra_ === 'n' ? 1 : -1); return; } if (e.key === '/' && !$('#hoja').open && !OSCURAS.includes(leerRuta().tipo)) { e.preventDefault(); if (CON_ALCANCE.includes(leerRuta().tipo)) ACCIONES.alcance(); else if (leerRuta().tipo === 'buscar') $('#busca-todo').focus(); else andarA('#/buscar'); return; } if (e.target.closest('button,a')) return; if (e.code === 'Space' && enFoco() && !entera()) { e.preventDefault(); alternarFoco(); } });

/** En un juego o un rato de calma la canción cambia sin volver a empezar la pantalla. */
function refrescarMomento() { const b = $('#j-capa [data-a=foco-alternar]') || $('.tablas [data-a=foco-alternar]'); const f = enFoco(); if (b) { b.innerHTML = icono(f?.suena ? 'pausa' : 'play'); b.setAttribute('aria-label', f?.suena ? 'Pausar' : 'Reproducir'); } }
/** En la web, las escenas ven el sonido de las emisoras que lo permiten. */
let soltarWeb = null; let webDe = '';
function oidoWeb() { if (ES_ANDROID) return; const e = actual(); const va = e?.url && R.sonando && (S.ajustes.radio.charla || ['escena', 'cine', 'sentir', 'juegos', 'calma'].includes(leerRuta().tipo)) ? e.id : ''; if (va === webDe) return; soltarWeb?.(); soltarWeb = null; webDe = va; if (va) { limpiarVivo(); soltarWeb = oirEmisora(ponerLuego); } if (!soltarWeb && va) ponerVivo(null); }
alCambiar((que) => {
  if (que === 'tiempo') { const h = $('#hilo'); if (h) h.style.width = `${R.dur ? (R.pos / R.dur) * 100 : 0}%`; const a = $('#avance'); if (a && !arrastrando) { a.max = Math.round(R.dur) || 1; a.value = R.pos; moverTema(); $('#tpos').textContent = reloj(R.pos); $('#tdur').textContent = reloj(R.dur); } return; }
  if (que === 'pista' || que === 'cola') pasoCorrido(); if (que === 'fin') return alAcabar(); if (que !== 'escucha' && que !== 'error') pasoJam(que); if (que === 'pista' || que === 'estado') { const p = actual(); if (p && !p.url) { gastarFila(obraDePista(p)); anotarOida(obraDePista(p)); } if (que === 'pista') { oirAntena(); mandarReserva(); } seguirAntenaWeb(); oidoWeb(); }
  if (que === 'pista' || que === 'estado') { contarYo(); volverAlLibro(); if (leerRuta().tipo === 'inicio') refrescarSigue(); else if (leerRuta().tipo === 'leer') repintar(); }
  if (que === 'error') { if (!otraEmisora()) avisar(R.error); if (['radio', 'emisoras'].includes(leerRuta().tipo)) repintar(); }
  if (que === 'pista' && S.ajustes.estetica === 'cambia' && vestir()) repintar(); else if (que === 'pista' && leerRuta().tipo === 'biblioteca') moverLargas(true);
  pintarMini(); if (que === 'pista' || que === 'cola') mandarCarro(); if (['sonando', 'karaoke', 'atril', 'sentir', 'facil', 'carro'].includes(leerRuta().tipo) || que === 'escucha' || (que === 'pista' && ['letra', 'radio', 'emisoras', 'sonido'].includes(leerRuta().tipo))) repintar(); if (leerRuta().tipo === 'escuela' && leerRuta().k === 'idiomas') repintar(); if (leerRuta().tipo === 'mando' && !refrescarMando()) repintar(); if (entera()) refrescarMomento(); if (leerRuta().tipo === 'escena') pintarEscena(leerRuta().k); if (leerRuta().tipo === 'cine') pintarCine(); if (leerRuta().tipo !== 'sonando') refrescarFila();
});

matchMedia('(prefers-color-scheme: dark)').addEventListener('change', vestir);

/** Al abrir se ve de una la última pantalla de Inicio, quieta, mientras se leen las escuchas. Con diez años de historia son varios segundos. */
const ENTRADA = 'lm-entrada'; let relojEntrada = 0;
function guardarEntrada() {
  clearTimeout(relojEntrada); if (!S.escuchas.length || S.ajustes.ejemplo) { try { localStorage.removeItem(ENTRADA); } catch { /* nada guardado */ } return; }
  relojEntrada = setTimeout(() => { try {
    if (leerRuta().tipo !== 'inicio') return;
    const r = document.documentElement; localStorage.setItem(ENTRADA, JSON.stringify({ h: vista.innerHTML.replace(/<img[^>]*blob:[^>]*>/g, ''), e: r.dataset.e, o: r.classList.contains('oscuro'), c: r.style.cssText, i: IDIOMA }));
  } catch { /* sin espacio o sin permiso: se abre como siempre */ } }, 1200);
}
/** Guarda el idioma y vuelve a abrir la app con él. Vacío es el del sistema. */
function cambiarIdioma(v) {
  clearTimeout(relojEntrada); try { localStorage.removeItem(ENTRADA); if (v) localStorage.setItem(LLAVE_IDIOMA, v); else localStorage.removeItem(LLAVE_IDIOMA); } catch { return avisar('Este navegador no deja guardar el idioma.'); }
  if (ES_ANDROID) window.LMAndroid.idioma(v); location.reload();
}
function mostrarEntrada() {
  try { const x = JSON.parse(localStorage.getItem(ENTRADA)); if (!x || (x.i || 'es') !== IDIOMA || leerRuta().tipo !== 'inicio') return; const r = document.documentElement; r.dataset.e = x.e; r.classList.toggle('oscuro', x.o); r.style.cssText = x.c; r.dataset.v = 'inicio'; vista.innerHTML = x.h; vista.inert = true; } catch { /* se abre como siempre */ }
}
/** La obertura sale al abrir la app de verdad: no en un enlace, ni al volver al rato, ni con «Sin golpes de luz». */
function estrenar(directo) { let hace = 0; try { hace = Date.now() - (+localStorage.getItem('lm-obertura') || 0); localStorage.setItem('lm-obertura', Date.now()); } catch { return; } if (esVisita || rige('liso') || hace < 18e5 || (directo && !/^#\/(inicio)?$/.test(location.hash)) || !S.ajustes.visto) return; const k = queViste(); const s = SENTIRES[sentidoDe(k)?.a]; const m = mineralDe(k); abrirObertura({ e: esteticaDe(k), col: s ? s.luz : [m[1], m[4]], piezas: PIEZAS_MARCA, tintas: TINTAS_MARCA, quien: quienSale('puerta', vibraAhora(k, null, generoCine(k))) }); }
async function arrancar() {
  const directo = location.hash || location.search; if (ES_TV) document.documentElement.classList.add('tv'); volverAlLugar(); if (!esVisita) mostrarEntrada();
  const regreso = recibirRegreso();
  try { await cargarEstado(); } catch { S.ajustes = { ...AJUSTES_BASE }; avisar('Este navegador no deja guardar datos. Sal del modo privado para conservar tus escuchas.'); }
  if (S.estrena) { guardarAjustes().catch(() => {}); setTimeout(() => avisar('Like Music estrena cara. La de antes sigue en Estética, con el nombre Viñeta.'), 1800); }
  REPARTO.fijo = MUSICOS.includes(S.ajustes.elenco) ? S.ajustes.elenco : ''; presentarCompania(marcaChica()); accesoCargado(); aplicarAcceso(); vista.inert = false; vestir(); db.borrar('varios', 'spotify').catch(() => {}); // la llave que guardaban las versiones 1.0 a 1.5
  estrenar(!!directo);
  conectarLetra(() => { const r = leerRuta().tipo; if (r === 'letra' || r === 'karaoke') { pintar(); seguirLetra(); } }); conectarComparar(); await ponerNombres().catch(() => {}); if (ES_ANDROID) refrescarSonido();
  if (/^#\//.test(location.hash) && location.hash !== cimaDe(CAMINO)) CAMINO = caminoDe(location.hash); if (rige('facil') && !directo) CAMINO = caminoDe('#/facil'); if (esVisita) { CAMINO = caminoDe('#/jam'); document.body.classList.add('de-visita'); } anotarCamino(false); addEventListener('popstate', alHistorial); rutaActual = location.hash; if (leerRuta().info) pestana = 'info'; pintar(); titular(); irAltura(alturas.get(lugarDe(rutaActual)) || 0);
  const r = leerRuta(); if (r.tipo === 'cancion' && r.k) informar(r.k);
  iniciarFicha({ leer: () => S.ajustes.yo, poner: (y) => { S.ajustes.yo = y; }, guardar: () => guardarAjustes(), pintar: () => repintar(), avisar, conVuelta: avisar }); iniciarRaices({ app: 'musica', tv: ES_TV, ideas: [['Gracias a la vida', 'Una canción, quién la escribió y las voces que la grabaron'], ['Totó la Momposina', 'Quien canta: sus discos, sus conciertos y de dónde viene'], ['Clandestino Manu Chao', 'Un disco, con sus ediciones y dónde está en vinilo'], ['no hay camino, se hace camino al andar', 'Una frase, y sale de quién es']], boton, miga: () => `<header class="cab">${soloIcono('volver', 'atras', 'Volver')}</header>`, atras: () => icono('atras'), yo: () => S.ajustes.yo || {}, enLinea: () => !!S.ajustes.enLinea, avisar, andar: (r) => { location.hash = r; }, abrirHoja, cerrarHoja: () => { if ($('#hoja').open) cerrarHoja(); }, tengo: tengoR });
  Object.assign(ACCIONES, iniciarAtril({ pintar: () => { if (['atril', 'escuela'].includes(leerRuta().tipo)) pintar(); }, avisar, abrirHoja, cerrarHoja, entregar, buscar }), iniciarEscuela({ avisar, tocar }), iniciarGrabadora({ pintar, avisar, abrirHoja, cerrarHoja, guardarTema }));
  Object.assign(ACCIONES, HACE_Y, HACE_R, { 'r-libro': () => abrirHermana() }, iniciarCantar({ pintar, avisar, abrirHoja, cerrarHoja, aLibro: () => abrirHermana('taller') }), iniciarBaul({ pintar: () => repintar(), avisar, abrirHoja, cerrarHoja, poner: ponerVarias, entregar, hermana: abrirHermana }), iniciarTierra(() => { if (leerRuta().tipo === 'tierra') { repintar(); alAbrirTierra(); } }), iniciarEnLengua({ pintar: () => { if (leerRuta().tipo === 'letra') repintar(); }, abrirHoja }), HACE_N, ACCIONES_CUENTA, iniciarSalida({ avisar, abrirHoja, pintar }));
  OYENTES.pistas = () => { letrasLlegadas(); ponerNombres().then((n) => n && repintar()).catch(() => {}); clearTimeout(relojNombres); relojNombres = setTimeout(arreglarNombres, 5000); }; if (!ES_ANDROID) relojNombres = setTimeout(arreglarNombres, 5000);
  OYENTES.salida = (e) => llegoSalida(e, () => { if (['sonido', 'mando', 'facil'].includes(leerRuta().tipo)) repintar(); }); OYENTES.apps = (e) => { S.apps = e.apps; S.fm = e.fm; if (['mando', 'radio'].includes(leerRuta().tipo)) repintar(); };
  OYENTES.energia = (e) => ponerAhorro(!!e.ahorra); if (!ES_ANDROID) navigator.getBattery?.().then((b) => { const mira = () => ponerAhorro(tocaAhorrar(b.level, b.charging)); b.onlevelchange = b.onchargingchange = mira; mira(); }).catch(() => {});
  OYENTES.vista = (e) => { if (e.l) { const d = Date.now() - performance.now(); for (const [t, ...b] of e.l) ponerLuego(t - d, b); return; } ponerVivo(e.b); if (!e.b) { vivos = false; limpiarVivo(); } }; OYENTES.voz = llegoVoz; OYENTES['voz-fin'] = terminoVoz; OYENTES.acceso = (e) => { Object.assign(APARATO, { lector: !!e.lector, vibra: !!e.vibra }); if (e.lector && !rige('vioLector')) { ponerAcceso('vioLector', true); if (rige('anuncia') === 'no') ponerAcceso('anuncia', 'lector').then(() => avisar('Veo que usas lector de pantalla: te digo cada canción que empieza.', () => ponerAcceso('anuncia', 'no'))); } if (leerRuta().tipo === 'accesible') repintar(); }; OYENTES.muesca = (e) => document.body.style.setProperty('--muesca', `${e.px}px`); OYENTES.ir = (e) => { if (e.a === 'hablar') return hablarle(); andarA(`#/${e.a}`); if (e.a.startsWith('leer/')) empezarLeer(e.a.slice(5), { vuelve: true }); return undefined; }; OYENTES['sonido-apagado'] = () => { S.ajustes.sonido.todas = false; guardarAjustes(); if (leerRuta().tipo === 'sonido') repintar(); };
  OYENTES.compartido = (e) => compartieron(e.texto, e.asunto); OYENTES.retrato = (e) => { S.retrato = e.llave ? e : null; refrescarRetrato(); }; OYENTES.despertar = (e) => llegoAlarma(e).then(() => { if (leerRuta().tipo === 'despertar') repintar(); }); setTimeout(() => { mandarNativo(); alistarBase().then(mandarFamilias); }, 1500); iniciarDespertar();
  iniciarTele({ andarA, avisar, abrirHoja, cerrarHoja, tocar, ponerRadio, ponerAlgo, volver, donde: leerRuta }); enfocarPrimero(); OYENTES.puerta = llegoPuerta; OYENTES.medio = (e) => botonMedio(e.t); OYENTES.cancion = llegoCancion; OYENTES.entrada = (e) => { filaEntrada = filaEntrada.then(() => llegoArchivo(e)).catch((x) => { console.error(x); avisar('No se pudo abrir lo que llegó.'); }); };
  iniciarCarro({ pintar: () => { if (leerRuta().tipo === 'carro') repintar(); } }); iniciarCorrido({ pintar: () => repintar(), avisar }); iniciarBarrio({ avisar, pintar: () => repintar(), tipo: () => leerRuta().tipo, poner: ponerVarias, artista: (ar) => ACCIONES['oir-artista']({ ar }) }); iniciarLocutor({ avisar, frescas: frescasB, tipo: () => leerRuta().tipo, pintar: () => { if (['locutor', 'sonando', 'mando', 'auto', 'inicio'].includes(leerRuta().tipo)) repintar(); $$('[data-a=locutor]').forEach((n) => n.setAttribute('aria-pressed', ajusteLocutor().si)); }, sinOir: (l) => l.map((p) => { const a = analizar({ ti: p.ti, ar: p.ar, al: p.al, f: 'local' }); return { k: a.obra, ti: a.titulo, ar: a.artista }; }) });
  iniciarJam({ avisar, abrirHoja, cerrarHoja, refresca: refrescarFiesta, pintar: () => { if (['jam', 'inicio', 'mando', 'fiesta'].includes(leerRuta().tipo)) pintar(); }, deVideo: loDelVideo, andar: (q) => ACCIONES[q === 'pausa-video' ? 'video-pausa' : 'video-sig'](), compartir: async (r) => { const o = r.mejor || r.canciones[0]; entregar(await tarjeta({ antes: `Jam con ${enLista(r.gente.slice(0, 5))}`, grande: o.ti, n: r.canciones.length, tras: r.canciones.length === 1 ? 'canción' : 'canciones', semilla: r.canciones[0].k, despues: `La más querida: ${o.ti}, de ${o.ar || o.de}. ${plural(r.reac, 'reacción', 'reacciones')}.`, versiones: [] }), 'like-music-jam.png'); } });
  iniciarLeer({ avisar, nombrar: nombres, pintar: () => { if (leerRuta().tipo === 'leer') repintar(); } }); iniciarHermana({ alCambiar: seFueLibro, alPedir: (que, v) => { if (que === 'hola') { yoDije = ''; contarYo(); } else if (que === 'alternar') alternarFoco(); else if (que === 'sig') avanzarFoco(1); else pidioLibro(que, v); } }); if (!ES_ANDROID && rutaActual.startsWith('#/leer/')) empezarLeer(leerRuta().k);
  iniciarAntena({ base: laBase, avisar, abrirHoja, cerrarHoja });
  iniciarAqui({ avisar, nombres, pintar: (ya) => { if (ya || ['navegador', 'inicio', 'metricas'].includes(leerRuta().tipo)) repintar(); }, abrirFuera: (s, x) => salirA(s, x), contadas: (n) => { avisar(dichoNave(n)); repintar(); } });
  conectarNativo((que) => { if (que === 'atras') return volver(); if (que === 'biblioteca' && cuantasHubo !== S.pistas.length && (cuantasHubo = S.pistas.length)) avisar(`${plural(S.pistas.length, 'canción', 'canciones')} en tu biblioteca.`); if (que === 'biblioteca') mandarCarro(); if (que !== 'externa') return repintar(); contarYo(); relevoExterno(); pasoJam('estado'); pintarMini(); const r = leerRuta(); if (r.tipo === 'escena') pintarEscena(r.k); else if (r.tipo === 'cine') pintarCine(); else if (r.tipo === 'mando') { if (S.externas.length > 1 || !refrescarMando()) repintar(); } else if (['inicio', 'letra', 'karaoke', 'sentir', 'facil', 'sonando'].includes(r.tipo)) repintar(); if (['sonando', 'letra', 'karaoke'].includes(r.tipo) && enFoco()?.suena) sabida(enFoco()).catch(() => {}); });
  const llego = new URLSearchParams(location.search); if (llego.has('texto') || llego.has('enlace')) { history.replaceState(null, '', location.pathname); CAMINO = caminoDe('#/deseos'); anotarCamino(false); rutaActual = location.hash; pintar(); compartieron(`${llego.get('texto') || ''} ${llego.get('enlace') || ''}`.trim(), llego.get('titulo') || ''); }
  const ocioso = globalThis.requestIdleCallback || ((f) => setTimeout(f, 400)); setTimeout(() => ocioso(() => guardarAnalisis()), 15000); addEventListener('visibilitychange', () => { if (document.hidden) guardarAnalisis(120); });
  navigator.storage?.persist?.(); reconocerFondo(); renovarBase().catch(() => {});
  iniciarCuenta({ avisar, abrirHoja, cerrarHoja, pintar: (soloCuenta) => { if (!soloCuenta || leerRuta().tipo === 'cuenta') repintar(); } }, regreso).catch(() => {});
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !ES_ANDROID) alDiaWeb();
}
/** Lo que manda otro equipo por el wifi: las canciones las guarda Android; aquí llegan las letras, las copias y los historiales. */
let filaEntrada = Promise.resolve(); async function llegoArchivo(e) { const b = await (await fetch(`/entrada/${e.id}`)).blob(); if (/\.(lrc|txt)$/i.test(e.n)) { esperarLetra(e.n, await b.text()); return letrasLlegadas(); } await importarHistorial([new File([b], e.n)]); avisar(S.importe); }
async function letrasLlegadas() { const l = letrasListas(S.pistas); for (const [p, x] of l) await ponerLetra(p, x); if (l.length) avisar(`${plural(l.length, 'letra guardada', 'letras guardadas')}.`); }
addEventListener('lm-radio', ({ detail: d }) => { if (d.ms > 5000) { sumarRadio(d.id, d.n, d.ms); guardarAjustes(); } });
/** Like Book sabe qué suena aquí: calla su propia música y muestra los controles junto a la hoja. */
let yoDije = ''; function contarYo() { const f = enFoco(); const x = `${!!f?.suena}|${f?.p?.ti || ''}`; if (x === yoDije) return; yoDije = x; const n = f?.tipo === 'local' ? nombres(f.k) : f?.p; contarH(!!f?.suena, n?.ti, n?.ar); }
/** Las pestañas de la biblioteca solo llevan fondo cuando ya van pegadas arriba. */
let ojoPega = null; function vigilarPestanas() { ojoPega?.disconnect(); const n = $('#busca'); const raiz = document.documentElement; if (!n) return raiz.classList.remove('pegadas'); ojoPega ||= new IntersectionObserver((l) => raiz.classList.toggle('pegadas', !l[l.length - 1].isIntersecting)); ojoPega.observe(n); }
/** Mientras se ve la canción grande de Inicio, la barra de abajo no la repite. */
let ojoSigue = null; function vigilarSigue() { ojoSigue?.disconnect(); const n = $('#sigue[data-viva]'); const raiz = document.documentElement; if (!n || ES_TV) return raiz.classList.remove('en-grande'); ojoSigue ||= new IntersectionObserver((l) => { const x = l[l.length - 1]; raiz.classList.toggle('en-grande', x.target.isConnected && x.intersectionRatio > 0.45); }, { threshold: [0, 0.45, 0.9] }); ojoSigue.observe(n); }
const refrescarSigue = () => { const n = $('#sigue'); if (!n) return; const foco = n.contains(document.activeElement); n.outerHTML = vSigue(); vigilarSigue(); if (foco) $('#sigue button')?.focus({ preventScroll: true }); };
/** Los archivos con nombres raros se arreglan solos, de a uno, mientras la app está abierta. */
let relojNombres = 0; const arreglarNombres = () => reconocerBiblioteca((n, fin) => { if (['biblioteca', 'inicio', 'sonando', 'metricas'].includes(leerRuta().tipo)) repintar(); if (fin) avisar(`${plural(n, 'canción reconocida', 'canciones reconocidas')}: ya tienen su nombre.`); }).catch(() => {});
arrancar();
