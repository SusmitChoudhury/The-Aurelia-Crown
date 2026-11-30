import type { ApartmentCode, BuildingModelStyle, RoomCategory } from "@/types/domain";

export interface ProceduralRoomSpec {
  roomKey: string;
  name: string;
  category: RoomCategory;
  description: string;
  highlights: string[];
  interiorImageUrl: string;
  /** 1 = Ground / Primary floor, 2 = Upper Duplex floor */
  floorLevel?: 1 | 2;
  /** X, Z center in scene world units (1 unit ~ 1 meter architectural scale) */
  center: [number, number];
  /** Width (X), Depth (Z) in scene units */
  size: [number, number];
  floorTone: "oak" | "travertine" | "spa_stone" | "deck" | "linen";
  furniturePreset:
    | "living"
    | "dining"
    | "kitchen"
    | "master_bed"
    | "guest_bed"
    | "bath"
    | "balcony"
    | "pool_deck";
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  interiorPosition: [number, number, number];
  interiorTarget: [number, number, number];
}

export interface Apartment3DBlueprint {
  code: ApartmentCode;
  slabWidth: number;
  slabDepth: number;
  perspectivePos: [number, number, number];
  topDownPos: [number, number, number];
  target: [number, number, number];
  hasPlungeDeck?: boolean;
  isMultiFloor?: boolean;
  floorElevation?: number;
  rooms: ProceduralRoomSpec[];
}

export interface BuildingTypologyMeta {
  id: BuildingModelStyle;
  title: string;
  badge: string;
  floorsCount: number;
  subtitle: string;
  extraPriceNote: string;
  startingPriceInr: number;
  mappedApartmentCode: ApartmentCode;
}

export const BUILDING_TYPOLOGIES: BuildingTypologyMeta[] = [
  {
    id: "tower-24",
    title: "24-Story Twilight Tower",
    badge: "Sky High-Rise",
    floorsCount: 24,
    subtitle: "Iconic bronze & glass high-rise featuring 1 BHK to 4 BHK Sky Estates.",
    extraPriceNote: "From ₹60 Lakh (Simplex Residences)",
    startingPriceInr: 6000000,
    mappedApartmentCode: "2BHK",
  },
  {
    id: "villa-3bhk-2f",
    title: "Two-Floor 3 BHK Villa",
    badge: "Duplex Villa (+₹85L)",
    floorsCount: 2,
    subtitle: "Independent 2-level cutaway courtyard villa with oak stair & private lawn patio.",
    extraPriceNote: "+₹85,00,000 Two-Floor Upgrade • Starting ₹3.45 Cr",
    startingPriceInr: 34500000,
    mappedApartmentCode: "3BHK_DUPLEX",
  },
  {
    id: "mansion-4bhk-2f",
    title: "Two-Floor 4 BHK Mansion",
    badge: "Duplex Estate (+₹1.60 Cr)",
    floorsCount: 2,
    subtitle: "Ultra-luxe 2-level residence with motor court, plunge pool, and upper pergola deck.",
    extraPriceNote: "+₹1,60,00,000 Two-Floor Upgrade • Starting ₹6.40 Cr",
    startingPriceInr: 64000000,
    mappedApartmentCode: "4BHK_DUPLEX",
  },
];

export function formatApartmentBadge(code: ApartmentCode): string {
  switch (code) {
    case "3BHK_DUPLEX":
      return "3BHK • 2-Floor";
    case "4BHK_DUPLEX":
      return "4BHK • 2-Floor";
    default:
      return code;
  }
}

export interface TowerFloorBand {
  floor: number;
  code: ApartmentCode;
  wingLabel: string;
  elevationLabel: string;
  unitsPerFloor: number;
}

/** 24-Story Interactive Tower Schedule mapping every selectable floor to its BHK residence tier */
export const TOWER_FLOORS: TowerFloorBand[] = Array.from({ length: 24 }, (_, idx) => {
  const floor = idx + 1;
  if (floor <= 6) {
    return {
      floor,
      code: "1BHK",
      wingLabel: "Podium Terrace Residences",
      elevationLabel: floor <= 3 ? "Podium Garden Aspect" : "Lower Skyline View",
      unitsPerFloor: 2,
    };
  }
  if (floor <= 14) {
    return {
      floor,
      code: "2BHK",
      wingLabel: "Twilight Promenade Suites",
      elevationLabel: "Mid-Rise Horizon View",
      unitsPerFloor: 2,
    };
  }
  if (floor <= 20) {
    return {
      floor,
      code: "3BHK",
      wingLabel: "Panorama Gallery Residences",
      elevationLabel: "Upper Skyline & Bay Vista",
      unitsPerFloor: 2,
    };
  }
  return {
    floor,
    code: "4BHK",
    wingLabel: "Crown Sky Estates",
    elevationLabel: "360° Crown Panorama",
    unitsPerFloor: 1,
  };
});

export function getFloorBand(floorNumber: number): TowerFloorBand {
  return (
    TOWER_FLOORS.find((f) => f.floor === floorNumber) ||
    TOWER_FLOORS[13]
  );
}

