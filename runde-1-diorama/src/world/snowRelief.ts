/** Windskulptur in Metern; nur die optische Oberfläche, keine Verdrängung. */
export const snowRelief = /* glsl */`
  float snowHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float snowNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(snowHash(i), snowHash(i + vec2(1.,0.)), f.x),
               mix(snowHash(i + vec2(0.,1.)), snowHash(i + 1.), f.x), f.y);
  }
  float snowHeight(vec2 p) {
    vec2 wind = mat2(.87, .493, -.493, .87) * p;
    float drift = snowNoise(p / 10. + 13.);
    float lee = snowNoise(p / 17. - 5.);
    float phase = wind.y * 3.2 + 5. * drift + sin(wind.x * .92);
    float dune = sin(phase) + .27 * sin(phase * 2. + .4);
    float ripples = sin(wind.y * 11.6 + 6. * drift + sin(wind.x * 2.6));
    return .41 * drift + dune * (.055 + .25 * lee) + .045 * ripples * (.3 + drift);
  }
  vec3 snowNormalSample(sampler2D tex, vec2 uv, float snowCover) {
    vec3 fine = texture2D(tex, uv).xyz * 2. - 1.;
    mat2 turn = mat2(.64, .768, -.768, .64);
    vec3 other = texture2D(tex, turn * uv * 3.27 + vec2(.37,.69)).xyz * 2. - 1.;
    vec2 detail = fine.xy * .67 + transpose(turn) * other.xy * .52;
    vec2 p = uv * 3.6;
    vec2 slope = vec2(snowHeight(p + vec2(.055,0.)) - snowHeight(p - vec2(.055,0.)),
                      snowHeight(p + vec2(0.,.055)) - snowHeight(p - vec2(0.,.055))) / .11;
    float lod = 1. - smoothstep(.16, .65, max(length(dFdx(p)), length(dFdy(p))));
    return vec3(mix(fine.xy, detail - slope * lod, snowCover), fine.z) * .5 + .5;
  }
`;

/** Disrupt the repeat with rotated detail, retaining the textured normals and relief. */
export const powderRelief = /* glsl */`
  const mat2 powderTurn = mat2(.64, .768, -.768, .64);
  vec4 powderAlbedo(sampler2D tex, vec2 uv) {
    vec3 base = texture2D(tex, uv).rgb;
    vec3 detail = texture2D(tex, powderTurn * uv * 2.71 + vec2(.37,.69)).rgb;
    float detailWeight = .18 + .44 * snowNoise(uv * .53 + 7.);
    vec3 grains = mix(base, detail, detailWeight);
    float luma = dot(grains, vec3(.2126,.7152,.0722));
    // Keep fine pattern contrast; lift the powder without lifting its occlusion.
    return vec4(min(vec3(1.), mix(vec3(luma), grains, .48) * 1.13), 1.);
  }
  vec3 powderNormalSample(sampler2D tex, vec2 uv, float snowCover) {
    vec3 fine = texture2D(tex, uv).xyz * 2. - 1.;
    vec3 other = texture2D(tex, powderTurn * uv * 3.27 + vec2(.37,.69)).xyz * 2. - 1.;
    float detailWeight = snowNoise(uv * .58 + 7.);
    vec2 detail = fine.xy * mix(.88,.47,detailWeight) + transpose(powderTurn) * other.xy * mix(.32,.68,detailWeight);
    vec2 p = uv * 3.6;
    vec2 slope = vec2(snowHeight(p + vec2(.055,0.)) - snowHeight(p - vec2(.055,0.)),
                      snowHeight(p + vec2(0.,.055)) - snowHeight(p - vec2(0.,.055))) / .11;
    float lod = 1. - smoothstep(.16, .65, max(length(dFdx(p)), length(dFdy(p))));
    return vec3(mix(fine.xy, detail - slope * lod, snowCover), fine.z) * .5 + .5;
  }
`;
