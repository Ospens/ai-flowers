"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import {
  Component,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { speciesById } from "./catalog";
import type { BouquetWrapping, PlantPlacement } from "./types";

type PartKind = "stem" | "leaf" | "petal" | "floret" | "berry";

type LocalPart = {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
};

type InstancedPartProps = {
  kind: PartKind;
  placements: PlantPlacement[];
  parts: LocalPart[];
  color: string;
  roughness?: number;
};

function PartGeometry({ kind }: { kind: PartKind }) {
  if (kind === "stem") {
    return <cylinderGeometry args={[0.026, 0.044, 2.35, 7]} />;
  }
  if (kind === "leaf") {
    return <sphereGeometry args={[0.2, 8, 6]} />;
  }
  if (kind === "petal") {
    return <sphereGeometry args={[0.22, 9, 7]} />;
  }
  if (kind === "floret") {
    return <dodecahedronGeometry args={[0.13, 0]} />;
  }
  return <sphereGeometry args={[0.075, 7, 5]} />;
}

function InstancedPart({
  kind,
  placements,
  parts,
  color,
  roughness = 0.78,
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
        instance += 1;
      }
    }

    mesh.current.count = instance;
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.computeBoundingSphere();
    invalidate();
  }, [invalidate, kind, parts, placements]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} castShadow>
      <PartGeometry kind={kind} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={0}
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
    position: [-0.13, 0.85, 0],
    rotation: [0.2, 0.25, 0.75],
    scale: [0.95, 0.18, 1.45],
  },
  {
    position: [0.14, 1.24, 0.02],
    rotation: [-0.15, -0.25, -0.78],
    scale: [0.85, 0.17, 1.35],
  },
];

const rosePetals: LocalPart[] = Array.from({ length: 10 }, (_, index) => {
  const ring = index < 4 ? 0.12 : 0.21;
  const angle = index * 2.35;
  return {
    position: [
      Math.cos(angle) * ring,
      2.28 + (index % 3) * 0.055,
      Math.sin(angle) * ring,
    ] as [number, number, number],
    rotation: [0.15, angle, (index % 2 ? 1 : -1) * 0.16] as [
      number,
      number,
      number,
    ],
    scale: index < 4 ? ([0.8, 0.95, 0.72] as const) : ([1, 0.72, 0.7] as const),
  };
});

const hydrangeaLeaves: LocalPart[] = [
  {
    position: [-0.2, 0.8, 0],
    rotation: [0, 0.3, 0.66],
    scale: [1.25, 0.16, 1.5],
  },
  {
    position: [0.22, 1.08, 0.02],
    rotation: [0, -0.4, -0.72],
    scale: [1.2, 0.16, 1.55],
  },
];

const hydrangeaFlorets: LocalPart[] = [
  [-0.28, 2.28, 0],
  [0.28, 2.28, 0],
  [0, 2.48, 0],
  [0, 2.18, 0.28],
  [0, 2.18, -0.28],
  [-0.2, 2.45, 0.18],
  [0.2, 2.45, -0.18],
  [-0.22, 2.12, -0.18],
  [0.22, 2.12, 0.18],
  [0, 2.38, 0.28],
  [0.08, 2.38, -0.3],
  [-0.3, 2.34, -0.08],
].map((position, index) => ({
  position: position as [number, number, number],
  rotation: [index * 0.21, index * 0.37, 0] as [number, number, number],
  scale: [1, 0.82, 1] as [number, number, number],
}));

const gypsophilaBranches: LocalPart[] = [
  {
    position: [-0.17, 1.75, 0],
    rotation: [0, 0, -0.38],
    scale: [0.56, 0.58, 0.56],
  },
  {
    position: [0.18, 1.82, 0.02],
    rotation: [0, 0, 0.42],
    scale: [0.5, 0.62, 0.5],
  },
  {
    position: [0, 1.08, 0],
    scale: [0.62, 0.92, 0.62],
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
].map((position) => ({
  position: position as [number, number, number],
  scale: [0.72, 0.72, 0.72] as [number, number, number],
}));

const eucalyptusLeaves: LocalPart[] = Array.from({ length: 9 }, (_, index) => {
  const side = index % 2 ? 1 : -1;
  return {
    position: [
      side * (0.12 + index * 0.006),
      0.52 + index * 0.215,
      (index % 3 - 1) * 0.05,
    ] as [number, number, number],
    rotation: [0.25, index * 0.7, side * -0.68] as [
      number,
      number,
      number,
    ],
    scale: [0.85 + index * 0.03, 0.16, 1.04 + index * 0.035] as [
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
}: {
  speciesId: string;
  colorId: string;
  placements: PlantPlacement[];
}) {
  const species = speciesById[speciesId];
  const shade =
    species.palette.find((entry) => entry.id === colorId)?.color ?? "#e8b3bd";
  const leafColor = speciesId === "eucalyptus" ? shade : "#426849";

  if (speciesId === "hydrangea") {
    return (
      <>
        <InstancedPart kind="stem" placements={placements} parts={stemParts} color="#416347" />
        <InstancedPart kind="leaf" placements={placements} parts={hydrangeaLeaves} color={leafColor} />
        <InstancedPart kind="floret" placements={placements} parts={hydrangeaFlorets} color={shade} roughness={0.92} />
      </>
    );
  }

  if (speciesId === "gypsophila") {
    return (
      <>
        <InstancedPart kind="stem" placements={placements} parts={gypsophilaBranches} color="#5f795a" />
        <InstancedPart kind="berry" placements={placements} parts={gypsophilaBlooms} color={shade} roughness={0.95} />
      </>
    );
  }

  if (speciesId === "eucalyptus") {
    return (
      <>
        <InstancedPart kind="stem" placements={placements} parts={stemParts} color="#4f725f" />
        <InstancedPart kind="leaf" placements={placements} parts={eucalyptusLeaves} color={leafColor} roughness={0.9} />
      </>
    );
  }

  return (
    <>
      <InstancedPart kind="stem" placements={placements} parts={stemParts} color="#3d6547" />
      <InstancedPart kind="leaf" placements={placements} parts={roseLeaves} color={leafColor} />
      <InstancedPart kind="petal" placements={placements} parts={rosePetals} color={shade} roughness={0.86} />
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
}: {
  placements: PlantPlacement[];
  wrapping: BouquetWrapping;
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
      <ambientLight intensity={1.55} />
      <directionalLight
        castShadow
        position={[3, 6, 4]}
        intensity={2.3}
        shadow-mapSize={[512, 512]}
      />
      <directionalLight position={[-4, 3, -2]} intensity={0.8} color="#d9e4dc" />

      <group position={[0, -1.12, 0]}>
        {groups.map(([key, group]) => {
          const [speciesId, colorId] = key.split(":");
          return (
            <FlowerBatch
              key={key}
              speciesId={speciesId}
              colorId={colorId}
              placements={group}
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
  const dpr =
    typeof window === "undefined"
      ? 1
      : Math.min(window.devicePixelRatio || 1, 1.6);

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
        dpr={dpr}
        shadows
        camera={{ position: [0, 2.7, 7.2], fov: 37 }}
        gl={{ antialias: dpr <= 1.35, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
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
        <BouquetContents placements={placements} wrapping={wrapping} />
      </Canvas>
    </CanvasBoundary>
  );
}
