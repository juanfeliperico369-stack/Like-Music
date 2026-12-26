/* Aurora sobre un lago helado. Cada cortina es una nota: el bajo la ondula, los agudos la vuelven hilos y los golpes le encienden el borde. */
float cresta(float x) { return .1 + .085 * ruido(vec2(x * 1.7 + N * 9., 1.)) + .05 * ruido(vec2(x * 5.1, 4. + N)) + .013 * ruido(vec2(x * 21., 8.)); }
/* El cielo completo hacia una dirección; el hielo lo vuelve a pedir al revés. */
vec3 cielo(vec3 rd, float pasos) {
  float y = max(rd.y, .0), alba = smoothstep(.72, 1., Q); vec3 c = mix(mix(C2, vec3(.03, .08, .16), .8) * .42, vec3(.004, .008, .024), pow(min(1., y * 1.9), .5)); c = mix(c, mix(vec3(.42, .2, .2), vec3(.05, .1, .22), min(1., y * 2.6)), alba * .75);
  vec2 g = rd.xy / (.4 - rd.z) * 44.; vec3 e = az3(floor(g)); c += smoothstep(.11, .0, length(fract(g) - .2 - e.xy * .6)) * step(.8, e.z) * smoothstep(.04, .3, y) * (.45 + .35 * sin(T * (1. + 2. * e.x) + e.y * 50.)) * (1. - alba);
  float fuerza = .34 + G * .62 + E * .8 + K * .15, grano = az2(gl_FragCoord.xy + fract(T) * 17.); vec3 luz = vec3(0.);
  for (int i = 0; i < 30; i++) {
    float f = (float(i) + grano) / pasos; if (f > 1.) break; float alt = 1. + f * f * 1.35; vec2 q = rd.xz * alt / (y + .16); float dedo = 0.; for (int j = 0; j < 4; j++) dedo += P[j].w * exp(-abs(q.x - (P[j].x - .5) * 7.) * 1.1) * exp(-P[j].z * .8);
    float den = 0.; for (int k = 0; k < 3; k++) {
      float s = float(k), v = T * (.05 + s * .017) + N * 20. + s * 7.; float onda = sin(q.x * .55 + v * 2.1) * .85 + sin(q.x * 1.3 - v * 3.3 + s) * .34 + sin(q.x * 3.1 + v * 5. + H * .12) * .1 * (1. + G * 1.4); float lejos = q.y + 2.3 + s * 1.75 + onda + dedo * .5 * sin(q.x * 6. + T * 3.);
      float hilo = .5 + .5 * ruido(vec2(q.x * (7. + s * 3.) + onda * 3., v * 6.)); hilo = mix(hilo, hilo * hilo * 1.7, .4 + A * .6); den += exp(-abs(lejos) * (9. - s * 1.6)) * hilo * (1. - s * .2);
    }
    vec3 tono = mix(vec3(.12, 1., .5), mix(C3, vec3(.62, .22, .95), .55), smoothstep(.12, .75, f)); tono = mix(tono, vec3(1., .3, .5), smoothstep(.07, .0, f) * (.35 + B * .65)); luz += tono * den * exp(-f * 2.7) * (1. + smoothstep(.12, .0, f) * (B * 1.5 + dedo)) * smoothstep(.0, .1, y + .02);
  }
  c += luz / pasos * 9.5 * fuerza * (1. - alba * .6); float m = cresta(rd.x / (.35 - rd.z)); float nieve = smoothstep(.02, .085, m - y) * ruido(vec2(rd.x * 30., y * 60.)); vec3 roca = vec3(.012, .018, .034) + (luz / pasos * 1.6 * fuerza + vec3(.03, .045, .08)) * nieve * .8 + alba * vec3(.12, .06, .07) * nieve; return mix(c, roca, smoothstep(.003, -.003, y - m));
}
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x * 1.25, R.y); p.y += R.y > R.x ? .55 : .42; vec3 rd = normalize(vec3(p.x + I.x * .25, p.y + I.y * .1, -1.25)); vec3 c;
  if (rd.y > 0.) c = cielo(rd, 28.); else {
    /* El hielo: refleja, se raja y guarda burbujas congeladas. */
    float d = .5 / -rd.y; vec2 q = rd.xz * d + vec2(0., -T * .05); float h = nubes(q * 1.6) - .5; vec3 n = normalize(vec3(h * .1, 1., h * .16)); vec3 rf = reflect(rd, n); rf.y = abs(rf.y) + .004; c = cielo(rf, 15.) * (.42 + .4 * pow(1. - min(1., -rd.y * 1.4), 2.)) + vec3(.006, .016, .028);
    float raja = 0.; for (int i = 0; i < 2; i++) { float s = 1.1 + float(i) * 1.7; vec2 z = q * s + nubes(q * s * 1.3) * 1.1; raja += smoothstep(.035, .0, abs(ruido(z + 5. * s) - .5)) * (.6 - .25 * float(i)); } raja *= exp(-d * .16); c += raja * (vec3(.05, .09, .11) + mix(vec3(.1, .8, .5), C3, .4) * B * .34);
    vec2 b = q * 5.; vec3 z = az3(floor(b)); float l = length(fract(b) - .3 - z.xy * .4); c += (smoothstep(.16, .13, l) - smoothstep(.12, .07, l) * .7) * step(.7, z.z) * .06 * exp(-d * .35); c += az2(floor(q * 60.)) * step(.985, az2(floor(q * 60.) + 3.)) * A * .3 * exp(-d * .4);
  }
  /* Bruma en la orilla. */
  c += (vec3(.02, .05, .06) + C2 * .03) * exp(-abs(rd.y) * 26.) * (.7 + G * .8); gl_FragColor = vec4(revelar(c, uv), 1.);
}
