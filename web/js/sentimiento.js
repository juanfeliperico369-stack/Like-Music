// El sentimiento: qué siente una canción y cómo cambia mientras suena. Junta cuatro pistas: el sonido, la letra, lo que otros ya midieron y el género. De aquí salen la luz, el camino y el hilo de cada espectáculo.
import { S, guardarAjustes } from './estado.js';

/** v: de triste (-1) a alegre (1). e: de quieta (0) a encendida (1). luz: [sombras, luces, cuánto tiñe]. aire: qué cae o flota. mueve: cómo. hilo: lo que viaja por toda la película. caps: arranca, sube, estalla, baja, cierra. */
export const SENTIRES = {
  alegria: { n: 'Alegría', d: 'Dan ganas de abrir las ventanas.', v: 0.8, e: 0.65, luz: ['#F0673A', '#FFE04A', 0.3], aire: 'confeti', mueve: 'cae', hilo: 'globo', caps: ['Buenos días', 'Ya viene', 'Todos a la vez', 'Un respiro', 'Otra vez, por favor'], b: ['fiesta', 'ola', 'raiz', 'gala'] },
  euforia: { n: 'Euforia', d: 'El cuerpo va adelante y uno lo sigue.', v: 0.75, e: 0.95, luz: ['#A3178F', '#FFD23F', 0.34], aire: 'estrella', mueve: 'estalla', hilo: 'cometa', caps: ['Se prende', 'No pares', 'Arriba', 'Agua', 'Hasta el final'], b: ['fiesta', 'trance', 'furia', 'psicodelia', 'ola'] },
  ternura: { n: 'Ternura', d: 'Habla bajito para no despertar a nadie.', v: 0.55, e: 0.22, luz: ['#7A3B63', '#F9B8D0', 0.34], aire: 'petalo', mueve: 'flota', hilo: 'farol', caps: ['Cerca', 'Dame la mano', 'Te lo digo', 'Quédate', 'Buenas noches'], b: ['calma', 'emotiva', 'gala'] },
  deseo: { n: 'Deseo', d: 'Lo que no se dice pesa más.', v: 0.35, e: 0.5, luz: ['#5A0F2E', '#FF8A5B', 0.38], aire: 'humo', mueve: 'sube', hilo: 'polilla', caps: ['La mirada', 'Más cerca', 'Piel', 'Despacio', 'Lo que queda'], b: ['gala', 'psicodelia', 'fiesta', 'calle', 'ola'] },
  nostalgia: { n: 'Nostalgia', d: 'Vuelve a un lugar que ya no está.', v: -0.12, e: 0.32, luz: ['#6B4423', '#F0B25C', 0.42], aire: 'hoja', mueve: 'mece', hilo: 'carta', caps: ['Aquella vez', 'Me acuerdo', 'Todo a la vez', 'Lo que quedó', 'Desde lejos'], b: ['raiz', 'emotiva', 'gala', 'ola', 'calma'] },
  tristeza: { n: 'Tristeza', d: 'No la apura nadie: que duela lo que tenga que doler.', v: -0.72, e: 0.25, luz: ['#1D4A78', '#8FB4D9', 0.44], aire: 'gota', mueve: 'cae', hilo: 'barco', caps: ['El hueco', 'Aguantar', 'Se rompe', 'Silencio', 'Mañana duele menos'], b: ['emotiva', 'calma', 'gala', 'misterio', 'raiz'] },
  rabia: { n: 'Rabia', d: 'Aprieta los dientes y empuja.', v: -0.55, e: 0.92, luz: ['#3A0508', '#FF5A2A', 0.42], aire: 'chispa', mueve: 'estalla', hilo: 'fosforo', caps: ['Se calienta', 'No me callo', 'Fuego', 'Ceniza', 'Lo dije'], b: ['furia', 'calle', 'trance', 'misterio'] },
  miedo: { n: 'Inquietud', d: 'Algo se mueve donde no debería.', v: -0.6, e: 0.5, luz: ['#16352A', '#7FA38C', 0.46], aire: 'ceniza', mueve: 'flota', hilo: 'polilla', caps: ['¿Quién anda ahí?', 'Pasos', 'Te encontró', 'Quieto', 'Se fue. ¿O no?'], b: ['misterio', 'psicodelia', 'trance', 'espacio'] },
  esperanza: { n: 'Esperanza', d: 'Empieza oscura y busca la luz.', v: 0.42, e: 0.5, luz: ['#2B3A6E', '#FFB9A3', 0.36], aire: 'luz', mueve: 'sube', hilo: 'cometa', caps: ['Todavía es de noche', 'Un paso', 'Amanece', 'Toma aire', 'Ya se ve'], b: ['emotiva', 'espacio', 'raiz', 'calma'] },
  orgullo: { n: 'Orgullo', d: 'Entra por la puerta grande.', v: 0.4, e: 0.8, luz: ['#2B1A4D', '#FFC247', 0.34], aire: 'estrella', mueve: 'cae', hilo: 'cometa', caps: ['De dónde vengo', 'Me vieron', 'Aquí estoy', 'Con calma', 'Y lo que falta'], b: ['calle', 'gala', 'furia', 'raiz', 'ola'] },
  calma: { n: 'Calma', d: 'Baja los hombros sin que te des cuenta.', v: 0.35, e: 0.1, luz: ['#1C4A50', '#CFEBDD', 0.32], aire: 'luz', mueve: 'flota', hilo: 'hoja', caps: ['Entra', 'Respira', 'Ancho', 'Más despacio', 'Nada que hacer'], b: ['calma', 'espacio', 'raiz'] },
  libertad: { n: 'Libertad', d: 'Ventana abajo y carretera.', v: 0.6, e: 0.62, luz: ['#1D4E89', '#8FE3F0', 0.3], aire: 'hoja', mueve: 'viento', hilo: 'pajaro', caps: ['Arranca', 'Más rápido', 'Sin manos', 'Mira eso', 'Sigue el camino'], b: ['raiz', 'ola', 'espacio', 'psicodelia', 'fiesta'] },
};
export const LISTA_S = Object.keys(SENTIRES);

