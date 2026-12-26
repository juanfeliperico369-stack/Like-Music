/* La Tierra de noche vista desde una estación: ciudades, tormentas, aurora y el amanecer cuando termina la canción. */
mat2 giro(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
/* Nubes sin costuras sobre la esfera: la suma de tres planos. */
float globo(vec3 n, float e) { vec3 w = abs(n); w = w * w * w; w /= w.x + w.y + w.z; return nubes(n.yz * e + 3.) * w.x + nubes(n.zx * e + 11.) * w.y + nubes(n.xy * e + 23.) * w.z; }
float puntos(vec3 n, float e, float corte) { vec2 s = vec2(atan(n.x, n.z) * 2.4, asin(clamp(n.y, -1., 1.)) * 2.4) * e; vec3 z = az3(floor(s)); return smoothstep(.42, .0, length(fract(s) - .25 - z.xy * .5)) * step(corte, z.z) * (.4 + z.x); }
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x * 1.2, R.y); p.y -= R.y > R.x ? -.18 : -.05; p = giro(.16 + I.x * .12) * p;
  vec3 rd = normalize(vec3(p.x + I.x * .1, p.y + I.y * .1 - .34, -1.35)), ro = vec3(0., 1.19, 0.); float b = dot(ro, rd), h = b * b - dot(ro, ro) + 1.; vec3 c = vec3(.002, .003, .008);
  float cerca_ = sqrt(max(0., dot(ro, ro) - b * b)), alba = smoothstep(.45, 1., Q); vec3 sol = normalize(vec3(.35, -.62 + alba * .2, -1.)); float haciaSol = pow(max(0., dot(normalize(vec3(rd.x, 0., rd.z)), normalize(vec3(sol.x, 0., sol.z)))), 10.);
  if (h < 0. || b > 0.) {
    vec2 g = rd.xy / -rd.z * 40.; vec3 e = az3(floor(g)); float lac = exp(-pow((rd.y * .9 - rd.x * .5 - .1 + (nubes(rd.xy * 4.) - .5) * .3) * 4., 2.)); c += lac * nubes(rd.xy * 8. + 5.) * vec3(.05, .05, .085); c += smoothstep(.09, .0, length(fract(g) - .2 - e.xy * .6)) * step(.8 - lac * .2, e.z) * (.55 + .45 * sin(T * (1. + e.x * 2.) + e.y * 40.)) * (.8 + A * .7);
  } else {
    float d = -b - sqrt(h); vec3 n = ro + rd * d, m = n; m.yz = giro(-T * .012 - N * 6.) * m.yz; m.xz = giro(N * 5. + .2) * m.xz; float canto = max(0., dot(n, -rd));
    float tierra = smoothstep(.47, .56, globo(m, 2.3) + .12 * (globo(m, 9.) - .5)), nub = smoothstep(.46, .74, globo(m * 1.3 + T * .0009, 5.)); c = mix(vec3(.004, .01, .024), vec3(.011, .013, .013), tierra); c = mix(c, vec3(.035, .042, .06), nub * .8);
    /* Las ciudades: grandes manchas de luz, y en ellas, miles de puntos que laten con los agudos. */
    float gente = tierra * smoothstep(.44, .74, globo(m, 7.)) * smoothstep(.32, .68, globo(m, 19.)); float luz = .8 * puntos(m, 84., .45) + .7 * puntos(m, 150., .35) + .9 * puntos(m, 37., .8); c += mix(vec3(1.5, .8, .32), vec3(1.3, 1.15, .9), az2(floor(m.xy * 14.))) * luz * gente * (.8 + A * .7 + G * .5) * (1. - nub * .85) * smoothstep(.02, .3, canto) * 1.3; c += vec3(.24, .11, .035) * gente * gente * (1. - nub * .6) * (.6 + G * .7);
    /* Tormentas: cada golpe enciende una nube distinta; el dedo también. */
    vec2 cel = vec2(atan(m.x, m.z), m.y) * 7.; vec3 r = az3(floor(cel) + floor(T * 1.7)); float rayo = step(.8, r.z) * exp(-dot(fract(cel) - .3 - r.xy * .4, fract(cel) - .3 - r.xy * .4) * 14.) * B * B; for (int i = 0; i < 4; i++) { vec2 z = (uv - P[i].xy) * vec2(R.x / R.y, 1.); rayo += exp(-dot(z, z) * 130.) * P[i].w * exp(-P[i].z * 2.6) * (.6 + .4 * sin(P[i].z * 46.)); }
    c += vec3(.62, .72, 1.25) * rayo * (.18 + 1.6 * nub * nubes(m.xy * 34. + m.z * 20.)) * smoothstep(.0, .2, canto);
    c += vec3(.03, .085, .2) * pow(1. - canto, 3.2) * 1.5 + vec3(1.5, .6, .2) * pow(1. - canto, 7.) * haciaSol * alba * 1.5;
  }
  /* El aire: una línea azul que envuelve todo y, más arriba, la verde del oxígeno. */
  float a = cerca_ - 1.; if (b < 0.) {
    float f = a > 0. ? 1. : 0.; c += f * (vec3(.1, .3, .75) * exp(-a * 95.) * .9 + vec3(.12, .42, .16) * exp(-pow((a - .026) * 210., 2.)) * .42); c += f * haciaSol * alba * (vec3(2.4, 1.1, .4) * exp(-a * 70.) + vec3(.5, .35, .7) * exp(-a * 26.) * .7);
    /* La aurora: cortinas que se mueven despacio y suben con el bajo. */
    float lado = atan(rd.x, -rd.z), cort = nubes(vec2(lado * 5. + T * .05 + N * 9., T * .06)), raya = .45 + .75 * ruido(vec2(lado * 90. + cort * 9., T * .7)); float zona = smoothstep(.36, .8, cort) * smoothstep(.95, .1, abs(lado + .28)); float al = max(0., a - .006) / (.055 + .05 * G); float au = zona * raya * exp(-al * 1.7) * smoothstep(.0, .16, al) * f * (.35 + G * 1. + B * .45); c += mix(vec3(.1, 1.15, .5), mix(C3, vec3(.85, .18, .6), .5), smoothstep(.3, 1.7, al)) * au;
  }
  float ds = max(0., dot(rd, normalize(vec3(sol.x, -.545, sol.z)))); c += vec3(1.7, 1.25, .8) * alba * (pow(ds, 2600.) * 2.5 + pow(ds, 90.) * .22) * step(-.004, a);
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
