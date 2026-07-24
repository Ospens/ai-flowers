"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Component,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { speciesById } from "./catalog";
import {
  createFlowerGeometry,
  type FlowerGeometryKind,
} from "./flowerGeometry";
import type { BouquetWrapping, PlantPlacement } from "./types";

type PartKind = "stem" | "foliage" | "flower";

type LocalPart = {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
};

type InstancedPartProps = {
  kind: PartKind;
  geometryKind: FlowerGeometryKind;
  placements: PlantPlacement[];
  parts: LocalPart[];
  color: string;
  roughness?: number;
  colorVariation?: number;
};

function PartGeometry({ kind }: { kind: FlowerGeometryKind }) {
  const geometry = useMemo(() => createFlowerGeometry(kind), [kind]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return <primitive object={geometry} attach="geometry" />;
}

function variationFor(key: string) {
  let hash = 2166136261;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 1000) / 999 - 0.5;
}

function InstancedPart({
  kind,
  geometryKind,
  placements,
  parts,
  color,
  roughness = 0.78,
  colorVariation = 0.035,
}: InstancedPartProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const count = Math.max(1, placements.length * parts.length);

  useLayoutEffect(() => {
    if (!mesh.current) return;

    const result = new THREE.Matrix4();
    const placementQuaternion = new THREE.Quaternion();
    const localQuaternion = new THREE.Quaternion();
    const worldQuaternion = new THREE.Quaternion();
    const worldPosition = new THREE.Vector3();
    const localPosition = new THREE.Vector3();
    const instanceScale = new THREE.Vector3();
    const basePosition = new THREE.Vector3();
    const baseColor = new THREE.Color(color);
    const instanceColor = new THREE.Color();
    const hsl = { h: 0, s: 0, l: 0 };
    baseColor.getHSL(hsl);
    let instance = 0;

    for (const placement of placements) {
      placementQuaternion.set(...placement.quaternion);
      basePosition.set(...placement.position);

      for (const part of parts) {
        localQuaternion.setFromEuler(
          new THREE.Euler(...(part.rotation ?? [0, 0, 0])),
        );
        worldQuaternion
          .copy(placementQuaternion)
          .multiply(localQuaternion);
        localPosition
          .set(
            part.position[0] * placement.scale,
            part.position[1] * placement.stemScale,
            part.position[2] * placement.scale,
          )
          .applyQuaternion(placementQuaternion);
        worldPosition.copy(basePosition).add(localPosition);

        const partScale = part.scale ?? [1, 1, 1];
        instanceScale.set(
          partScale[0] * placement.scale,
          partScale[1] *
            (kind === "stem" ? placement.stemScale : placement.scale),
          partScale[2] * placement.scale,
        );
        result.compose(worldPosition, worldQuaternion, instanceScale);
        mesh.current.setMatrixAt(instance, result);

        const variation = variationFor(
          `${placement.id}:${geometryKind}:${instance}`,
        );
        instanceColor.setHSL(
          THREE.MathUtils.euclideanModulo(
            hsl.h + variation * colorVariation * 0.12,
            1,
          ),
          THREE.MathUtils.clamp(
            hsl.s * (1 + variation * colorVariation * 1.5),
            0,
            1,
          ),
          THREE.MathUtils.clamp(
            hsl.l + variation * colorVariation,
            0.04,
            0.96,
          ),
        );
        mesh.current.setColorAt(instance, instanceColor);
        instance += 1;
      }
    }

    mesh.current.count = instance;
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) {
      mesh.current.instanceColor.needsUpdate = true;
    }
    mesh.current.computeBoundingSphere();
    invalidate();
  }, [
    color,
    colorVariation,
    geometryKind,
    invalidate,
    kind,
    parts,
    placements,
  ]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} castShadow>
      <PartGeometry kind={geometryKind} />
      <meshStandardMaterial
        color="#ffffff"
        roughness={roughness}
        metalness={0}
        vertexColors
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}

