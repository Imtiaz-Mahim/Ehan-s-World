export interface ColorEntry {
  name: string;
  hex: string;
}

export const PRESET_COLORS: ColorEntry[] = [
  // Reds & Roses
  { name: "Crimson Velvet", hex: "#DC143C" },
  { name: "Ruby Bloom", hex: "#F43F5E" },
  { name: "Scarlet", hex: "#FF2400" },
  { name: "Burgundy Wine", hex: "#800020" },
  { name: "Rose Velvet", hex: "#E2136E" },
  { name: "Sunset Coral", hex: "#FF6F61" },
  { name: "Cherry Blossom", hex: "#FFB7C5" },
  { name: "Dusty Rose", hex: "#D8A1A3" },
  { name: "Magenta Mist", hex: "#FF00FF" },
  { name: "Hot Pink", hex: "#FF69B4" },
  { name: "Sweet Bloom", hex: "#EC4899" },

  // Pinks & Peaches
  { name: "Blush Pink", hex: "#FFB6C1" },
  { name: "Cotton Candy", hex: "#FFBCD9" },
  { name: "Warm Peach", hex: "#FFE5B4" },
  { name: "Golden Peach", hex: "#FFDAB9" },
  { name: "Salmon Rose", hex: "#FF91A4" },

  // Purples & Orchids
  { name: "Lavender", hex: "#E6E6FA" },
  { name: "Amethyst Glow", hex: "#8C3494" },
  { name: "Plum Noir", hex: "#4B0082" },
  { name: "Deep Violet", hex: "#8A2BE2" },
  { name: "Orchid Kiss", hex: "#DA70D6" },
  { name: "Lilac Dusk", hex: "#C8A2C8" },

  // Blues & Cobalts
  { name: "Midnight Navy", hex: "#000080" },
  { name: "Sky Blue", hex: "#87CEEB" },
  { name: "Steel Blue", hex: "#4682B4" },
  { name: "Royal Blue", hex: "#4169E1" },
  { name: "Deep Cobalt", hex: "#0047AB" },
  { name: "Teal Breeze", hex: "#008080" },
  { name: "Turquoise Luxe", hex: "#40E0D0" },
  { name: "Ocean Blue", hex: "#1E90FF" },
  { name: "Baby Blue", hex: "#89CFF0" },
  { name: "Periwinkle", hex: "#CCCCFF" },

  // Greens & Emeralds
  { name: "Emerald Green", hex: "#50C878" },
  { name: "Forest Green", hex: "#228B22" },
  { name: "Sage Green", hex: "#8FBC8F" },
  { name: "Olive Drab", hex: "#6B8E23" },
  { name: "Mint Frost", hex: "#AAF0D1" },
  { name: "Lime Glow", hex: "#32CD32" },
  { name: "Jade Aura", hex: "#00A86B" },

  // Gold, Yellows & Oranges
  { name: "Mustard Gold", hex: "#FFDB58" },
  { name: "Lemon Glow", hex: "#FFFF00" },
  { name: "Amber Ochre", hex: "#FFBF00" },
  { name: "Tangerine", hex: "#FF8C00" },
  { name: "Marigold", hex: "#EAA221" },
  { name: "Honey Glaze", hex: "#E9AC61" },
  { name: "Bright Orange", hex: "#FF5722" },

  // Browns & Earthy
  { name: "Mocha", hex: "#493D26" },
  { name: "Chocolate Brown", hex: "#7B3F00" },
  { name: "Caramel Cream", hex: "#C68E17" },
  { name: "Beige Whisper", hex: "#F5F5DC" },
  { name: "Terracotta", hex: "#E2725B" },
  { name: "Taupe Slate", hex: "#483C32" },
  { name: "Tan Sand", hex: "#D2B48C" },

  // Whites, Grays & Blacks
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Ivory Silk", hex: "#FFFFF0" },
  { name: "Pearl Glow", hex: "#F0EAD6" },
  { name: "Silk Translucent", hex: "#FFFDD0" },
  { name: "Silver Chrome", hex: "#C0C0C0" },
  { name: "Platinum Grey", hex: "#E5E4E2" },
  { name: "Slate Shadow", hex: "#708090" },
  { name: "Charcoal Dark", hex: "#2F4F4F" },
  { name: "Midnight Obsidian", hex: "#1A1A1A" },
  { name: "Pure Onyx", hex: "#000000" }
];

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.trim().replace(/^#/, "");
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return { r, g, b };
  } else if (cleaned.length === 6) {
    const r = parseInt(cleaned.substring(0, 2), 16);
    const g = parseInt(cleaned.substring(2, 4), 16);
    const b = parseInt(cleaned.substring(4, 6), 16);
    return { r, g, b };
  }
  return { r: 128, g: 128, b: 128 };
}

export function getNearestColorName(hex: string): string {
  const target = hexToRgb(hex);
  let minDistance = Infinity;
  let nearestColor = "Custom Color";

  for (const entry of PRESET_COLORS) {
    const entryRgb = hexToRgb(entry.hex);
    // Standard 3D Euclidean Color Distance
    const distance = Math.sqrt(
      Math.pow(target.r - entryRgb.r, 2) +
      Math.pow(target.g - entryRgb.g, 2) +
      Math.pow(target.b - entryRgb.b, 2)
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearestColor = entry.name;
    }
  }

  return nearestColor;
}
