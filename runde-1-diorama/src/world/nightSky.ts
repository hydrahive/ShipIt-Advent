// A reflected sky band on the inner glass: the upper aperture remains clear.
export const nightSky = /* glsl */`
  uniform vec3 moonDir;
  vec2 sparkleHash(vec2 p) {
    return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
  }
  vec3 horizonReflection(vec3 room, vec3 ray) {
    float altitude = ray.y;
    float band = smoothstep(-.18, -.03, altitude) * (1. - smoothstep(.15, .41, altitude));
    vec3 sky = mix(vec3(.085, .111, .162), vec3(.009, .021, .049), smoothstep(-.10, .41, altitude));
    vec2 grid = vec2(atan(ray.x, ray.z) * 55., altitude * 96.);
    vec2 id = floor(grid);
    vec2 rnd = sparkleHash(id);
    float radius = length(fract(grid) - (.19 + .62 * rnd));
    float aa = clamp(max(fwidth(grid.x), fwidth(grid.y)) * .65, .015, .18);
    float star = (1. - smoothstep(.035, .035 + aa, radius)) * step(.84, rnd.x) * (.11 + rnd.y * .38);
    sky += star * vec3(.63, .78, 1.) * smoothstep(.0, .28, altitude);
    float angle = length(ray - moonDir);
    float lunar = 1. - smoothstep(.013, .016, angle);
    float halo = exp(-angle * 25.) * .16;
    vec3 light = vec3(.63, .79, 1.);
    return mix(room, sky, band * .93) + light * (lunar * 1.22 + halo);
  }
`;