export const APARTMENT_3D_BLUEPRINTS: Record<ApartmentCode, Apartment3DBlueprint> = {
  "1BHK": {
    code: "1BHK",
    slabWidth: 9.2,
    slabDepth: 7.4,
    perspectivePos: [9.2, 8.2, 9.8],
    topDownPos: [0, 14.5, 0.01],
    target: [0, 0.4, 0],
    rooms: [
      {
        roomKey: "living",
        name: "Living Salon",
        category: "living",
        description:
          "Warm sunlit living space anchored by curved cream bouclé seating, oak planks, cove glow, and sliding terrace glass.",
        highlights: [
          "Panoramic horizon sliding aperture",
          "Warm architectural cove uplighting",
          "Continuous blonde oak plank flow",
        ],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [-2.1, -0.4],
        size: [4.2, 4.4],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [-5.4, 4.5, 4.3],
        cameraTarget: [-2.0, 0.6, -0.4],
        interiorPosition: [-3.3, 1.75, 1.4],
        interiorTarget: [-1.4, 1.0, -1.6],
      },
      {
        roomKey: "dining",
        name: "Dining Alcove",
        category: "dining",
        description:
          "Sculptural four-seat walnut dining nook bathed under a warm linear pendant between living lounge and kitchen.",
        highlights: [
          "Honey walnut joinery & pendant halo",
          "Seamless flow from show kitchen",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [0.6, -1.5],
        size: [2.2, 2.6],
        floorTone: "oak",
        furniturePreset: "dining",
        cameraPosition: [3.1, 4.3, 3.0],
        cameraTarget: [0.6, 0.6, -1.5],
        interiorPosition: [0.5, 1.65, 0.6],
        interiorTarget: [0.7, 0.85, -2.0],
      },
      {
        roomKey: "kitchen",
        name: "Modular Kitchen",
        category: "kitchen",
        description:
          "Calacatta cream waterfall stone island paired with concealed warm timber cabinetry and champagne fixtures.",
        highlights: [
          "Warm honed limestone counter & waterfall edge",
          "Integrated induction & utility niche",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [2.8, -1.4],
        size: [2.6, 2.8],
        floorTone: "travertine",
        furniturePreset: "kitchen",
        cameraPosition: [6.0, 4.4, 2.4],
        cameraTarget: [2.8, 0.7, -1.4],
        interiorPosition: [1.5, 1.65, 0.6],
        interiorTarget: [3.2, 0.9, -1.7],
      },
      {
        roomKey: "master_bedroom",
        name: "Master Bedroom",
        category: "master_bedroom",
        description:
          "Serene suite with backlit timber headboard, champagne globe lamps, linen bed platform, and private balcony door.",
        highlights: [
          "Fluted oak acoustic feature wall",
          "Smoked bronze wardrobe walk-in framing",
        ],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [0.6, 1.6],
        size: [3.8, 3.0],
        floorTone: "linen",
        furniturePreset: "master_bed",
        cameraPosition: [4.0, 4.4, 5.4],
        cameraTarget: [0.6, 0.6, 1.6],
        interiorPosition: [-1.1, 1.65, 1.9],
        interiorTarget: [1.5, 0.9, 1.5],
      },
      {
        roomKey: "bathroom",
        name: "Spa Master Bath",
        category: "bathroom",
        description:
          "Warm honey travertine bath sanctuary featuring backlit twin circular mirrors, champagne brass mixers, and glass shower.",
        highlights: [
          "Backlit warm circular architectural mirror",
          "Frameless glass walk-in rain shower",
        ],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [3.3, 1.6],
        size: [1.9, 2.8],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [6.4, 4.6, 4.2],
        cameraTarget: [3.3, 0.6, 1.6],
        interiorPosition: [2.4, 1.7, 2.2],
        interiorTarget: [3.6, 0.9, 1.4],
      },
      {
        roomKey: "balcony",
        name: "Sky Balcony",
        category: "balcony",
        description:
          "Teak-deck twilight veranda enclosed by frameless laminated glass overlooking serene water & skyline vistas.",
        highlights: [
          "Structural laminated glass balustrade",
          "Warm low-glare recessed deck glow",
        ],
        interiorImageUrl: "/images/sky-gardens.jpg",
        center: [-2.6, 2.4],
        size: [3.2, 1.8],
        floorTone: "deck",
        furniturePreset: "balcony",
        cameraPosition: [-5.6, 4.0, 6.0],
        cameraTarget: [-2.6, 0.5, 2.4],
        interiorPosition: [-2.0, 1.7, 1.4],
        interiorTarget: [-3.1, 0.7, 2.9],
      },
    ],
  },

  "2BHK": {
    code: "2BHK",
    slabWidth: 11.4,
    slabDepth: 8.8,
    perspectivePos: [10.8, 9.2, 11.2],
    topDownPos: [0, 17.0, 0.01],
    target: [0, 0.4, 0],
    rooms: [
      {
        roomKey: "living",
        name: "Living Salon",
        category: "living",
        description:
          "Bright double-aspect corner salon furnished in cream bouclé, honey oak flooring, and sliding terrace glass.",
        highlights: [
          "Corner natural light frontage",
          "Seamless step-out to terrace deck",
        ],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [1.8, 0.8],
        size: [4.8, 4.2],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [5.9, 5.0, 6.0],
        cameraTarget: [1.8, 0.6, 0.8],
        interiorPosition: [-0.2, 1.75, 2.1],
        interiorTarget: [2.6, 0.95, 0.4],
      },
      {
        roomKey: "dining",
        name: "Dining Lounge",
        category: "dining",
        description:
          "Warm walnut six-seat dining court connecting the open show kitchen with the twilight living terrace.",
        highlights: [
          "Direct pass-through island alignment",
          "Recessed champagne chandelier canopy",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [1.2, -2.1],
        size: [3.2, 2.4],
        floorTone: "oak",
        furniturePreset: "dining",
        cameraPosition: [4.5, 4.9, -5.4],
        cameraTarget: [1.2, 0.6, -2.1],
        interiorPosition: [2.4, 1.7, -0.5],
        interiorTarget: [0.8, 0.85, -2.5],
      },
      {
        roomKey: "kitchen",
        name: "Culinary Studio",
        category: "kitchen",
        description:
          "Cream travertine island & L-counter kitchen with brushed brass fixtures and soft concealed LED illumination.",
        highlights: [
          "Breakfast counter overhang with seating",
          "Dedicated service & pantry wall",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [-1.8, -2.2],
        size: [2.8, 2.8],
        floorTone: "travertine",
        furniturePreset: "kitchen",
        cameraPosition: [-4.4, 5.0, -5.8],
        cameraTarget: [-1.8, 0.7, -2.2],
        interiorPosition: [-0.2, 1.7, -1.2],
        interiorTarget: [-2.2, 0.9, -2.6],
      },
      {
        roomKey: "master_bedroom",
        name: "Master Suite",
        category: "master_bedroom",
        description:
          "Primary corner suite featuring plush linen platform bed, warm headboard glow, and private dressing wing.",
        highlights: [
          "Walk-in wardrobe glass cabinetry",
          "En-suite spa bath connection",
        ],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-3.9, -2.0],
        size: [2.8, 3.4],
        floorTone: "linen",
        furniturePreset: "master_bed",
        cameraPosition: [-7.2, 4.9, -4.9],
        cameraTarget: [-3.9, 0.7, -2.0],
        interiorPosition: [-2.8, 1.65, -0.8],
        interiorTarget: [-4.3, 0.85, -2.4],
      },
      {
        roomKey: "bedroom_2",
        name: "Guest Bedroom",
        category: "bedroom",
        description:
          "Light-filled secondary suite suited for family or serene home studio overlooking greenery and skyline.",
        highlights: [
          "Full-height glazing window wall",
          "Built-in oak wardrobe storage",
        ],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-3.2, 2.1],
        size: [3.2, 3.1],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [-7.0, 4.9, 5.2],
        cameraTarget: [-3.2, 0.7, 2.1],
        interiorPosition: [-1.9, 1.65, 2.6],
        interiorTarget: [-3.6, 0.85, 1.9],
      },
      {
        roomKey: "bathroom",
        name: "Spa Bathrooms",
        category: "bathroom",
        description:
          "Twin limestone baths featuring warm circular backlit mirrors, double vanity counters, and freestanding tub option.",
        highlights: [
          "Warm travertine stone slab counters",
          "Brushed champagne fixtures",
        ],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [-4.3, 0.1],
        size: [2.0, 1.6],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [-7.6, 5.0, 0.6],
        cameraTarget: [-4.3, 0.6, 0.1],
        interiorPosition: [-3.1, 1.7, 0.4],
        interiorTarget: [-4.6, 0.9, -0.1],
      },
      {
        roomKey: "balcony",
        name: "Terrace Balcony",
        category: "balcony",
        description:
          "Sunlit teak lounge deck spanning across the living salon frontage with frameless twilight glass railings.",
        highlights: [
          "Al-fresco champagne seating lounge",
          "Panoramic floor-elevation outlook",
        ],
        interiorImageUrl: "/images/sky-gardens.jpg",
        center: [4.6, 1.1],
        size: [1.6, 4.8],
        floorTone: "deck",
        furniturePreset: "balcony",
        cameraPosition: [8.4, 4.6, 4.1],
        cameraTarget: [4.6, 0.5, 1.1],
        interiorPosition: [3.2, 1.75, 1.6],
        interiorTarget: [4.9, 0.75, 0.8],
      },
    ],
  },

  "3BHK": {
    code: "3BHK",
    slabWidth: 13.4,
    slabDepth: 10.2,
    perspectivePos: [12.4, 10.6, 12.8],
    topDownPos: [0, 19.5, 0.01],
    target: [0, 0.4, 0],
    rooms: [
      {
        roomKey: "living",
        name: "Grand Living Hall",
        category: "living",
        description:
          "Sweeping living volume framed in warm oak, soft curved ivory lounge furniture, and wrap-around glass terrace.",
        highlights: [
          "Dual-aspect twilight horizon wall",
          "Integrated acoustic ceiling cove",
        ],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [2.6, 2.2],
        size: [4.8, 4.2],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [7.0, 5.4, 7.6],
        cameraTarget: [2.6, 0.6, 2.2],
        interiorPosition: [0.6, 1.8, 3.3],
        interiorTarget: [3.4, 0.95, 1.6],
      },
      {
        roomKey: "dining",
        name: "Formal Dining Salon",
        category: "dining",
        description:
          "Eight-guest formal walnut dining centerpiece uniting the foyer gallery, show kitchen, and living hall.",
        highlights: [
          "Central entertaining axis",
          "Architectural linear lighting cove",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [0.4, -1.6],
        size: [3.4, 3.0],
        floorTone: "oak",
        furniturePreset: "dining",
        cameraPosition: [3.9, 5.4, -5.8],
        cameraTarget: [0.4, 0.6, -1.6],
        interiorPosition: [1.8, 1.75, 0.2],
        interiorTarget: [0.2, 0.85, -2.1],
      },
      {
        roomKey: "kitchen",
        name: "Show Kitchen",
        category: "kitchen",
        description:
          "Monolithic cream limestone island with concealed wet kitchen zone, warm timber joinery, and wine storage.",
        highlights: [
          "Dry show kitchen + wet utility zone",
          "Dedicated service corridor access",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [-2.6, -2.4],
        size: [3.0, 2.8],
        floorTone: "travertine",
        furniturePreset: "kitchen",
        cameraPosition: [-5.6, 5.4, -6.4],
        cameraTarget: [-2.6, 0.7, -2.4],
        interiorPosition: [-0.9, 1.75, -1.6],
        interiorTarget: [-3.1, 0.9, -2.7],
      },
      {
        roomKey: "master_bedroom",
        name: "Master Suite",
        category: "master_bedroom",
        description:
          "Corner master bedroom retreat with dressing corridor, warm backlit headboard, and deck access.",
        highlights: [
          "Walk-in dressing gallery",
          "Dual-basin spa bathroom entry",
        ],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [3.2, -2.6],
        size: [3.8, 3.6],
        floorTone: "linen",
        furniturePreset: "master_bed",
        cameraPosition: [7.4, 5.2, -6.4],
        cameraTarget: [3.2, 0.7, -2.6],
        interiorPosition: [1.7, 1.7, -1.3],
        interiorTarget: [3.7, 0.9, -2.9],
      },
      {
        roomKey: "bedroom_2",
        name: "Bedroom Suite II",
        category: "bedroom",
        description:
          "Southwest family bedroom wing finished in warm cream upholstery, oak planks, and private closet joinery.",
        highlights: [
          "Dedicated family sleeping wing",
          "Floor-to-ceiling twilight glazing",
        ],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-4.6, 2.4],
        size: [3.2, 3.2],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [-8.2, 5.2, 5.8],
        cameraTarget: [-4.6, 0.7, 2.4],
        interiorPosition: [-3.3, 1.65, 2.9],
        interiorTarget: [-4.9, 0.85, 2.2],
      },
      {
        roomKey: "bedroom_3",
        name: "Bedroom Suite III",
        category: "bedroom",
        description:
          "Quiet executive suite adaptable as study lounge, library, or guest quarters overlooking botanical grounds.",
        highlights: [
          "Convertible private office / guest wing",
          "Built-in bespoke study desk",
        ],
        interiorImageUrl: "/images/wellness-gym.jpg",
        center: [-4.8, -0.8],
        size: [2.8, 2.8],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [-8.6, 5.2, -2.2],
        cameraTarget: [-4.8, 0.7, -0.8],
        interiorPosition: [-3.4, 1.65, -0.3],
        interiorTarget: [-5.1, 0.85, -1.0],
      },
      {
        roomKey: "bathroom",
        name: "Spa Bath Wing",
        category: "bathroom",
        description:
          "Limestone spa bathrooms featuring glowing oval backlit mirrors, freestanding tub, and warm brass fittings.",
        highlights: [
          "Honed travertine floor & vanity walls",
          "Backlit vanity mirror halos",
        ],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [-1.4, 1.8],
        size: [2.2, 2.0],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [-3.0, 5.8, 5.2],
        cameraTarget: [-1.4, 0.6, 1.8],
        interiorPosition: [-0.3, 1.75, 2.1],
        interiorTarget: [-1.7, 0.9, 1.7],
      },
      {
        roomKey: "balcony",
        name: "Wrap-Around Deck",
        category: "balcony",
        description:
          "Full-span architectural veranda bordering the grand salon and master suite with outdoor sunset lounges.",
        highlights: [
          "Continuous panoramic outdoor terrace",
          "Glass railing with champagne cap",
        ],
        interiorImageUrl: "/images/sky-gardens.jpg",
        center: [5.6, 0.4],
        size: [1.5, 8.2],
        floorTone: "deck",
        furniturePreset: "balcony",
        cameraPosition: [9.8, 5.0, 4.5],
        cameraTarget: [5.6, 0.5, 0.4],
        interiorPosition: [4.2, 1.75, 1.4],
        interiorTarget: [5.8, 0.8, -0.2],
      },
    ],
  },

  "4BHK": {
    code: "4BHK",
    slabWidth: 15.6,
    slabDepth: 11.8,
    perspectivePos: [14.2, 11.8, 14.6],
    topDownPos: [0, 22.0, 0.01],
    target: [0, 0.5, 0],
    hasPlungeDeck: true,
    rooms: [
      {
        roomKey: "living",
        name: "Grand Sky Salon",
        category: "living",
        description:
          "Double-span sky living pavilion furnished in curved cream bouclé, oak plank flooring, opening straight to the plunge deck.",
        highlights: [
          "Panoramic skyline horizon glass wall",
          "Direct indoor-outdoor plunge deck flow",
        ],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [-1.2, 1.2],
        size: [5.2, 4.4],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [-5.4, 5.8, 7.6],
        cameraTarget: [-1.2, 0.6, 1.2],
        interiorPosition: [0.8, 1.85, 2.2],
        interiorTarget: [-2.2, 1.0, 1.0],
      },
      {
        roomKey: "dining",
        name: "Banquet Dining Hall",
        category: "dining",
        description:
          "Ten-guest formal walnut banquet table paired with champagne pendant luminaire along the twilight facade.",
        highlights: [
          "Formal entertaining wing",
          "Adjoining wine & bar display niche",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [2.2, 1.6],
        size: [3.2, 3.0],
        floorTone: "oak",
        furniturePreset: "dining",
        cameraPosition: [5.4, 5.8, 7.2],
        cameraTarget: [2.2, 0.6, 1.6],
        interiorPosition: [0.9, 1.8, 2.5],
        interiorTarget: [2.5, 0.9, 1.2],
      },
      {
        roomKey: "kitchen",
        name: "Chef Show Kitchen",
        category: "kitchen",
        description:
          "Showpiece Calacatta waterfall stone island kitchen paired with concealed secondary wet preparation wing.",
        highlights: [
          "Waterfall travertine island bar",
          "Separate enclosed service kitchen",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [4.2, -1.6],
        size: [3.4, 3.2],
        floorTone: "travertine",
        furniturePreset: "kitchen",
        cameraPosition: [8.0, 5.6, -5.4],
        cameraTarget: [4.2, 0.7, -1.6],
        interiorPosition: [2.5, 1.75, -0.4],
        interiorTarget: [4.5, 0.95, -2.0],
      },
      {
        roomKey: "master_bedroom",
        name: "Primary Sky Suite",
        category: "master_bedroom",
        description:
          "Flagship southwest master suite with backlit oak headboard, walk-in wardrobe gallery, and terrace frontage.",
        highlights: [
          "Oversized primary sleeping & reading lounge",
          "Private walk-in wardrobe dressing chamber",
        ],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-5.6, -2.6],
        size: [3.8, 3.8],
        floorTone: "linen",
        furniturePreset: "master_bed",
        cameraPosition: [-9.8, 5.6, -6.0],
        cameraTarget: [-5.6, 0.7, -2.6],
        interiorPosition: [-4.0, 1.75, -1.3],
        interiorTarget: [-6.1, 0.9, -2.9],
      },
      {
        roomKey: "bedroom_2",
        name: "Sky Suite II",
        category: "bedroom",
        description:
          "North-facing junior suite featuring natural wood tones, corner glass views, and bespoke study alcove.",
        highlights: ["Ensuite limestone bath access", "Elevated quiet bedroom wing"],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-1.4, -3.6],
        size: [3.2, 3.0],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [-3.0, 5.8, -8.2],
        cameraTarget: [-1.4, 0.7, -3.6],
        interiorPosition: [-0.2, 1.7, -2.4],
        interiorTarget: [-1.8, 0.9, -3.9],
      },
      {
        roomKey: "bedroom_3",
        name: "Sky Suite III",
        category: "bedroom",
        description:
          "Northeast suite flooded with twilight reflection and finished in warm oak planks and linen drapery.",
        highlights: ["Full-width wardrobe bay", "En-suite stone shower bath"],
        interiorImageUrl: "/images/wellness-gym.jpg",
        center: [2.2, -3.6],
        size: [3.0, 2.8],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [4.0, 5.8, -8.2],
        cameraTarget: [2.2, 0.7, -3.6],
        interiorPosition: [1.0, 1.7, -2.6],
        interiorTarget: [2.5, 0.9, -3.9],
      },
      {
        roomKey: "bedroom_4",
        name: "Guest / Study Suite IV",
        category: "bedroom",
        description:
          "Fourth private suite crafted for visiting guests or private executive residence office overlooking skyline gardens.",
        highlights: ["Private quiet wing", "Convertible study library layout"],
        interiorImageUrl: "/images/arrival-lobby.jpg",
        center: [5.6, 2.2],
        size: [3.0, 3.2],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [9.4, 5.6, 5.8],
        cameraTarget: [5.6, 0.7, 2.2],
        interiorPosition: [4.2, 1.7, 2.7],
        interiorTarget: [5.9, 0.9, 2.0],
      },
      {
        roomKey: "bathroom",
        name: "Luxury Spa Baths",
        category: "bathroom",
        description:
          "Signature honey travertine spa bathroom featuring freestanding sculptural soaking tub and twin backlit round mirrors.",
        highlights: [
          "Freestanding sculptural soaking tub",
          "Twin warm backlit circular vanity mirrors",
        ],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [-5.6, 0.5],
        size: [2.6, 2.0],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [-9.2, 5.6, 1.6],
        cameraTarget: [-5.6, 0.6, 0.5],
        interiorPosition: [-4.2, 1.75, 0.9],
        interiorTarget: [-5.9, 0.9, 0.3],
      },
      {
        roomKey: "balcony",
        name: "Sunset Plunge Terrace",
        category: "balcony",
        description:
          "Signature wrap-around outdoor leisure deck with private plunge pool water mirror and cream sun loungers.",
        highlights: [
          "Private illuminated plunge pool terrace",
          "Al-fresco horizon deck lounge",
        ],
        interiorImageUrl: "/images/amenities-club.jpg",
        center: [-1.4, 4.6],
        size: [10.4, 2.2],
        floorTone: "deck",
        furniturePreset: "pool_deck",
        cameraPosition: [-5.2, 5.2, 10.2],
        cameraTarget: [-1.4, 0.5, 4.6],
        interiorPosition: [1.6, 1.8, 3.3],
        interiorTarget: [-2.4, 0.7, 4.8],
      },
    ],
  },

  "3BHK_DUPLEX": {
    code: "3BHK_DUPLEX",
    slabWidth: 13.6,
    slabDepth: 9.8,
    perspectivePos: [14.8, 11.4, 15.2],
    topDownPos: [0, 22.0, 0.01],
    target: [0, 1.45, 0],
    isMultiFloor: true,
    floorElevation: 2.35,
    rooms: [
      {
        roomKey: "living",
        name: "L1 Grand Villa Salon",
        category: "living",
        floorLevel: 1,
        description:
          "Ground-level entertaining salon opening onto the stone driveway courtyard with L-shaped cream bouclé sofa, round oak tables, and warm slat media console.",
        highlights: [
          "Ground-to-courtyard seamless access",
          "Double-zone reception & media louver wall",
        ],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [-3.2, 1.8],
        size: [5.4, 4.2],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [-5.8, 4.2, 7.6],
        cameraTarget: [-3.2, 0.7, 1.8],
        interiorPosition: [-1.4, 1.65, 2.7],
        interiorTarget: [-4.2, 0.9, 1.4],
      },
      {
        roomKey: "dining",
        name: "L1 Courtyard Dining",
        category: "dining",
        floorLevel: 1,
        description:
          "Six-guest sculptural walnut dining pavilion adjoining the central floating staircase and courtyard patio.",
        highlights: [
          "Open stairwell atrium adjacency",
          "Warm bronze pendant suspension lighting",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [2.2, 2.0],
        size: [3.6, 3.8],
        floorTone: "travertine",
        furniturePreset: "dining",
        cameraPosition: [5.8, 4.4, 7.2],
        cameraTarget: [2.2, 0.7, 2.0],
        interiorPosition: [0.8, 1.65, 2.9],
        interiorTarget: [2.6, 0.85, 1.6],
      },
      {
        roomKey: "kitchen",
        name: "L1 Island Show Kitchen",
        category: "kitchen",
        floorLevel: 1,
        description:
          "Bespoke cream matte cabinetry, tall double-door matte refrigerator, and Calacatta waterfall island serving both levels.",
        highlights: [
          "Full-height appliance column & island",
          "Direct garden & courtyard utility access",
        ],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [4.6, -2.0],
        size: [3.6, 3.6],
        floorTone: "travertine",
        furniturePreset: "kitchen",
        cameraPosition: [8.4, 4.5, -5.8],
        cameraTarget: [4.6, 0.8, -2.0],
        interiorPosition: [3.2, 1.7, -0.7],
        interiorTarget: [4.9, 0.9, -2.3],
      },
      {
        roomKey: "guest_bedroom",
        name: "L1 Guest Garden Suite",
        category: "bedroom",
        floorLevel: 1,
        description:
          "Accessible ground-level suite designed for elders or guests with blonde oak flooring, linen bedding, and courtyard window views.",
        highlights: ["Ground-floor step-free convenience", "Full wardrobe wall"],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-4.0, -2.4],
        size: [4.0, 3.4],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [-8.0, 4.4, -5.8],
        cameraTarget: [-4.0, 0.7, -2.4],
        interiorPosition: [-2.4, 1.65, -1.2],
        interiorTarget: [-4.4, 0.9, -2.6],
      },
      {
        roomKey: "bathroom",
        name: "L1 Powder & Bath",
        category: "bathroom",
        floorLevel: 1,
        description:
          "Ground-level veined stone bath with floating timber vanity, backlit mirror, and frameless walk-in rain shower.",
        highlights: ["Honed limestone vanity", "Frameless glass shower enclosure"],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [0.6, -2.6],
        size: [2.8, 2.8],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [2.2, 4.8, -6.4],
        cameraTarget: [0.6, 0.6, -2.6],
        interiorPosition: [-0.4, 1.65, -1.5],
        interiorTarget: [0.8, 0.9, -2.9],
      },
      {
        roomKey: "master_bedroom",
        name: "L2 Master Crown Suite",
        category: "master_bedroom",
        floorLevel: 2,
        description:
          "Entire northwest upper-level sanctuary featuring king platform bed, upholstered headboard, walk-in walnut closet, and cove halo.",
        highlights: [
          "Elevated upper-floor privacy & skylight",
          "Built-in walk-in glass wardrobe",
        ],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-3.6, -2.2],
        size: [4.8, 3.8],
        floorTone: "oak",
        furniturePreset: "master_bed",
        cameraPosition: [-8.2, 7.6, -6.2],
        cameraTarget: [-3.6, 3.1, -2.2],
        interiorPosition: [-1.8, 4.1, -0.8],
        interiorTarget: [-4.1, 3.3, -2.5],
      },
      {
        roomKey: "bedroom_2",
        name: "L2 Junior Suite II",
        category: "bedroom",
        floorLevel: 2,
        description:
          "Upper-floor bedroom overlooking the landscaped street boulevard with bespoke desk alcove and oak cabinetry.",
        highlights: ["Dedicated study alcove", "Private upper gallery corridor"],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [1.2, -2.4],
        size: [3.6, 3.4],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [3.2, 7.6, -7.0],
        cameraTarget: [1.2, 3.1, -2.4],
        interiorPosition: [0.1, 4.05, -1.1],
        interiorTarget: [1.5, 3.25, -2.8],
      },
      {
        roomKey: "family_lounge",
        name: "L2 Upper Family Lounge",
        category: "living",
        floorLevel: 2,
        description:
          "Intimate upstairs family lounge & cinema nook at the top of the floating oak stair, framed by indoor olive planters.",
        highlights: [
          "Private upstairs family den",
          "Gallery lighting & bespoke credenza",
        ],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [-3.2, 1.8],
        size: [4.6, 3.6],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [-7.4, 7.2, 6.4],
        cameraTarget: [-3.2, 3.0, 1.8],
        interiorPosition: [-1.5, 4.05, 2.5],
        interiorTarget: [-3.8, 3.25, 1.4],
      },
      {
        roomKey: "spa_bath",
        name: "L2 Master Spa Bath",
        category: "bathroom",
        floorLevel: 2,
        description:
          "Resort-grade upstairs master bath featuring sculpted oval freestanding soaking tub and twin halo circular mirrors.",
        highlights: ["Freestanding spa bathtub", "Twin illuminated mirrors"],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [4.6, -2.0],
        size: [2.8, 3.4],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [8.4, 7.4, -5.2],
        cameraTarget: [4.6, 3.0, -2.0],
        interiorPosition: [3.6, 4.05, -0.9],
        interiorTarget: [4.8, 3.25, -2.3],
      },
      {
        roomKey: "balcony",
        name: "L2 Upper Sky Terrace",
        category: "balcony",
        floorLevel: 2,
        description:
          "Elevated upper villa terrace with timber deck slats, outdoor lounge chairs, greenery planters, and frameless glass balustrade.",
        highlights: [
          "Elevated 2nd-floor outdoor lounge deck",
          "Tempered architectural glass rail",
        ],
        interiorImageUrl: "/images/sky-gardens.jpg",
        center: [2.4, 2.2],
        size: [5.0, 3.0],
        floorTone: "deck",
        furniturePreset: "balcony",
        cameraPosition: [6.4, 7.0, 6.8],
        cameraTarget: [2.4, 2.9, 2.2],
        interiorPosition: [0.6, 4.0, 1.5],
        interiorTarget: [3.2, 3.1, 2.6],
      },
    ],
  },

  "4BHK_DUPLEX": {
    code: "4BHK_DUPLEX",
    slabWidth: 15.6,
    slabDepth: 11.4,
    perspectivePos: [16.8, 12.6, 17.2],
    topDownPos: [0, 24.5, 0.01],
    target: [0, 1.5, 0],
    hasPlungeDeck: true,
    isMultiFloor: true,
    floorElevation: 2.45,
    rooms: [
      {
        roomKey: "living",
        name: "L1 Double Mansion Salon",
        category: "living",
        floorLevel: 1,
        description:
          "Expansive ground-level salon with curved cream bouclé seating, twin travertine coffee tables, slat paneling, and pool courtyard sightlines.",
        highlights: [
          "Panoramic motor-court & plunge-pool terrace glazing",
          "Warm walnut architectural paneling",
        ],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [-3.6, 1.2],
        size: [5.6, 4.2],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [-6.8, 4.6, 8.2],
        cameraTarget: [-3.6, 0.7, 1.2],
        interiorPosition: [-1.4, 1.7, 2.2],
        interiorTarget: [-4.5, 0.9, 0.8],
      },
      {
        roomKey: "dining",
        name: "L1 Formal Banquet Hall",
        category: "dining",
        floorLevel: 1,
        description:
          "Grand entertaining dining room beside the floating duplex staircase with champagne chandelier.",
        highlights: ["Statement sculptural stair backdrop", "Direct service hatch"],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [1.8, 1.2],
        size: [3.6, 3.8],
        floorTone: "oak",
        furniturePreset: "dining",
        cameraPosition: [5.6, 4.6, 7.8],
        cameraTarget: [1.8, 0.7, 1.2],
        interiorPosition: [0.5, 1.7, 2.4],
        interiorTarget: [2.2, 0.9, 0.8],
      },
      {
        roomKey: "kitchen",
        name: "L1 Chef Show Kitchen",
        category: "kitchen",
        floorLevel: 1,
        description:
          "Flagship Calacatta waterfall marble island kitchen with bespoke upper oak millwork and twin built-in refrigerators.",
        highlights: ["Double-island catering capacity", "Integrated wine storage"],
        interiorImageUrl: "/images/kitchen-dining.jpg",
        center: [5.2, -1.8],
        size: [3.8, 3.8],
        floorTone: "travertine",
        furniturePreset: "kitchen",
        cameraPosition: [9.4, 4.8, -5.8],
        cameraTarget: [5.2, 0.8, -1.8],
        interiorPosition: [3.6, 1.75, -0.4],
        interiorTarget: [5.6, 0.95, -2.2],
      },
      {
        roomKey: "guest_bedroom",
        name: "L1 Downstairs Suite I",
        category: "bedroom",
        floorLevel: 1,
        description:
          "Private ground-floor garden guest suite featuring warm oak flooring and serene courtyard terrace outlook.",
        highlights: ["Quiet garden wing", "Full en-suite access"],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-4.4, -3.2],
        size: [4.4, 3.6],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [-9.0, 4.6, -7.2],
        cameraTarget: [-4.4, 0.7, -3.2],
        interiorPosition: [-2.7, 1.7, -1.8],
        interiorTarget: [-4.8, 0.9, -3.5],
      },
      {
        roomKey: "bathroom",
        name: "L1 Guest Spa Bath",
        category: "bathroom",
        floorLevel: 1,
        description:
          "Travertine ground-level bath sanctuary with backlit circular mirror and frameless glass shower.",
        highlights: ["Veined stone floor & walls", "Champagne brushed fixtures"],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [0.6, -3.4],
        size: [2.8, 2.8],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [2.2, 4.8, -7.8],
        cameraTarget: [0.6, 0.7, -3.4],
        interiorPosition: [-0.4, 1.7, -2.2],
        interiorTarget: [0.8, 0.9, -3.7],
      },
      {
        roomKey: "pool_courtyard",
        name: "L1 Pool & Veranda Deck",
        category: "balcony",
        floorLevel: 1,
        description:
          "Resort courtyard apron with turquoise plunge lap pool, white sun loungers, and textured limestone pavers.",
        highlights: ["Private lap plunge pool", "Interlocking stone driveway apron"],
        interiorImageUrl: "/images/amenities-club.jpg",
        center: [-0.4, 4.4],
        size: [11.2, 2.2],
        floorTone: "deck",
        furniturePreset: "pool_deck",
        cameraPosition: [-5.2, 5.2, 10.6],
        cameraTarget: [-0.4, 0.5, 4.4],
        interiorPosition: [2.4, 1.75, 3.2],
        interiorTarget: [-1.8, 0.7, 4.6],
      },
      {
        roomKey: "master_bedroom",
        name: "L2 Primary Crown Wing",
        category: "master_bedroom",
        floorLevel: 2,
        description:
          "Presidential second-floor primary suite spanning the west wing with king bed platform, cove halo, and walk-in dressing closet.",
        highlights: ["Panoramic 2nd-story orientation", "Dedicated walk-in dressing gallery"],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [-4.2, -2.8],
        size: [5.0, 4.0],
        floorTone: "oak",
        furniturePreset: "master_bed",
        cameraPosition: [-9.4, 8.0, -7.0],
        cameraTarget: [-4.2, 3.2, -2.8],
        interiorPosition: [-2.2, 4.2, -1.3],
        interiorTarget: [-4.6, 3.4, -3.1],
      },
      {
        roomKey: "bedroom_2",
        name: "L2 Sky Suite II",
        category: "bedroom",
        floorLevel: 2,
        description:
          "Second upstairs suite dressed in warm beige bouclé textiles, blonde oak flooring, and bespoke cabinetry.",
        highlights: ["Upper floor quiet retreat", "Natural daylight glazing"],
        interiorImageUrl: "/images/master-suite.jpg",
        center: [0.8, -3.2],
        size: [3.6, 3.4],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [2.2, 8.0, -8.2],
        cameraTarget: [0.8, 3.2, -3.2],
        interiorPosition: [-0.5, 4.15, -1.8],
        interiorTarget: [1.1, 3.35, -3.5],
      },
      {
        roomKey: "bedroom_3",
        name: "L2 Sky Suite III",
        category: "bedroom",
        floorLevel: 2,
        description:
          "Third upstairs suite overlooking the courtyard terrace with warm timber wardrobe and study desk.",
        highlights: ["En-suite bath connectivity", "Custom walnut millwork"],
        interiorImageUrl: "/images/wellness-gym.jpg",
        center: [4.8, -3.0],
        size: [3.6, 3.4],
        floorTone: "linen",
        furniturePreset: "guest_bed",
        cameraPosition: [8.8, 7.8, -7.2],
        cameraTarget: [4.8, 3.2, -3.0],
        interiorPosition: [3.4, 4.15, -1.8],
        interiorTarget: [5.1, 3.35, -3.3],
      },
      {
        roomKey: "media_lounge",
        name: "L2 Cinema & Family Lounge",
        category: "living",
        floorLevel: 2,
        description:
          "Elevated private family living & screening lounge upstairs beside the double-height stairwell void.",
        highlights: ["Upstairs entertaining family hall", "Custom cinema media console"],
        interiorImageUrl: "/images/warm-living.jpg",
        center: [-3.6, 1.8],
        size: [5.0, 3.8],
        floorTone: "oak",
        furniturePreset: "living",
        cameraPosition: [-8.4, 7.8, 7.2],
        cameraTarget: [-3.6, 3.1, 1.8],
        interiorPosition: [-1.5, 4.15, 2.7],
        interiorTarget: [-4.2, 3.35, 1.4],
      },
      {
        roomKey: "master_spa",
        name: "L2 Twin-Vanity Master Spa",
        category: "bathroom",
        floorLevel: 2,
        description:
          "Flagship honey limestone upstairs spa sanctuary with oval freestanding tub, twin halo mirrors, and glass shower.",
        highlights: ["Twin backlit circular mirrors", "Freestanding soaking tub"],
        interiorImageUrl: "/images/master-bath.jpg",
        center: [0.4, 0.2],
        size: [2.8, 2.6],
        floorTone: "spa_stone",
        furniturePreset: "bath",
        cameraPosition: [2.8, 7.6, 3.8],
        cameraTarget: [0.4, 3.1, 0.2],
        interiorPosition: [-0.6, 4.15, 1.1],
        interiorTarget: [0.6, 3.35, -0.1],
      },
      {
        roomKey: "balcony",
        name: "L2 Upper Pergola Sky Deck",
        category: "balcony",
        floorLevel: 2,
        description:
          "Second-floor landscaped sky terrace with glass railing, architectural seating, and elevated sunset views.",
        highlights: ["Open-air upper floor veranda", "Tempered glass balustrade"],
        interiorImageUrl: "/images/sky-gardens.jpg",
        center: [3.8, 2.2],
        size: [5.4, 3.4],
        floorTone: "deck",
        furniturePreset: "balcony",
        cameraPosition: [8.2, 7.6, 7.2],
        cameraTarget: [3.8, 3.0, 2.2],
        interiorPosition: [1.6, 4.15, 1.4],
        interiorTarget: [4.2, 3.2, 2.6],
      },
    ],
  },
};
