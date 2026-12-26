float ola(vec2 p, float t) { float s = 0., k = .5, f = .55; vec2 d = vec2(.8, .6); for (int i = 0; i < 5; i++) { float x = dot(p, d) * f + t * (1.05 + f * .32); float w = exp(sin(x) - 1.); s += w * k; p -= d * w * cos(x) * k * .32; d = vec2(d.x * -.42 - d.y * .907, d.x * .907 - d.y * .42); f *= 1.72; k *= .56; } return s; }
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x * 1.25, R.y); p.y -= R.y > R.x ? .28 : .1; float t = T * .85, fuerza = .5 + G * .55;
  vec3 ro = vec3(0., 1.55 + .1 * sin(T * .5), -T * .28), rd = normalize(vec3(p.x + I.x * .22, p.y - .05 + I.y * .14 + .012 * sin(T * .43), -1.45)); vec3 luna = normalize(vec3(.26, .42, -1.));
  /* Cielo con la vía láctea, la luna y su halo. */
  float y = max(rd.y, 0.); vec3 c = mix(mix(C2, vec3(.05, .1, .2), .72) * .5, vec3(.004, .009, .026), pow(min(1., y * 2.6), .55)); vec2 g = rd.xy / -rd.z * 34.; vec3 e = az3(floor(g)); float lac = exp(-pow(abs(rd.x * .8 + rd.y - .72 + (nubes(rd.xy * 5.) - .5) * .4) * 3.6, 2.)); c += lac * vec3(.07, .075, .12) * nubes(rd.xy * 9. + 3.) * smoothstep(.05, .35, y); c += smoothstep(.1, .0, length(fract(g) - .2 - e.xy * .6)) * step(.8 - lac * .22, e.z) * smoothstep(.02, .2, y) * (.5 + .4 * sin(T * (1. + 2. * e.x) + e.y * 50.)) * (.7 + A * .6);
  float m = dot(rd, luna); c += vec3(.95, .9, .78) * (smoothstep(.99935, .99955, m) * (1. - .35 * nubes((rd.xy - luna.xy) * 60. + N * 9.)) * 1.5 + .16 * pow(max(m, 0.), 260.) + .06 * pow(max(m, 0.), 20.));
  float nb = nubes(vec2(rd.x * 2.4 + T * .008, rd.y * 9.) + N * 20.); c = mix(c, vec3(.03, .04, .065) + vec3(.2, .2, .18) * pow(max(m, 0.), 30.), smoothstep(.5, .78, nb) * smoothstep(.0, .06, y) * smoothstep(.42, .12, y) * .75);
  /* El bote cruza el horizonte a medida que avanza la canción. */
  vec2 b = vec2(rd.x / -rd.z - mix(-.42, .42, Q) + I.x * .02, rd.y / -rd.z - .004 - .003 * sin(T * 1.1)) * 46.; b *= mat2(cos(.05 * sin(T * .9)), sin(.05 * sin(T * .9)), -sin(.05 * sin(T * .9)), cos(.05 * sin(T * .9))); float casco = step(abs(b.x), .85 - b.y * -.5) * step(-.05, b.y) * step(b.y, .28), vela = step(.34, b.y) * step(b.y, 2.3) * step(.06, b.x) * step(b.x, (2.3 - b.y) * .42) + step(.4, b.y) * step(b.y, 2.) * step(b.x, -.02) * step(-(2. - b.y) * .3, b.x); c = mix(c, vec3(.012, .012, .018), casco); c = mix(c, C4 * .42 + .06, min(vela, 1.)); c += vec3(1.3, .75, .3) * exp(-dot(b - vec2(-.6, .55), b - vec2(-.6, .55)) * 16.) * (.8 + B);
  if (rd.y < -.002) {
    float d = ro.y / -rd.y; vec3 q = ro; for (int i = 0; i < 6; i++) { q = ro + rd * d; float h = ola(q.xz, t) * fuerza; d += (q.y - h) / max(.12, -rd.y) * .55; d = clamp(d, 0., 240.); } q = ro + rd * d;
    float paso = .012 + d * .004, h0 = ola(q.xz, t); vec3 n = normalize(vec3(h0 - ola(q.xz + vec2(paso, 0.), t), paso / fuerza, h0 - ola(q.xz + vec2(0., paso), t))); n = normalize(mix(n, vec3(0., 1., 0.), 1. - 1. / (1. + d * .035)));
    vec2 mic = vec2(ruido(q.xz * 9. + T * 1.3), ruido(q.xz * 9. - T * 1.1)) - .5; vec3 nf = normalize(n + vec3(mic.x, 0., mic.y) * .22 / (1. + d * .05)); float fr = .03 + .97 * pow(1. - max(dot(n, -rd), 0.), 5.); vec3 rf = reflect(rd, nf); rf.y = abs(rf.y); float ml = max(dot(rf, luna), 0.);
    vec3 cielo = mix(mix(C2, vec3(.05, .1, .2), .72) * .5, vec3(.006, .012, .03), pow(min(1., rf.y * 2.), .5)); vec3 mar = mix(C1, vec3(.0, .05, .075), .8) * .16 + vec3(.0, .05, .06) * smoothstep(.25, .95, h0) * .35; vec3 a = mix(mar, cielo, fr) + vec3(1.2, 1.1, .9) * (pow(ml, 420.) * 2.4 + pow(ml, 46.) * .13);
    /* Plancton: brilla donde el agua se mueve. Lo prenden los golpes y el dedo. */
    float pl = pow(nubes(q.xz * 2.3 + t * .16), 2.) * 2.6 * smoothstep(.42, 1., h0 + mic.x * .2), pun = 0., dedo = 0.;
    for (int k = 0; k < 2; k++) { vec2 r = q.xz * (9. + float(k) * 10.); vec3 z = az3(floor(r) + float(k) * 31.); float l = length(fract(r) - .25 - z.xy * .5); pun += (smoothstep(.13, .0, l) + .25 * smoothstep(.3, .0, l)) * step(.72, z.z) * (.55 + .45 * sin(T * 2.3 + z.x * 40.)) * exp(-d * (.13 + float(k) * .16)); }
    for (int i = 0; i < 4; i++) { vec2 z = (uv - P[i].xy) * vec2(R.x / R.y, 2.1); float r = length(z); dedo += P[i].w * (exp(-abs(r - P[i].z * .16) * 26.) + exp(-r * 13.) * 1.2) * exp(-P[i].z * 1.15); }
    a += mix(vec3(.05, .62, 1.), C3, .22) * ((pl + pun * .8) * (B * 1.15 + G * .2) + dedo * (.35 + pl + pun * 1.4) * 1.5) * exp(-d * .055); c = mix(a, c * .6 + cielo * .3, smoothstep(30., 200., d));
  }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
