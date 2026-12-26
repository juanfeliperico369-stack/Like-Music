/* Un túnel de aros de luz. Cada aro es un golpe de la canción: lo cruzas justo cuando suena. */
float forma(vec2 p, float n) { float r = length(p); if (n < .5) return r; if (n < 1.5) return max(abs(p.x), abs(p.y)) * 1.08; vec2 a = abs(p); if (n < 2.5) return max(a.x * .866 + a.y * .5, a.y) * 1.05; return (a.x + a.y) * .82; }
void main() {
  vec2 uv = gl_FragCoord.xy / R; vec2 p = (gl_FragCoord.xy - R * .5) / min(R.x, R.y) * 2.; p += I * .22; float gi = D * .7 + .22 * sin(T * .21) + E * .5 * sin(F * 1.5708); p = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * p; vec2 cu = vec2(sin(T * .23 + N * 6.), cos(T * .19)) * .16;
  float fo = mod(D, 4.), fr = fract(F); vec3 k2 = C2 * C2, k3 = C3 * C3, k4 = C4 * C4; float r0 = forma(p - cu * .8, fo); vec3 c = C0 * C0 * .15;
  /* Paredes: tiras que se encienden con la fuerza de la canción. */
  float z = 1. / max(r0, .03), an = atan(p.y - cu.y * .8, p.x - cu.x * .8); vec2 w = vec2(an / 6.2832 * 24., z * 2. + H * 2.); vec2 id = floor(w), f = fract(w); vec3 n = az3(vec2(mod(id.x, 24.), id.y)); float ni = mix(G, A, n.x), pr = step(1. - ni * .6 - .08 * E, n.y); float caja = smoothstep(.0, .08, f.x) * smoothstep(1., .92, f.x) * smoothstep(.0, .12, f.y) * smoothstep(1., .85, f.y); float le = exp(-z * .22);
  c += (mix(k2, mix(k3, k4, n.z), pr) * (.03 + pr * (.12 + ni * .5 + B * .35))) * caja * le;
  /* Aros: el de tiempo fuerte es más grueso y claro. */
  for (int i = 0; i < 9; i++) { float d = float(i) + 1. - fr, k = mod(floor(F) + float(i) + 1., 4.); vec2 q = p - cu * (.8 - 1.1 / (d + 1.2)); float ra = 1.15 / d, r = forma(q, fo), g = (k < .5 ? .055 : .024) / d; float x = abs(r - ra); vec3 t = k < .5 ? mix(k4, vec3(1.), .35) : mod(k, 2.) < .5 ? k3 : mix(k3, k4, .5); float s = exp(-d * .28) * (.45 + G * .8 + (i == 0 ? B * .5 : 0.)); c += t * (smoothstep(g, g * .35, x) * 1.7 + exp(-x * 9. * sqrt(d)) * .16) * s; }
  /* El golpe se ve pasar: un velo que se abre desde el centro. */
  c += mix(k3, k4, .5) * B * .35 * exp(-abs(r0 - (1. - B) * 2.4) * 3.5);
  /* Al fondo, la salida: crece mientras la canción toma aire y al reventar sales a la luz. */
  float so = length(p - cu); c += mix(vec3(1., .95, .88), k4, .35) * (exp(-so * (16. - 11. * K - 6. * E)) * (.5 + 1.2 * K + .7 * E + .25 * G));
  if (E > .02) for (int i = 0; i < 2; i++) { float m = 40. + 26. * float(i), ai = floor((an + 3.1416) / 6.2832 * m); vec3 h = az3(vec2(ai, float(i) + 3.)); float zz = fract(h.x + H * (.5 + h.y * .5)); float rr = .1 + zz * zz * 2.4; float aa = (ai + .5 + (h.z - .5) * .6) / m * 6.2832 - 3.1416; float dl = abs(sin(an - aa)) * r0; c += vec3(1.) * smoothstep(.007 * (1. + zz * 2.), .0, dl) * smoothstep(.16 * zz + .02, .0, abs(so - rr)) * E * .9; }
  for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 y = (uv - P[i].xy) * vec2(R.x / R.y, 1.); float t = P[i].z; c += k4 * smoothstep(.03, .0, abs(length(y) - t * .7)) * exp(-t * 2.2) * 1.4; }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
