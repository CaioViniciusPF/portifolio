// Cada forma devolve, por ponto, posição de -1 a 1, papel no shader (w) e cor.
// Cor: rgb com w 0, ou tinta do tema (w 1) e accent (w 2).
type Color = [number, number, number, number];
type PointSpec = [number, number, number, number, Color];
type Shape = (u: number, i: number) => PointSpec;

export interface ShapeData {
  positions: Float32Array;
  colors: Float32Array;
}

export type ShapeName =
  | "constellation"
  | "mascot"
  | "screen"
  | "dashboard"
  | "planet"
  | "galaxy"
  | "envelope";

const ROLE = { orbit: 0, body: 1, curve: 2, planet: 3, signal: 4, fixed: 5, galaxy: 6, letter: 7, letterOrbit: 8 };
const INK: Color = [0, 0, 0, 1];
const ACCENT: Color = [0, 0, 0, 2];

const random = Math.random;
const spread = (amount: number) => (random() - 0.5) * amount;

function build(count: number, shape: Shape): ShapeData {
  const positions = new Float32Array(count * 4);
  const colors = new Float32Array(count * 4);
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  order.forEach((slot, i) => {
    const [x, y, z, role, color] = shape(i / count, i);
    positions.set([x, y, z, role], slot * 4);
    colors.set(color, slot * 4);
  });
  return { positions, colors };
}

function orbit(from: number, to: number, color: Color, role = ROLE.orbit): PointSpec {
  const t = random() * Math.PI * 2;
  const r = from + (to - from) * random();
  return [Math.cos(t) * r, spread(0.012), Math.sin(t) * r, role, color];
}

function segment(a: number[], b: number[], t: number, jitter: number) {
  return [
    a[0] + (b[0] - a[0]) * t + spread(jitter),
    a[1] + (b[1] - a[1]) * t + spread(jitter),
  ];
}

// Lê uma imagem e devolve pontos bem distribuídos nos pixels que interessam.
function samplePixels(
  image: HTMLImageElement,
  width: number,
  height: number,
  amount: number,
  keep: (data: Uint8ClampedArray, i: number) => boolean
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  let area = 0;
  for (let i = 0; i < data.length; i += 4) if (keep(data, i)) area++;
  const step = Math.max(1, Math.sqrt(area / amount));
  const points: { x: number; y: number; rgb: [number, number, number] }[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const px = Math.min(width - 1, Math.max(0, Math.floor(x + spread(step * 0.7))));
      const py = Math.min(height - 1, Math.max(0, Math.floor(y + spread(step * 0.7))));
      const i = (py * width + px) * 4;
      if (!keep(data, i)) continue;
      points.push({
        x: (px / width) * 2 - 1,
        y: (py / height) * 2 - 1,
        rgb: [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255],
      });
    }
  }
  return points;
}

function mascot(count: number, image: HTMLImageElement): ShapeData {
  const body = samplePixels(image, 480, 480, count, (d, i) => d[i + 3] > 200);
  return build(count, (_, i) => {
    const p = body[i % body.length];
    return [p.x * 0.78, p.y * 0.78, 0, ROLE.body, [...p.rgb, 0]];
  });
}

function screen(count: number, image: HTMLImageElement): ShapeData {
  const ratio = image.naturalHeight / image.naturalWidth;
  const content = samplePixels(
    image,
    1100,
    Math.round(1100 * ratio),
    count * 0.62,
    (d, i) => d[i] + d[i + 1] + d[i + 2] < 640
  );
  const half = 0.96 * ratio;
  const drop = 0.14;
  return build(count, (u, i) => {
    if (u < 0.62) {
      const p = content[i % content.length];
      const dark = p.rgb[0] + p.rgb[1] + p.rgb[2] < 1;
      return [p.x * 0.96, p.y * half + drop, 0, ROLE.body, dark ? INK : [...p.rgb, 0]];
    }
    if (u < 0.76) {
      const side = random() * 4;
      const f = random() * 2 - 1;
      const x = side < 2 ? f * 0.96 : side < 3 ? -0.96 : 0.96;
      const y = side < 1 ? -half : side < 2 ? half : f * half;
      return [x, y + drop, 0, ROLE.body, INK];
    }
    const ring = [0.17, 0.3, 0.43, 0.56][Math.floor(random() * 4)] + spread(0.02);
    const angle = -Math.PI / 2 + spread(1.9);
    return [Math.cos(angle) * ring, -0.42 + Math.sin(angle) * ring, 0, ROLE.signal, ACCENT];
  });
}

