/* Una nebulosa: el gas respira con el bajo, los platillos prenden estrellas y el estallido es una supernova. */
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x, R.y); p += I * .16; float gi = N * 6.28 + T * .008; p = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * p; vec3 k1 = C1 * C1, k2 = C2 * C2, k3 = C3 * C3, k4 = C4 * C4; vec3 c = C0 * C0 * .05; vec2 o = vec2(N * 40., H * .012 + T * .008);
  vec2 q = vec2(nubes(p * 1.1 + o), nubes(p * 1.1 + o.yx + 7.3)); float r = nubes(p * 1.35 + 2.4 * q + o * .5 + G * .1), fino = nubes(p * 4.2 + q * 3.5 + o); vec2 cu = (vec2(az1(N * 91.), az1(N * 57.)) - .5) * .8; float dc = length(p - cu);
  float gas = smoothstep(.34, .8, r + .1 * G - dc * .05), filo = pow(max(0., 1. - abs(r * 2. - 1.05) * 1.7), 5.);
  c += mix(k1, k2, smoothstep(.3, .7, q.x)) * gas * (.35 + .55 * G) * (.55 + fino); c += mix(k3, k4, smoothstep(.35, .65, q.y)) * filo * (.35 + .8 * Z.x + .3 * G); c += arco(Z.w) * filo * J * .28 * (.4 + Z.y);
  float centro = exp(-dc * (2.6 - 1.1 * E)); c += mix(k4, vec3(1., .93, .85), .45) * centro * (.16 + .55 * G + .35 * B + 1.6 * E); c *= 1. - .78 * smoothstep(.5, .72, nubes(p * 2.3 - q * 2.2 + 31.)) * (1. - centro * .6);
  /* Estrellas en capas que se acercan. */
  for (int i = 0; i < 6; i++) { float fi = float(i), z = fract(fi / 6. + H * .008 + T * .012), e = mix(15., 1.4, z); vec2 g = p * e + fi * 17.3; vec3 h = az3(floor(g)); vec2 d = fract(g) - .2 - h.xy * .6; float l = length(d), on = step(.72, h.z), br = smoothstep(0., .25, z) * smoothstep(1., .8, z); float late = .45 + .55 * sin(T * (1.5 + 4. * h.x) + h.y * 40.) + Z.z * step(.93, h.z) * 3.; vec3 t = mix(vec3(.75, .85, 1.), mix(vec3(1., .85, .7), k4, .4), h.x); c += t * on * br * (smoothstep(.05, .0, l) * 1.4 + .004 / (l * l + .004) * step(.95, h.z) * (.25 + Z.z) * smoothstep(.2, .06, l)) * late; }
  /* La supernova: un frente de luz que se abre. */
  if (E > .02) { float f = (1. - E) * 2.6 + .15; c += mix(vec3(1.), k3, .4) * exp(-abs(dc - f) * (4. + 7. * fino)) * E * .7; }
  for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 y = (uv - P[i].xy) * vec2(R.x / R.y, 1.); c += k4 * exp(-dot(y, y) * 60.) * exp(-P[i].z * 1.6) * (1. + fino); }
  gl_FragColor = vec4(revelar(c * (1. - .5 * K * smoothstep(.2, 1.4, dc)), uv), 1.);
}
