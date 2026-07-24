import type {
  BouquetItem,
  BouquetPreset,
  FlowerRole,
  FlowerSpecies,
  PlacementSlot,
} from "./types";

const color = (id: string, label: string, value: string) => ({
  id,
  label,
  color: value,
});

export const flowerCatalog: FlowerSpecies[] = [
  {
    id: "rose",
    label: "Роза",
    roles: ["focal", "body"],
    visualWeight: 1,
    defaultScale: 1,
    geometryPreset: "rose",
    availableInSlice: true,
    palette: [
      color("red", "красный", "#a9343f"),
      color("blush", "нежно-розовый", "#e8a9b1"),
      color("white", "белый", "#f5efe5"),
      color("cream", "кремовый", "#eddbb5"),
      color("yellow", "жёлтый", "#e7bf56"),
      color("coral", "коралловый", "#df786b"),
    ],
  },
  {
    id: "peony",
    label: "Пион",
    roles: ["focal"],
    visualWeight: 1.55,
    defaultScale: 1.15,
    geometryPreset: "peony",
    availableInSlice: false,
    palette: [
      color("blush", "нежно-розовый", "#e7a8b4"),
      color("white", "белый", "#f5eee5"),
      color("burgundy", "бордовый", "#7c2638"),
      color("coral", "коралловый", "#dc796f"),
    ],
  },
  {
    id: "tulip",
    label: "Тюльпан",
    roles: ["body", "linear"],
    visualWeight: 0.85,
    defaultScale: 0.95,
    geometryPreset: "tulip",
    availableInSlice: false,
    palette: [
      color("red", "красный", "#b43b42"),
      color("yellow", "жёлтый", "#e8c655"),
      color("pink", "розовый", "#dc8198"),
      color("white", "белый", "#f5efe7"),
      color("violet", "фиолетовый", "#7d5b9d"),
    ],
  },
  {
    id: "hydrangea",
    label: "Гортензия",
    roles: ["focal", "body"],
    visualWeight: 1.8,
    defaultScale: 1.12,
    geometryPreset: "hydrangea",
    availableInSlice: true,
    palette: [
      color("blue", "голубой", "#8caec4"),
      color("pink", "розовый", "#d99eae"),
      color("white", "белый", "#eae7db"),
      color("lilac", "сиреневый", "#a994bd"),
      color("green", "светло-зелёный", "#a9bd8d"),
    ],
  },
  {
    id: "lily",
    label: "Лилия",
    roles: ["focal", "linear"],
    visualWeight: 1.65,
    defaultScale: 1.18,
    geometryPreset: "lily",
    availableInSlice: false,
    palette: [
      color("white", "белый", "#f3eee5"),
      color("pink", "розовый", "#df99a8"),
      color("orange", "оранжевый", "#df884e"),
      color("yellow", "жёлтый", "#e9c765"),
    ],
  },
  {
    id: "carnation",
    label: "Гвоздика",
    roles: ["body", "filler"],
    visualWeight: 0.9,
    defaultScale: 0.95,
    geometryPreset: "carnation",
    availableInSlice: false,
    palette: [
      color("red", "красный", "#a9343f"),
      color("pink", "розовый", "#d8899c"),
      color("white", "белый", "#f1ece2"),
      color("peach", "персиковый", "#e6a181"),
      color("burgundy", "бордовый", "#76283a"),
    ],
  },
  {
    id: "daisy",
    label: "Ромашка",
    roles: ["filler"],
    visualWeight: 0.45,
    defaultScale: 0.8,
    geometryPreset: "daisy",
    availableInSlice: false,
    palette: [
      color("white", "белый", "#f3f0e8"),
      color("cream", "кремовый", "#eadfca"),
      color("blush", "бледно-розовый", "#e9bdc3"),
      color("yellow", "светло-жёлтый", "#eadb8b"),
    ],
  },
  {
    id: "gerbera",
    label: "Гербера",
    roles: ["focal"],
    visualWeight: 1.05,
    defaultScale: 1,
    geometryPreset: "gerbera",
    availableInSlice: false,
    palette: [
      color("red", "красный", "#a82f3d"),
      color("orange", "оранжевый", "#df7c45"),
      color("yellow", "жёлтый", "#e8bd45"),
      color("pink", "розовый", "#da8198"),
      color("white", "белый", "#f3ece4"),
    ],
  },
  {
    id: "sunflower",
    label: "Подсолнух",
    roles: ["focal"],
    visualWeight: 1.65,
    defaultScale: 1.18,
    geometryPreset: "sunflower",
    availableInSlice: false,
    palette: [
      color("gold", "золотистый", "#dca92d"),
      color("yellow", "жёлтый", "#e2bd3f"),
      color("lemon", "лимонный", "#e8d45b"),
      color("dark-yellow", "тёмно-жёлтый", "#c89927"),
    ],
  },
  {
    id: "gypsophila",
    label: "Гипсофила",
    roles: ["filler"],
    visualWeight: 0.35,
    defaultScale: 0.82,
    geometryPreset: "gypsophila",
    availableInSlice: true,
    palette: [
      color("white", "белый", "#f2efe5"),
      color("cream", "кремовый", "#e9ddc5"),
      color("blush", "бледно-розовый", "#e7b9c1"),
      color("lilac", "светло-сиреневый", "#c8b5d3"),
    ],
  },
  {
    id: "eucalyptus",
    label: "Эвкалипт",
    roles: ["greenery"],
    visualWeight: 0.55,
    defaultScale: 1.05,
    geometryPreset: "eucalyptus",
    availableInSlice: true,
    palette: [
      color("sage", "шалфейный", "#718d79"),
      color("silver", "серебристо-зелёный", "#829b8f"),
      color("blue", "голубовато-зелёный", "#668a88"),
      color("dark", "тёмно-зелёный", "#3e6653"),
    ],
  },
  {
    id: "greenery",
    label: "Декоративная зелень",
    roles: ["greenery", "linear"],
    visualWeight: 0.5,
    defaultScale: 1.1,
    geometryPreset: "greenery",
    availableInSlice: false,
    palette: [
      color("forest", "лесной", "#315f47"),
      color("olive", "оливковый", "#6f7f4a"),
      color("grass", "травяной", "#578052"),
      color("dark", "тёмно-зелёный", "#294f3d"),
    ],
  },
];