const stemParts: LocalPart[] = [
  { position: [0, 1.08, 0], scale: [1, 1, 1] },
];

const roseLeaves: LocalPart[] = [
  {
    position: [-0.05, 0.66, 0],
    rotation: [0.32, 0.5, 1.05],
    scale: [0.9, 0.82, 0.9],
  },
  {
    position: [0.04, 1.06, 0.02],
    rotation: [-0.22, -0.62, -1.08],
    scale: [0.82, 0.75, 0.86],
  },
];

function makeRoseRing(
  count: number,
  radius: number,
  height: number,
  opening: number,
  scale: [number, number, number],
  phase: number,
): LocalPart[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = phase + index * ((Math.PI * 2) / count);
    const organicOffset = Math.sin(index * 5.17 + count) * 0.018;
    return {
      position: [
        Math.cos(angle) * (radius + organicOffset),
        height + (index % 3) * 0.006,
        Math.sin(angle) * (radius + organicOffset),
      ],
      rotation: [
        opening + Math.sin(index * 2.1) * 0.035,
        Math.PI / 2 - angle,
        Math.sin(index * 4.3) * 0.055,
      ],
      scale: [
        scale[0] * (0.95 + (index % 3) * 0.025),
        scale[1] * (0.96 + (index % 2) * 0.04),
        scale[2],
      ],
    };
  });
}

const roseOuterPetals = makeRoseRing(
  12,
  0.16,
  2.2,
  0.72,
  [1.16, 0.9, 1],
  0.1,
);
const roseMiddlePetals = makeRoseRing(
  10,
  0.09,
  2.22,
  0.42,
  [1, 0.91, 1],
  0.38,
);
const roseInnerPetals = makeRoseRing(
  8,
  0.035,
  2.24,
  0.17,
  [0.82, 0.84, 1],
  0.68,
);

const roseCalyx: LocalPart[] = Array.from({ length: 5 }, (_, index) => {
  const angle = index * ((Math.PI * 2) / 5);
  return {
    position: [0, 2.17, 0],
    rotation: [1.08, Math.PI / 2 - angle, 0],
    scale: [0.34, 0.42, 0.4],
  };
});

const hydrangeaLeaves: LocalPart[] = [
  {
    position: [-0.06, 0.57, 0],
    rotation: [0.25, 0.28, 1.02],
    scale: [1.32, 1.06, 1.2],
  },
  {
    position: [0.06, 0.93, 0.02],
    rotation: [-0.18, -0.45, -1.08],
    scale: [1.24, 1.02, 1.16],
  },
];

function makeHydrangeaFlorets(count: number): LocalPart[] {
  const center = new THREE.Vector3(0, 2.35, 0);
  const forward = new THREE.Vector3(0, 0, 1);
  const direction = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  return Array.from({ length: count }, (_, index) => {
    const vertical = 1 - (2 * (index + 0.5)) / count;
    const horizontal = Math.sqrt(1 - vertical * vertical);
    const angle = index * goldenAngle;
    direction
      .set(
        Math.cos(angle) * horizontal,
        vertical,
        Math.sin(angle) * horizontal,
      )
      .normalize();
    quaternion.setFromUnitVectors(forward, direction);
    euler.setFromQuaternion(quaternion);
    const radius = 0.4 + Math.sin(index * 2.7) * 0.025;
    const size = 0.88 + (index % 5) * 0.035;

    return {
      position: [
        center.x + direction.x * radius,
        center.y + direction.y * radius * 0.82,
        center.z + direction.z * radius,
      ],
      rotation: [euler.x, euler.y, euler.z + (index % 4) * 0.19],
      scale: [size, size, size],
    };
  });
}

const hydrangeaFloretsHigh = makeHydrangeaFlorets(38);
const hydrangeaFloretsBalanced = hydrangeaFloretsHigh.filter(
  (_, index) => index % 3 !== 0,
);

