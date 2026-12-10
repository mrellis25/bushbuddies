// The Isle: Evrima playable roster. Checked late November 2026 — update after game patches.
export const DINOSAURS = {
  carnivore: ['Allosaurus', 'Austroraptor', 'Carnotaurus', 'Ceratosaurus', 'Deinosuchus', 'Dilophosaurus',
    'Herrerasaurus', 'Omniraptor', 'Pteranodon', 'Troodon', 'Tyrannosaurus'],
  herbivore: ['Diabloceratops', 'Dryosaurus', 'Hypsilophodon', 'Kentrosaurus', 'Maiasaura',
    'Pachycephalosaurus', 'Stegosaurus', 'Tenontosaurus', 'Triceratops'],
  omnivore: ['Beipiaosaurus', 'Gallimimus'],
};

export const DIET_LABELS = { carnivore: 'Carnivores', herbivore: 'Herbivores', omnivore: 'Omnivores' };
export const ALL_DINOSAURS = Object.values(DINOSAURS).flat().sort();
export const dietOf = (species) =>
  Object.keys(DINOSAURS).find((diet) => DINOSAURS[diet].includes(species));

export const REGIONS = ['South Plains', 'South Plains River', 'West Rail Access', 'West Access', 'Highlands',
  'Highlands Lake', 'Water Access', 'North Lake', 'Northeast Plains', 'East Plains', 'East Swamp',
  'Mud Flats', 'Delta', 'Jungle Sector', 'Central River', 'Sanctuary South', 'Sanctuary West',
  'Sanctuary North', 'Traveling'];

export const ZONE_TYPES = {
  safe: { label: 'Safe Zone / Hangout', color: 'var(--zone-safe)' },
  nesting: { label: 'Nesting Ground', color: 'var(--zone-nesting)' },
  danger: { label: 'Danger / KOS Area', color: 'var(--zone-danger)' },
};
