// Gráfica propia: «estratos». Una canción es una pila de capas; cada capa, una versión.
import { esc, huella, num } from './base.js';
import { FAMILIAS } from './identidad.js';
import { estratosDe } from './metricas.js';
import { caratula, coloresDe } from './esteticas.js';
import { CIFRAS_TIJERA, CIFRAS_PRENSA } from './trazos.js';

// Íconos a pluma: el mismo trazo tres veces a lo largo de una punta inclinada, así engorda y adelgaza como la mano. Ninguna línea es recta del todo.
const trazo = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/><path d="${d}" transform="translate(-.5 .4)"/><path d="${d}" transform="translate(.5 -.4)"/></svg>`;
const lleno = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${d}"/></svg>`;
export const ICONOS = {
  jugar: trazo('M6.200 7.600C9.900 7.100 14.300 7.100 17.900 7.500C20.600 7.900 22 12.500 21.700 15.900C21.500 18.200 19.200 18.600 17.700 16.900L15.600 14.600L8.500 14.700L6.500 16.900C4.900 18.600 2.600 18.100 2.300 15.900C2 12.500 3.500 8.100 6.200 7.600M7.900 9.400L8 12.600M6.300 11.100L9.600 11M15.300 10L15.600 10.300M17.500 11.900L17.800 12.200'),
  calma: trazo('M12 7.700C14.900 7.600 16.500 9.500 16.400 12C16.300 14.700 14.500 16.400 12 16.300C9.400 16.300 7.600 14.600 7.600 12C7.600 9.400 9.300 7.800 12 7.700zM3.100 15.600C1.400 14 4.300 10.900 9.600 8.200M14.700 6.100C18.900 4.900 21.900 5.200 21.900 6.900C21.900 9.600 16.100 14.200 9.700 16.600C7 17.500 4.700 17.200 3.100 15.600'),  inicio: trazo('M2.900 4.300L13.200 3.400L13.900 20.600L3.500 19.900zM13.800 5.900C18.600 5.300 21.600 8.200 21.500 12C21.400 15.900 18.400 18.600 14.200 18.300M13.900 10.200C15.800 10 16.900 10.900 16.900 12.100C16.900 13.400 15.800 14.100 14.100 14M5.600 7.300L10.700 6.900'),
  biblioteca: trazo('M2.900 10.500L4.200 21L19.900 20.700L21.300 10.200zM3.500 15.600L20.600 15.300M7 10.300L6.300 5.400L10.800 4.900L11.300 10.200M11 7.200L15.300 2.900L18.700 6.300L16.600 10.200'),
  metricas: trazo('M2.600 19.300C5 19.500 4.900 12.800 6.900 12.800S9 19.200 10.900 19.200S12.400 4.200 14.700 4.200S16.900 19.300 21.400 19.100'),
  puentes: trazo('M2.900 6.600L6.300 6.500M11.200 6.300L21 5.900M8.700 4.100C10.300 4 11.300 5 11.200 6.500C11.100 8 10.100 8.900 8.600 8.800C7.200 8.700 6.300 7.700 6.300 6.300C6.400 5 7.300 4.200 8.700 4.100M3 12.300L12.900 12.100M17.900 11.900L21.100 11.800M15.500 9.600C17 9.500 18 10.500 17.900 12C17.800 13.500 16.800 14.400 15.300 14.300C13.900 14.200 12.900 13.200 13 11.800C13.100 10.500 14.100 9.700 15.500 9.600M2.800 18L5.200 17.900M10.100 17.700L20.900 17.300M7.700 15.500C9.200 15.400 10.200 16.300 10.100 17.800C10 19.300 9 20.200 7.500 20.100C6.100 20 5.200 19 5.300 17.700C5.300 16.400 6.300 15.600 7.700 15.500'),
  play: lleno('M6.200 3.700L20.800 11.600L7.100 20.500z'), pausa: lleno('M5.700 4.300L10.200 3.900L10.500 20.100L6.200 19.700zM13.700 4.100L18.200 4L17.900 20L13.500 19.800z'),
  sig: lleno('M4.300 4.800L15.200 11.800L4.900 19.400zM16.700 4.700L19.700 4.400L19.500 19.700L16.900 19.300z'), ant: lleno('M19.700 4.800L8.800 11.800L19.100 19.400zM7.300 4.700L4.300 4.400L4.500 19.700L7.100 19.300z'),
  azar: trazo('M2.800 6.900C10.600 5.800 9.800 17.600 20.600 16.900M2.900 17.300C6.300 17.500 8 15.600 9.300 13.400M13.300 9.200C14.900 7.300 16.900 6.700 20.500 7.100M17.800 4.200L20.900 7.100L17.900 10M17.900 14.100L21 16.900L18 20'), repetir: trazo('M3.900 11.600C3.600 7.600 5.900 5.800 9.300 5.900L19.700 6.100M16.800 3.200L20 6.100L16.900 9.200M20.200 12.500C20.300 16.400 18.200 18.200 14.700 18.100L4.200 17.900M7.300 15L4 17.900L7.200 21'),
  gusta: trazo('M12.400 19.900C7 16.300 3.500 12.800 3.700 8.900C3.900 5.700 6.600 4.200 8.900 4.900C10.600 5.400 11.600 6.900 12 8.600C12.600 6.500 14.500 4.500 17 4.800C19.700 5.100 20.900 7.500 20.300 10.300C19.500 13.700 15.800 17.300 11.200 20.900'),
  gustado: lleno('M11.200 21.700C6.200 17.300 2.600 13.200 2.700 8.900C2.800 5.100 6 3.200 9 4C10.600 4.500 11.700 5.600 12.200 7C13.200 5 15 3.600 17.400 3.900C20.700 4.300 22.100 7.300 21.300 10.600C20.300 14.700 16.200 18.300 11.200 21.700z'),
  info: trazo('M11.300 3.700C16.700 3.200 20.700 7 20.500 12C20.300 17 16.500 20.500 11.700 20.400C6.900 20.300 3.500 16.600 3.700 11.800C3.800 8.300 5.700 5.500 8.600 4.300M10.300 10.900L12.300 10.700L11.900 16.400M9.900 16.700L14.100 16.300M12.300 7.300L12.400 7.400'),
  carpeta: trazo('M3.400 6.300L9.500 5.900L11.600 8.300L20.600 8L20.200 19.200L3.900 19.500ZM12 11.300L12.100 16.300M9.600 13.900L14.500 13.700'),
  menos: trazo('M3.200 12.300L20.900 11.800'),
  mas: trazo('M12.300 4.600L11.800 19.600M4.500 12.400L19.500 11.700'), puntos: lleno('M10.300 3.200L13.900 2.900L13.700 6.700L10.100 6.500zM10.100 10.300L13.700 10.100L13.900 13.800L10.400 13.900zM10.300 17.400L13.800 17.300L13.600 21L10.200 20.900z'),
  carro: trazo('M3.200 16.900L3.400 12.600L5.600 11.400L7.700 7.100C10.600 6.300 13.500 6.300 16.300 7L18.500 11.300L20.700 12.500L20.900 16.800zM5.700 11.500L18.400 11.400M5.200 17L5.300 19.100L7.700 19.200L7.800 17M16.300 16.900L16.400 19.100L18.800 19L18.900 16.900M6.300 14.200L8 14.300M16.100 14.200L17.900 14.100'),
  luces: trazo('M8.300 15.800C6.600 14.500 5.700 12.700 5.800 10.600C6 7.100 8.600 4.700 12 4.700C15.500 4.800 18.100 7.300 18.200 10.700C18.200 12.800 17.300 14.600 15.600 15.800L15.200 17.700L8.700 17.600ZM9.800 20.400L14.200 20.300M12 1.300L12.100 2.300M2.500 10.700L3.500 10.800M20.600 10.600L21.600 10.500'),
  sesion: trazo('M2.800 19.300C6 18.900 7.400 14.700 9.500 14.500C11.700 14.400 11.900 5.300 15.200 5C18.300 4.800 18.300 12.200 21.300 12.400M2.900 21.900L21.200 21.800'),
  jam: trazo('M7.900 10.300C9.500 10.200 10.500 9.100 10.400 7.600C10.300 6.100 9.200 5.100 7.800 5.200C6.300 5.300 5.300 6.400 5.400 7.800C5.500 9.300 6.500 10.400 7.900 10.300M2.900 18.900C3.100 15.300 5 13.200 8 13.200C10.900 13.300 12.700 15.200 12.900 18.700M16.400 11.300C17.700 11.200 18.600 10.200 18.500 9C18.400 7.700 17.500 6.900 16.300 7M15.700 14C18.900 13.700 20.900 15.500 21.200 18.600'),
  fundir: trazo('M2.700 6.200C8.300 5.800 10.400 8.300 12.200 12C14 15.800 16.200 18.100 21.300 17.900M2.800 17.800C8.100 18.200 10.300 15.700 12.100 12.100C13.900 8.300 16 6 21.200 6.100'), cuadritos: trazo('M4 4.200L9.700 4L9.900 9.800L4.100 9.900ZM14.200 4.100L20 4L19.900 9.900L14.100 9.700ZM4.200 14.100L9.900 14.200L9.800 20L4 19.900ZM14.200 14.300L16.500 14.200M19.900 14.100L19.800 17M14.300 19.800L17 19.900M19.900 20L20 19.900'),
  bajito: trazo('M3.600 9.700L3.700 14.600L7.100 14.500L11.800 18.600L11.600 5.400L7.200 9.500zM15.500 12.300L20.600 12.100'), rayas: trazo('M4.600 8.900L19.400 8.500M4.500 15.300L19.500 15.600'), subir: trazo('M12.200 19.600L11.900 5M5.800 11.100L11.900 4.800L18.400 11.300'), atras: trazo('M15.700 4.400L7.500 12.200L16.100 19.700'), cerrar: trazo('M5.600 6.100L18.500 18.200M18.200 5.500L6 18.600'),
  compartir: trazo('M4.500 12.200L4.900 20.100L19 19.700L19.500 12.100M12.200 15.600L11.900 3.800M7.300 8.300L11.900 3.600L16.900 8'), lupa: trazo('M9.800 4C14.400 3.300 17.500 6.500 17.200 10.500C16.900 14.300 14 16.800 10.300 16.600C6.500 16.400 3.900 13.700 4.200 10.100C4.300 8.200 5.200 6.600 6.500 5.500M15.400 15.200L20.700 20.700'),
  caras: trazo('M9.800 5.200L3.700 5.700L4 18.700L10 19M14.200 5L20.300 5.300L20.200 18.900L14.300 19.100M12.300 2.800L11.800 21.300'),
  video: trazo('M3.300 6.900L14.800 6.500L15.100 17.600L3.600 17.900zM15 10.600L20.700 7.300L20.900 16.900L15.100 13.600'),
  escena: trazo('M11.800 9.200C13.900 9 15.100 10.300 14.900 12.200C14.700 14 13.400 14.900 11.800 14.800C10.100 14.700 9 13.500 9.100 11.900C9.200 10.300 10.300 9.400 11.800 9.200M12.200 2.700L12 5.600M11.900 18.500L12.100 21.400M2.700 12.200L5.500 12M18.500 11.900L21.400 12.100M5.300 5.600L7.400 7.500M16.700 16.500L18.600 18.700M18.900 5.200L16.600 7.400M7.300 16.700L5.200 18.900'),
  cola: trazo('M3.700 6.100L20.300 5.700M3.800 11.200L20.200 10.900M3.800 16.200L10.900 16M14.800 14.500L14.900 20.700L20.600 17.400z'), luna: trazo('M19.900 14.400C14.300 16.200 8 10.700 9.800 4.200C5.500 5.700 3.300 9.600 4.200 13.600C5.200 18.200 9.600 20.900 14 19.800C16.800 19.100 18.900 17.100 19.900 14.400z'),
  enlace: trazo('M9.300 14.800L14.900 9.100M11 6.900L13.200 4.700C15 2.900 17.700 3 19.300 4.700C21 6.400 21 9 19.300 10.800L16.900 13.100M13.100 17L10.700 19.400C9 21.100 6.300 21 4.700 19.300C3 17.600 3.100 15 4.800 13.200L7.100 11'),
  ok: trazo('M4.700 12.900L9.300 17.700L19.600 6.500'), afuera: trazo('M6.300 17.900L17.700 6.400M9.500 6L18.100 5.900L17.900 14.600'),
  baul: trazo('M3.500 11.200V8.500C3.500 6 5.200 4.500 7.800 4.500H16.200C18.800 4.500 20.500 6 20.500 8.500V11.200M3.500 11.200H20.500V19.500H3.500zM10.300 11.200V14C10.300 15 11 15.700 12 15.700C13 15.700 13.700 15 13.700 14V11.200'),
  puerta: trazo('M5.5 20.5V5.2C5.5 4 6.3 3.4 7.4 3.4H16.7C17.9 3.4 18.5 4.1 18.5 5.2V20.5M3.4 20.5H20.6M14.9 12V13M8.5 7H15.5'),
  oido: trazo('M7.800 9.600C7.400 5.600 9.900 3.200 13.200 3.500C16.700 3.800 18.700 6.600 18 9.900C17.300 13 14.800 13.600 14.300 16.400C13.900 19 12.300 20.800 10.100 20.200C8.700 19.800 8.100 18.700 8.200 17.400M10.700 10C10.500 7.600 12.900 6.300 14.500 7.700C16 9.100 15 11.300 13.200 12.200M4.400 6.200C3.500 8.500 3.600 11 4.600 13.200'),
  puntos: lleno('M5 10.100C6.300 10 7.100 10.900 7 12C6.900 13.200 6.100 13.900 5 13.900C3.900 13.900 3.100 13.100 3.100 12C3.100 10.900 3.900 10.200 5 10.100M12 10.100C13.200 10 14 10.800 13.900 12C13.900 13.200 13.100 13.900 12 13.900C10.900 13.900 10.100 13.200 10.100 12C10.100 10.900 10.900 10.200 12 10.100M19 10.100C20.200 10.100 20.900 10.900 20.900 12C20.900 13.100 20.100 13.900 19 13.900C17.900 13.900 17.100 13.100 17.100 12C17.100 10.900 17.900 10.200 19 10.100Z'),
  punto: lleno('M12.100 5.300C15.900 5.200 18.800 8.200 18.700 12C18.700 15.900 15.800 18.700 12 18.700C8.100 18.700 5.300 15.800 5.300 12.100C5.300 8.200 8.200 5.300 12.100 5.300z'),
  lapiz: trazo('M4.300 19.800L5.100 15.600L15.900 4.700C16.800 3.900 18.200 3.900 19.200 4.900C20.100 5.900 20.100 7.200 19.300 8.100L8.500 18.900zM13.900 6.800L17.300 10.100'),
  deshacer: trazo('M8.600 4.600L4 9.100L8.500 13.800M4.400 9.200C9.200 8.700 13.300 8.700 15.900 9.700C19.300 11 20.300 14.700 18.600 17.300C17.400 19.200 15.200 19.900 11.900 19.700'),
  bajar: trazo('M12.100 3.600L11.900 15.100M7.300 10.700L12 15.500L16.800 10.600M4.300 19.900C9.300 20.300 14.700 20.300 19.800 19.800'),
  parlante: trazo('M5.200 3.300L18.900 3L18.700 21L5.400 20.800zM12 10.400C14.100 10.400 15.400 11.900 15.300 13.900C15.200 16 13.800 17.200 11.900 17.100C9.900 17 8.700 15.600 8.800 13.600C8.900 11.700 10.200 10.500 12 10.400M11.900 6.500L12.100 6.500'),
  sentir: trazo('M8.200 3.300L15.900 3L16.300 20.800L8 21.100zM11 18.100L13.300 18M4.900 7.600C3.300 10.200 3.200 13.600 4.700 16.400M19.300 7.300C20.900 10 21 13.400 19.500 16.300'),
  radio: trazo('M3.600 9.200L20.700 8.800L20.300 20.300L4 20.600zM6.400 8.900L17.300 3.600M8.700 11.900C10.900 11.800 12 13.200 11.900 14.900C11.800 16.700 10.500 17.700 8.700 17.600C7 17.500 5.900 16.300 6 14.600C6.100 13 7.200 12 8.700 11.900M14.900 12.700L17.900 12.500M15 16.300L18 16.200'), voz: trazo('M9.100 6.200C9.200 4.200 10.400 3 12.100 3.100C13.900 3.200 14.900 4.500 14.800 6.400L14.600 11.300C14.500 13.200 13.400 14.300 11.700 14.200C10 14.100 9 12.900 9 11zM5.900 10.900C6 14.800 8.300 17.200 11.900 17.200C15.600 17.200 17.900 14.700 18.100 10.800M12 17.400L11.900 21M8.600 21.100L15.500 20.900'), mapa: trazo('M3.200 6.100C7.800 5.700 7.900 11.900 12.100 11.800M3.300 18.200C7.900 18.400 8 12.100 12.100 11.800S16.300 5.600 20.800 5.800M12.100 11.800C16.400 11.900 16.200 18.500 20.700 18.200M12 11.700L20.900 11.900'), sonido: trazo('M5.900 3.500L5.700 20.700M12.100 3.300L12 20.600M18.300 3.600L18.200 20.500M3.400 15.200L8.300 15M9.600 8.200L14.500 8M15.800 13.200L20.700 13'), letra: trazo('M3.500 5.300L16.700 4.900M3.600 10.100L20.600 9.700M3.500 14.900L13.900 14.600M3.700 19.500L18.300 19.200'), mando: trazo('M8.200 3.300L15.900 3L16.200 20.900L8 21.100zM12 6.300C13.500 6.200 14.200 7.200 14.100 8.500C14 9.700 13.200 10.400 12 10.300C10.800 10.200 10.100 9.500 10.200 8.300C10.300 7.100 10.900 6.400 12 6.300M10.500 13.800L10.700 13.800M13.500 13.700L13.700 13.700M10.500 17.300L10.700 17.300M13.500 17.200L13.700 17.200'), trivia: trazo('M8.300 8.200C8.300 5.200 10.300 3.600 12.600 3.800C15.200 4 16.600 5.900 16.200 8.300C15.700 11.200 12.300 11.300 12.100 14.900M11.900 19.300L12.200 19.900'),
  marco: trazo('M3.500 5.700L20.500 5.500L20.300 18.300L3.800 18.500zM7.600 10.300L11 10.200M13.800 13.800L16.600 13.700M11 10.200C12.600 10.300 12.200 13.700 13.800 13.800'), reloj: trazo('M12.200 3.400C17 3.300 20.700 7.100 20.600 12C20.500 16.900 16.800 20.700 12 20.600C7.100 20.500 3.400 16.800 3.400 12C3.500 7.200 7.300 3.500 12.200 3.400M12 7.300L12.200 12.300L15.700 14.100'), agrandar: trazo('M9.200 3.900L3.900 4.100L4 9.300M14.800 4L20.100 3.900L20 9.200M9.300 20L4 20.100L4.100 14.700M14.700 20.100L20.100 19.900L20 14.800'),
  espejo: trazo('M12.300 3.200C16.300 3.100 18.600 6.100 18.500 9.700C18.400 13.300 15.900 15.900 12 15.800C8.100 15.700 5.600 13.100 5.700 9.500C5.800 6.200 8.300 3.500 12.300 3.200M12.100 16L11.800 21.200M8.500 21.100L15.300 20.800M9 10.700L12.900 6.700M12 11.900L14.700 9.200'),
};
/** Un dibujo de línea que no está en la lista de íconos. */
export const trazoSuelto = (d) => trazo(d);
export const icono = (n) => ICONOS[n] || '';

