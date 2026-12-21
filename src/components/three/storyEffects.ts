import * as T from 'three';
import { smooth } from './journey';

// Geometry stays in the stage. Only transforms, draw ranges and opacity change on scroll.
export function storyEffects(scene: T.Scene) {
  const root = new T.Group();
  scene.add(root);
  const ink = new T.LineBasicMaterial({ color: 0x54ead8, transparent: true, depthWrite: false });
  const paper = new T.MeshStandardMaterial({
    color: 0xdbc69a,
    side: T.DoubleSide,
    roughness: 0.85,
  });
  const jade = new T.MeshStandardMaterial({
    color: 0x28cdb6,
    metalness: 0.34,
    roughness: 0.28,
    emissive: 0x07403f,
  });
  const cyan = new T.MeshBasicMaterial({ color: 0xb4fff0 });
  const groups = [new T.Group(), new T.Group(), new T.Group()];
  root.add(...groups);
  const paths: T.Line[] = [];
  function line(parent: T.Group, points: T.Vector3[]) {
    const piece = new T.Line(new T.BufferGeometry().setFromPoints(points), ink);
    parent.add(piece);
    return piece;
  }
  // Paper folds out from the centre. Nested elevation contours rise from its surface.
  const leaves = [-1, 1].map((s) => {
    const leaf = new T.Mesh(new T.PlaneGeometry(0.54, 0.7).translate(s * 0.27, 0, 0), paper);
    groups[0].add(leaf);
    return leaf;
  });
  const contours: T.Vector3[] = [];
  for (let i = 0; i < 8; i++) {
    const points = [];
    for (let k = 0; k <= 64; k++) {
      const a = (k * Math.PI) / 32;
      const radius =
        (0.61 - i * 0.053) * (1 + 0.12 * Math.sin(a * 3 + i * 0.19) + 0.09 * Math.sin(a * 5));
      points.push(new T.Vector3(radius * Math.cos(a), radius * 0.64 * Math.sin(a), i * 0.052));
    }
    for (let k = 1; k < points.length; k++) contours.push(points[k - 1], points[k]);
  }
  groups[0].add(new T.LineSegments(new T.BufferGeometry().setFromPoints(contours), ink));
  // Branches trace order routing from one central package to the surrounding network.
  const node = new T.IcosahedronGeometry(0.046, 1);
  const beacons = new T.InstancedMesh(node, cyan, 7);
  beacons.frustumCulled = false;
  const locations: T.Vector3[] = [];
  const matrix = new T.Matrix4();
  groups[1].add(beacons);
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.3) * Math.PI * 2) / 7;
    const end = new T.Vector3(0.84 * Math.cos(a), 0.67 * Math.sin(a), 0.12);
    const bend = end.clone().multiplyScalar(0.56);
    bend.y += 0.18;
    paths.push(
      line(groups[1], new T.QuadraticBezierCurve3(new T.Vector3(), bend, end).getPoints(24)),
    );
    locations.push(end);
  }
  const plates = [-1, 1].map((s) => {
    const plate = new T.Group();
    const die = new T.Mesh(new T.BoxGeometry(0.57, 0.57, 0.033), jade);
    plate.add(die);
    const traces = new T.LineSegments(new T.EdgesGeometry(die.geometry), ink);
    plate.add(traces);
    const pins = new T.InstancedMesh(node, cyan, 5);
    for (let i = -2; i <= 2; i++)
      pins.setMatrixAt(
        i + 2,
        matrix.makeScale(0.33, 0.75, 0.29).setPosition(i * 0.1, -0.295, 0.018),
      );
    plate.add(pins);
    groups[2].add(plate);
    plate.position.z = s;
    return plate;
  });
  const orientation = new T.Quaternion();
  return (index: number, t: number, prop?: T.Object3D) => {
    const amount = smooth(t, 0.3, 0.46) * (1 - smooth(t, 0.55, 0.705));
    root.visible = !!prop && amount > 0.001;
    if (!root.visible || !prop) return;
    groups.forEach((g, i) => {
      g.visible = i === index;
    });
    prop.getWorldPosition(root.position);
    root.position.z -= 0.055;
    const unfold = smooth(t, 0.31, 0.52);
    root.scale.setScalar(amount * (1 + 0.42 * unfold));
    root.position.z += 0.45 * amount;
    ink.opacity = 0.8 * amount;
    if (index === 0) {
      root.rotation.set(-1.18 + 0.54 * unfold, 0, -0.42 + 0.55 * unfold);
      leaves.forEach((leaf, i) => {
        leaf.rotation.y = (i ? 1 : -1) * (1 - amount) * 1.49;
        leaf.position.z = -0.18;
      });
      groups[0].scale.z = 0.2 + 0.8 * smooth(t, 0.38, 0.55);
    } else if (index === 1) {
      root.rotation.set(0.48 * (1 - unfold), 0, 0.5 * unfold);
      paths.forEach((path, i) => {
        const fraction = smooth(t, 0.3 + i * 0.012, 0.45 + i * 0.012);
        path.geometry.setDrawRange(0, Math.round(25 * fraction));
        beacons.setMatrixAt(
          i,
          matrix.makeScale(fraction, fraction, fraction).setPosition(locations[i]),
        );
      });
      beacons.instanceMatrix.needsUpdate = true;
    } else {
      root.quaternion.copy(prop.getWorldQuaternion(orientation));
      root.rotateZ((unfold * Math.PI) / 2);
      plates.forEach((plate, i) => {
        plate.position.z = (i ? 1 : -1) * (0.22 + 0.29 * amount);
      });
    }
  };
}
