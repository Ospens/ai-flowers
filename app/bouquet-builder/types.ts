export type FlowerRole =
  | "focal"
  | "body"
  | "filler"
  | "greenery"
  | "linear";

export type BouquetSize = "S" | "M" | "L";

export interface FlowerColor {
  id: string;
  label: string;
  color: string;
}

export interface FlowerSpecies {
  id: string;
  label: string;
  roles: FlowerRole[];
  visualWeight: number;
  defaultScale: number;
  palette: FlowerColor[];
  geometryPreset: string;
  availableInSlice: boolean;
}

export interface BouquetItem {
  speciesId: string;
  colorId: string;
  quantity: number;
}

export interface PlacementSlot {
  id: string;
  preferredRoles: FlowerRole[];
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  priority: number;
}

export interface BouquetPreset {
  id: string;
  label: string;
  description: string;
  previewClass: string;
  seed: number;
  defaultItems: BouquetItem[];
  slots: PlacementSlot[];
}

export interface PlantPlacement {
  id: string;
  speciesId: string;
  colorId: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}
