/* Luces líquidas: aceite y tinta entre dos vidrios. */
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x, R.y); p += I * .15; vec2 p0 = p; float es = T * .16 + H * .035;
  /* En las partes fuertes el líquido se mira en espejos. */
  float mi = smoothstep(.35, .8, E + .5 * smoothstep(.6, .9, L)); if (mi > .01) { float a = atan(p.y, p.x) + T * .05, n = 6. + 2. * mod(D, 3.), s = 6.2832 / n; a = abs(mod(a, s) - s * .5); p = mix(p, length(p) * vec2(cos(a), sin(a)), mi); }
  vec2 q = p * (1.15 - .12 * G) + N * 20.; for (int i = 1; i < 6; i++) { float k = float(i); q.x += .62 / k * sin(k * 1.55 * q.y + es * 2.1 + k * 1.3) + .06 * G; q.y += .62 / k * cos(k * 1.4 * q.x + es * 1.7 + k * 2.1); }
  float a = .5 + .5 * sin(q.x * 1.7 + Z.x * 1.4), b = .5 + .5 * sin(q.y * 1.5 + q.x * .8 + G * 1.2), f = .5 + .5 * sin((q.x + q.y) * 2.2 + es); vec3 k3 = C3 * C3, k4 = C4 * C4; vec3 c = mix(C1 * C1 * 1.2, C2 * C2 * 1.3, a); c = mix(c, k3, smoothstep(.45, .8, b)); c = mix(c, k4, smoothstep(.7, .95, f) * .85); c = mix(c, pow(arco(Z.w + a * .22), vec3(1.6)), J * .42 * smoothstep(.2, .8, b));
  /* Bordes de tinta y brillo del vidrio. */
  float bo = abs(sin(q.x * 3.4) * cos(q.y * 3.1)); c *= .5 + .7 * smoothstep(.02, .22, bo); c += vec3(1.) * pow(max(0., sin(q.x * 1.7 + 1.2) * sin(q.y * 1.5 + .4)), 14.) * (.25 + .5 * Z.z);
  /* Burbujas: suben con los golpes. */
  for (int i = 0; i < 9; i++) { float k = float(i); vec3 h = az3(vec2(k, N * 77.)); float y = fract(h.y + T * (.03 + .05 * h.x) + H * .01); vec2 u = p0 - vec2((h.x - .5) * 2. * max(1., W) + .12 * sin(T * .6 + k), (y - .5) * 2.6 * max(1., 1. / W)); float r = .05 + .13 * h.z + .03 * B, l = length(u); vec3 bu = mix(k4, arco(h.x + Z.w), .5); c = mix(c, c * .55 + bu * .75, smoothstep(r, r - .02, l) * .55); c += bu * smoothstep(.014, .0, abs(l - r)) * .8 + vec3(1.) * smoothstep(r * .25, .0, length(u - r * vec2(-.35, .4))) * .5; }
  c *= .5 + .55 * G + .25 * B; c = mix(c, vec3(dot(c, vec3(.33))) * .25 + c * .3, K * .6); c *= 1. + V * S * .9 * smoothstep(1.5, .1, length(p0)); 
  for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 y = (uv - P[i].xy) * vec2(R.x / R.y, 1.); float l = length(y); c = mix(c, arco(float(i) * .3 + l * 2. - P[i].z * .4), .8 * smoothstep(P[i].z * .5 + .02, P[i].z * .5 - .06, l) * exp(-P[i].z * 1.1)); }
  gl_FragColor = vec4(revelar(c * 1.15, uv), 1.);
}
