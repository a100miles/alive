import type { Release, Track } from '../types'
import { formatTime } from './AudioProvider'
import { useT } from '../i18n'

export function releaseTracks(release: Release, tracks: Track[]) {
  return release.trackIds
    .map(id => tracks.find(track => track.id === id && track.releaseId === release.id))
    .filter((track): track is Track => Boolean(track))
}

export function ReleaseTitle({ title }: { title: string }) {
  // Discretionary line breaks keep the original filename and word boundaries.
  if (title === 'dontwannabelikethis') return <>dontwanna<wbr />belikethis</>
  if (title === 'somebodynotanybody') return <>somebody<wbr />notanybody</>
  return title
}

export function ReleaseInfo({ item, tracks }: { item: Release; tracks: Track[] }) {
  const available = tracks.some(track => track.audioUrl)
  const t = useT()
  const duration = formatTime(tracks.reduce((sum, track) => sum + track.duration, 0))
  return <>
    <dl className="release-data">
      <div><dt>{t.music.artist}</dt><dd>{item.artist}</dd></div>
      <div><dt>{t.music.edition}</dt><dd>{item.year} / {item.type}</dd></div>
      <div><dt>{t.music.duration}</dt><dd>{available ? duration : t.music.inProgress}</dd></div>
    </dl>
    {(item.demo || tracks.some(track => track.demo)) && <span className="release-demo">{t.music.demo}</span>}
  </>
}
