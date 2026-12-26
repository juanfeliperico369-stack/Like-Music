/* Un bosque de noche: troncos en la niebla, la luna entre las copas y luciérnagas que prenden al tiempo. */
float corteza(vec2 p, float s) { return ruido(vec2(p.x * 26. + ruido(p * vec2(5., 2.) + s) * 4., p.y * 3.2 + s * 7.)); }
void main() {
  vec2 uv = gl_FragCoord.xy / R; float esc = min(R.x * 1.05, R.y * .75); vec2 p = (gl_FragCoord.xy - vec2(R.x * .5, R.y * .3)) / esc; float va = T * .012; vec2 luna = vec2(.2, .72) + I * vec2(.02, .015);
  vec3 bruma = mix(vec3(.045, .1, .125), C2, .22) * (.75 + G * .35); vec3 c = mix(bruma * 1.15, vec3(.006, .013, .024), smoothstep(-.05, 1.25, p.y)); float dl = length(p - luna); c += vec3(.75, .86, .95) * (.3 * exp(-dl * 3.4) + .16 * exp(-dl * 1.3)); c += vec3(1.2, 1.2, 1.1) * smoothstep(.066, .06, dl) * (.8 + .2 * nubes(p * 26.));
  /* Cinco filas de árboles, de la más lejana a la más cercana. Las lejanas se pierden en la niebla. */
  for (int i = 0; i < 5; i++) {
    float k = float(i), z = 1. - k * .19, lejos = z * z; vec2 q = p + vec2(va * (1. + k * 2.2) + I.x * .05 * (k + 1.), I.y * .02 * k); float ancho = .17 + k * .1; float n = floor(q.x / ancho); vec3 a = az3(vec2(n, k * 13. + floor(N * 90.))); vec2 t = vec2((fract(q.x / ancho) - .3 - a.x * .4) * ancho, q.y);
    float base = -.13 - k * .055, r = (.009 + .0125 * k) * (.7 + a.y * .7); r *= 1. + .9 * exp(-max(0., t.y - base) * 16.); t.x += sin(t.y * 3. + a.z * 9.) * .008 * (1. + k * .5) + (a.y - .5) * t.y * .09; float d = abs(t.x) - r; float si = step(.22 - k * .02, a.z);
    /* Ramas en las filas de atrás y copas arriba. */
    float copa = .74 + .1 * k + .16 * ruido(vec2(q.x * (5. - k * .5) + k * 9., k)) - .1 * a.x, hojas = smoothstep(.0, .1, t.y - copa + (nubes(q * (15. - k * 1.7) + k * 4.) - .5) * .62);
    float luzT = .35 + .65 * smoothstep(-r, r, t.x * sign(luna.x - p.x)); vec3 tr = vec3(.016, .02, .021) * (.5 + corteza(t, a.x)) + vec3(.09, .115, .12) * pow(luzT, 3.) * corteza(t, a.x) * (.25 + .4 * exp(-dl * 1.4)) ; tr = mix(tr, bruma * (.75 + .5 * exp(-dl * 2.2)), lejos * .82); vec3 ho = mix(vec3(.006, .013, .013), bruma * .8, lejos * .7);
    c = mix(c, tr, smoothstep(.0035, -.001, d) * si * step(base, t.y)); c = mix(c, ho, hojas * (.93 - .1 * z));
    /* Niebla que pasa entre fila y fila. */
    float nie = nubes(vec2(q.x * 2.2 + T * .03 * (k + 1.), q.y * 6. - k * 3.)); c = mix(c, bruma * 1.25, smoothstep(.3, .85, nie) * smoothstep(.42, -.1, p.y + k * .05) * .38 * z);
    /* Luciérnagas: cada una con su ritmo hasta que la música las pone de acuerdo. */
    vec2 g = (q + vec2(sin(T * .5 + k * 2.) * .03, cos(T * .4 + k) * .02)) * (7.5 - k * 1.05); vec2 id = floor(g); vec3 f = az3(id + k * 31. + floor(N * 50.)); vec2 o = fract(g) - .5 - .27 * vec2(sin(T * (.5 + f.x) + f.y * 40.), cos(T * (.4 + f.y) + f.x * 40.)); float solo = pow(max(0., sin(T * (.7 + f.x * .9) + f.y * 40.)), 6.), junto = B * (.5 + .5 * step(.35, f.x)); float dedo = 0.; for (int j = 0; j < 4; j++) { vec2 w = (uv - P[j].xy) * vec2(R.x / R.y, 1.); dedo += P[j].w * exp(-P[j].z * .9) * exp(-abs(length(w) - P[j].z * .2) * 13.); }
    vec2 ce = abs(fract(g) - .5); float bor = smoothstep(.5, .22, max(ce.x, ce.y)); float lz = length(o), pr = (solo * (.55 + A * .5) + junto * 1.2 + dedo * 1.6) * step(.52 - G * .16, f.z) * smoothstep(.75, .25, p.y) * smoothstep(-.42, -.2, p.y); c += mix(vec3(.75, 1.05, .22), vec3(1.1, .85, .25), f.y * .6) * pr * (smoothstep(.055, .012, lz) * 1.9 + (.17 * exp(-lz * 8.) + .02 * exp(-lz * 2.6)) * bor);
  }
  /* Rayos de luna y el suelo de helechos. */
  vec2 v = p - luna; float ang = atan(v.x, -v.y); c += vec3(.3, .4, .42) * pow(nubes(vec2(ang * 7. + T * .015, 2.)), 3.) * exp(-dl * 1.7) * smoothstep(.05, .25, dl) * .9 * smoothstep(.0, -.3, v.y);
  float sx = p.x + va * 13. + I.x * .3; float alto = -.3 + .05 * ruido(vec2(sx * 3., 1.)); for (int i = 0; i < 3; i++) { float k = float(i), s = sx * (16. + k * 7.) + k * 5., n = floor(s); float a = az1(n + k * 41.); float x = fract(s) - .5 + (a - .5) * .5, y = (p.y - alto + k * .05) * (6. - k); float hoja = abs(x - (a - .5) * y * 1.1 - sin(T * .9 + n) * .02 * y) - .2 * (1. - y / (.5 + a * .9)); c = mix(c, vec3(.005, .012, .011) + vec3(.02, .035, .022) * (1. - k * .3) * max(0., y) * (.5 + B * .5), smoothstep(.05, -.02, hoja) * step(y, .5 + a * .9)); }
  c = mix(c, vec3(.004, .009, .009) + vec3(.012, .02, .012) * nubes(vec2(sx * 14., p.y * 40.)), smoothstep(.02, -.04, p.y - alto + .06));
  gl_FragColor = vec4(revelar(c * (1. + B * .06), uv), 1.);
}
