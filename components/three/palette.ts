// The cloth colours, shared by the 3D materials and mirrored in globals.css.
export const C = {
  cobalt: '#1b44d8',
  cobaltDeep: '#12268f',
  red: '#d32c27',
  gold: '#f7b51b',
  leaf: '#0b7a41',
  white: '#ffffff',
  cream: '#ffeec4',
  ink: '#0e1446',
} as const;

export type BandColor = 'cobalt' | 'red' | 'gold' | 'leaf';
