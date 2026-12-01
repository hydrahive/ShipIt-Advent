import * as T from 'three';

// Closed, opaque cabin meshes need only the native depth attachment for
// directional and spot PCF shadow maps. Leave point/distance maps untouched.
export function opaqueCabinDepth(mesh: T.Mesh) {
  mesh.customDepthMaterial = new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    defines: mesh instanceof T.InstancedMesh ? { CABIN_INSTANCED: 1 } : {},
    vertexShader: `precision highp float;
      uniform mat4 projectionMatrix, modelViewMatrix;
      in vec3 position;
      #ifdef CABIN_INSTANCED
      in mat4 instanceMatrix;
      #endif
      void main() {
        vec4 p = vec4(position, 1.);
        #ifdef CABIN_INSTANCED
        p = instanceMatrix * p;
        #endif
        gl_Position = projectionMatrix * modelViewMatrix * p;
      }`,
    fragmentShader: `precision highp float;
      out vec4 depthColor;
      void main() { depthColor = vec4(1. - gl_FragCoord.zzz, 1.); }`,
  });
}
