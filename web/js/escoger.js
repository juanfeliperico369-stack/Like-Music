// Escoger con tu canción: dos versiones de lo que está sonando, al mismo volumen y sin decir cuál es cuál. En nueve toques queda un ajuste hecho por tu oído y no por una curva de fábrica.
import { ES_ANDROID, enLista } from './base.js';
import { S } from './estado.js';
import { RONDAS, cambioDeFuerza, elegirGusto, empezarGusto, resultadoGusto, rondaGusto } from './perfiles.js';
import { guardarSonido, moverPerfil, oirAsi, perfilActivo, perfilTotal } from './sonido.js';
import { R, actual, refrescarSonido } from './reproductor.js';
import { enFoco } from './puentes.js';
import { boton } from './vistas.js';

let EG = null;
const DICHOS_ = { bajos: ['más bajos', 'menos bajos'], cuerpo: ['más cuerpo', 'menos peso en la mitad'], voz: ['la voz adelante', 'la voz atrás'], brillo: ['más brillo', 'los agudos suaves'] };
/** Lo que la persona escogió, en palabras. Vacío si todo le sonó igual. */
export const gustoDicho = (v) => enLista(Object.values(DICHOS_).map((d, i) => (v[i] ? d[v[i] > 0 ? 0 : 1] : '')).filter(Boolean));
/** Una versión, puesta a sonar tan fuerte como la que ya tenía. */
function a_la_par(p) { const t = perfilTotal(p); return { ...t, alza: Math.max(-12, Math.min(12, t.alza + cambioDeFuerza(perfilTotal(EG.e.base)) - cambioDeFuerza(t))) }; }
const suenaAlgo = () => (ES_ANDROID ? !!enFoco()?.suena && (S.ajustes.sonido.todas || !!actual() && R.sonando) : R.sonando && !actual()?.url);
function hojaEscoger() {
  const { e, l } = EG; const fin = e.i === RONDAS - 1;
  return `<p>${fin ? 'La última, a ciegas: una es como la tenías y la otra es la que armaste.' : 'La misma canción, dos maneras de sonar. Cambia de una a otra las veces que quieras.'}</p><p class="sobre" role="status">${e.i + 1} de ${RONDAS}</p>
  <div class="ab" role="group" aria-label="Versiones">${['A', 'B'].map((n, i) => `<button type="button" data-a="escoger-oir" data-l="${i}" aria-pressed="${l === i}">${n}<small>${l === i ? 'Sonando' : 'Oír'}</small></button>`).join('')}</div>
  <p class="acciones">${boton('escoger-esta', 'Me gusta más esta', { clase: 'principal' })}${boton('escoger-igual', 'Suenan igual', { clase: 'leve' })}</p><p class="nota">Las dos van al mismo volumen, porque el oído casi siempre prefiere lo que suena más duro.</p>`;
}
export function cerrarEscoger() { if (!EG) return; EG = null; oirAsi(null); refrescarSonido(); }
export const accionesEscoger = ({ pintar, avisar, abrirHoja, cerrarHoja }) => {
  const ronda = () => { EG.par = rondaGusto(EG.e).map(a_la_par); EG.l = 0; oirAsi(EG.par[0]); abrirHoja('Escoge con tu canción', hojaEscoger()); };
  const sigue = async (cual) => {
    if (!EG) return; const { e } = EG; if (!elegirGusto(e, cual)) return ronda(); const dicho = gustoDicho(e.v); if (e.queda && dicho) moverPerfil({ g: resultadoGusto(e).g }); cerrarEscoger(); cerrarHoja(); await guardarSonido(); refrescarSonido(); pintar();
    avisar(e.queda && dicho ? `Listo. Te gusta con ${dicho}. Quedó guardado.` : 'Ganó el sonido que ya tenías. No se cambió nada.');
  };
  return {
    escoger: () => { if (!suenaAlgo()) return avisar(ES_ANDROID && enFoco()?.suena ? 'Para usarlo con otra app, enciende «En todas las apps».' : 'Primero pon a sonar una canción que conozcas bien.'); S.ajustes.sonido.si = true; refrescarSonido(); const base = structuredClone(perfilActivo()); EG = { e: empezarGusto(base), l: 0, par: [] }; ronda(); },
    'escoger-oir': (d) => { if (!EG) return; EG.l = +d.l; oirAsi(EG.par[EG.l]); abrirHoja('Escoge con tu canción', hojaEscoger()); },
    'escoger-esta': () => sigue(EG?.l), 'escoger-igual': () => sigue(null),
  };
};
