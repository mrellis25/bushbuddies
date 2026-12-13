// Palette taken from the Bush Buddies raptor patch logo. Owners can override the accent live from the console.
export default {
  name: 'Bush Buddies',
  tagline: 'The Isle: Evrima community',
  logo: '/logo.webp', // files live in /public (logo.png is the fallback)
  background: '/brand/night.webp', // moonlit jungle, last frame of /brand/intro.mp4
  introVideo: '/brand/intro.mp4',
  colors: {
    accent: '#2f5bff',      // royal blue from the patch border
    accentInk: '#ffffff',
    highlight: '#2bc4ec',   // cyan leaves
    bg: '#04060f',          // patch black
    panel: '#0a1024',
    line: '#1a2a63',
    text: '#eef3ff',
    muted: '#8d9bc4',
    bone: '#f3dfae',        // embroidered lettering and bones
    amber: '#f2a21b',       // orange banner stitching
  },
  // Dinosaur heads on the patch double as the diet colours
  diet: { Carnivore: '#e0262b', Herbivore: '#7cc22a', Omnivore: '#f2c230', purple: '#8a52d6' },
}
