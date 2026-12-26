/* El repaso final: lleva la escena al tamaño real de la pantalla. Sigue la dirección de cada borde para que no se vean escalones y le devuelve filo a lo que tiene detalle. I: tamaño de la hoja; Z.xy: cuánta se usó. */
vec3 mira_(vec2 u) { return texture2D(X1, clamp(u, .5 / I, Z.xy - .5 / I)).rgb; }
float luz_(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
void main() {
  vec2 t = 1. / I, u = gl_FragCoord.xy / R * Z.xy; vec3 c = mira_(u);
  vec3 a = mira_(u + t * vec2(-.5, .5)), b = mira_(u + t * .5), d = mira_(u - t * .5), e = mira_(u + t * vec2(.5, -.5)); float la = luz_(a), lb = luz_(b), ld = luz_(d), le = luz_(e);
  vec2 g = vec2(lb + le - la - ld, la + lb - ld - le); float fu = length(g); vec2 v = fu > .001 ? vec2(-g.y, g.x) / fu : vec2(0.);
  vec3 borde = (mira_(u + v * t * .45) + mira_(u - v * t * .45) + mira_(u + v * t * 1.1) * .5 + mira_(u - v * t * 1.1) * .5) / 3.;
  vec3 s = mix(c, borde, smoothstep(.05, .3, fu) * .85);
  vec3 lejos = (mira_(u + t * vec2(1.2, 0.)) + mira_(u - t * vec2(1.2, 0.)) + mira_(u + t * vec2(0., 1.2)) + mira_(u - t * vec2(0., 1.2))) * .25;
  vec3 r = s + (s - lejos) * .55 * smoothstep(.012, .07, fu + abs(luz_(s - lejos))); vec3 mn = min(min(a, b), min(d, e)), mx = max(max(a, b), max(d, e)); r = clamp(r, min(mn, s) - .035, max(mx, s) + .035);
  gl_FragColor = vec4(r + (az2(gl_FragCoord.xy + fract(T) * 61.) - .5) * .014, 1.);
}
