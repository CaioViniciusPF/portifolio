import type { ConstellationLabel, Locale } from "@/types";

const CONSTELLATIONS: { pt: string; en: string; ra: number; dec: number }[] = [
  { pt: "Órion", en: "Orion", ra: 84, dec: -9 },
  { pt: "Cruzeiro do Sul", en: "Southern Cross", ra: 187, dec: -66 },
  { pt: "Escorpião", en: "Scorpius", ra: 250, dec: -33 },
  { pt: "Touro", en: "Taurus", ra: 62, dec: 17 },
  { pt: "Cão Maior", en: "Canis Major", ra: 106, dec: -27 },
  { pt: "Leão", en: "Leo", ra: 160, dec: 13 },
  { pt: "Virgem", en: "Virgo", ra: 200, dec: -6 },
  { pt: "Sagitário", en: "Sagittarius", ra: 287, dec: -31 },
  { pt: "Pégaso", en: "Pegasus", ra: 345, dec: 20 },
  { pt: "Gêmeos", en: "Gemini", ra: 109, dec: 24 },
  { pt: "Erídano", en: "Eridanus", ra: 50, dec: -22 },
  { pt: "Baleia", en: "Cetus", ra: 20, dec: -10 },
  { pt: "Andrômeda", en: "Andromeda", ra: 14, dec: 37 },
  { pt: "Cisne", en: "Cygnus", ra: 306, dec: 46 },
  { pt: "Águia", en: "Aquila", ra: 297, dec: 2 },
  { pt: "Centauro", en: "Centaurus", ra: 206, dec: -45 },
  { pt: "Ursa Maior", en: "Ursa Major", ra: 165, dec: 56 },
  { pt: "Carina", en: "Carina", ra: 128, dec: -60 },
];

export function constellationLabels(locale: Locale): ConstellationLabel[] {
  return CONSTELLATIONS.map(({ ra, dec, ...names }) => ({
    name: names[locale],
    ra,
    dec,
  }));
}
