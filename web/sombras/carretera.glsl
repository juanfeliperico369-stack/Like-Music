/* Una carretera de noche vista desde el carro. D es lo que se ha avanzado, en metros. */
float curva(float z) { return sin(z * .0105 + N * 9.) * 11. + sin(z * .0043 + N * 4.) * 30.; }
float loma(float z) { return sin(z * .0137 + N * 3.) * 1.7 + sin(z * .0059 + N) * 4.2; }
vec2 pende(float z) { return vec2(curva(z + 5.) - curva(z - 1.), loma(z + 5.) - loma(z - 1.)) / 6.; }
float brillo(vec2 p, vec2 q, float r) { float d = length(p - q); return r * r / (d * d + r * r * .35) * smoothstep(r * 26., 0., d); }
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy - vec2(.5, R.y > R.x ? .42 : .5) * R) / min(R.x * 1.05, R.y); vec2 s = pende(D); float cx = curva(D), cy = loma(D), giro = -s.x * .22; p = mat2(cos(giro), sin(giro), -sin(giro), cos(giro)) * p; p += vec2(I.x * .22, I.y * .1); p.y += .0016 * sin(D * 1.7) * (1. + G);
  float larga = 0.; for (int i = 0; i < 4; i++) larga += P[i].w * exp(-P[i].z * 3.5); larga = min(larga, 1.);
  /* Cielo, montañas y el resplandor de una ciudad que nunca llega. */
  float az = p.x + s.x * 1.6 + sin(D * .0043 + N * 4.) * .5, alto = p.y + s.y; vec3 c = mix(vec3(.012, .016, .035) + C1 * .05, vec3(.001, .002, .008), smoothstep(0., .7, alto));
  vec2 e = vec2(az, alto) * 95., ie = floor(e); vec3 h = az3(ie); c += step(.965, h.z) * smoothstep(.13, .0, length(fract(e) - .25 - h.xy * .5)) * (.35 + .6 * h.x) * smoothstep(.05, .35, alto) * (.7 + .3 * sin(T * 2. + h.y * 40.));
  float ciu = exp(-pow((az - .25 + N * .5) * 1.7, 2.)); c += (C2 * .5 + vec3(.5, .24, .08)) * ciu * exp(-max(alto, 0.) * 7.) * (.12 + .16 * G + .1 * B);
  float cerro = .055 + .13 * nubes(vec2(az * 2.6 + N * 30., 3.)) - .03; float cer2 = .02 + .1 * nubes(vec2(az * 5. + N * 70., 9.)) - .02; c = mix(c, c * .22 + vec3(.004, .005, .01), smoothstep(.004, -.004, alto - cerro)); c = mix(c, vec3(.002, .003, .005), smoothstep(.003, -.003, alto - cer2));
  float pue = step(.86, az2(floor(vec2(az * 130., alto * 150.)))) * smoothstep(.0, .02, cer2 - alto) * smoothstep(-.02, .0, alto) * ciu; c += pue * vec3(1., .62, .28) * .5;
  /* El suelo: se camina por el rayo hasta tocarlo. */
  vec2 d = vec2(p.x + s.x, p.y + s.y); float z = 1.6, za = 1.6, y = 0., ya = 1.; bool toca = false;
  for (int i = 0; i < 44; i++) { y = 1.35 + d.y * z - (loma(D + z) - cy); if (y < 0.) { toca = true; break; } za = z; ya = y; z *= 1.125; }
  float faro = 0.;
  vec3 piso = vec3(0.); float x = 0., w = 0.;
  if (toca) {
    z = mix(za, z, ya / (ya - y)); w = D + z; x = d.x * z - (curva(w) - cx) + 1.8; float ax = abs(x), f = z * .0035 + .012, lejos = exp(-z * .011);
    float gr = nubes(vec2(x * 1.3, w * .55)), fino = az2(floor(vec2(x * 28., w * 14.))); vec3 asf = vec3(.026, .027, .031) * (.7 + .5 * gr + .22 * fino * exp(-z * .12)); asf *= 1. - .25 * exp(-pow((abs(ax - 1.8) - .75) * 3., 2.));
    float mata = nubes(vec2(x * .5, w * .4)); vec3 tierra = mix(vec3(.03, .026, .015), vec3(.012, .03, .012), smoothstep(.35, .65, mata)) * (.5 + 1.1 * nubes(vec2(x * 3., w * 2.2)));
    piso = mix(asf, tierra, smoothstep(4.1, 4.5 + f, ax + (gr - .5) * .5)); float borde = smoothstep(.075 + f, .06, abs(ax - 3.65)); float medio = smoothstep(.07 + f, .055, abs(ax - .0)) * smoothstep(.0, .02 + f * .2, .5 - abs(fract(w / 9.) - .5) - .22);
    piso = mix(piso, vec3(.5, .5, .47), borde * (.75 + .25 * gr)); piso = mix(piso, vec3(.72, .42, .05), medio);
    vec2 g = vec2(x - 1.8, z); faro = exp(-pow(g.x / (1.6 + z * (.2 + .1 * larga)), 2.)) * smoothstep(1.5, 7., z) * exp(-z * mix(.034, .012, larga)) * (2.6 + 3. * larga);
    c = piso * (vec3(1., .93, .8) * faro + C1 * .1 + .05) + C2 * .0 ; vec2 o = vec2(ax - 3.65, (fract(w / 9.) - .5) * 9.); c += vec3(1., .8, .45) * smoothstep(.09 + f, .02, length(o * vec2(1., .5))) * faro * 1.5;
    c = mix(mix(vec3(.004, .005, .009), (C2 * .5 + vec3(.5, .24, .08)) * .03, ciu), c, lejos);
  }
  /* Postes de luz: cada uno alumbra su pedazo de carretera. */
  float n0 = floor(D / 34.); vec3 sodio = mix(vec3(1., .5, .16), C3, .35);
  for (int i = 7; i >= 0; i--) {
    float wz = (n0 + float(i) + 1.) * 34., q = wz - D, hay = step(.22, az1(floor(wz / 34. / 9.) + N * 90.)); if (q < 2.5 || hay < .5) continue; float lado = mod(n0 + float(i), 2.) < .5 ? 1. : -1., cam = curva(wz) - cx - 1.8, sue = loma(wz) - cy - 1.35;
    vec2 pie = vec2((cam + lado * 5.4) / q - s.x, sue / q - s.y), cab = vec2((cam + lado * 3.4) / q - s.x, (sue + 7.4) / q - s.y), cod = vec2(pie.x, cab.y); float vis = exp(-q * .0045), luz = (.62 + .3 * G + .75 * B * step(.5, az1(wz)));
    float gor = .07 / q + .0006; float poste = step(pie.y, p.y) * step(p.y, cod.y) * smoothstep(gor + .001, gor, abs(p.x - pie.x)); poste = max(poste, step(min(cab.x, cod.x), p.x) * step(p.x, max(cab.x, cod.x)) * smoothstep(gor + .001, gor * .7, abs(p.y - cab.y))); c = mix(c, sodio * .02 + faro * .02, poste * vis);
    c += sodio * luz * vis * (brillo(p, cab, .24 / q + .0016) * 1.1 + .13 * exp(-length((p - cab) * vec2(1., .6)) * q * .3)); if (toca) c += piso * sodio * luz * 11. * exp(-(pow(w - wz, 2.) * .012 + pow(x - lado * 2.6, 2.) * .035)) * exp(-z * .008);
  }
  /* Los que vienen y el que va adelante. */
  for (int i = 0; i < 2; i++) { float q = 260. - mod(D * 2.1 + float(i) * 139. + N * 200., 262.); if (q < 2.) continue; float wz = D + q, cam = curva(wz) - cx - 1.8 - 1.8, sue = loma(wz) - cy - 1.35 + .68, vis = exp(-q * .006) * (1. + larga * .8); vec2 m = vec2(cam / q - s.x, sue / q - s.y); vec3 k = vec3(1., .92, .78); c += k * vis * (brillo(p, m - vec2(.68 / q, 0.), .13 / q + .001) + brillo(p, m + vec2(.68 / q, 0.), .13 / q + .001)) * .8; c += k * vis * .1 * exp(-abs(p.y - m.y) * q * 1.2) * exp(-abs(p.x - m.x) * q * .12); if (toca) c += piso * k * 3. * exp(-(pow(x + 1.8, 2.) * .2 + pow(max(0., wz - w - 4.) * .06, 2.))) * step(w, wz); }
  { float q = 46. + 17. * sin(D * .0033 + N * 6.), wz = D + q, cam = curva(wz) - cx, sue = loma(wz) - cy - 1.35 + .8; vec2 m = vec2(cam / q - s.x, sue / q - s.y), u = (p - m) * q; float cuerpo = smoothstep(.06, -.06, max(abs(u.x) - .86 + max(0., u.y - .1) * .35, abs(u.y - .02) - .72)); c = mix(c, vec3(.012, .012, .016) + faro * .03, cuerpo); vec3 roja = vec3(1., .05, .02) * (.7 + 1.1 * B); c += roja * (brillo(p, m - vec2(.68 / q, 0.), .085 / q + .0008) + brillo(p, m + vec2(.68 / q, 0.), .085 / q + .0008)) * .8; if (toca) c += piso * roja * 2.4 * exp(-(pow(x - 1.8, 2.) * .4 + pow(max(0., wz - w) * .16, 2.))) * step(w, wz); }
  /* El tablero: la aguja izquierda es la energía y la derecha, los agudos. Arriba, su reflejo en el vidrio. */
  float an = R.x / min(R.x * 1.05, R.y), tb = (R.y > R.x ? .2 : .13) + .035 * cos(clamp((uv.x - .32) * 5., -2.6, 2.6)); vec2 u = vec2((uv.x - .32) * an, uv.y * R.y / min(R.x * 1.05, R.y)); float te = tb * R.y / min(R.x * 1.05, R.y);
  c += (C3 * .5 + .1) * .02 * smoothstep(.5, .0, abs(uv.x - .32) * 2.) * smoothstep(te + .22, te, u.y);
  float den = smoothstep(.004, -.004, u.y - te); vec3 k = vec3(.006, .006, .008) + vec3(.03) * smoothstep(.02, .0, abs(u.y - te + .012)) * (.4 + .6 * G) + .004 * ruido(u * 90.);
  for (int i = 0; i < 2; i++) { vec2 q = u - vec2(i == 0 ? -.105 : .105, te - .135); float r = length(q), a = atan(q.x, q.y), v = i == 0 ? .12 + G * .8 : .1 + A * .85, ag = -2.2 + v * 4.4; vec3 col = i == 0 ? C3 : C4; float ra = smoothstep(.0035, .0015, abs(r - .082)) * step(abs(a), 2.25); ra = max(ra, smoothstep(.007, .004, abs(r - .073)) * step(abs(a), 2.25) * smoothstep(.12, .05, abs(fract(a * 2.5 + .5) - .5)) * .8); float nd = abs(q.x * cos(ag) - q.y * sin(ag)), ns = q.x * sin(ag) + q.y * cos(ag); float ne = smoothstep(.0032, .0012, nd) * step(-.012, ns) * step(ns, .064); k += col * (ra * .5 + .05 * smoothstep(.1, .0, r) + .25 * ra * step(a, ag)) + vec3(1., .35, .2) * ne * .9 + col * .012 * exp(-r * 14.); }
  c = mix(c, k, den); c += C4 * V * .1; gl_FragColor = vec4(revelar(c * 1.35, uv), 1.);
}
