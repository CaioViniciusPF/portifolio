export type Vec3 = [number, number, number];

const RAD = Math.PI / 180;
const FORTALEZA = { lat: -3.7319 * RAD, lon: -38.5267 };

export function toUnit(ra: number, dec: number): Vec3 {
  return [
    Math.cos(dec * RAD) * Math.cos(ra * RAD),
    Math.cos(dec * RAD) * Math.sin(ra * RAD),
    Math.sin(dec * RAD),
  ];
}

// Matriz (por colunas) que leva coordenadas equatoriais para leste, norte e zênite de Fortaleza.
export function skyMatrix(ms: number): number[] {
  const julian = ms / 864e5 + 2440587.5;
  const sidereal =
    ((280.46061837 + 360.98564736629 * (julian - 2451545) + FORTALEZA.lon) %
      360) *
    RAD;
  const c = Math.cos(sidereal);
  const s = Math.sin(sidereal);
  const cf = Math.cos(FORTALEZA.lat);
  const sf = Math.sin(FORTALEZA.lat);
  return [-s, -sf * c, cf * c, c, -sf * s, cf * s, 0, cf, sf];
}

// Projeção estereográfica: horizonte no raio 1, leste à esquerda, como numa carta celeste.
export function project(m: number[], v: Vec3): Vec3 {
  const east = m[0] * v[0] + m[3] * v[1] + m[6] * v[2];
  const north = m[1] * v[0] + m[4] * v[1] + m[7] * v[2];
  const up = m[2] * v[0] + m[5] * v[1] + m[8] * v[2];
  return [-east / (1 + up), -north / (1 + up), up];
}

export function decode(base64: string): ArrayBuffer {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer;
}