const FAM = Object.keys(FAMILIAS);
export const mineralDe = coloresDe;
/** Variables de color para las pantallas que toman el tono de la canción. */
export const tonoDe = (semilla) => { const m = mineralDe(semilla); return `--p0:${m[0]};--p1:${m[1]};--p2:${m[2]};--p3:${m[3]};--p4:${m[4]}`; };

// ---- Cifras de Like Music: dígitos propios que son, a la vez, la gráfica de las versiones ----
const ARO = 'M23 9H33A14 14 0 0 1 47 23V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V23A14 14 0 0 1 23 9z';
const DIGITOS = {
  0: [56, ARO], 1: [42, 'M8 28L27 11V99'], 2: [56, 'M9 33V23A14 14 0 0 1 23 9H33A14 14 0 0 1 47 23V36Q47 43 42 51L12 91H55'], 3: [56, 'M4 9H46L27 42H33A14 14 0 0 1 47 56V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V68'],
  4: [58, 'M41 -12L10 68H57M39 40V99'], 5: [56, 'M51 9H12V44H33A14 14 0 0 1 47 58V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V70'], 6: [56, 'M46 29V23A14 14 0 0 0 32 9H23A14 14 0 0 0 9 23V77A14 14 0 0 0 23 91H33A14 14 0 0 0 47 77V58A14 14 0 0 0 33 44H9'],
  7: [54, 'M3 9H44L22 99'], 8: [56, 'M23 9H33A12 12 0 0 1 45 21V35A12 12 0 0 1 33 47H23A12 12 0 0 1 11 35V21A12 12 0 0 1 23 9zM23 47H33A14 14 0 0 1 47 61V77A14 14 0 0 1 33 91H23A14 14 0 0 1 9 77V61A14 14 0 0 1 23 47z'],
  9: [56, 'M10 71V77A14 14 0 0 0 24 91H33A14 14 0 0 0 47 77V23A14 14 0 0 0 33 9H23A14 14 0 0 0 9 23V42A14 14 0 0 0 23 56H47'], '.': [24, 'M4 91H20'],
};
const GROSOR = 18;
// Cada estética escribe los números a su manera: recortados a tijera, en tubo doble, con tipos gordos de imprenta o partidos por el plomo.
const RECORTADAS = { vineta: CIFRAS_TIJERA, cartel: CIFRAS_PRENSA };
const cualLetra = () => (typeof document === 'undefined' ? 'neon' : document.documentElement.dataset.e || 'neon');
function trazarCifra(n, e = cualLetra()) { const de = RECORTADAS[e] || DIGITOS; const aire = RECORTADAS[e] ? 3 : 5; let x = 0; const l = []; for (const c of num(n)) { const [w, d] = de[c] || de['.']; l.push([x, d, w]); x += w + aire; } return { l, ancho: x - aire, lleno: !!RECORTADAS[e], e }; }
/** Lo que se le quita a la cifra: el hueco entre los dos tubos del neón o las tiras de plomo del vitral. */
const cortesDe = ({ l, e }) => (e === 'neon' ? l.map(([x, d]) => [x, d, 2.6]) : e === 'vitral' ? l.map(([x, , w], i) => [x, `M-4 ${27 + (i * 17) % 13}L${w + 4} ${35 - (i * 11) % 15}M-4 ${70 - (i * 7) % 11}L${w + 4} ${60 + (i * 13) % 16}M${Math.round(w * (0.42 + (i % 3) * 0.1))} -4L${Math.round(w * (0.6 - (i % 2) * 0.15))} 31M${Math.round(w * 0.5)} 66L${Math.round(w * (0.36 + (i % 3) * 0.12))} 104`, 2.8]) : []);
/** Dónde empieza cada capa, de arriba abajo. La original queda en el fondo, como la roca madre. Ninguna baja de 7 % para que se vea. */
function capasDe(pares) { const t = pares.reduce((a, x) => a + x[1], 0) || 1; const g = pares.map(([f, n]) => [f, Math.max(0.07, n / t)]).reverse(); const s = g.reduce((a, x) => a + x[1], 0); let y = 0; return g.map(([f, p]) => { const r = [f, y]; y += (p / s) * 100; return r; }); }
let serie = 0;
/** Puntos de imprenta sobre la cifra: solo se ven en Viñeta (estilos.css). */
const tramaCifra = (ancho) => `<g class="trama">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i % 2 ? 4 : 0} ${60 + i * 8}H${ancho}" stroke-width="${1.5 + i * 0.7}"/>`).join('')}</g>`;
/** Una cifra cuyas capas son las versiones. @param {[string, number][]} pares salida de estratosDe() */
export function cifraCapas(n, pares) {
  const t = trazarCifra(n); const { l, ancho, lleno: relleno } = t; const id = `cf${++serie}`;
  const capas = capasDe(pares).map(([f, y], i) => `<path class="f-${f}" d="M-2 ${y.toFixed(1)}${i ? `Q${ancho / 4} ${(y - 5).toFixed(1)} ${ancho / 2} ${y.toFixed(1)}T${ancho + 2} ${y.toFixed(1)}` : `H${ancho + 2}`}V100H-2z"/>`).join('');
  return `<svg class="cifra-capas" viewBox="0 0 ${ancho} 100" style="--w:${ancho}" role="img" aria-label="${num(n)}. ${esc(pares.map(([f, x]) => `${FAMILIAS[f]}: ${num(x)}`).join(', '))}"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${ancho}" height="100"><g ${relleno ? 'fill="#fff"' : `fill="none" stroke="#fff" stroke-width="${GROSOR}"`}>${l.map(([x, d]) => `<path transform="translate(${x})" d="${d}"/>`).join('')}</g>${cortesDe(t).map(([x, d, w]) => `<path transform="translate(${x})" d="${d}" fill="none" stroke="#000" stroke-width="${w}"/>`).join('')}</mask><g mask="url(#${id})" class="capas">${capas}${tramaCifra(ancho)}</g></svg>`;
}
export const leyendaCapas = (pares) => `<ul class="leyenda">${pares.map(([f, n]) => `<li><i class="f-${f}"></i>${FAMILIAS[f]} <b>${num(n)}</b></li>`).join('')}</ul>`;

