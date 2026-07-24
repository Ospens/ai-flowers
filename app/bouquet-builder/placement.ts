import { speciesById } from "./catalog";
import type {
  BouquetItem,
  BouquetPreset,
  BouquetSize,
  FlowerSpecies,
  PlantPlacement,
  PlacementSlot,
} from "./types";

const targetMass: Record<BouquetSize, number> = {
  S: 12,
  M: 19,
  L: 29,
};

export function getVisualMass(items: BouquetItem[]) {
  return items.reduce((total, item) => {
    const species = speciesById[item.speciesId];
    return total + item.quantity * (species?.visualWeight ?? 1);
  }, 0);
}

export function scaleItemsForSize(
  items: BouquetItem[],
  size: BouquetSize,
): BouquetItem[] {
  const active = items.filter((item) => item.quantity > 0);
  if (active.length === 0) return items;

  const currentMass = getVisualMass(active);
  const factor = targetMass[size] / Math.max(currentMass, 0.001);
  const scaled = active.map((item) => {
    const raw = item.quantity * factor;
    return {
      ...item,
      quantity: Math.max(1, Math.floor(raw)),
      remainder: raw - Math.floor(raw),
    };
  });

  let mass = getVisualMass(scaled);
  const desired = targetMass[size];
  const byRemainder = [...scaled].sort((a, b) => b.remainder - a.remainder);

  for (const candidate of byRemainder) {
    const weight = speciesById[candidate.speciesId]?.visualWeight ?? 1;
    if (mass + weight <= desired + 0.75) {
      candidate.quantity += 1;
      mass += weight;
    }
  }

  let total = scaled.reduce((sum, item) => sum + item.quantity, 0);
  while (total > 60) {
    const candidate = [...scaled]
      .filter((item) => item.quantity > 1)
      .sort((a, b) => b.quantity - a.quantity)[0];
    if (!candidate) break;
    candidate.quantity -= 1;
    total -= 1;
  }

  return items.map((item) => {
    const next = scaled.find((candidate) => candidate.speciesId === item.speciesId);
    return next
      ? {
          speciesId: next.speciesId,
          colorId: next.colorId,
          quantity: next.quantity,
        }
      : item;
  });
}

