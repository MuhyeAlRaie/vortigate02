// ─────────────────────────────────────────────────────────────
//  VORTIGATE brand film — single place to edit text, colours,
//  logo and timing. See README.md for details.
// ─────────────────────────────────────────────────────────────
import timeline from './timeline.json';

export const FPS = timeline.fps;
export const WIDTH = timeline.width;
export const HEIGHT = timeline.height;

// Scene timing (frames). Edit durations in src/timeline.json.
let cursor = 0;
export const SCENES = timeline.scenes.map((s) => {
  const out = {...s, from: cursor};
  cursor += s.duration;
  return out;
});
export const TOTAL_FRAMES = cursor;
export const sceneById = (id) => SCENES.find((s) => s.id === id);

export const BRAND = {
  name: 'VORTIGATE',
  sloganLine1: 'BEYOND REALITY.',
  sloganLine2: 'INTO POSSIBILITY.',
  services: ['Immersive Technology', 'Digital Innovation'],
  website: 'vortigate.com',

  // Official logo: transparent PNG of the original artwork (public/assets).
  logo: 'assets/vortigate-logo.png',
  // Geometry of the logo file, as fractions of the image (1024 x 1024):
  // the symbol occupies rows 0 … wordmarkStart, the wordmark rows below it.
  logoAspect: 1, // width / height of the logo file
  wordmarkStart: 0.842, // row where the wordmark begins
  emblem: {cx: 0.4873, cy: 0.5073, diameter: 0.627},
  contentTop: 0.193, // first row containing artwork
  contentBottom: 0.945, // last row containing artwork
  // The original wordmark is dark navy (made for light backgrounds).
  // On the film's dark backgrounds it is shown reversed (white) with
  // identical letterforms. Set to 'original' to keep the navy colour.
  wordmarkOnDark: 'white',
};

export const COLORS = {
  black: '#020108',
  bg: '#05030F',
  deep: '#120838',
  violet: '#4A16E0',
  purple: '#6A2CFF',
  blue: '#1E7BFF',
  turquoise: '#14D8D0',
  emerald: '#19E68C',
  white: '#FFFFFF',
};

// Gradient order taken from the symbol: emerald → turquoise → blue → violet
export const BRAND_GRADIENT = [COLORS.emerald, COLORS.turquoise, COLORS.blue, COLORS.violet];

export const FONT_FAMILY = "'Montserrat', 'Helvetica Neue', Arial, sans-serif";
