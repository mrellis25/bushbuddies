// Drop square portraits into src/assets/species named after the species in lowercase
// (e.g. carnotaurus.webp). Missing ones fall back to initials.
const files = import.meta.glob('../assets/species/*.{webp,png,jpg}', { eager: true, import: 'default' });

export const speciesArt = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop().split('.')[0].toLowerCase(), url]),
);