export function createPlacements(
  preset: BouquetPreset,
  items: BouquetItem[],
  size: BouquetSize,
): PlantPlacement[] {
  const sizeProfile: Record<
    BouquetSize,
    {
      baseSpread: number;
      crownSpread: number;
      height: number;
      plantScale: number;
      spacing: number;
    }
  > = {
    S: {
      baseSpread: 0.82,
      crownSpread: 1.16,
      height: 2.18,
      plantScale: 0.94,
      spacing: 0.9,
    },
    M: {
      baseSpread: 1,
      crownSpread: 1.42,
      height: 2.34,
      plantScale: 1,
      spacing: 1,
    },
    L: {
      baseSpread: 1.2,
      crownSpread: 1.68,
      height: 2.5,
      plantScale: 1.04,
      spacing: 1.08,
    },
  };

  type PlantInstance = {
    item: BouquetItem;
    species: FlowerSpecies;
    instanceIndex: number;
  };

  type Candidate = {
    slot: PlacementSlot;
    base: [number, number, number];
    crown: [number, number, number];
  };

  type OccupiedCrown = {
    position: [number, number, number];
    radius: number;
  };

  const profile = sizeProfile[size];
  const instances: PlantInstance[] = items
    .filter((entry) => entry.quantity > 0)
    .flatMap((item) => {
      const species = speciesById[item.speciesId];
      if (!species) return [];
      return Array.from({ length: item.quantity }, (_, instanceIndex) => ({
        item,
        species,
        instanceIndex,
      }));
    })
    .sort((a, b) => {
      const roleRank = (species: FlowerSpecies) => {
        if (species.roles.includes("focal")) return 0;
        if (species.roles.includes("body")) return 1;
        if (species.roles.includes("linear")) return 2;
        if (species.roles.includes("greenery")) return 3;
        return 4;
      };

      return (
        roleRank(a.species) - roleRank(b.species) ||
        b.species.visualWeight - a.species.visualWeight ||
        a.item.speciesId.localeCompare(b.item.speciesId) ||
        a.instanceIndex - b.instanceIndex
      );
    });

  const candidates: Candidate[] = preset.slots.map((slot) => ({
    slot,
    base: [
      slot.basePosition[0] * profile.baseSpread,
      slot.basePosition[1],
      slot.basePosition[2] * profile.baseSpread,
    ],
    crown: [
      slot.crownPosition[0] * profile.crownSpread,
      slot.crownPosition[1] * profile.height,
      slot.crownPosition[2] * profile.crownSpread,
    ],
  }));

  const used = new Set<string>();
  const occupied: OccupiedCrown[] = [];
  const placements: PlantPlacement[] = [];
  const up = { x: 0, y: 1, z: 0 };

  for (const instance of instances) {
    const collisionRadius =
      (0.16 + Math.sqrt(instance.species.visualWeight) * 0.22) *
      instance.species.defaultScale;
    const available = candidates.filter(
      (candidate) => !used.has(candidate.slot.id),
    );
    if (available.length === 0) break;

    const selected = [...available].sort((a, b) => {
      const score = (candidate: Candidate) => {
        const roleMatches = candidate.slot.preferredRoles.some((role) =>
          instance.species.roles.includes(role),
        );
        const overlap = occupied.reduce((total, neighbor) => {
          const dx = candidate.crown[0] - neighbor.position[0];
          const dy = (candidate.crown[1] - neighbor.position[1]) * 0.72;
          const dz = candidate.crown[2] - neighbor.position[2];
          const distance = Math.hypot(dx, dy, dz);
          const required =
            (collisionRadius + neighbor.radius) * profile.spacing;
          return total + Math.max(0, required - distance) ** 2;
        }, 0);

        return (
          (roleMatches ? 0 : 24) +
          overlap * 120 +
          candidate.slot.priority * 0.012
        );
      };

      return score(a) - score(b) || a.slot.priority - b.slot.priority;
    })[0];

    used.add(selected.slot.id);
    occupied.push({
      position: selected.crown,
      radius: collisionRadius,
    });

    const dx = selected.crown[0] - selected.base[0];
    const dy = selected.crown[1] - selected.base[1];
    const dz = selected.crown[2] - selected.base[2];
    const length = Math.max(0.001, Math.hypot(dx, dy, dz));
    const direction = { x: dx / length, y: dy / length, z: dz / length };
    const cross = {
      x: up.y * direction.z - up.z * direction.y,
      y: up.z * direction.x - up.x * direction.z,
      z: up.x * direction.y - up.y * direction.x,
    };
    const dot = up.x * direction.x + up.y * direction.y + up.z * direction.z;
    const baseQuaternion: [number, number, number, number] = [
      cross.x,
      cross.y,
      cross.z,
      1 + dot,
    ];
    const quaternionLength = Math.hypot(...baseQuaternion);
    const normalizedQuaternion = baseQuaternion.map(
      (value) => value / Math.max(quaternionLength, 0.001),
    ) as [number, number, number, number];
    const [qx, qy, qz, qw] = normalizedQuaternion;
    const halfHeading = selected.slot.heading / 2;
    const headingSin = Math.sin(halfHeading);
    const headingCos = Math.cos(halfHeading);
    const orientedQuaternion: [number, number, number, number] = [
      qx * headingCos - qz * headingSin,
      qw * headingSin + qy * headingCos,
      qx * headingSin + qz * headingCos,
      qw * headingCos - qy * headingSin,
    ];

    placements.push({
      id: `${instance.item.speciesId}-${instance.item.colorId}-${selected.slot.id}`,
      speciesId: instance.item.speciesId,
      colorId: instance.item.colorId,
      position: selected.base,
      quaternion: orientedQuaternion,
      scale:
        selected.slot.scale *
        instance.species.defaultScale *
        profile.plantScale,
      stemScale: length / 2.3,
    });
  }

  return placements;
}

export function formatComposition(items: BouquetItem[]) {
  const lines = items
    .filter((item) => item.quantity > 0)
    .map((item) => {
      const species = speciesById[item.speciesId];
      const shade = species.palette.find((entry) => entry.id === item.colorId);
      return `${species.label} — ${shade?.label ?? item.colorId} — ${item.quantity} шт.`;
    });

  return ["Состав букета:", ...lines].join("\n");
}
