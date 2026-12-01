import { outerPaths } from './outerPaths';
import { HOUSES, PLAZA, STABLE } from '../config/layout';

// Fit to the real doors. World x/-z is the same basis as the snow UVs.
const paths = HOUSES.map(h => {
  const angle = h.rotY ?? Math.atan2(-h.x, -h.z);
  return [h.x + Math.sin(angle) * 3.6, -h.z - Math.cos(angle) * 3.6];
});
const vec = (pair: number[]) => `vec2(${pair.map(v => v.toFixed(3)).join(',')})`;

const outerSegments = outerPaths.flatMap(path => path.slice(1).map((b, i) => {
  const a = path[i];
  return `distanceToPath = min(distanceToPath, snowLine(p, ${vec([a[0], -a[1]])}, ${vec([b[0], -b[1]])}).x);`;
}));

export const snowTracks = /* glsl */`
  vec2 snowLine(vec2 p, vec2 a, vec2 b) {
    vec2 v = b - a;
    float t = clamp(dot(p - a,v) / dot(v,v), 0., 1.);
    vec2 delta = p - a - v * t;
    return vec2(length(delta), dot(delta, normalize(vec2(-v.y,v.x))));
  }
  vec3 snowTrail(vec2 p) {
    vec2 center = ${vec([PLAZA.x, -PLAZA.z])};
    p += .43 * vec2(snowNoise(p * .51), snowNoise(p * .46 + 18.)) - .21;
    float distanceToPath = 100.;
    ${paths.map(path => `distanceToPath = min(distanceToPath, snowLine(p, center, ${vec(path)}).x);`).join('\n    ')}
    if (dot(p,p) > 27. * 27.) {
      ${outerSegments.join('\n      ')}
    }
    vec2 ruts = snowLine(p, vec2(5.,-4.), ${vec([STABLE.x - 4, -STABLE.z])});
    float runner = (1. - smoothstep(.07,.22,abs(abs(ruts.y) - .73))) * (1. - smoothstep(1.05,1.35,ruts.x));
    float compact = (1. - smoothstep(.5,1.30,distanceToPath)) * (.49 + .51 * snowNoise(p * 4.1));
    float berm = (1. - smoothstep(.10,.52,abs(distanceToPath - 1.32))) * snowNoise(p * 2.45 + 5.);
    return vec3(compact, runner, berm);
  }
`;
