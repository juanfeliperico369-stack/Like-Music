// Actos de escucha: partituras de texto, breves y nuestras, para oír de otra manera. Cálculo puro, sin pantalla.
import { huella } from './base.js';

/** pide: qué canción necesita el acto. '' = cualquiera que suene. */
export const ACTOS = [
  { id: 'abajo', t: 'Boca abajo', pide: 'top', d: 'Pon %s y deja el celular boca abajo. No lo toques hasta que termine el último sonido.' },
  { id: 'bajo', t: 'Solo el bajo', pide: 'top', d: 'Pon %s y sigue únicamente el sonido más grave. Si lo pierdes, espera a que vuelva.' },
  { id: 'regreso', t: 'El regreso', pide: 'olvidada', d: 'Hace tiempo no pones %s. Antes de darle play, cántala por dentro. Después compara.' },
  { id: 'silencio', t: 'El borde', pide: 'top', d: 'Pon %s y, cuando acabe, quédate escuchando el cuarto un minuto más. Eso también es parte.' },
  { id: 'caminar', t: 'Una cuadra', pide: 'reciente', d: 'Camina una canción entera con %s. Que cada paso caiga donde la música lo pida.' },
  { id: 'versiones', t: 'Dos caras', pide: 'versiones', d: 'Oye dos versiones distintas de %s, una detrás de otra. Encuentra tres cosas que una tiene y la otra no.' },
  { id: 'manos', t: 'Dirige', pide: 'top', d: 'Dirige %s con las manos como si la orquesta estuviera en tu pared. No pares en los silencios.' },
  { id: 'regalo', t: 'Para alguien', pide: 'reciente', d: 'Escucha %s pensando en una persona. Al terminar, cuéntale por qué te acordaste.' },
  { id: 'lejos', t: 'Desde el otro cuarto', pide: 'top', d: 'Pon %s y aléjate hasta que casi no se oiga. Quédate justo en ese punto.' },
  { id: 'primera', t: 'Como la primera vez', pide: 'top', d: 'Escucha %s fingiendo que nadie te ha hablado de ella. ¿Qué es lo primero que notas?' },
  { id: 'respira', t: 'Con la respiración', pide: 'olvidada', d: 'Pon %s y respira al paso de la canción durante el primer minuto. Luego deja que ella siga sola.' },
  { id: 'dibujo', t: 'Una línea', pide: 'reciente', d: 'Dibuja %s con una sola línea, sin levantar el lápiz, mientras dura.' },
  { id: 'tres', t: 'Tres capas', pide: 'versiones', d: 'Escucha %s tres veces: primero la voz, luego el ritmo y al final todo lo demás.' },
  { id: 'oscuro', t: 'A oscuras', pide: 'olvidada', d: 'Apaga la luz y pon %s. Señala con el dedo de dónde viene cada sonido.' },
];

const buenas = (obras) => [...obras.values()].filter((o) => o.n > 0 && o.titulo);
const ELEGIR = {
  top: (l) => l.sort((a, b) => b.n - a.n).slice(0, 12),
  olvidada: (l, ahora) => l.filter((o) => o.n >= 3 && ahora - o.ultima > 45 * 864e5).sort((a, b) => b.n - a.n).slice(0, 12),
  reciente: (l) => l.sort((a, b) => b.ultima - a.ultima).slice(0, 12),
  versiones: (l) => l.filter((o) => o.versiones.length > 1).sort((a, b) => b.n - a.n).slice(0, 12),
};
/** El acto de un día: siempre el mismo ese día, y solo si hay una canción que cumpla lo que pide. */
export function actoDe(dia, obras, ahora = Date.now()) {
  const h = huella(`acto ${dia}`);
  for (let i = 0; i < ACTOS.length; i++) {
    const a = ACTOS[(h + i) % ACTOS.length]; const l = ELEGIR[a.pide](buenas(obras), ahora);
    if (l.length) return { a, o: l[(h >>> 8) % l.length] };
  }
  return null;
}

/** Tu clave: las horas en que más escuchas, leídas como un ritmo de 24 pulsos. Los intervalos siempre suman 24. */
export function claveDe(horas) {
  const total = horas.reduce((a, x) => a + x, 0); if (total < 10) return null;
  const orden = horas.map((n, h) => [h, n]).filter(([, n]) => n).sort((a, b) => b[1] - a[1] || a[0] - b[0]); if (orden.length < 3) return null;
  const fuertes = orden.filter(([, n]) => n >= (total / 24) * 1.25).slice(0, 8); const golpes = (fuertes.length < 3 ? orden.slice(0, 3) : fuertes).map(([h]) => h).sort((a, b) => a - b);
  return { golpes, intervalos: golpes.map((h, i) => (i + 1 < golpes.length ? golpes[i + 1] - h : 24 - h + golpes[0])) };
}