const gypsophilaBranches: LocalPart[] = [
  {
    position: [-0.17, 1.83, 0],
    rotation: [0, 0, -0.38],
    scale: [0.48, 0.72, 0.48],
  },
  {
    position: [0.18, 1.87, 0.02],
    rotation: [0, 0, 0.42],
    scale: [0.44, 0.75, 0.44],
  },
  {
    position: [0, 1.42, 0],
    scale: [0.5, 1.35, 0.5],
  },
];

const gypsophilaBlooms: LocalPart[] = [
  [-0.43, 2.24, 0],
  [-0.24, 2.48, 0.08],
  [0, 2.52, 0],
  [0.25, 2.43, -0.04],
  [0.44, 2.22, 0.04],
  [-0.11, 2.27, 0.22],
  [0.13, 2.2, -0.2],
  [-0.35, 2.38, -0.15],
  [0.34, 2.34, 0.15],
  [-0.08, 2.43, -0.22],
  [0.08, 2.34, 0.25],
  [-0.21, 2.16, 0.12],
  [0.22, 2.14, -0.12],
].map((position, index) => ({
  position: position as [number, number, number],
  rotation: [index * 0.13, index * 0.29, index * 0.41] as [
    number,
    number,
    number,
  ],
  scale: [
    0.78 + (index % 3) * 0.06,
    0.78 + (index % 3) * 0.06,
    0.78 + (index % 3) * 0.06,
  ] as [number, number, number],
}));

const eucalyptusLeaves: LocalPart[] = Array.from({ length: 9 }, (_, index) => {
  const side = index % 2 ? 1 : -1;
  return {
    position: [
      side * 0.035,
      0.52 + index * 0.215,
      (index % 3 - 1) * 0.05,
    ] as [number, number, number],
    rotation: [0.3, index * 0.7, side * -1.12] as [
      number,
      number,
      number,
    ],
    scale: [0.78 + index * 0.025, 0.74 + index * 0.018, 1] as [
      number,
      number,
      number,
    ],
  };
});

function FlowerBatch({
  speciesId,
  colorId,
  placements,
  highDetail,
}: {
  speciesId: string;
  colorId: string;
  placements: PlantPlacement[];
  highDetail: boolean;
}) {
  const species = speciesById[speciesId];
  const shade =
    species.palette.find((entry) => entry.id === colorId)?.color ?? "#e8b3bd";
  const leafColor = speciesId === "eucalyptus" ? shade : "#426849";

  if (speciesId === "hydrangea") {
    const florets = highDetail
      ? hydrangeaFloretsHigh
      : hydrangeaFloretsBalanced;
    return (
      <>
        <InstancedPart kind="stem" geometryKind="stem" placements={placements} parts={stemParts} color="#416347" />
        <InstancedPart kind="foliage" geometryKind="leaf" placements={placements} parts={hydrangeaLeaves} color={leafColor} />
        <InstancedPart kind="flower" geometryKind="hydrangea-floret" placements={placements} parts={florets} color={shade} roughness={0.76} colorVariation={0.065} />
        <InstancedPart kind="flower" geometryKind="center" placements={placements} parts={florets} color={shade} roughness={0.84} colorVariation={0.08} />
      </>
    );
  }

  if (speciesId === "gypsophila") {
    return (
      <>
        <InstancedPart kind="stem" geometryKind="twig" placements={placements} parts={gypsophilaBranches} color="#5f795a" />
        <InstancedPart kind="flower" geometryKind="gypsophila-floret" placements={placements} parts={gypsophilaBlooms} color={shade} roughness={0.82} colorVariation={0.055} />
        <InstancedPart kind="flower" geometryKind="center" placements={placements} parts={gypsophilaBlooms} color="#d8c69b" roughness={0.88} colorVariation={0.04} />
      </>
    );
  }

  if (speciesId === "eucalyptus") {
    return (
      <>
        <InstancedPart kind="stem" geometryKind="stem" placements={placements} parts={stemParts} color="#4f725f" />
        <InstancedPart kind="foliage" geometryKind="round-leaf" placements={placements} parts={eucalyptusLeaves} color={leafColor} roughness={0.8} colorVariation={0.055} />
      </>
    );
  }

  return (
    <>
      <InstancedPart kind="stem" geometryKind="stem" placements={placements} parts={stemParts} color="#3d6547" />
      <InstancedPart kind="foliage" geometryKind="leaf" placements={placements} parts={roseLeaves} color={leafColor} roughness={0.84} colorVariation={0.045} />
      <InstancedPart kind="foliage" geometryKind="leaf" placements={placements} parts={roseCalyx} color="#52704c" roughness={0.88} colorVariation={0.04} />
      <InstancedPart kind="flower" geometryKind="rose-petal-outer" placements={placements} parts={roseOuterPetals} color={shade} roughness={0.72} colorVariation={0.065} />
      <InstancedPart kind="flower" geometryKind="rose-petal-middle" placements={placements} parts={roseMiddlePetals} color={shade} roughness={0.7} colorVariation={0.055} />
      <InstancedPart kind="flower" geometryKind="rose-petal-inner" placements={placements} parts={roseInnerPetals} color={shade} roughness={0.68} colorVariation={0.045} />
    </>
  );
}

