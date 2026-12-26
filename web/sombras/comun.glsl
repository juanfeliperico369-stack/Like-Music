#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R, I; uniform vec4 P[4]; uniform float T, G, A, B, Q, N, V, D, F, H, K, E, L, M, W; uniform vec4 Z; uniform float J, S, Y; uniform vec4 U; uniform vec3 U1, U2; uniform vec3 C0, C1, C2, C3, C4; uniform sampler2D X1, X2;
float az1(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float az2(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 arco(float h) { return .5 + .5 * cos(6.2832 * (h + vec3(0., .67, .33))); }
vec3 az3(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1, 0)), f.x), mix(az2(i + vec2(0, 1)), az2(i + 1.), f.x), f.y); }
float nubes(vec2 p) { float s = 0., k = .5; for (int i = 0; i < 4; i++) { s += k * ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; k *= .5; } return s; }
vec3 sentir(vec3 c) { float l = dot(c, vec3(.3, .59, .11)); vec3 t = mix(U1, U2, smoothstep(.04, .7, l)); t *= l / max(dot(t, vec3(.3, .59, .11)), .09); c = mix(c, t, U.x * (1. - .45 * smoothstep(.0, .5, max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b)))); c += U1 * U.x * .6 * pow(1. - min(l, 1.), 3.); c = mix(c, floor(c * U.z + .5) / max(U.z, 1.), step(1., U.z) * .55 * smoothstep(.08, .3, l)); return mix(vec3(l), c, 1. + U.y); }
/* Lo que siente la canción tiñe las sombras y las luces; después, grano fino y bordes oscuros. */
vec3 revelar(vec3 c, vec2 uv) { c = c / (1. + max(max(c.r, c.g), c.b) * .35) * 1.12; c = pow(max(c, 0.), vec3(.4545)); c = mix(c, c * c * (3. - 2. * min(c, 1.)), .55); vec2 v = uv * (1. - uv); c *= .72 + .28 * pow(16. * v.x * v.y, .3); if (U.x > 0.) c = max(sentir(c), 0.); return c + (az2(gl_FragCoord.xy + fract(T) * 61.) - .5) * .022 * Y; }
