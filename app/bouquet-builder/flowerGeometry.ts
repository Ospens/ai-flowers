import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type FlowerGeometryKind =
  | "stem"
  | "twig"
  | "leaf"
  | "round-leaf"
  | "rose-petal-outer"
  | "rose-petal-middle"
  | "rose-petal-inner"
  | "hydrangea-floret"
  | "gypsophila-floret"
  | "center";

type BladeOptions = {
  width: number;
  length: number;
  cup: number;
  curl: number;
  rows?: number;
  columns?: number;
  serration?: number;
  notch?: number;
  baseShade?: number;
  edgeShade?: number;
};

function addNeutralVertexColors(
  geometry: THREE.BufferGeometry,
  shade = 1,
) {
  const positions = geometry.getAttribute("position");
  const colors = new Float32Array(positions.count * 3);

  for (let index = 0; index < positions.count; index += 1) {
    colors[index * 3] = shade;
    colors[index * 3 + 1] = shade;
    colors[index * 3 + 2] = shade;
  }

  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function createBladeGeometry({
  width,
  length,
  cup,
  curl,
  rows = 8,
  columns = 4,
  serration = 0,
  notch = 0,
  baseShade = 0.72,
  edgeShade = 0.9,
}: BladeOptions) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows;
    const taper = Math.pow(Math.sin(Math.PI * t), 0.62);
    const tooth =
      1 + serration * Math.sin(t * Math.PI * Math.max(4, rows - 1));
    const tipNotch =
      notch * Math.pow(Math.max(0, (t - 0.78) / 0.22), 2);

    for (let column = 0; column <= columns; column += 1) {
      const u = column / columns;
      const side = u * 2 - 1;
      const edge = Math.abs(side);
      const x = side * width * taper * tooth * 0.5;
      const y = t * length - tipNotch * (1 - edge);
      const arch = Math.sin(Math.PI * t);
      const z =
        cup * arch * (1 - side * side) +
        curl * t * t +
        Math.sin(t * Math.PI * 3) * edge * serration * 0.015;

      positions.push(x, y, z);

      const verticalShade = baseShade + (1 - baseShade) * t;
      const centralVein = Math.pow(1 - edge, 8) * 0.08;
      const shade = THREE.MathUtils.clamp(
        verticalShade - edge * (1 - edgeShade) + centralVein,
        0,
        1,
      );
      colors.push(shade, shade, shade);
    }
  }

  const stride = columns + 1;
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * stride + column;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function createFloretGeometry(
  petalCount: number,
  petalLength: number,
  petalWidth: number,
  cup: number,
) {
  const petal = createBladeGeometry({
    width: petalWidth,
    length: petalLength,
    cup,
    curl: cup * 0.45,
    rows: 5,
    columns: 3,
    baseShade: 0.68,
    edgeShade: 0.93,
  });
  const petals: THREE.BufferGeometry[] = [];

  for (let index = 0; index < petalCount; index += 1) {
    const geometry = petal.clone();
    const angle = index * ((Math.PI * 2) / petalCount);
    geometry.applyMatrix4(
      new THREE.Matrix4().makeRotationZ(angle + (index % 2) * 0.025),
    );
    petals.push(geometry);
  }

  petal.dispose();
  const result = mergeGeometries(petals, false);
  petals.forEach((geometry) => geometry.dispose());

  if (!result) {
    throw new Error("Failed to create procedural floret geometry");
  }

  result.computeVertexNormals();
  result.computeBoundingSphere();
  return result;
}

export function createFlowerGeometry(kind: FlowerGeometryKind) {
  if (kind === "stem") {
    return addNeutralVertexColors(
      new THREE.CylinderGeometry(0.024, 0.044, 2.35, 10, 4),
      0.88,
    );
  }

  if (kind === "twig") {
    return addNeutralVertexColors(
      new THREE.CylinderGeometry(0.012, 0.02, 1.25, 7, 2),
      0.9,
    );
  }

  if (kind === "leaf") {
    return createBladeGeometry({
      width: 0.34,
      length: 0.62,
      cup: 0.035,
      curl: -0.055,
      serration: 0.055,
      rows: 10,
      columns: 4,
      baseShade: 0.68,
      edgeShade: 0.82,
    });
  }

  if (kind === "round-leaf") {
    return createBladeGeometry({
      width: 0.34,
      length: 0.43,
      cup: 0.025,
      curl: -0.025,
      rows: 8,
      columns: 4,
      baseShade: 0.74,
      edgeShade: 0.88,
    });
  }

  if (kind === "rose-petal-outer") {
    return createBladeGeometry({
      width: 0.38,
      length: 0.46,
      cup: 0.075,
      curl: -0.09,
      notch: 0.025,
      rows: 9,
      columns: 5,
      baseShade: 0.62,
      edgeShade: 0.94,
    });
  }

  if (kind === "rose-petal-middle") {
    return createBladeGeometry({
      width: 0.31,
      length: 0.43,
      cup: 0.09,
      curl: -0.035,
      rows: 9,
      columns: 5,
      baseShade: 0.58,
      edgeShade: 0.92,
    });
  }

  if (kind === "rose-petal-inner") {
    return createBladeGeometry({
      width: 0.24,
      length: 0.38,
      cup: 0.1,
      curl: 0.015,
      rows: 8,
      columns: 4,
      baseShade: 0.54,
      edgeShade: 0.9,
    });
  }

  if (kind === "hydrangea-floret") {
    return createFloretGeometry(4, 0.18, 0.135, 0.025);
  }

  if (kind === "gypsophila-floret") {
    return createFloretGeometry(5, 0.11, 0.075, 0.018);
  }

  return addNeutralVertexColors(
    new THREE.SphereGeometry(0.055, 10, 7),
    0.82,
  );
}
