import '@fontsource/arvo/latin-400.css'
import '@fontsource/indie-flower/latin-400.css'
import slabCyrillic from '@fontsource/roboto-slab/files/roboto-slab-cyrillic-400-normal.woff2'
import handCyrillic from '@fontsource/pangolin/files/pangolin-cyrillic-400-normal.woff2'

// Arvo and Indie Flower have no Cyrillic. Their families are extended with
// matching Cyrillic faces (Roboto Slab, a geometric slab like Arvo; Pangolin, a
// casual marker like Indie Flower), so every existing font-family rule renders
// Russian without changes. unicode-range keeps the files unloaded until a
// Cyrillic character is actually on screen.
const cyrillic = 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116'

for (const [family, url] of [['Arvo', slabCyrillic], ['Indie Flower', handCyrillic]] as const) {
  document.fonts.add(new FontFace(family, `url(${url}) format('woff2')`, { weight: '400', style: 'normal', display: 'swap', unicodeRange: cyrillic }))
}
