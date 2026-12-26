/* Un foco: el haz se abre y se apaga con la distancia; el humo lo deja ver. */
float haz(vec2 p, vec2 o, float a, float abre) { vec2 d = p - o, v = vec2(sin(a), -cos(a)); float l = dot(d, v), s = abs(d.x * v.y - d.y * v.x), w = .012 + l * abre; return l < 0. ? 0. : exp(-s * s / (w * w)) * (.055 / (.055 + w)) * exp(-l * .55); }
/* Una fila de personas: cabeza, cuello, hombros caídos y, algunas, un brazo arriba. */
float gente(vec2 p, float k, float esc, float salta) {
  p *= esc; p.x += k * 3.7 + N * 11.; float id = floor(p.x), r = 0.;
  for (int j = -1; j <= 1; j++) {
    float i = id + float(j); vec3 n = az3(vec2(i, k * 7.)); vec2 q = p - vec2(i + .5 + (n.x - .5) * .34 + .03 * sin(T * 1.4 + n.y * 9.), (n.y - .5) * .34 + salta * (.55 + n.z * .6) * abs(sin(T * 2.6 + n.x * 1.2)));
    float pelo = .165 + .035 * n.y, cab = length((q - vec2(0., .02)) * vec2(1.2, 1.)) - pelo; cab = min(cab, max(length((q - vec2(0., -.06)) * vec2(1.05, .72)) - .19, step(n.x, .55))); float cu = max(abs(q.x) - .075, abs(q.y + .2) - .14); float x = abs(q.x), hom = q.y + .3 + x * x * 1.15 + smoothstep(.36, .52, x) * .9; float s = min(min(cab, cu), max(hom, x - .56));
    if (n.z > .52) { float lado = n.y > .5 ? 1. : -1., sube = smoothstep(.1, .5, G + n.x * .3); vec2 a = vec2(.36 * lado, -.46), b = a + vec2(.13 * lado, .26 + .16 * sube), d = b + vec2(-.05 * lado + .1 * sin(T * 2.6 + n.x * 9.), .12 + .42 * sube); vec2 e = b - a, z = q - a, f = d - b, y = q - b; s = min(s, length(z - e * clamp(dot(z, e) / dot(e, e), 0., 1.)) - .085); s = min(s, length(y - f * clamp(dot(y, f) / dot(f, f), 0., 1.)) - .06); s = min(s, length((q - d - vec2(0., .05)) * vec2(1.15, .85)) - .075); }
    r = max(r, smoothstep(.03, -.03, s));
  }
  return r;
}
void main() {
  vec2 uv = gl_FragCoord.xy / R; float esc = min(R.x * .74, R.y * .5); vec2 p = (gl_FragCoord.xy - R * .5) / esc; vec2 lej = p + I * vec2(.1, .05), med = p + I * vec2(.2, .08);
  float humo = .45 + .85 * nubes(lej * vec2(1.6, 2.3) + vec2(T * .07, T * .03)); vec3 c = mix(C1 * C1 * .12, vec3(.004, .004, .01), smoothstep(-.3, 1.2, abs(lej.y))); vec3 k3 = C3 * C3, k4 = C4 * C4;
  /* Tarima: pantalla al fondo que dibuja el sonido. */
  vec2 s = (lej - vec2(0., .1)) / vec2(.62, .3); float pan = step(abs(s.x), 1.) * step(abs(s.y), 1.); vec2 led = s * vec2(34., 17.); vec2 ce = floor(led); float col = abs(ce.x + .5) / 34., alto = mix(G, A, smoothstep(.1, .85, col)) * (.55 + .6 * ruido(vec2(ce.x * .7, T * 5.))) + B * .25 * (1. - col); float on = step(abs(ce.y + .5) / 17., alto * .95 + .03), pto = smoothstep(.5, .3, length(fract(led) - .5)); vec3 pant = (mix(k4, k3, smoothstep(0., .8, abs(ce.y + .5) / 17.)) * on * 1.5 + C2 * C2 * .5 * (.4 + ruido(ce * .2 + T * .4))) * pto; c = mix(c, pant, pan); c += mix(k4, k3, .5) * .2 * (.25 + G) * exp(-length(max(abs(lej - vec2(0., .1)) - vec2(.62, .3), 0.)) * 4.) * humo;
  /* Estructura de arriba y piso de la tarima. */
  float ty = lej.y - .74; float tub = smoothstep(.012, .006, abs(ty)) + smoothstep(.012, .006, abs(ty - .09)) + smoothstep(.012, .005, abs(abs(fract(lej.x * 7.) - .5) * .18 - ty + .0)) * step(0., ty) * step(ty, .09); float pata = smoothstep(.035, .028, abs(abs(lej.x) - .92)) * step(ty, .09) * step(-.34, lej.y); c = mix(c, vec3(.012), clamp(tub * step(abs(lej.x), .95) + pata, 0., 1.)); float tar = step(abs(lej.x), .98) * smoothstep(-.29, -.3, lej.y); c = mix(c, vec3(.008) + (k3 + k4) * .05 * (.3 + G) * smoothstep(-.42, -.3, lej.y), tar);
  /* Quien canta: silueta a contraluz. */
  vec2 q = (lej - vec2(.02 + .05 * sin(T * .35), -.1 + .012 * abs(sin(T * 2.2)) * G)) * 5.2; float per = min(length((q - vec2(0., .95)) * vec2(1.12, 1.)) - .19, length(max(abs(q - vec2(0., .32)) - vec2(.14, .26), 0.)) - .13); per = min(per, min(length(max(abs(q - vec2(-.15, -.4)) - vec2(.03, .42), 0.)) - .08, length(max(abs(q - vec2(.16, -.4)) - vec2(.03, .42), 0.)) - .08)); vec2 bz = q - vec2(.2, .5), bd = vec2(.42, .2 + .55 * smoothstep(.2, .8, G)); per = min(per, length(bz - bd * clamp(dot(bz, bd) / dot(bd, bd), 0., 1.)) - .065); c = mix(c, vec3(.004), smoothstep(.03, -.03, per)); c += mix(k3, vec3(1.), .5) * smoothstep(.07, .0, abs(per)) * .1 * (.3 + G);
  /* Nueve focos que barren y se abren con los golpes. */
  for (int i = 0; i < 9; i++) { float k = float(i), x = (k - 4.) / 4.; float a = -x * .55 + .62 * sin(T * (.42 + .13 * az1(k + N)) + k * 1.9) * (.4 + .6 * G) + B * x * .35; vec2 o = vec2(x * .88, .73); vec3 t = mod(k, 2.) < .5 ? k3 : k4; if (i == 4) t = vec3(.9, .85, .8); float pr = .16 + G * .75 + B * .9; pr *= .35 + .65 * step(.32, ruido(vec2(k * 3.1, floor(T * 1.8)))); c += (t + .06) * haz(lej, o, a, .085) * pr * humo * 1.35 * (1. - .55 * smoothstep(.55, .95, length(lej - o))); c += (t + .35) * exp(-dot(lej - o, lej - o) * 900.) * (.5 + pr) * 1.6; }
  for (int i = 0; i < 4; i++) { float k = float(i), x = (k - 1.5) / 1.5; c += mix(k4, k3, az1(k + 2.)) * haz(vec2(lej.x, -lej.y), vec2(x * .8, .3), 3.1416 * 0. - x * .5 + .5 * sin(T * .5 + k * 2.), .05) * (A * .8 + B * .35) * humo; }
  c += vec3(1., .96, .9) * V * .5 * exp(-length(lej - vec2(0., .4)) * 1.1);
  /* El público, en tres filas: cuanto más cerca, más oscuro y más se mueve. */
  float salta = .1 + G * .34 + B * .16; vec3 bor = (k3 + k4) * .11 * (.35 + G + B * .6);
  float f1 = gente(vec2(med.x, lej.y + .47), 1., 9., salta); c = mix(c, bor * .55 + .0015, f1); float f2 = gente(p * vec2(1., 1.) + I * vec2(.3, .1) + vec2(0., .68), 2., 5.6, salta); c = mix(c, bor * .16 + .0015, f2); float f3 = gente(p + I * vec2(.46, .14) + vec2(0., .98), 3., 3.1, salta * .8); c = mix(c, vec3(.0008) + bor * .03, f3);
  /* Celulares encendidos donde tocas. */
  for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 z = (uv - P[i].xy) * vec2(R.x / R.y, 1.); for (int j = 0; j < 7; j++) { vec3 n = az3(vec2(float(j), floor(P[i].x * 97.) + 5.)); vec2 o = (n.xy - .5) * vec2(.34, .16) + vec2(.008 * sin(T * 1.6 + n.x * 9.), .006 * sin(T * 2.1 + n.y * 9.)); float r = length(z - o); float v = smoothstep(n.z * .5, n.z * .5 + .3, P[i].z) * smoothstep(9., 5., P[i].z); c += vec3(.92, .96, 1.) * v * (smoothstep(.0065, .003, r) * 1.6 + exp(-r * 75.) * .13); } }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
