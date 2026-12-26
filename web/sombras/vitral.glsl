/* Un vitral que se arma solo: vidrio de colores repetido en espejo. Cada parte de la canción cambia cuántas puntas tiene. */
void main() {
  vec2 uv = gl_FragCoord.xy / R; vec2 p = (gl_FragCoord.xy - R * .5) / min(R.x, R.y) * 2.; p += I * .18; float r = length(p), a = atan(p.y, p.x); vec3 k1 = C1 * C1, k2 = C2 * C2, k3 = C3 * C3, k4 = C4 * C4;
  float pu = 5. + mod(D, 4.) * 1.; pu = pu > 7.5 ? 12. : pu; float se = 3.14159 / pu; a += T * .05 + .06 * sin(F * 1.5708) * (.3 + G); float gajo = floor(a / se / 2.); a = abs(mod(a, se * 2.) - se); vec2 q = vec2(cos(a), sin(a)) * r * (1. - .07 * B - .06 * E * sin(F * 6.2832)); q += vec2(.55 * sin(T * .09 + N * 6.), .5 * cos(T * .07)); q *= 2.7 - .5 * K;
  /* Celdas: la distancia al borde entre dos vidrios es el plomo. */
  vec2 g = floor(q), f = fract(q); float d1 = 9., d2 = 9.; vec2 cl = vec2(0.), ce = vec2(0.); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)); vec3 n = az3(g + o + N * 40.); vec2 x = o + .5 + .42 * sin(T * .22 + 6.2832 * n.xy) - f; float d = dot(x, x); if (d < d1) { d2 = d1; d1 = d; cl = g + o; ce = x; } else if (d < d2) d2 = d; }
  float bo = sqrt(d2) - sqrt(d1); vec3 n = az3(cl + 3.7); vec3 t = n.x < .3 ? k3 : n.x < .58 ? k4 : n.x < .8 ? mix(k3, k4, .5) : n.x < .92 ? k2 + k1 : vec3(.85, .8, .68);
  /* Atrás hay un sol que late: cada vidrio responde a una parte del sonido. */
  float ni = n.y < .5 ? G : A, on = exp(-pow((r - fract(F) * 2.6) * 2.6, 2.)) * (1. - fract(F) * .7), sol = exp(-r * (1.5 - .5 * E)); float lu = .1 + ni * .75 * (.4 + .6 * n.z) + on * (.3 + .6 * G) + sol * (.35 + .6 * B + .8 * E); float ve = .72 + .45 * nubes(q * 2.2 + n.xy * 9.); vec3 c = t * lu * ve * .85 + t * t * E * .3; c = mix(c, c * c * 1.6, .45);
  float pl = smoothstep(.035, .075, bo); c = mix(vec3(.004) + (k3 + k4) * .02 * (1. + B), c, pl); c += (t + .3) * smoothstep(.13, .07, bo) * pl * lu * .3;
  /* Aros de piedra del rosetón y polvo en la luz. */
  for (int i = 0; i < 3; i++) { float rr = .42 + .52 * float(i) + .015 * B; c = mix(c, vec3(.01, .009, .012) + t * .02, smoothstep(.028, .018, abs(r - rr))); c += mix(k4, vec3(1.), .3) * smoothstep(.006, .0, abs(r - rr - .026)) * (.12 + .5 * B); }
  float ray = pow(abs(cos((atan(p.y, p.x) + T * .03) * pu)), 16.) * exp(-r * .7); c += mix(k4, vec3(1., .95, .85), .6) * ray * (.05 + .16 * G + .4 * E + .3 * K) * (.5 + nubes(p * 2. + T * .1)); c += vec3(1., .96, .88) * exp(-r * (15. - 9. * K - 5. * E)) * (.35 + B * .6 + K * .8);
  for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 y = (uv - P[i].xy) * vec2(R.x / R.y, 1.); c += t * smoothstep(.2, .0, abs(length(y) - P[i].z * .5)) * exp(-P[i].z * 1.8) * .9; }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
