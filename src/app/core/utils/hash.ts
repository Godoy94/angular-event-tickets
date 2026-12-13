/** Hash FNV-1a de 32 bits com avalanche: determinístico e suficiente para dados mock. */
export function hashString(value: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Finalizador do MurmurHash3 (avalanche) para espalhar chaves parecidas.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Número pseudoaleatório estável em [0, 1) derivado de uma chave. */
export const seededRandom = (key: string) => hashString(key) / 0x100000000;
