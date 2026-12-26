/* Alto del agua sobre el vidrio. x: gotas; y: vidrio limpio que dejan al bajar. */
vec2 corre(vec2 u, float t, float k) {
  u *= k; float col = floor(u.x); u.y += t * .24 + az1(col + k) * 9.; vec2 id = vec2(col, floor(u.y * .3)); vec3 n = az3(id + k * 3.7); vec2 q = vec2(fract(u.x) - .5, (fract(u.y * .3) - .5) / .3);
  float vida = fract(t * (.07 + n.y * .06) + n.z), y = 1.45 - 2.9 * (vida + .055 * sin(vida * 31.) * (1. - vida)); float tuerce = sin(q.y * 2.3 + n.x * 20.) * .09 + sin(q.y * 6.1 + n.z * 9.) * .03, x = (n.x - .5) * .55 + tuerce; vec2 d = q - vec2(x, y); float r = .105 + .06 * n.y;
  float gota = smoothstep(r, r * .1, length(d * vec2(1., d.y > 0. ? .62 : .92))); float cola = smoothstep(-.02, .06, d.y) * smoothstep(1.5, 0., d.y); float hilo = smoothstep(r * .85 * (1. - d.y * .4), r * .3, abs(q.x - x)) * cola; vec2 m = vec2(q.x - x, fract(q.y * 4.6) / 4.6 - .11); float chicas = smoothstep(r * .42 * cola, 0., length(m)) * cola; return vec2(max(gota, chicas * .75), hilo) * step(.18, n.z);
}
float quietas(vec2 u, float t, float k) { u *= k; vec2 id = floor(u); vec3 n = az3(id + k); vec2 q = fract(u) - .5 - (n.xy - .5) * .62; float f = fract(t * .05 * (1. + n.x) + n.z); return smoothstep(.27 * n.z + .05, 0., length(q)) * smoothstep(0., .06, f) * smoothstep(1., .55, f) * step(.32, n.y); }
vec2 agua(vec2 u, float t, float ll) { vec2 a = corre(u, t, 5.4), b = corre(u + 3.7, t * 1.15, 8.6) * smoothstep(.1, .5, ll); float s = quietas(u, t, 17.) * .55 + quietas(u + 9., t, 31.) * .4 * ll; return vec2(max(max(a.x, b.x * .8), s), max(a.y, b.y)); }
void main() {
  vec2 uv = gl_FragCoord.xy / R, u = (gl_FragCoord.xy - .5 * R) / R.x; if (R.x > R.y) u *= R.x / R.y; float ll = .35 + A * .65; vec2 e = vec2(.0035, 0.); vec2 h = agua(u, T, ll); vec2 n = vec2(agua(u + e.xy, T, ll).x - h.x, agua(u + e.yx, T, ll).x - h.x) / e.x;
  float mano = texture2D(X2, uv).r, limpio = clamp(h.y + smoothstep(.05, .5, h.x) + mano * 1.25, 0., 1.); vec2 cid = (uv - .5) * vec2(min(1., R.x / R.y), min(1., R.y / R.x)) * .9 + .5 + I * vec2(.045, .03);
  vec2 dobla = clamp(n * .0075, -.32, .32) * vec2(min(1., R.x / R.y * 1.6), 1.); vec4 nit = texture2D(X1, vec2(cid.x * .5, cid.y) + dobla * vec2(.5, 1.)), bor = texture2D(X1, vec2(clamp(cid.x, .02, .98) * .5 + .5, cid.y) + dobla * vec2(.1, .2)); vec3 c = mix(bor.rgb * bor.rgb * .82 + .012, nit.rgb * nit.rgb, limpio);
  /* Las luces laten: lo que ya brilla, brilla más. */
  float l = dot(c, vec3(.3, .5, .2)); c += c * smoothstep(.05, .5, l) * (G * .7 + B * 1.3); c += nit.rgb * smoothstep(.1, .6, h.x) * .35; c += mix(C2, vec3(.5, .55, .7), .5) * .03 * (1. - limpio);
  /* Relámpago: solo con los golpes más fuertes y muy de vez en cuando. */
  c += vec3(.35, .42, .6) * V * (.25 + .75 * smoothstep(.35, 1., uv.y)) * (.5 + .5 * nubes(cid * 4. + N * 9.)); vec3 nn = normalize(vec3(n * .05, 1.)); c += pow(max(dot(nn, normalize(vec3(-.45, .75, .5))), 0.), 18.) * h.x * .55 * (vec3(.6, .7, .9) + C3 * .3); c *= 1. - .16 * smoothstep(.35, .0, abs(h.x - .12) * 8.) * step(.03, h.x);
  gl_FragColor = vec4(revelar(c * 1.15, uv), 1.);
}