export const sliceCatalog = flowerCatalog.filter(
  (flower) => flower.availableInSlice,
);

export const speciesById = Object.fromEntries(
  flowerCatalog.map((species) => [species.id, species]),
);

type Silhouette =
  | "round"
  | "airy"
  | "romantic"
  | "meadow"
  | "asymmetric"
  | "mono";

function seeded(seed: number, index: number) {
  const value = Math.sin(seed * 9283 + index * 2971) * 43758.5453;
  return value - Math.floor(value);
}

function makeSlots(seed: number, silhouette: Silhouette): PlacementSlot[] {
  const roles: FlowerRole[][] = [
    ["focal", "body"],
    ["body", "filler"],
    ["filler", "greenery"],
    ["greenery", "linear"],
  ];

  return Array.from({ length: 60 }, (_, index) => {
    const t = index / 59;
    const angle = index * 2.399963 + seeded(seed, index) * 0.25;
    const radius = Math.sqrt(t);
    let x = Math.cos(angle) * radius;
    let z = Math.sin(angle) * radius * 0.82;
    let y = 1 + (1 - t) * 0.04;
    let scale = 0.9 + seeded(seed + 11, index) * 0.18;

    if (silhouette === "airy") {
      x *= 1.22;
      z *= 1.18;
      y += seeded(seed + 21, index) * 0.22;
      scale *= 0.92 + seeded(seed + 22, index) * 0.24;
    } else if (silhouette === "romantic") {
      x *= 0.79;
      z *= 0.81;
      y += (1 - t) * 0.08;
      scale *= 1.05;
    } else if (silhouette === "meadow") {
      z *= 0.9;
      y += seeded(seed + 31, index) * 0.3;
      scale *= 0.83 + seeded(seed + 32, index) * 0.28;
    } else if (silhouette === "asymmetric") {
      x = x * 1.15 + t * 0.42;
      y += Math.max(0, x) * 0.11;
      z *= 0.92;
    } else if (silhouette === "mono") {
      x *= 0.74;
      z *= 0.75;
      scale *= 1.04;
    }

    const baseAngle =
      angle * 0.62 + (seeded(seed + 51, index) - 0.5) * 0.34;
    const baseRadius = 0.22 * Math.sqrt(t);

    return {
      id: `${silhouette}-${index}`,
      preferredRoles: roles[index % roles.length],
      basePosition: [
        Math.cos(baseAngle) * baseRadius,
        (seeded(seed + 52, index) - 0.5) * 0.045,
        Math.sin(baseAngle) * baseRadius,
      ],
      crownPosition: [x, y, z],
      heading: angle + (seeded(seed + 41, index) - 0.5) * 0.38,
      scale,
      priority: index,
    };
  });
}

