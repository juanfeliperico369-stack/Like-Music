/* La nada: una luz que respira en la oscuridad y un agua que no se ve hasta que algo la toca. */
void main() {
  vec2 uv = gl_FragCoord.xy / R, p = (gl_FragCoord.xy * 2. - R) / min(R.x, R.y); p += I * .1; vec3 k3 = C3 * C3, k4 = C4 * C4; float ai = V > 0. ? V : .5 + .5 * sin(T * .62); vec2 cu = vec2(.0, .16 + .02 * sin(T * .3)); float ho = -.34; vec3 c = mix(C0 * C0 * .06, C1 * C1 * .16, exp(-abs(p.y - ho) * 2.2)) * (.6 + .5 * G);
  vec3 luz = mix(vec3(1., .94, .84), mix(k4, arco(Z.w), .3 * J), .35); float d = length(p - cu), r = .045 + .035 * ai + .02 * G; c += luz * (smoothstep(r, r * .55, d) * 1.1 + .02 / (d * d + .02) * (.10 + .16 * ai + .22 * Z.x) + exp(-d * 2.2) * (.05 + .10 * ai));
  /* El agua: el reflejo largo de la luz y los círculos de cada golpe. */
  if (p.y < ho) { float z = .3 / (ho - p.y + .02); vec2 w = vec2(p.x * z, z); float on = 0.; for (int i = 0; i < 3; i++) { float a = fract(F * .25 + float(i) / 3.); float l = length((w - vec2(0., 1.6)) * vec2(1., .55)); on += sin((l - a * 5.) * 13.) * exp(-abs(l - a * 5.) * 2.4) * (1. - a); } on *= .35 + G + B * .6; float ri = nubes(vec2(w.x * 2., z * 5. + T * .3)) - .5; float re = exp(-pow((p.x + (ri * .22 + on * .06) * (1. + z * .1)) * (5. - 2.4 * ai), 2.)); c = C0 * C0 * .05 + luz * re * (.09 + .16 * ai + .2 * Z.x) * smoothstep(-1.5, ho, p.y) + luz * max(0., on) * .05 / (1. + z * .3); }
  /* Polvo: motas que cruzan la luz. */
  for (int i = 0; i < 3; i++) { vec2 g = p * (4. + 3. * float(i)) + vec2(T * .03, -T * .045) * (1. + float(i)); vec3 h = az3(floor(g) + float(i) * 13.); float l = length(fract(g) - .2 - h.xy * .6); c += luz * smoothstep(.06, .0, l) * step(.82, h.z) * exp(-d * 1.8) * (.2 + .5 * Z.z + .2 * ai); }
  c += luz * E * exp(-d * 1.1) * .5; for (int i = 0; i < 4; i++) if (P[i].w > 0.) { vec2 y = (uv - P[i].xy) * vec2(R.x / R.y, 1.); c += luz * (exp(-dot(y, y) * 400.) + .3 * smoothstep(.012, .0, abs(length(y) - P[i].z * .18))) * exp(-P[i].z * 1.1); }
  gl_FragColor = vec4(revelar(c, uv), 1.);
}
