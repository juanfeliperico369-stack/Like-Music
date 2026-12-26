/* La sonda que lleva música. Cada golpe sale por la antena; los planetas pasan con la canción. */
float caja(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
float linea(vec2 p, vec2 a, vec2 b) { vec2 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)); }
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x * 1.05, R.y); vec2 mira = I * .1; vec3 k2 = C2 * C2, k3 = C3 * C3, k4 = C4 * C4; vec3 c = mix(vec3(.002, .003, .009), C0 * C0 * .12, .5);
  float vi = Q * 3.999, id = floor(vi), f = fract(vi), lejos = smoothstep(.72, 1., Q);
  /* Cielo: la Vía Láctea y estrellas que apenas se corren. */
  vec2 s = p * .9 + vec2(H * .0025 + T * .003, 0.) + mira * .4; float via = exp(-pow((s.y * .8 + s.x * .45 + .25) * 1.7, 2.)); c += via * (nubes(s * 3. + 4.) * .5 + .5 * nubes(s * 9.)) * mix(vec3(.05, .055, .1), k2 * .25, .4) * (1. + lejos + .5 * Z.x);
  for (int i = 0; i < 3; i++) { vec2 g = s * (11. + 13. * float(i)) + float(i) * 9.; vec3 h = az3(floor(g)); float l = length(fract(g) - .2 - h.xy * .6); c += mix(vec3(.8, .88, 1.), vec3(1., .82, .62), h.x) * smoothstep(.07, .0, l) * step(.76 - .12 * via, h.z) * (.45 + .3 * sin(T * (1. + h.x * 2.) + h.y * 30.) + 1.6 * Z.z * step(.955, h.z)); }
  /* El planeta de turno entra por la derecha, crece y se queda atrás. */
  if (id < 2.5) {
    vec2 cp = vec2(mix(1.9, -2.2, f), -.42 + .16 * id) + mira * .7; float ra = (id < .5 ? .82 : id < 1.5 ? .5 : .42) * (.75 + .35 * sin(f * 3.1416)); vec2 q = (p - cp) / ra; float d = length(q); vec3 luz = normalize(vec3(-.75, .35, .5));
    if (id > .5 && id < 1.5) { vec2 r = q; r = mat2(.93, .36, -.36, .93) * r; r.y *= 3.4; float ar = length(r), ban = smoothstep(1.28, 1.34, ar) * smoothstep(2.35, 2.28, ar) * (1. - .85 * smoothstep(.03, .0, abs(ar - 1.98))); float gr = .55 + .45 * ruido(vec2(ar * 38., 2.)); float tras = step(0., r.y) * step(d, 1.); vec3 an = vec3(.62, .54, .42) * ban * gr * (1. - tras) * (.5 + .5 * smoothstep(-.4, .3, -q.x + .2 * q.y)); c = mix(c, an + c * .25, ban * (1. - tras) * .92); }
    if (d < 1. && !(id > .5 && id < 1.5 && false)) { float z = sqrt(1. - d * d); vec3 n = vec3(q, z); float ilu = smoothstep(-.12, .75, dot(n, luz)); vec2 m = vec2(atan(n.x, n.z) + H * .02, n.y); vec3 t;
      if (id < .5) { float b = m.y * 7. + (nubes(vec2(m.x * 3., m.y * 9.)) - .5) * 1.5; t = mix(vec3(.55, .34, .2), vec3(.92, .82, .68), smoothstep(-.6, .7, sin(b * 1.7) + .5 * sin(b * 4.3))); float man = length((m - vec2(.25 + sin(H * .02) * .2, -.34)) * vec2(1.7, 3.2)); t = mix(vec3(.72, .24, .12), t, smoothstep(.28, .48, man)); } else if (id < 1.5) t = mix(vec3(.62, .5, .32), vec3(.92, .82, .6), .5 + .5 * sin(m.y * 15. + nubes(m * 4.))); else t = mix(vec3(.06, .16, .62), vec3(.25, .5, .95), nubes(vec2(m.x * 2., m.y * 6.)));
      vec3 pl = t * t * ilu * (1.05 + .25 * G); pl += vec3(.25, .45, .9) * pow(1. - z, 3.) * ilu * .5; float bo = smoothstep(1., .985, d); float fr = 0.; if (id > .5 && id < 1.5) { vec2 r = mat2(.93, .36, -.36, .93) * q; r.y *= 3.4; float ar = length(r); fr = step(r.y, 0.) * smoothstep(1.28, 1.34, ar) * smoothstep(2.35, 2.28, ar); } c = mix(c, pl, bo * (1. - fr)); }
  }
  /* De donde salió: el Sol y, al lado, un punto azul. */
  vec2 so = p - vec2(-.72, .7) - mira * .3; float ds = length(so); c += vec3(1., .92, .78) * (.0011 / (ds * ds + .0006) * mix(1., .35, lejos) + .10 * exp(-ds * 5.) * (1. - lejos * .7)); c += vec3(.35, .6, 1.) * smoothstep(.008, .002, length(so - vec2(.09, -.035))) * (.7 + .6 * B);
  /* La sonda. */
  float re = .5 + .05 * sin(T * .13); vec2 v = p - vec2(.06 + .05 * sin(T * .11), -.08 + .035 * sin(T * .17)) - mira * 1.3; float gi = -.32 + .07 * sin(T * .09) + .5 * E * sin(T * .5) * .2; v = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * v / re; float px = 2.2 / min(R.x, R.y) / re;
  float br = min(linea(v, vec2(.08, -.16), vec2(1.25, -.5)), min(linea(v, vec2(-.1, -.16), vec2(-.72, -.36)), linea(v, vec2(.05, -.2), vec2(.42, -.95)))); float antenas = min(linea(v, vec2(-.02, -.2), vec2(-.55, -1.1)), linea(v, vec2(0., -.2), vec2(.1, -1.15)));
  vec3 met = mix(vec3(.12, .13, .16), vec3(.8, .78, .72), smoothstep(-.6, .7, -v.x + v.y)); c = mix(c, met * .8, smoothstep(px * 1.6 + .008, .008, br)); c = mix(c, met * .55, smoothstep(px * 1.4 + .003, .003, antenas) * .8); float rtg = caja(v - vec2(-.66, -.335), vec2(.13, .04)); c = mix(c, vec3(.1, .1, .12) + vec3(.4, .1, .03) * (.3 + G * .5), smoothstep(px, 0., rtg)); float cam = caja(v - vec2(1.2, -.47), vec2(.07, .055)); c = mix(c, vec3(.45, .42, .36), smoothstep(px, 0., cam));
  float bus = caja(v - vec2(0., -.17), vec2(.21, .085)); c = mix(c, mix(vec3(.07, .07, .09), vec3(.32, .3, .27), smoothstep(-.2, .2, -v.x)) * (.8 + .4 * step(.5, fract(v.x * 12.))), smoothstep(px, 0., bus));
  /* El plato: por él sale la música. */
  vec2 pl = v - vec2(0., .06); float di = length(pl * vec2(1., 2.15)); float dis = smoothstep(.44 + px * 2., .44, di); vec3 bl = mix(vec3(.34, .36, .42), vec3(1., .98, .92), smoothstep(-.35, .4, -pl.x * .9 + pl.y * 1.8)) * (.75 + .3 * smoothstep(.1, .4, di)); c = mix(c, bl, dis); c = mix(c, vec3(.2), dis * smoothstep(.012, .004, abs(di - .43)) * .7); float bo = linea(v, vec2(-.16, .1), vec2(0., .36)), b2 = linea(v, vec2(.16, .1), vec2(0., .36)); c = mix(c, vec3(.55), smoothstep(px + .006, .004, min(bo, b2))); c = mix(c, vec3(.9), smoothstep(px, 0., length(v - vec2(0., .37)) - .04));
  for (int i = 0; i < 4; i++) { float a = fract(F * .25 + float(i) * .25), r = .1 + a * 1.9; vec2 w = v - vec2(0., .37); float co = smoothstep(.35, .85, w.y / (length(w) + .001)); c += mix(k3, k4, float(i) / 3.) * smoothstep(.02 + .02 * a, .0, abs(length(w) - r)) * co * (1. - a) * (.25 + .9 * G + .6 * B); }
  /* El disco de oro, con sus surcos; brilla con la voz. */
  vec2 o = v - vec2(-.05, -.18); float ld = length(o); float oro = smoothstep(.1 + px, .1, ld); float ao = atan(o.y, o.x) - H * .35; vec3 cd = vec3(1., .7, .24) * (.45 + .3 * sin(ld * 420.) * .3 + 1.2 * pow(max(0., cos(ao)), 18.) + 1.2 * pow(max(0., -cos(ao)), 18.)) * (.8 + .7 * Z.x); cd = mix(vec3(.9, .55, .15) * .7, cd, smoothstep(.022, .03, ld)); c = mix(c, cd, oro); c += vec3(1., .65, .22) * exp(-ld * 9.) * (.12 + .4 * Z.x + .3 * B);
  c += mix(k3, k4, .5) * exp(-abs(length(p) - (1. - E) * 3.) * 4.) * E * .5;
  for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 y = (uv - P[i].xy) * vec2(R.x / R.y, 1.); c += vec3(1., .9, .7) * smoothstep(.02, .0, abs(length(y) - P[i].z * .5)) * exp(-P[i].z * 2.4); }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
