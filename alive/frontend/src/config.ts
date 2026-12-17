export const site = {
  name: 'a.l.i.v.e',
  homeVideos: ['IMG_3507.MOV', 'IMG_3508.MOV', 'IMG_3509.MOV', 'IMG_3510.MOV', 'IMG_3511.MOV'].map(name => `/media/videos/${name}`),
  logo: '/logo.png',
  statement: 'actual life,',
  // Introduction and about copy live in strings.ts, per language.
  contacts: [
    { label: 'Email', url: 'mailto:tamerlanesimov@gmail.com' },
    { label: 'Instagram', url: 'https://www.instagram.com/a100milesahead/' },
    { label: 'Spotify', url: 'https://open.spotify.com/artist/5OiaGXf1bPebvQLx3N2A04?si=1557U07OQN2vi5Kkv-Eadg' },
    { label: 'GitHub', url: 'https://github.com/a100miles' },
  ],
}