const BARS = [0.16, 0.24, 0.2, 0.3, 0.26, 0.36, 0.22, 0.32, 0.4];

function dashboard(count: number): ShapeData {
  const fixed = (x: number, y: number, color: Color): PointSpec => [x, y, 0, ROLE.fixed, color];
  return build(count, (u) => {
    const f = random();
    const g = f * 2 - 1;
    const j = spread(0.012);
    if (u < 0.2) {
      const side = random() * 3.3;
      if (side < 2) return fixed(g * 0.96, (side < 1 ? -0.66 : 0.66) + j, INK);
      if (side < 2.65) return fixed((random() < 0.5 ? -0.96 : 0.96) + j, g * 0.66, INK);
      return fixed(-0.66 + j, g * 0.66, INK);
    }
    if (u < 0.28) {
      const n = Math.floor(random() * 5);
      return fixed(-0.88 + f * (n === 1 ? 0.16 : 0.12), -0.46 + n * 0.16 + spread(0.03), n === 1 ? ACCENT : INK);
    }
    if (u < 0.56) return [-0.56 + f * 1.4, -0.06 + j * 1.5, 0.1, ROLE.curve, ACCENT];
    if (u < 0.7) return [-0.56 + f * 1.4, 0.02 + j, 0.55, ROLE.curve, INK];
    if (u < 0.85) {
      const n = Math.floor(random() * BARS.length);
      return fixed(-0.54 + n * 0.095 + f * 0.055, 0.56 - random() * BARS[n] * 0.75, n === 8 ? ACCENT : INK);
    }
    const on = random() < 0.7;
    const angle = Math.PI * (on ? 1 + random() * 0.68 : 1.68 + random() * 0.32);
    const radius = 0.2 + random() * (on ? 0.05 : 0.012);
    return fixed(0.62 + Math.cos(angle) * radius, 0.5 + Math.sin(angle) * radius, on ? ACCENT : INK);
  });
}

function planet(count: number): ShapeData {
  const surface = count * 0.62;
  return build(count, (u, i) => {
    if (u < 0.62) {
      const y = 1 - (2 * (i + 0.5)) / surface;
      const q = Math.sqrt(1 - y * y);
      const t = i * 2.39996;
      return [Math.cos(t) * q * 0.56, y * 0.56, Math.sin(t) * q * 0.56, ROLE.planet, random() < 0.22 ? ACCENT : INK];
    }
    return random() < 0.55 ? orbit(0.72, 0.86, ACCENT) : orbit(0.9, 1.06, INK);
  });
}

// Quatro grupos de estrelas ligadas, um para cada grupo de habilidades.
const CLUSTERS = [
  [[-0.86, -0.62], [-0.62, -0.84], [-0.36, -0.66], [-0.5, -0.4], [-0.2, -0.3], [-0.72, -0.2], [-0.9, -0.36]],
  [[0.1, -0.86], [0.38, -0.7], [0.72, -0.82], [0.9, -0.5], [0.62, -0.36], [0.3, -0.42], [0.5, -0.08], [0.88, -0.1]],
  [[-0.78, 0.22], [-0.5, 0.42], [-0.7, 0.72]],
  [[-0.1, 0.3], [0.14, 0.52], [-0.12, 0.82], [0.44, 0.78], [0.62, 0.42], [0.88, 0.64]],
];