/** Cada roca del Corte tiene su propia estructura, dibujada con los mismos colores de las versiones. */
export function dibujoRoca(id) {
  let h = huella(id); const az = () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 1 >>> 0; return h / 4294967296; };
  const col = (i) => `style="fill:var(--f-${FAM[i % 6]})"`; const pts = (l) => l.map((p) => p.map((n) => n.toFixed(1)).join()).join(' '); let s = '';
  const poli = (cx, cy, r, n, giro, irr = 0) => pts([...Array(n)].map((_, i) => { const a = giro + (i / n) * Math.PI * 2; const q = r * (1 - irr * az()); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
  if (id === 'geoda') for (let i = 0; i < 6; i++) s += `<polygon points="${poli(50, 50, 49 - i * 8, 11, i * 0.3, 0.13)}" ${col(5 - i)}/>`;
  else if (id === 'basalto') for (let f = 0; f < 5; f++) for (let c = 0; c < 5; c++) s += `<polygon points="${poli(6 + c * 22 + (f % 2) * 11, 8 + f * 19, 12, 6, Math.PI / 6)}" ${col(f + (c % 2) * 3)}/>`;
  else if (id === 'arenisca') for (let i = 0; i < 17; i++) { const y = i * 6; const o = 3 + az() * 4; s += `<path d="M0 ${y}Q25 ${(y - o).toFixed(1)} 50 ${y}T100 ${y}V${y + 4.6}Q75 ${(y + 4.6 + o).toFixed(1)} 50 ${y + 4.6}T0 ${y + 4.6}z" ${col(Math.floor(az() * 6))}/>`; }
  else if (id === 'obsidiana') { const b = [[0, 0], [58, 0], [100, 0], [100, 47], [100, 100], [41, 100], [0, 100], [0, 38]]; for (let i = 0; i < 8; i++) s += `<polygon points="${pts([b[i], b[(i + 1) % 8], [46, 57]])}" style="fill:var(${i % 3 ? '--tinta' : '--f-envivo'})" opacity="${(0.55 + az() * 0.45).toFixed(2)}"/>`; }
  else if (id === 'fosil') { s = `<rect width="100" height="100" ${col(2)}/>`; for (let i = 0; i < 26; i++) { const a = i * 0.52; const d = 3 + i * 1.45; s += `<circle cx="${(50 + Math.cos(a) * d).toFixed(1)}" cy="${(50 + Math.sin(a) * d).toFixed(1)}" r="${(2 + i * 0.3).toFixed(1)}" style="fill:var(--fondo)"/>`; } }
  else for (let i = 0; i < 90; i++) s += `<polygon points="${poli(az() * 100, az() * 100, 5 + az() * 7, 5, az() * 6, 0.4)}" ${col(Math.floor(az() * 6))}/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
}
export function portada(semilla, url, clase = '', e = undefined) {
  const [u, otra = ''] = (url || '').split(' '); // si el archivo no trae foto, la del catálogo
  return `<span class="portada ${clase}">${caratula(semilla, e)}${u ? `<img src="${esc(u)}" data-o="${esc(otra)}" alt="" loading="lazy" decoding="async" onerror="const o=this.dataset.o;if(o){this.dataset.o='';this.src=o}else this.remove()">` : ''}</span>`;
}
export function barraEstratos(versiones, { leyenda = false, clase = '' } = {}) {
  const p = estratosDe(versiones); const total = p.reduce((a, x) => a + x[1], 0) || 1;
  const desc = p.map(([f, n]) => `${FAMILIAS[f]}: ${num(n)}`).join(', ');
  return `<span class="estratos ${clase}" role="img" aria-label="Versiones. ${esc(desc)}">${p.map(([f, n]) => `<i class="f-${f}" style="flex-grow:${(n / total).toFixed(4)}" title="${FAMILIAS[f]}: ${num(n)}"></i>`).join('')}</span>${leyenda ? `<ul class="leyenda">${p.map(([f, n]) => `<li><i class="f-${f}"></i>${FAMILIAS[f]} <b>${num(n)}</b></li>`).join('')}</ul>` : ''}`;
}

/** Columnas con lectura al tocar, pasar el cursor o enfocar. */
export function columnas(valores, etiquetas, { titulo, unidad = 'escuchas', cada = 1, cortas = etiquetas }) {
  const max = Math.max(1, ...valores); const top = valores.indexOf(Math.max(...valores));
  return `<figure class="grafica"><figcaption><h3>${esc(titulo)}</h3><output>${valores[top] ? `${esc(etiquetas[top])}: ${num(valores[top])} ${unidad}` : 'Sin datos'}</output></figcaption><div class="columnas" style="--n:${valores.length}">${valores.map((v, i) => `<button type="button" data-lee="${esc(etiquetas[i])}: ${num(v)} ${unidad}" aria-label="${esc(etiquetas[i])}: ${num(v)} ${unidad}" class="${i === top && v ? 'pico' : ''}"><i style="height:${v ? Math.max(2, (v / max) * 100) : 0}%"></i><span aria-hidden="true">${i % cada ? '' : esc(cortas[i])}</span></button>`).join('')}</div></figure>`;
}
export function barras(filas, { titulo, color = () => 'neutra' }) {
  const max = Math.max(1, ...filas.map((f) => f.n));
  return `<figure class="grafica"><figcaption><h3>${esc(titulo)}</h3></figcaption><table class="barras">${filas.map((f) => `<tr><th scope="row">${esc(f.t)}</th><td><span class="pista"><i class="${color(f)}" style="width:${Math.max(1, (f.n / max) * 100)}%"></i></span></td><td class="cifra">${num(f.n)}</td></tr>`).join('')}</table></figure>`;
}

const CSSV = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
/** Las letras de la estética, para lo que se pinta en un lienzo. */
export const letraGrande = () => CSSV('--cond');
export const letraTexto = () => CSSV('--cuerpo');
const partir = (c, t, ancho) => { const r = []; let l = ''; for (const p of t.split(' ')) { const x = l ? `${l} ${p}` : p; if (l && c.measureText(x).width > ancho) { r.push(l); l = p; } else l = x; } r.push(l); return r; };
export const comoImagen = (svg) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" '))}`; });
function pintarCifra(n, pares, alto) {
  const t = trazarCifra(n); const { l, ancho } = t; const e = alto / 100; const c = document.createElement('canvas'); c.width = Math.ceil(ancho * e); c.height = alto; const g = c.getContext('2d'); g.scale(e, e); g.lineWidth = GROSOR;
  for (const [x, d] of l) { g.save(); g.translate(x, 0); if (t.lleno) g.fill(new Path2D(d)); else g.stroke(new Path2D(d)); g.restore(); }
  g.globalCompositeOperation = 'destination-out'; for (const [x, d, w] of cortesDe(t)) { g.save(); g.translate(x, 0); g.lineWidth = w; g.stroke(new Path2D(d)); g.restore(); }
  g.globalCompositeOperation = 'source-atop';
  capasDe(pares).forEach(([f, y], i) => { g.fillStyle = CSSV(`--f-${f}`); g.beginPath(); g.moveTo(0, y); if (i) { g.quadraticCurveTo(ancho / 4, y - 5, ancho / 2, y); g.quadraticCurveTo((ancho * 3) / 4, y + 5, ancho, y); } else g.lineTo(ancho, y); g.lineTo(ancho, 100); g.lineTo(0, 100); g.fill(); });
  const [color, grueso, dx, dy] = CSSV('--contorno').split(' '); if (!color || color === 'no') return c;
  // El mismo contorno que en pantalla hace el filtro de estilos.css: la silueta en tinta, corrida alrededor y hacia un lado.
  const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const q = s.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = CSSV(`--${color}`); q.fillRect(0, 0, s.width, s.height);
  const r = document.createElement('canvas'); const b = Math.ceil(+grueso + Math.max(Math.abs(dx), Math.abs(dy))); r.width = c.width + b * 2; r.height = c.height + b * 2; const o = r.getContext('2d');
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; for (const k of [0, 1]) o.drawImage(s, b + Math.cos(a) * grueso + k * dx, b + Math.sin(a) * grueso + k * dy); }
  o.drawImage(c, b, b); return r;
}
/** Tarjeta 1080×1350 para compartir. @returns {Promise<Blob>} */
export async function tarjeta({ antes, grande, n, tras, despues, versiones, semilla }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'); const cond = CSSV('--cond'); const alta = CSSV('--alta') === '1'; if (alta) grande = grande.toLocaleUpperCase('es'); const X = 80;
  g.fillStyle = CSSV('--fondo'); g.fillRect(0, 0, 1080, 1350);
  const img = await comoImagen(caratula(semilla)); if (img) g.drawImage(img, 0, 130, 1080, 400, 0, 0, 1080, 400);
  g.fillStyle = CSSV('--suave'); g.font = `500 42px ${CSSV('--cuerpo')}`; g.fillText(antes, X, 490);
  let tam = 140; let l; do { g.font = `800 ${tam}px ${cond}`; l = partir(g, grande, 920); tam -= 6; } while (tam > 54 && (l.length > 2 || l.some((x) => g.measureText(x).width > 920)));
  let y = 500; g.fillStyle = CSSV('--tinta'); for (const x of l.slice(0, 3)) { y += tam * 1.04; g.fillText(x, X, y); }
  const dibujo = pintarCifra(n, estratosDe(versiones), 250); const w = Math.min(dibujo.width, 700); y += 50; g.drawImage(dibujo, X, y, w, (dibujo.height * w) / dibujo.width); y += (dibujo.height * w) / dibujo.width;
  g.fillStyle = CSSV('--contra'); g.font = `800 76px ${cond}`; if (X + w + 30 + g.measureText(tras).width > 1000) { y += 84; g.fillText(tras, X, y); } else g.fillText(tras, X + w + 30, y);
  g.fillStyle = CSSV('--tinta'); g.font = `500 40px ${CSSV('--cuerpo')}`; y += 80; for (const x of partir(g, despues, 920).slice(0, 4)) { g.fillText(x, X, y); y += 54; }
  g.fillStyle = CSSV('--suave'); g.font = `600 34px ${CSSV('--cuerpo')}`; g.fillText('Like Music', X, 1290);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
