/**
 * Single source of truth for branding. Colors are sampled from the Bush Buddies logo.
 * Swap the imports to change the logo, nav emblem or hero backdrop.
 */
import logo from '../assets/logo.webp';
import emblem from '../assets/emblem.webp';
import backdrop from '../assets/backdrop.svg';

export const brand = {
  name: 'Bush Buddies',
  tagline: 'Hunt together. Nest together. Survive Gateway.',
  logo,
  emblem,
  backdrop,
};

export const colors = {
  '--bg-primary': '#070b09',
  '--bg-card': 'rgba(17, 28, 22, 0.72)',
  '--bg-elevated': '#101a15',
  '--border-subtle': 'rgba(222, 184, 112, 0.16)',
  '--accent-primary': '#e3b05a', // logo gold: actions
  '--accent-secondary': '#8cc474', // fern green: live / positive
  '--accent-contrast': '#1a1204',
  '--text-primary': '#f6efdd',
  '--text-muted': '#9dac9f',
  '--danger': '#ea7066',
  '--diet-carnivore': '#e07a55',
  '--diet-herbivore': '#8cc474',
  '--diet-omnivore': '#e3b05a',
  '--zone-safe': '#5fd08a',
  '--zone-nesting': '#e3b05a',
  '--zone-danger': '#ea7066',
};

export function applyTheme(root = document.documentElement) {
  Object.entries(colors).forEach(([name, value]) => root.style.setProperty(name, value));
}