function WrappingPaper({ wrapping }: { wrapping: BouquetWrapping }) {
  const lean =
    wrapping.shape === "asymmetric"
      ? 0.075
      : wrapping.shape === "airy"
        ? -0.025
        : 0;
  const panelHeight =
    wrapping.shape === "asymmetric"
      ? [1, 1.08, 0.94]
      : wrapping.shape === "airy"
        ? [1.04, 0.96, 1.02]
        : [1, 1.02, 0.98];

  return (
    <group
      position={[0, 0.36, 0]}
      rotation={[0, wrapping.rotation, lean]}
    >
      <mesh castShadow receiveShadow>
        <cylinderGeometry
          args={[
            wrapping.flare * 0.82,
            0.3,
            wrapping.height * 0.96,
            7,
            2,
            true,
          ]}
        />
        <meshStandardMaterial
          color={wrapping.secondaryColor}
          roughness={0.98}
          metalness={0}
          side={THREE.DoubleSide}
          flatShading
        />
      </mesh>

      {[0, 1, 2].map((panel) => (
        <mesh
          key={panel}
          castShadow
          receiveShadow
          rotation={[0, panel * ((Math.PI * 2) / 3) + panel * 0.09, 0]}
          scale={[1, panelHeight[panel], 1]}
        >
          <cylinderGeometry
            args={[
              wrapping.flare * (1.01 + panel * 0.018),
              0.315 + panel * 0.008,
              wrapping.height,
              5,
              2,
              true,
              -1.48,
              2.82,
            ]}
          />
          <meshStandardMaterial
            color={
              panel === 1
                ? wrapping.secondaryColor
                : wrapping.primaryColor
            }
            roughness={0.96}
            metalness={0}
            side={THREE.DoubleSide}
            flatShading
            polygonOffset
            polygonOffsetFactor={-panel - 1}
          />
        </mesh>
      ))}

      <mesh position={[0, -0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.355, 0.07, 8, 32]} />
        <meshStandardMaterial
          color={wrapping.ribbonColor}
          roughness={0.88}
          metalness={0}
        />
      </mesh>
      <mesh
        position={[0.3, -0.29, 0.04]}
        rotation={[0.12, 0.2, -0.72]}
        castShadow
      >
        <boxGeometry args={[0.54, 0.13, 0.055]} />
        <meshStandardMaterial
          color={wrapping.ribbonColor}
          roughness={0.9}
          metalness={0}
        />
      </mesh>
      <mesh
        position={[-0.29, -0.29, -0.02]}
        rotation={[-0.1, -0.15, 0.7]}
        castShadow
      >
        <boxGeometry args={[0.54, 0.13, 0.055]} />
        <meshStandardMaterial
          color={wrapping.ribbonColor}
          roughness={0.9}
          metalness={0}
        />
      </mesh>
    </group>
  );
}

