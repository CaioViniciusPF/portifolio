// Paletas em teste. Só o laboratório usa este arquivo; a escolhida vai para globals.css.
export interface ThemeColors {
  background: string;
  text: string;
  accent: string;
  wave1: string;
  wave2: string;
}

export interface Palette {
  name: string;
  light: ThemeColors;
  dark: ThemeColors;
}

export const PALETTES: Palette[] = [
  {
    name: "Atual",
    light: {
      background: "#fcfade",
      text: "#452d3d",
      accent: "#d55d63",
      wave1: "#fbeacc",
      wave2: "#eff0cc",
    },
    dark: {
      background: "#12122b",
      text: "#fcfade",
      accent: "#6fb0a4",
      wave1: "#2b2666",
      wave2: "#174054",
    },
  },
  {
    name: "Eclipse",
    light: {
      background: "#f0f1f8",
      text: "#1e1c3f",
      accent: "#c0324e",
      wave1: "#dcdcf3",
      wave2: "#f6dfe0",
    },
    dark: {
      background: "#111129",
      text: "#eeeef8",
      accent: "#ff8577",
      wave1: "#2c2768",
      wave2: "#4a2350",
    },
  },
  {
    name: "Mapa antigo",
    light: {
      background: "#eef4f7",
      text: "#10304f",
      accent: "#96600a",
      wave1: "#d5e6ef",
      wave2: "#f1e9d2",
    },
    dark: {
      background: "#0a2440",
      text: "#eaf1f5",
      accent: "#f0bf55",
      wave1: "#124468",
      wave2: "#1d3a6b",
    },
  },
  {
    name: "Aurora",
    light: {
      background: "#eff6f3",
      text: "#14332f",
      accent: "#0a7862",
      wave1: "#d0ebe2",
      wave2: "#dfe3f6",
    },
    dark: {
      background: "#081a20",
      text: "#e6f3ee",
      accent: "#5fdcae",
      wave1: "#0d4a48",
      wave2: "#2a2c62",
    },
  },
  {
    name: "Nebulosa",
    light: {
      background: "#f9f0f5",
      text: "#37143a",
      accent: "#ad2375",
      wave1: "#f2d8e8",
      wave2: "#e0dbf6",
    },
    dark: {
      background: "#1a0e25",
      text: "#f7eaf3",
      accent: "#ff80bb",
      wave1: "#4a1b53",
      wave2: "#272a66",
    },
  },
  {
    name: "Lua",
    light: {
      background: "#f2f3f5",
      text: "#16171c",
      accent: "#3a45d6",
      wave1: "#e1e3ea",
      wave2: "#e9e6f0",
    },
    dark: {
      background: "#0e0f14",
      text: "#eff0f4",
      accent: "#98a3ff",
      wave1: "#24262f",
      wave2: "#1c2338",
    },
  },
];

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function mix(a: string, b: string, amount: number) {
  const from = channels(a);
  const to = channels(b);
  return `#${from
    .map((value, i) =>
      Math.round(value + (to[i] - value) * amount)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// Caminha até a cor alvo só o necessário para o contraste passar.
function readable(color: string, background: string, toward: string, minimum = 4.5) {
  for (let amount = 0; amount < 1; amount += 0.04) {
    const candidate = mix(color, toward, amount);
    if (contrast(candidate, background) >= minimum) return candidate;
  }
  return toward;
}

function chroma(hex: string) {
  const values = channels(hex);
  return Math.max(...values) - Math.min(...values);
}

// Aceita link do Coolors ou do Realtime Colors, ou qualquer texto com códigos hex.
export function parsePalette(text: string): Palette | null {
  const found = text.match(/(?<![0-9a-f])[0-9a-f]{6}(?![0-9a-f])/gi) ?? [];
  const colors = [...new Set(found.map((hex) => `#${hex.toLowerCase()}`))];
  if (colors.length < 3) return null;

  const sorted = [...colors].sort((a, b) => luminance(b) - luminance(a));
  const lightest = sorted[0];
  const darkest = sorted[sorted.length - 1];
  const vivid = sorted.slice(1, -1).sort((a, b) => chroma(b) - chroma(a));
  const paper = luminance(lightest) > 0.8 ? lightest : mix(lightest, "#ffffff", 0.75);
  const night = luminance(darkest) < 0.02 ? darkest : mix(darkest, "#000000", 0.55);
  const second = vivid[1] ?? vivid[0];
  const third = vivid[2] ?? vivid[0];

  return {
    name: "Sua paleta",
    light: {
      background: paper,
      text: readable(darkest, paper, "#000000", 9),
      accent: readable(vivid[0], paper, "#000000"),
      wave1: mix(paper, second, 0.2),
      wave2: mix(paper, third, 0.2),
    },
    dark: {
      background: night,
      text: readable(paper, night, "#ffffff", 9),
      accent: readable(vivid[0], night, "#ffffff"),
      wave1: mix(night, second, 0.32),
      wave2: mix(night, third, 0.32),
    },
  };
}

function tokens({ background, text, accent, wave1, wave2 }: ThemeColors) {
  return [
    `--color-background: ${background};`,
    `--color-text: ${text};`,
    `--color-accent: ${accent};`,
    `--color-wave-1: ${wave1};`,
    `--color-wave-2: ${wave2};`,
    `--color-text-muted: ${mix(background, text, 0.72)};`,
    `--color-surface: ${mix(background, text, 0.08)};`,
    `--color-border: ${mix(background, text, 0.24)};`,
  ].join("\n  ");
}

export const toCss = ({ light, dark }: Palette) =>
  `html:root {\n  ${tokens(light)}\n}\n\nhtml:root.dark {\n  ${tokens(dark)}\n}\n`;
