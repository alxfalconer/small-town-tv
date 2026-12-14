// Typeface candidates for ?font=1–6 and /specimen.html. The site default is --font in style.css.
import '@fontsource/instrument-sans/500.css';
import '@fontsource/hanken-grotesk/500.css';
import '@fontsource/archivo-narrow/500.css';
import '@fontsource/sofia-sans-condensed/500.css';
import '@fontsource/dotgothic16/400.css';
import '@fontsource/handjet/500.css';

export const FONTS = [
  { family: 'Instrument Sans', dir: 'Refined grotesk', take: 'Warm and neutral, the voice of a museum wall label.' },
  { family: 'Hanken Grotesk', dir: 'Refined grotesk', take: 'Cooler and more Swiss, nearly invisible at small sizes.' },
  { family: 'Archivo Narrow', dir: 'Broadcast grotesk', take: 'A news grotesque, narrow and clean, still sounds like a station.' },
  { family: 'Sofia Sans Condensed', dir: 'Broadcast grotesk', take: 'A lower-third face, compact and slightly rounder.' },
  { family: 'DotGothic16', dir: 'Bitmap-derived', take: 'A smoothed pixel grid; the CG trace is there if you look.' },
  { family: 'Handjet', dir: 'Bitmap-derived', take: 'Built from modular strokes, like a raster rebuilt by hand.' },
];