function constellation(count: number): ShapeData {
  const links: { a: number[]; b: number[] }[] = [];
  const stars: number[][] = [];
  CLUSTERS.forEach((cluster) =>
    cluster.forEach((star, i) => {
      stars.push(star);
      if (i > 0) links.push({ a: cluster[i - 1], b: star });
    })
  );
  return build(count, (u) => {
    if (u < 0.26) {
      const { a, b } = links[Math.floor(random() * links.length)];
      const [x, y] = segment(a, b, 0.12 + random() * 0.76, 0.003);
      return [x, y, 0, ROLE.fixed, INK];
    }
    if (u < 0.52) {
      const n = Math.floor(random() * stars.length);
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * (n % 3 === 0 ? 0.034 : 0.017);
      return [stars[n][0] + Math.cos(angle) * radius, stars[n][1] + Math.sin(angle) * radius, 0, ROLE.fixed, ACCENT];
    }
    // Poeira que se concentra em volta das estrelas e some nas bordas.
    const near = stars[Math.floor(random() * stars.length)];
    const angle = random() * Math.PI * 2;
    const distance = Math.pow(random(), 1.6) * 0.42;
    return [near[0] + Math.cos(angle) * distance, near[1] + Math.sin(angle) * distance, 0.6, ROLE.fixed, random() < 0.2 ? ACCENT : INK];
  });
}

function galaxy(count: number): ShapeData {
  return build(count, (u) => {
    if (u < 0.2) {
      const radius = Math.pow(random(), 1.8) * 0.3;
      const angle = random() * Math.PI * 2;
      return [Math.cos(angle) * radius, spread(0.14) * (1 - radius * 3), Math.sin(angle) * radius, ROLE.galaxy, ACCENT];
    }
    const radius = 0.1 + Math.pow(random(), 0.75) * 0.95;
    const arm = Math.floor(random() * 2) * Math.PI;
    const scatter = (random() + random() + random() - 1.5) * (0.35 + radius * 0.35);
    const angle = arm + radius * 4.4 + scatter;
    return [Math.cos(angle) * radius, spread(0.03), Math.sin(angle) * radius, ROLE.galaxy, random() < 0.25 ? ACCENT : INK];
  });
}

const ENVELOPE = {
  outline: [
    [[-0.66, -0.42], [0.66, -0.42]],
    [[0.66, -0.42], [0.66, 0.42]],
    [[0.66, 0.42], [-0.66, 0.42]],
    [[-0.66, 0.42], [-0.66, -0.42]],
    [[-0.66, 0.42], [-0.14, 0.02]],
    [[0.66, 0.42], [0.14, 0.02]],
  ],
  flap: [
    [[-0.66, -0.42], [0, 0.12]],
    [[0, 0.12], [0.66, -0.42]],
  ],
};

function envelope(count: number): ShapeData {
  return build(count, (u) => {
    if (u > 0.72) return orbit(0.86, 1.02, u < 0.88 ? ACCENT : INK, ROLE.letterOrbit);
    const lines = u < 0.46 ? ENVELOPE.outline : ENVELOPE.flap;
    const [a, b] = lines[Math.floor(random() * lines.length)];
    const [x, y] = segment(a, b, random(), 0.022);
    return [x, y, 0, ROLE.letter, u < 0.46 ? INK : ACCENT];
  });
}

export function createShape(
  name: ShapeName,
  count: number,
  image?: HTMLImageElement
): ShapeData {
  if (name === "mascot" && image) return mascot(count, image);
  if (name === "screen" && image) return screen(count, image);
  if (name === "dashboard") return dashboard(count);
  if (name === "constellation") return constellation(count);
  if (name === "galaxy") return galaxy(count);
  if (name === "envelope") return envelope(count);
  return planet(count);
}
