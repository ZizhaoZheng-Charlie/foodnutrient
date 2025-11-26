/**
 * Color Palette Constants
 * These colors are used throughout the project and are defined in globals.css
 */

export const colors = {
  charcoalBlue: {
    name: "Charcoal Blue",
    hex: "#383f51",
    rgb: [56, 63, 81] as const,
    cmyk: [31, 22, 0, 68] as const,
    hsb: [223, 31, 32] as const,
    hsl: [223, 18, 27] as const,
    lab: [27, 2, -12] as const,
  },
  lavender: {
    name: "Lavender",
    hex: "#dddbf1",
    rgb: [221, 219, 241] as const,
    cmyk: [8, 9, 0, 5] as const,
    hsb: [245, 9, 95] as const,
    hsl: [245, 44, 90] as const,
    lab: [88, 5, -10] as const,
  },
  duskBlue: {
    name: "Dusk Blue",
    hex: "#3c4f76",
    rgb: [60, 79, 118] as const,
    cmyk: [49, 33, 0, 54] as const,
    hsb: [220, 49, 46] as const,
    hsl: [220, 33, 35] as const,
    lab: [34, 4, -25] as const,
  },
  paleOak: {
    name: "Pale Oak",
    hex: "#d1beb0",
    rgb: [209, 190, 176] as const,
    cmyk: [0, 9, 16, 18] as const,
    hsb: [25, 16, 82] as const,
    hsl: [25, 26, 75] as const,
    lab: [78, 4, 9] as const,
  },
  lilacAsh: {
    name: "Lilac Ash",
    hex: "#ab9f9d",
    rgb: [171, 159, 157] as const,
    cmyk: [0, 7, 8, 33] as const,
    hsb: [9, 8, 67] as const,
    hsl: [9, 8, 64] as const,
    lab: [66, 4, 3] as const,
  },
} as const;

/**
 * Semantic color mappings for easy reference
 */
export const semanticColors = {
  primary: colors.duskBlue.hex,
  secondary: colors.paleOak.hex,
  background: {
    light: colors.lavender.hex,
    dark: colors.charcoalBlue.hex,
  },
  foreground: {
    light: colors.charcoalBlue.hex,
    dark: colors.lavender.hex,
  },
  muted: colors.lilacAsh.hex,
} as const;
