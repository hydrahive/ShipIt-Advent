import * as T from 'three';

/** A procedural linear-HDR radiance scene, baked once to PMREM (not a photographed room). */
export function studyEnvironment(renderer: T.WebGLRenderer) {
  const studio = new T.Scene();
  studio.background = new T.Color().setRGB(.12, .095, .087);
  const panel = (width: number, height: number, x: number, y: number, z: number,
    r: number, g: number, b: number, aim = true) => {
    const mesh = new T.Mesh(new T.PlaneGeometry(width, height),
      new T.MeshBasicMaterial({ color: new T.Color().setRGB(r, g, b), side: T.DoubleSide }));
    mesh.position.set(x, y, z);
    if (aim) mesh.lookAt(0, 0, 0);
    studio.add(mesh);
    return mesh;
  };

  // Cool window behind the miniature: four individually reflected panes.
  for (const x of [-.35, .08]) for (const y of [.12, .43])
    panel(.398, .28, x, y, -.70, 2.2, 3.2, 5.3, false);
  panel(.18, .086, -.29, .046, -.14, 7.8, 4.2, 1.65); // desk lamp
  panel(.025, .049, .213, -.09, .052, 13, 5.4, .94); // candle
  panel(1.6, .80, 0, -.22, 0, .13, .066, .035).rotation.set(-Math.PI / 2, 0, 0);
  // Soft bounce from the open side of the room; cues the front curvature without masking the village.
  panel(.55, .28, .53, .42, .93, 1.83, 1.64, 1.35);
  panel(.59, .38, -.93, .38, .52, .47, .61, .89);

  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .022, .01, 4);
  pmrem.dispose();
  for (const child of studio.children) if (child instanceof T.Mesh) {
    child.geometry.dispose(); child.material.dispose();
  }
  return environment.texture;
}
