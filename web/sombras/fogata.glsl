float tronco(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
float llama(vec2 p, float aire) {
  float alto = .62 + G * .42 + B * .12, y = p.y / alto; if (y < -.12 || y > 1.7) return 0.;
  p.x += aire * y * y * .5; vec2 q = vec2(p.x * 3.1, p.y * 2.1 - T * 1.75); float n = nubes(q + vec2(nubes(q * .9 + T * .22), 0.) * .85), m = nubes(q * 2.1 + 7.);
  float ancho = .33 * pow(max(0., 1. - y * .62), .9) * smoothstep(-.14, .16, y); float d = 1. - abs(p.x + (n - .47) * .8 * smoothstep(0., .8, y)) / (ancho + .012);
  return clamp(d * 1.15 + (n - .5) * 2.1 + (m - .5) * .8 - y * .66, 0., 1.4) * smoothstep(-.12, .05, y);
}
void main() {
  vec2 uv = gl_FragCoord.xy / R; float esc = min(R.x * .98, R.y * .62); vec2 p = (gl_FragCoord.xy - vec2(R.x * .5, R.y * .22)) / esc; vec2 lejos = p + I * vec2(.05, .03);
  float aire = 0.; for (int i = 0; i < 4; i++) aire += (P[i].x < .5 ? -1. : 1.) * exp(-P[i].z * 1.8) * P[i].w; float viva = .62 + G * .55 + B * .35 + .1 * sin(T * 13.) * ruido(vec2(T * 7., 1.));
  /* Noche: estrellas, copas de árboles y el resplandor que les llega. */
  vec3 c = mix(vec3(.012, .02, .045), vec3(.004, .007, .02), uv.y); vec2 g = lejos * 26.; vec3 e = az3(floor(g)); float s = length(fract(g) - .2 - e.xy * .6); c += smoothstep(.09, .0, s) * step(.72, e.z) * (.45 + .35 * sin(T * (1. + e.x * 2.) + e.y * 40.)) * vec3(.7, .8, 1.);
  float copa = .62 + .2 * abs(lejos.x) + .13 * ruido(vec2(lejos.x * 5. + N * 30., 1.)) + .07 * ruido(vec2(lejos.x * 23., 4.)) + .03 * ruido(lejos * vec2(70., 40.)); float hoja = smoothstep(.0, .02, copa - lejos.y);
  vec3 arbol = vec3(.04, .024, .01) * viva * exp(-length(lejos - vec2(0., .2)) * 1.5) * (.35 + 1.3 * nubes(lejos * vec2(26., 20.))) + vec3(.002, .003, .005); c = mix(c, arbol, hoja);
  /* Suelo con piedras alrededor. */
  float suelo = smoothstep(.09, -.01, p.y); vec2 q = vec2(p.x / (.35 - p.y * .9), 1. / (.35 - p.y * .9)); float tierra = nubes(q * vec2(6., 9.)) * .8 + .5 * ruido(q * 31.); c = mix(c, vec3(.34, .15, .055) * tierra * viva * exp(-length(p * vec2(.95, 2.1)) * 1.9), suelo);
  for (int i = 0; i < 9; i++) { float k = float(i), a = 3.1416 * (k + .5) / 9.; vec2 o = vec2(-cos(a) * .47, -.085 - sin(a) * .105); float r = .052 + .03 * az1(k + N * 9.); vec2 d = (p - o) / vec2(r * 1.3, r); float l = length(d) + (ruido(p * 34. + k) - .5) * .3; vec2 luz = normalize(vec2(0., .1) - o); c = mix(c, vec3(.4, .2, .1) * viva * (.12 + .9 * max(0., dot(normalize(d + .001), luz))) * (.6 + .6 * nubes(p * 40.)), smoothstep(1., .86, l)); }
  /* Leños: corteza con brasas en las grietas. */
  for (int i = 0; i < 4; i++) { float k = float(i); vec2 a = vec2(-.33 + .05 * k, -.07 + .012 * k), b = vec2(.12 + .06 * k, .045 + .012 * k); if (i == 1 || i == 3) { a.x = -a.x + .03; b.x = -b.x; } float d = tronco(p, a, b, .036 - .003 * k); float gr = nubes(p * vec2(30., 46.) + k * 5.), brasa = smoothstep(.5, .74, gr + .18 * sin(T * 1.3 + k * 2.)) * smoothstep(.36, .0, length(p - vec2(0., .02))); vec3 t = vec3(.075, .032, .014) * (.5 + gr) * viva + vec3(2.6, .5, .05) * brasa * (.7 + B * .7 + G * .4); c = mix(c, t, smoothstep(.006, -.002, d)); }
  /* La llama: lo más caliente es amarillo; lo que se enfría, rojo. */
  float f = llama(p - vec2(0., .035), aire), h = llama(vec2(p.x * 1.35, p.y * 1.5 + .02), aire * .7); f = max(f, h * 1.08); vec3 fuego = vec3(1.75 * f, 1.35 * f * f * f, .85 * pow(f, 6.)) * (.85 + .3 * viva); c = c * (1. - .55 * clamp(f, 0., 1.)) + fuego; c += vec3(1., .33, .07) * viva * (.1 * exp(-length(p - vec2(0., .22)) * 3.2) + .035 * exp(-length(p) * 1.1));
  /* Chispas que suben con los agudos y saltan con cada golpe. */
  for (int k = 0; k < 4; k++) { float z = float(k); vec2 r = vec2(p.x * (5. + z * 1.7) + sin(p.y * 4. + T * (.8 + z * .3) + z) * .35 + aire * p.y * 2., p.y * (3.2 + z) - T * (1.1 + z * .35)); vec2 id = floor(r); vec3 a = az3(id + z * 17. + N * 50.); vec2 o = fract(r) - .2 - a.xy * .6; float vida = smoothstep(1.35, .1, p.y) * smoothstep(-.02, .12, p.y) * smoothstep(.62, .2, abs(p.x) / (.35 + p.y * .7)); c += vec3(1.8, .75, .2) * smoothstep(.075, .0, length(o * vec2(1., .72))) * step(.8 - A * .22 - B * .34, a.z) * vida * 1.3; }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
