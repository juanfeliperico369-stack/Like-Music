/* Volar al amanecer sobre un mar de nubes. La música es la velocidad y el sol sube con la canción. */
float techo(vec2 p) { float s = nubes(p * .32), t = ruido(p * 1.5 + 9.); return s * 1.9 + t * .3 - .55; }
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x * 1.25, R.y); p.y -= R.y > R.x ? .22 : .06; float ala = sin(T * .13 + N * 9.) * .07 + I.x * .16; p = mat2(cos(ala), sin(ala), -sin(ala), cos(ala)) * p; float av = D * .035;
  vec3 ro = vec3(sin(T * .09) * 1.4, 2.35 + .12 * sin(T * .3), -av), rd = normalize(vec3(p.x + I.x * .15 + ala * .3, p.y - .1 + I.y * .12, -1.35)); float hora = smoothstep(0., 1., Q); vec3 sol = normalize(vec3(.28, .035 + hora * .3, -1.)); float s = max(0., dot(rd, sol));
  vec3 calor = mix(vec3(1.5, .5, .2), vec3(1.35, .92, .6), hora), alto = mix(mix(vec3(.035, .05, .15), C2, .18), vec3(.1, .24, .5), hora), bajo = mix(vec3(.62, .25, .22), vec3(.78, .6, .52), hora); bajo = mix(bajo, C3, .1);
  float y = rd.y; vec3 cielo = mix(bajo, alto, pow(clamp(y * 1.7 + .06, 0., 1.), .55)); cielo += calor * (.34 * pow(s, 5.) + .5 * pow(s, 48.)); cielo += vec3(1.8, 1.5, 1.1) * smoothstep(.9993, .9997, s) * 2.;
  /* Nubes altas, finas como hilos, y las últimas estrellas. */
  vec2 q = rd.xz / max(.06, y + .05); float hilo = smoothstep(.45, .9, nubes(q * vec2(.6, 2.) + vec2(T * .01, -av * .05) + N * 9.)) * smoothstep(.02, .25, y); cielo += hilo * calor * (.16 + .3 * pow(s, 3.)); vec2 g = rd.xy * 46.; vec3 e = az3(floor(g)); cielo += smoothstep(.1, .0, length(fract(g) - .2 - e.xy * .6)) * step(.84, e.z) * smoothstep(.25, .7, y) * (1. - hora) * .6;
  vec3 c = cielo;
  if (y < .11) {
    /* Se avanza por el rayo hasta tocar la superficie de las nubes. */
    float d = max(0., (ro.y - 1.75) / max(.03, -y)), antes = d; bool toca = false; d = min(d, 40.); for (int i = 0; i < 26; i++) { vec3 w = ro + rd * d; float f = w.y - techo(w.xz); if (f < .02 + d * .003) { toca = true; break; } antes = d; d += max(.05 + d * .012, f * .62); if (d > 60.) break; }
    if (toca || y < -.03) {
      vec3 w = ro + rd * d; float k = .12 + d * .02, h = techo(w.xz); vec3 n = normalize(vec3(h - techo(w.xz + vec2(k, 0.)), k * .8, h - techo(w.xz + vec2(0., k)))); float pelusa = nubes(w.xz * 3.1 + w.y) - .5; n = normalize(n + vec3(pelusa, 0., pelusa * .7) * .7 / (1. + d * .08));
      float luz = max(0., dot(n, normalize(sol + vec3(0., .12, 0.)))), hondo = smoothstep(-.35, .85, h + pelusa * .3); vec3 sombra = mix(vec3(.15, .13, .26), vec3(.36, .42, .6), hora) * (.35 + .75 * hondo); vec3 nb = sombra + calor * luz * (.75 + .3 * hondo) + calor * pow(s, 6.) * (1. - hondo * .4) * .35; nb += mix(C3, C4, .5) * B * .16 * (1. - hondo);
      /* Entre las nubes, muy abajo, una ciudad que todavía no despierta. El dedo abre el claro. */
      float claro = 0.; for (int i = 0; i < 4; i++) { vec2 z = (uv - P[i].xy) * vec2(R.x / R.y, 1.8); claro += P[i].w * smoothstep(.26 * min(1., P[i].z * 2.4), .0, length(z) + pelusa * .1) * exp(-P[i].z * .55); } claro = clamp(claro * 1.4 + smoothstep(-.12, -.42, h) * .8, 0., 1.) * exp(-d * .03); vec2 l = (w.xz + rd.xz * 2.) * 6.; vec3 z = az3(floor(l)); vec3 suelo = vec3(.02, .028, .06) + vec3(1.6, .95, .4) * smoothstep(.28, .0, length(fract(l) - .3 - z.xy * .4)) * step(.45, z.z) * (.7 + A * .8) * (1. - hora * .55); nb = mix(nb, suelo, claro);
      c = mix(nb, cielo + calor * .05, 1. - exp(-d * d * .0011));
    }
  }
  /* Jirones que pasan rápido junto a la ventana. */
  float r = length(p - vec2(0., .1)), a = atan(p.y - .1, p.x); float j = nubes(vec2(a * 2.2 + N * 5., 1.6 / (r + .2) + av * 1.6)); c = mix(c, bajo * .9 + calor * .12, smoothstep(.62, .95, j) * smoothstep(.35, 1.3, r) * (.12 + G * .3));
  gl_FragColor = vec4(revelar(c * .92, uv), 1.);
}
