import { speciesById } from "./catalog";
import type {
  BouquetItem,
  BouquetPreset,
  BouquetSize,
  PlantPlacement,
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
): PlantPlacement[] {
  const used = new Set<string>();
  const placements: PlantPlacement[] = [];

  for (const item of items.filter((entry) => entry.quantity > 0)) {
    const species = speciesById[item.speciesId];
    const matching = preset.slots
      .filter((slot) => !used.has(slot.id))
      .sort((a, b) => {
        const aMatch = a.preferredRoles.some((role) =>
          species.roles.includes(role),
        );
        const bMatch = b.preferredRoles.some((role) =>
          species.roles.includes(role),
        );
        return Number(bMatch) - Number(aMatch) || a.priority - b.priority;
      });

    for (let index = 0; index < item.quantity; index += 1) {
      const slot = matching[index];
      if (!slot) break;
      used.add(slot.id);
      placements.push({
        id: `${item.speciesId}-${item.colorId}-${slot.id}`,
        speciesId: item.speciesId,
        colorId: item.colorId,
        position: slot.position,
        rotation: slot.rotation,
        scale: slot.scale * species.defaultScale,
      });
    }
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
