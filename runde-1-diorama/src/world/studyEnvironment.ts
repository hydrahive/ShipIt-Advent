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

  // The actual back window catches the silhouette. Off-camera, a second window
  // lights the open side of the study, placing a readable catchlight on the shoulder.
  for (const x of [-.30, .04]) for (const y of [.13, .39])
    panel(.316, .236, x, y, -.70, 2.6, 3.8, 6.0, false);
  const window = new T.Group();
  window.position.set(-1.06, .74, .40);
  window.lookAt(0, 0, 0); studio.add(window);
  for (const x of [-.256, .256]) for (const y of [-.201, .201]) {
    const pane = panel(.472, .366, 0, 0, 0, 6.2, 8.3, 10.1, false);
    window.add(pane); pane.position.set(x, y, 0);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const curtain = panel(.067, .85, 0, 0, 0, .32 + i * .09, .11, .13, false);
    window.add(curtain); curtain.position.set(side * (.55 + i * .062), 0, .019 * (i % 2));
  }
  const emitter = (geometry: T.BufferGeometry, x: number, y: number, z: number, rgb: [number, number, number]) => {
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({ color: new T.Color().setRGB(...rgb), side: T.DoubleSide }));
    mesh.position.set(x, y, z); studio.add(mesh);
  };
  // The positions and proportions match the lamp and candle on the physical desk.
  emitter(new T.CylinderGeometry(.040, .080, .083, 32, 1, true), -.267, .020, -.133, [1.0, 2.5, 2.1]);
  emitter(new T.CircleGeometry(.076, 32).rotateX(-Math.PI / 2), -.267, -.022, -.133, [9.5, 5.2, 1.9]);
  emitter(new T.SphereGeometry(.010, 20, 12).scale(.64, 1.55, .65), .211, -.114, .051, [43, 16, 3.4]);
  panel(1.6, .80, 0, -.22, 0, .13, .066, .035).rotation.set(-Math.PI / 2, 0, 0);
  // Soft bounce from the open side of the room; cues the front curvature without masking the village.
  panel(.55, .28, .53, .42, .93, 1.83, 1.64, 1.35);
  panel(.59, .38, -.93, .38, .52, .47, .61, .89);

  const pmrem = new T.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, 0, .01, 4);
  pmrem.dispose();
  studio.traverse(child => {
    if (child instanceof T.Mesh) { child.geometry.dispose(); child.material.dispose(); }
  });
  return environment.texture;
}
