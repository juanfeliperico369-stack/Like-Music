/* Bajo el agua, entre medusas. Se empieza cerca de la luz y se baja con la canción hasta donde lo único que alumbra son ellas. Nadan en el compás. */
float hondo_() { return smoothstep(.0, .85, Q); }
vec4 medusa(vec2 q, float s, float z) {
  /* q: el punto en la medida de la medusa. El latido cierra la campana y la empuja hacia arriba. */
  float fase = fract(F + s * .5) , cierra = exp(-fase * 3.2) * (.35 + G * .65); float an = 1. - cierra * .24, al = 1. + cierra * .2; vec2 c = vec2(q.x / an, q.y / al); float r = length(vec2(c.x, c.y * (c.y > 0. ? 1.18 : 2.6))); float borde = .07 * sin(c.x * 26. + s * 40.) * smoothstep(.5, 1., abs(c.x)); float campana = smoothstep(1., .94, r + (c.y < 0. ? borde : 0.));
  float piel = pow(clamp(r, 0., 1.), 5.) * campana, hoja = 0.; for (int i = 0; i < 4; i++) { float a = (float(i) - 1.5) * .4; vec2 k = (c - vec2(a, .4 - a * a * .42)) * vec2(1.05 + abs(a) * .9, 1.5); float l = length(k), ar = atan(k.x, k.y + .02); hoja += smoothstep(.075, .0, abs(l - .165 - .012 * sin(ar * 7. + s * 20.))) * smoothstep(3.1, 2.1, abs(ar)) * .8; } vec3 col = mix(C3, C4, .5 + .5 * sin(s * 31.)); col = mix(col, arco(Z.w + s * .25), .25 * J);
  float cont = campana * .16 + piel * 1.1 + hoja * campana * (.55 + B * .9) + campana * smoothstep(.9, .0, length(c - vec2(0., .2))) * (.14 + B * .5); float costilla = smoothstep(.75, 1., abs(sin(atan(c.x, c.y + .5) * 13.))) * campana * smoothstep(.25, .9, r) * .26; cont += costilla;
  /* Brazos y tentáculos: cada uno llega tarde al movimiento, como tela. */
  float t = 0.; if (c.y < .1) { float y = -c.y, ola = T * 1.6 + s * 20.; for (int i = 0; i < 7; i++) { float a = (float(i) - 3.) / 3.; float lar = 2.4 + 1.5 * az1(float(i) + s * 90.); float x = a * .8 * an * (1. - y * .09) + sin(y * 2.4 - ola + float(i) * .7) * .11 * y + sin(y * 6. - ola * 1.7 + float(i)) * .022 * y; float gr = (mod(float(i), 2.) < .5 ? .011 : .028) * (1. + z); t += smoothstep(gr * 3.2, .0, abs(q.x - x)) * smoothstep(lar, lar * .25, y) * smoothstep(-.06, .12, y) * (mod(float(i), 2.) < .5 ? .5 : .34); } float x = sin(y * 3. - ola * .9) * .16 * y; t += smoothstep(.24 * exp(-y * .8), .0, abs(q.x - x) + .05 * sin(y * 24. - ola * 2.) * .7) * smoothstep(2.1, .1, y) * smoothstep(-.02, .1, y) * .4; }
  return vec4(col * (cont + t) + vec3(1.) * (piel * .16 + hoja * campana * B * .3), clamp(campana * .5 + t * .2, 0., .8));
}
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x * 1.25, R.y); p += vec2(I.x * .1, I.y * .08); float ho = hondo_(); vec3 alto = mix(vec3(.05, .36, .48), C2, .3), bajo = mix(vec3(.004, .03, .075), C1, .2) * .7; float y = uv.y; vec3 c = mix(bajo, mix(alto, vec3(.01, .05, .11), ho), pow(y, 1.7 + ho * 1.6));
  /* Los rayos que bajan de la superficie se mueven con las olas de arriba. */
  vec2 s = p - vec2(.25, 2.1); float a = atan(s.x, -s.y); float ray = ruido(vec2(a * 11. + T * .11, T * .16)) * .6 + ruido(vec2(a * 27. - T * .16, 4. + T * .2)) * .4; c += pow(ray, 2.6) * exp(-length(s) * .55) * vec3(.65, 1.05, 1.) * 1.7 * (1. - ho * .93) * (.7 + G * .6);
  /* Nieve marina: cae siempre, y los platillos la encienden. */
  for (int k = 0; k < 3; k++) { float e = 5. + float(k) * 6.; vec2 q = p * e + vec2(sin(T * .2 + float(k)) * .6 + I.x * float(k), T * (.32 - .05 * float(k)) * (1. + ho * .4) + D * .01) + N * 30.; vec3 z = az3(floor(q) + float(k) * 19.); float l = length(fract(q) - .2 - z.xy * .6); c += smoothstep(.09, .0, l) * step(.68, z.z) * (.1 + Z.z * .55 + A * .12) * mix(vec3(.6, .9, 1.), C4, .3) * (1. - float(k) * .22); }
  /* Las lejanas se pintan primero. */
  for (int i = 0; i < 7; i++) {
    float n = float(i), z = 1. - n / 7., s0 = az1(n * 7.3 + N * 91.), s1 = az1(n * 3.1 + N * 47. + 5.); float tam = mix(.34, .085, z) * (.85 + s0 * .3); float sube = T * (.02 + .024 * s1) * (1.5 - z) + H * .004 * (1.4 - z) + s1 * 5.; float yy = mod(sube + n * .47, 3.6) - 1.55, ciclo = floor((sube + n * .47) / 3.6); float an = R.x / min(R.x * 1.25, R.y); float xx = (az1(n * 5.7 + ciclo * 3.3 + N * 13.) * 2. - 1.) * an * .82 + sin(T * .13 + n * 2.) * .1 + I.x * .16 * (1. - z);
    float gi = sin(T * .21 + n * 1.9) * .3; vec2 q = p - vec2(xx, yy); float dedo = 0.; for (int j = 0; j < 4; j++) dedo += P[j].w * exp(-length((P[j].xy * 2. - 1.) * R / min(R.x * 1.25, R.y) - vec2(xx, yy)) * 2.6) * exp(-P[j].z * 1.3); c += mix(C3, C4, .5 + .5 * sin(s0 * 31.)) * exp(-length(q) / tam * .85) * (.05 + .1 * ho) * (.5 + B + dedo * 2.); if (abs(q.x) > tam * 2.6 || q.y < -tam * 4.6 || q.y > tam * 1.5) continue; q = mat2(cos(gi), sin(gi), -sin(gi), cos(gi)) * q / tam; vec4 m = medusa(q, s0, z);
    float luz = (.42 + ho * .62 + B * .42 + E * .6 + dedo * 2.2) * mix(1., .34, z); c = mix(c, c * .55, m.a * (1. - z * .6)); c += m.rgb * luz;
  }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