function BouquetContents({
  placements,
  wrapping,
  highDetail,
  shadowMapSize,
}: {
  placements: PlantPlacement[];
  wrapping: BouquetWrapping;
  highDetail: boolean;
  shadowMapSize: number;
}) {
  const groups = useMemo(() => {
    const result = new Map<string, PlantPlacement[]>();
    for (const placement of placements) {
      const key = `${placement.speciesId}:${placement.colorId}`;
      result.set(key, [...(result.get(key) ?? []), placement]);
    }
    return [...result.entries()];
  }, [placements]);

  return (
    <>
      <color attach="background" args={["#eee9df"]} />
      <fog attach="fog" args={["#eee9df", 8, 13]} />
      <ambientLight intensity={0.34} />
      <hemisphereLight
        args={["#fff8ec", "#60776a", 1.3]}
        position={[0, 5, 0]}
      />
      <directionalLight
        castShadow
        position={[3.5, 6, 4.5]}
        intensity={2.8}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.00018}
        shadow-normalBias={0.025}
      />
      <directionalLight position={[-4, 3, 1]} intensity={0.95} color="#dce9e2" />
      <directionalLight position={[1, 2, -4]} intensity={0.72} color="#f0d8c8" />

      <group position={[0, -1.12, 0]}>
        {groups.map(([key, group]) => {
          const [speciesId, colorId] = key.split(":");
          return (
            <FlowerBatch
              key={key}
              speciesId={speciesId}
              colorId={colorId}
              placements={group}
              highDetail={highDetail}
            />
          );
        })}

        <WrappingPaper wrapping={wrapping} />
      </group>

      <mesh position={[0, -1.22, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.8, 48]} />
        <meshStandardMaterial color="#e8e1d6" roughness={1} />
      </mesh>

      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={5.1}
        maxDistance={9.2}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.64}
        target={[0, 0.55, 0]}
        rotateSpeed={0.65}
        zoomSpeed={0.75}
      />
    </>
  );
}

class CanvasBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function BouquetCanvas({
  placements,
  wrapping,
}: {
  placements: PlantPlacement[];
  wrapping: BouquetWrapping;
}) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const quality = useMemo(() => {
    if (typeof window === "undefined") {
      return {
        dpr: 1,
        highDetail: false,
        shadowMapSize: 512,
        antialias: false,
      };
    }

    const navigatorWithMemory = navigator as Navigator & {
      deviceMemory?: number;
    };
    const compact = window.matchMedia("(max-width: 720px)").matches;
    const capable =
      !compact &&
      (navigator.hardwareConcurrency ?? 4) >= 8 &&
      (navigatorWithMemory.deviceMemory ?? 4) >= 6;

    return {
      dpr: Math.min(window.devicePixelRatio || 1, capable ? 1.85 : 1.45),
      highDetail: capable,
      shadowMapSize: capable ? 1024 : 512,
      antialias: capable,
    };
  }, []);

  if (failed) {
    return (
      <div className="canvas-error" role="alert">
        <span className="canvas-error-mark" aria-hidden="true">
          !
        </span>
        <h3>Не удалось открыть 3D-сцену</h3>
        <p>
          Возможно, браузер временно ограничил графику. Конфигурация букета
          сохранена на этом экране.
        </p>
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            setFailed(false);
            setAttempt((value) => value + 1);
          }}
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <CanvasBoundary key={attempt} onError={() => setFailed(true)}>
      <Canvas
        key={attempt}
        frameloop="demand"
        dpr={quality.dpr}
        shadows
        camera={{ position: [0, 2.7, 7.2], fov: 37 }}
        gl={{
          antialias: quality.antialias,
          alpha: false,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.domElement.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
              setFailed(true);
            },
            { once: true },
          );
        }}
      >
        <BouquetContents
          placements={placements}
          wrapping={wrapping}
          highDetail={quality.highDetail}
          shadowMapSize={quality.shadowMapSize}
        />
      </Canvas>
    </CanvasBoundary>
  );
}