// ---- La letra ----
// Raíces de palabras, en español, inglés y portugués. «no» antes de una palabra le quita la fuerza o le da la vuelta.
const PISTAS_S = {
  alegria: 'alegr|feliz|felic|sonr|reir|reír|risa|fiesta|celebr|canta|cumbia|rumba|contigo bail|sunshine|happy|smile|laugh|joy|sunny|celebrat|sorri|festa|alegria',
  euforia: 'bail|salta|sube|arriba|noche entera|perre|loc[oa]s|prend|disco|dance|danc|jump|party|crazy|tonight|move your|get up|dançar|pula',
  ternura: 'abraz|bes(o|a|it)|cuida|arrull|dulce|mam[aá]|hij[oa]|niñ[oa]|pequeñ|cariñ|mi vida|ternur|hold you|hug|baby girl|gentle|lullaby|mother|child|sweet|carinho|abraç',
  deseo: 'dese|piel|labios|boca|cama|cuerpo|desnud|caricia|ganas de ti|cintura|sudor|skin|lips|body|touch|bed|desire|want you|naked|pele|corpo|desejo',
  nostalgia: 'recuerd|record|extrañ|aquel|ayer|volver|antes|años|viej[oa]|fotograf|infancia|olvid|cuando era|remember|yesterday|used to|memor|old days|those days|miss you|back then|saudade|lembr|antig',
  tristeza: 'llor|l[aá]grim|dolor|duele|trist|adi[oó]s|sol[oa]\\b|soledad|perd[ií]|sufr|roto|rota|muri|muer|pena|herid|vac[ií]o|cry|tears|lonely|alone|goodbye|pain|hurt|broken|sad|lost you|die|grave|chor|sozinh|dor\\b|adeus',
  rabia: 'odi[oa]|rabia|maldit|mentir|traici|guerra|grit|sangre|venga|infier|golpe|fuego|callar|hate|liar|lies|fight|war|scream|burn|blood|hell|kill|rage|raiva|ódio|mentira|guerra',
  miedo: 'miedo|sombra|oscur|fantasma|monstr|pesadill|frío|siniestr|grita en|temblor|fear|afraid|shadow|dark|ghost|monster|nightmare|creep|haunt|medo|escur',
  esperanza: 'esperanz|mañana|levant|luz|sal(dr[aá]|ir) el sol|creer|creo|camin[oa]|seguir|sueñ|milagro|fe\\b|vencer|gracias a|hope|tomorrow|rise|believe|dream|light|carry on|stand up|shine|esperança|amanhã|sonh|acredit',
  orgullo: 'rey\\b|reina|corona|barrio|mi gente|mi tierra|orgull|gan(é|amos|ador)|dinero|calle|respeto|leyenda|nadie me|champion|king|queen|crown|money|legend|proud|winner|top of|orgulho|vitória',
  calma: 'calma|tranquil|paz\\b|silenc|despacio|respir|mar\\b|brisa|dorm|lluvia suave|quiet|slow|breathe|peace|ocean|breeze|sleep|easy|sil[eê]ncio|devagar',
  libertad: 'libre|libertad|volar|vuel[ao]|viento|carretera|camino|escap|cielo|horizonte|ruedas|free|fly|road|wind|run away|sky|highway|wild|wings|livre|voar|estrada|vento',
};
const RE_S = Object.fromEntries(Object.entries(PISTAS_S).map(([k, x]) => [k, new RegExp(`(?<![\\p{L}])(${x})[\\p{L}]*`, 'giu')])); const NIEGA_S = /(?:^|\s)(no|sin|nunca|jam[aá]s|ya no|never|not|don't|can't|won't|without|não|nem)(?:\s+[\p{L}']+){0,2}\s*$/iu; const VIRA_S = { alegria: 'tristeza', tristeza: 'esperanza', miedo: 'orgullo', calma: 'miedo', esperanza: 'tristeza', ternura: 'tristeza', rabia: 'calma' };
const AMOR_S = /(?<![\p{L}])(amor|te amo|te quiero|quererte|enamor|coraz[oó]n|love|heart|darling|amo você|coração)[\p{L}]*/giu;
/** Lo que dice un pedazo de letra: { puntos por sentimiento, palabras que lo delatan, n: cuántas palabras tiene }. Pura. */
export function leerLetraS(lineas) {
  const p = {}; const dice = {}; let n = 0; const veces = new Map(); let amor = 0;
  for (const x of lineas) { const t = x.trim().toLowerCase(); if (!t) continue; const c = (veces.get(t) || 0) + 1; veces.set(t, c); const peso = 1 / c ** 0.8; n += t.split(/\s+/).length * (c > 1 ? 0.4 : 1); amor += (t.match(AMOR_S)?.length || 0) * peso;
    for (const k of LISTA_S) for (const m of t.matchAll(RE_S[k])) { const no = NIEGA_S.test(t.slice(0, m.index)); const q = no ? VIRA_S[k] : k; if (!q) continue; p[q] = (p[q] || 0) + peso * (no ? 0.6 : 1); if (!no) { const d = dice[q] ||= new Map(); d.set(m[0], (d.get(m[0]) || 0) + 1); } } }
  // «Amor» solo no dice si va bien o mal: se suma a lo que lo acompaña.
  if (amor) { const mal = (p.tristeza || 0) + (p.nostalgia || 0) * 0.6; const bien = (p.ternura || 0) + (p.deseo || 0) + (p.alegria || 0) * 0.5; if (mal > bien * 1.1) p.tristeza = (p.tristeza || 0) + amor * 0.35; else { p.ternura = (p.ternura || 0) + amor * 0.4; p.deseo = (p.deseo || 0) + amor * 0.15; } }
  return { p, n, dice: Object.fromEntries(Object.entries(dice).map(([k, m]) => [k, [...m].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0])])) };
}
const DE_GEN = [[/metal|punk|hardcore|industrial/i, { rabia: 0.7, orgullo: 0.2 }], [/reguet|dance|disco|merengue|k-?pop|edm|house/i, { euforia: 0.5, alegria: 0.3, deseo: 0.2 }], [/salsa|cumbia|champeta|afrobeat|funk/i, { alegria: 0.6, euforia: 0.2 }], [/vallenat|ranchera|bolero|tango|fado|despecho|bachata/i, { nostalgia: 0.5, tristeza: 0.3, deseo: 0.1 }], [/hip.?hop|rap|trap|drill/i, { orgullo: 0.6, rabia: 0.2 }], [/blues|soul|balad/i, { tristeza: 0.35, deseo: 0.3 }], [/jazz|bossa|lo.?fi|chill|ambient|new age/i, { calma: 0.6, ternura: 0.2 }], [/folk|country|reggae/i, { libertad: 0.4, calma: 0.25, nostalgia: 0.2 }], [/g[oó]tic|dark|witch/i, { miedo: 0.6, tristeza: 0.2 }], [/gospel|himno/i, { esperanza: 0.7 }], [/cl[aá]sic|orquest|banda sonora/i, { esperanza: 0.25, nostalgia: 0.2 }], [/rock/i, { libertad: 0.35, rabia: 0.2, euforia: 0.15 }]];
const cercaS = (k, v, e) => Math.exp(-(((SENTIRES[k].v - v) / 0.55) ** 2 + ((SENTIRES[k].e - e) / 0.32) ** 2) / 2);
/** Lo que siente. x: perfil del sonido (o nada); l: lo leído en la letra (o nada); f: lo medido afuera { h, s, g, r, p, n } (o nada); genero. Devuelve { a, b, v, e, seguro, por, choca, m } o null si no hay de dónde. Pura. */
export function sentirDe({ x = null, l = null, f = null, genero = '' }) {
  const m = Object.fromEntries(LISTA_S.map((k) => [k, 0])); const por = []; let peso = 0; let vs = 0; let es = 0; let ps = 0;
  if (x) { const v = (x.menor === undefined ? 0.05 : x.menor ? -0.32 : 0.34) + (x.bpm ? Math.max(-0.2, Math.min(0.25, (x.bpm - 100) / 160)) : 0) + (x.energia - 0.5) * 0.2; vs += v * 1; es += x.energia * 1.2; ps += 1; for (const k of LISTA_S) m[k] += cercaS(k, v, x.energia) * 0.9; peso += 0.9; por.push({ t: 'sonido', menor: x.menor, bpm: Math.round(x.bpm || 0), e: x.energia }); }
  if (f?.n) { const v = Math.max(-1, Math.min(1, (f.h - f.s) * 1.3)); const e = Math.max(0, Math.min(1, 0.45 + (f.g + f.p * 0.6 - f.r) * 0.45)); vs += v * 0.8; es += e * 0.8; ps += 0.8; for (const k of LISTA_S) m[k] += cercaS(k, v, e) * 0.6; m.rabia += Math.max(0, f.g - 0.5) * 0.5; peso += 0.6; por.push({ t: 'afuera', v, n: f.n }); }
  let vl = null; if (l && l.n > 12) { const total = Object.values(l.p).reduce((a, b) => a + b, 0); const con = Math.min(1, total / Math.max(5, l.n * 0.05)); if (total > 0.8) { const mejor = Object.entries(l.p).sort((a, b) => b[1] - a[1]); for (const [k, q] of mejor) m[k] += (q / total) ** 0.8 * 1.5 * con; vl = mejor.reduce((s, [k, q]) => s + SENTIRES[k].v * q, 0) / total; vs += vl * con * 1.1; ps += con * 1.1; es += (mejor.reduce((s, [k, q]) => s + SENTIRES[k].e * q, 0) / total) * con * 0.5; peso += 1.2 * con; por.push({ t: 'letra', k: mejor[0][0], w: l.dice[mejor[0][0]] || [] }); } }
  const g = DE_GEN.find(([r]) => r.test(genero || ''))?.[1]; if (g) { for (const [k, q] of Object.entries(g)) m[k] += q * 0.55; peso += 0.35; por.push({ t: 'genero', g: genero }); } if (!peso) return null;
  const o = Object.entries(m).sort((a, b) => b[1] - a[1]); const pl = por.find((y) => y.t === 'letra'); if (pl && l.dice[o[0][0]]) { pl.k = o[0][0]; pl.w = l.dice[o[0][0]]; } const suena = x && x.menor !== undefined ? (x.menor ? -0.3 : 0.3) + (x.energia - 0.5) * 0.6 : f?.n ? (f.h - f.s) * 1.2 : null; const v = ps ? vs / ps : SENTIRES[o[0][0]].v; const pe = (x ? 1.2 : 0) + (f?.n ? 0.8 : 0) + (vl !== null ? 0.5 : 0);
  return { a: o[0][0], b: o[1][1] > o[0][1] * 0.55 ? o[1][0] : '', v, e: pe ? Math.max(0, Math.min(1, es / pe)) : SENTIRES[o[0][0]].e, seguro: Math.min(1, peso / 2.2) * Math.min(1, 0.5 + (o[0][1] - o[2][1]) / (o[0][1] || 1)), por, choca: suena !== null && vl !== null && Math.abs(suena - vl) > 0.62 && suena * vl < 0 ? (vl < 0 ? 'baila' : 'rie') : '', m: Object.fromEntries(o.slice(0, 5)) };
}
/** Lo que siente cada parte: manda la canción entera, corrige lo que se canta ahí y la fuerza de ese tramo. partes: [{ de, f }]; lineas: [{ t, x }] o nada. Pura. */
export function arcoDe(todo, partes, lineas) {
  if (!todo || !partes?.length) return []; const fs = partes.map((p) => p.f); const alto = Math.max(...fs); const bajo = Math.min(...fs); const an = Math.max(0.08, alto - bajo);
  return partes.map((p, i) => { const z = partes[i + 1]?.de ?? Infinity; const r = (p.f - bajo) / an; const m = { ...Object.fromEntries(LISTA_S.map((k) => [k, (todo.m[k] || 0) * 0.62])) }; if (lineas?.length) { const y = leerLetraS(lineas.filter((q) => q.t >= p.de - 400 && q.t < z - 400).map((q) => q.x)); const s = Object.values(y.p).reduce((a, b) => a + b, 0); if (s > 0.5) for (const [k, q] of Object.entries(y.p)) m[k] += (q / s) * Math.min(1, s / 3) * 1.35; } const e = Math.max(0, Math.min(1, todo.e + (r - 0.5) * 0.5)); for (const k of LISTA_S) m[k] += cercaS(k, todo.v, e) * 0.55; const [k] = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return { de: p.de, k, r, e }; });
}
/** El camino para pasar de como se siente alguien a como quiere sentirse. Primero lo acompaña donde está y después lo lleva, sin saltos. Devuelve n puntos [v, e]. Pura. */
export const puenteS = (de, a, n) => Array.from({ length: n }, (_, i) => { const q = n < 2 ? 1 : i / (n - 1); const s = q < 0.2 ? 0 : ((q - 0.2) / 0.8) ** 1.15; return [de[0] + (a[0] - de[0]) * s, de[1] + (a[1] - de[1]) * s]; });
/** Escoge canciones que sigan ese camino. lista: [{ id, ar, v, e, gusto }]. Pura. */
export function seguirPuente(lista, puntos, az = Math.random) { const quedan = new Set(lista); const r = []; for (const [v, e] of puntos) { let mejor = null; let nota = Infinity; for (const x of quedan) { const h = r.slice(-3).some((y) => y.ar && y.ar === x.ar) ? 0.35 : 0; const d = Math.hypot((x.v - v) / 1.1, (x.e - e) / 0.8) + h + az() * 0.08 - Math.min(0.12, (x.gusto || 0) * 0.12); if (d < nota) { nota = d; mejor = x; } } if (!mejor) break; quedan.delete(mejor); r.push(mejor); } return r; }

// ---- Lo sabido de cada canción ----
const SABIDO = new Map();
/** Lo que ya se sabe que siente una canción, con lo que haya dicho la persona. */
export const sentidoDe = (k) => conMio(k, SABIDO.get(k) || null);
export const anotarSentido = (k, s) => { if (s) SABIDO.set(k, s); };

// ---- Lo que dice la persona ----
export const sentirMio = (k) => { const m = S.ajustes.sentires?.[k]; return SENTIRES[m] ? m : ''; };
export function ponerSentir(k, m) { const t = S.ajustes.sentires ||= {}; if (SENTIRES[m]) t[k] = m; else delete t[k]; return guardarAjustes(); }
/** Si la persona dijo qué siente esta canción, eso manda. Pura salvo lo guardado. */
export function conMio(k, s) { const a = sentirMio(k); if (!a) return s; const x = SENTIRES[a]; return { ...(s || { por: [], choca: '', m: {} }), a, b: s && s.a !== a ? s.a : s?.b || '', v: x.v, e: s ? (s.e + x.e) / 2 : x.e, seguro: 1, mio: true, m: { ...(s?.m || {}), [a]: 3 } }; }
