/* Un corredor de luz abierta: dos muros que nacen del centro y pasan a los lados. */
vec3 muro(float z, float v, float s) { float x = z * .55 + H * 1.1 + T * .5, y = v * 3.2 + s * 9. + N * 30.; float a = nubes(vec2(x * .55, y)), b = ruido(vec2(x * 1.7 + 9., y * 3.3)), li = pow(max(0., 1. - abs(fract(y * 1.3 + a) - .5) * 2.), 7.); vec3 t = mix(C2 * C2, C3 * C3, smoothstep(.3, .7, a)); t = mix(t, C4 * C4, smoothstep(.55, .85, b)); t = mix(t, arco(Z.w + a * .3), .25 * J); return t * (pow(a, 2.2) * 1.8 + li * (.6 + 1.4 * Z.x) + smoothstep(.78, .97, b) * (.8 + 3. * Z.z)); }
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x, R.y); p += I * .2; float gi = (R.y > R.x ? 1.5708 : 0.) + floor(D * .5) * .7854 + .1 * sin(T * .17) + .18 * E * sin(T * 1.3); p = mat2(cos(gi), -sin(gi), sin(gi), cos(gi)) * p;
  float d = abs(p.y) + .012, lado = sign(p.y), z = 1. / d, v = p.x / d * .32; vec3 c = muro(z, v, lado) * exp(-z * .045) * smoothstep(0., .5, d + .16) * (.55 + .75 * G + .35 * B); vec3 c2 = muro(z * .5 + 5., v * .5 + 3., lado * 2.) * exp(-z * .09) * .35; c += c2;
  /* La raya del fondo, de donde viene todo. */
  float ra = exp(-d * (26. - 14. * K - 8. * E)); c += mix(vec3(1., .97, .9), C4, .3) * ra * (.6 + .9 * G + 1.3 * E + .8 * K); c += C3 * C3 * exp(-d * 3.) * .12;
  /* Diamantes que flotan cuando la canción se abre. */
  if (E > .03) for (int i = 0; i < 5; i++) { vec2 q = p - vec2(-1.2 + .6 * float(i), .16 * sin(T * .8 + float(i) * 1.7)); float r = (abs(q.x) * 1.5 + abs(q.y)) / .2, m = abs(fract(r * 2. - T * .5) - .5); c += arco(float(i) * .2 + T * .05) * smoothstep(1., .9, r) * smoothstep(.12, .02, m) * E; }
  for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 y = (uv - P[i].xy) * vec2(R.x / R.y, 1.); c += vec3(1.) * smoothstep(.03, .0, abs(length(y) - P[i].z * .8)) * exp(-P[i].z * 2.) * .8; }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