const items = (
  rose: number,
  hydrangea: number,
  gypsophila: number,
  eucalyptus: number,
  roseColor = "blush",
  hydrangeaColor = "blue",
): BouquetItem[] => [
  { speciesId: "rose", colorId: roseColor, quantity: rose },
  { speciesId: "hydrangea", colorId: hydrangeaColor, quantity: hydrangea },
  { speciesId: "gypsophila", colorId: "white", quantity: gypsophila },
  { speciesId: "eucalyptus", colorId: "silver", quantity: eucalyptus },
];

export const presetCatalog: BouquetPreset[] = [
  {
    id: "classic",
    label: "Классический круглый",
    description: "Ровный купол и спокойный ритм соцветий",
    previewClass: "preview-classic",
    seed: 104,
    defaultItems: items(7, 3, 5, 4),
    slots: makeSlots(104, "round"),
    wrapping: {
      shape: "round",
      primaryColor: "#c7ad8c",
      secondaryColor: "#dfceb4",
      ribbonColor: "#715344",
      height: 1.54,
      flare: 0.94,
      rotation: 0.12,
    },
  },
  {
    id: "airy",
    label: "Воздушный садовый",
    description: "Свободный объём и разная высота стеблей",
    previewClass: "preview-airy",
    seed: 208,
    defaultItems: items(5, 2, 8, 6, "cream", "green"),
    slots: makeSlots(208, "airy"),
    wrapping: {
      shape: "airy",
      primaryColor: "#c5b18f",
      secondaryColor: "#e2d5bd",
      ribbonColor: "#65775f",
      height: 1.48,
      flare: 1.02,
      rotation: -0.08,
    },
  },
  {
    id: "romantic",
    label: "Романтический",
    description: "Крупный мягкий центр и деликатное заполнение",
    previewClass: "preview-romantic",
    seed: 307,
    defaultItems: items(6, 4, 5, 3, "blush", "pink"),
    slots: makeSlots(307, "romantic"),
    wrapping: {
      shape: "round",
      primaryColor: "#d7b7ae",
      secondaryColor: "#ead5ca",
      ribbonColor: "#8b5c64",
      height: 1.58,
      flare: 0.96,
      rotation: 0.18,
    },
  },
  {
    id: "meadow",
    label: "Полевой",
    description: "Вертикальный ритм и лёгкие мелкие соцветия",
    previewClass: "preview-meadow",
    seed: 411,
    defaultItems: items(4, 1, 11, 6, "yellow", "white"),
    slots: makeSlots(411, "meadow"),
    wrapping: {
      shape: "airy",
      primaryColor: "#b7ad86",
      secondaryColor: "#ddd4b5",
      ribbonColor: "#6d744e",
      height: 1.45,
      flare: 1,
      rotation: -0.16,
    },
  },
  {
    id: "asymmetric",
    label: "Асимметричный",
    description: "Смещённый акцент и выразительная диагональ",
    previewClass: "preview-asymmetric",
    seed: 509,
    defaultItems: items(6, 2, 6, 7, "coral", "lilac"),
    slots: makeSlots(509, "asymmetric"),
    wrapping: {
      shape: "asymmetric",
      primaryColor: "#bca48d",
      secondaryColor: "#dfcbb7",
      ribbonColor: "#704d43",
      height: 1.6,
      flare: 1.06,
      rotation: 0.24,
    },
  },
  {
    id: "mono",
    label: "Монобукет",
    description: "Один главный цветок и минимум дополнений",
    previewClass: "preview-mono",
    seed: 613,
    defaultItems: items(12, 0, 2, 3, "red"),
    slots: makeSlots(613, "mono"),
    wrapping: {
      shape: "round",
      primaryColor: "#b99e83",
      secondaryColor: "#d9c5ad",
      ribbonColor: "#713c45",
      height: 1.56,
      flare: 0.88,
      rotation: 0.04,
    },
  },
];
