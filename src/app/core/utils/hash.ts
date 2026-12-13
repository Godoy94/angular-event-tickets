/** Hash FNV-1a de 32 bits: determinístico e suficiente para dados mock. */
export function hashString(value: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Número pseudoaleatório estável em [0, 1) derivado de uma chave. */
export const seededRandom = (key: string) => hashString(key) / 0x100000000;
