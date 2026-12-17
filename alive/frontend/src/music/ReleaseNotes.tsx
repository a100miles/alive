import { useLayoutEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight, Pause, Play } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Release, Track } from '../types'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { formatTime, useAudio } from './AudioProvider'
import { useT } from '../i18n'
import { Disc } from './Disc'
import { CoverArt } from './CoverArt'
import { PlayerControls } from './PlayerControls'
import { ReleaseInfo, ReleaseTitle } from './ReleaseInfo'
import { numberLabel } from './ReleaseIndex'
import './release-notes.css'

gsap.registerPlugin(ScrollTrigger)

type NotesProps = {
  item: Release
  tracks: Track[]
  next?: Release
  onNext: () => void
  onReturn: () => void
  expanded: boolean
}

export function ReleaseNotes({ item, tracks, next, onNext, onReturn, expanded }: NotesProps) {
  const notes = useRef<HTMLElement>(null)
  const audio = useAudio()
  const t = useT()
  const reduced = useReducedMotion()
  // Browsing changes the same nodes below the fold. Only restart the sheet
  // timeline when opening a detail page or moving between detail pages.
  const pageId = expanded ? item.id : null

  useLayoutEffect(() => {
    const root = notes.current
    if (!root || reduced) return
    const context = gsap.context(() => {
      const entrance = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: expanded ? undefined : { trigger: root, start: 'top 75%', once: true },
      })
      entrance.from('.notes-title', { clipPath: 'inset(100% 0 0)', y: 14, duration: .55 })
        .from('.release-data > div', { clipPath: 'inset(0 100% 0 0)', duration: .55, stagger: .07 }, .09)
        .from('.release-listening', { clipPath: 'inset(0 0 100%)', duration: .52 }, .28)
      const photo = root.querySelector('.notes-photo')
      if (photo) {
        gsap.fromTo(photo, { '--wave': '12%' }, {
          '--wave': '0%', ease: 'none',
          scrollTrigger: { trigger: photo, start: 'top bottom', end: 'top 12%', scrub: true },
        })
      }
      const preview = root.querySelector('.following-release')
      if (preview) {
        gsap.from(preview.querySelector('.disc-plane'), {
          yPercent: 25, rotation: -22, ease: 'power2.out',
          scrollTrigger: { trigger: preview, start: 'top 90%', end: 'bottom 96%', scrub: .35 },
        })
      }
    }, root)
    return () => context.revert()
  }, [pageId, expanded, reduced])

  const playable = tracks.find(track => track.audioUrl)
  const selected = item.id === audio.release?.id
  const playing = selected && audio.playing

  return <section className="release-details" ref={notes} aria-label={t.music.details}>
    <div className="notes-sheet">
      <button className="notes-return" onClick={onReturn}><ArrowLeft size={17} />{t.music.all}</button>
      <h2 className="notes-title" tabIndex={-1}><ReleaseTitle title={item.title} /></h2>
      <ReleaseInfo item={item} tracks={tracks} />
      {item.description && <p className="release-description">{item.description}</p>}
      <div className="release-listening">
        {playable ? <>
          <button className="release-play" onClick={() => selected ? audio.toggle() : audio.choose(playable.id)}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
            {playing ? t.music.pauseRelease : selected ? t.music.resumeRelease : t.music.listenRelease}
          </button>
          <ol className="release-tracklist">
            {tracks.map((track, i) => {
              const active = audio.track?.id === track.id
              return <li key={track.id} className={active ? 'is-current' : ''}>
                <button disabled={!track.audioUrl} aria-label={t.music.playTrack(active && audio.playing, track.title)}
                  onClick={() => active ? audio.toggle() : audio.choose(track.id)}>
                  <span className="track-order">{numberLabel(i + 1)}</span>
                  <span>{track.title}</span>
                  <span className="track-duration">{track.audioUrl ? formatTime(track.duration) : t.music.notAvailable}</span>
                </button>
              </li>
            })}
          </ol>
        </> : <p className="release-silent">{t.music.noAudio}</p>}
        {audio.track && <div className="release-player">
          <p className="now-playing">{audio.playing ? t.music.playing : t.music.selected}: {audio.track.title}{audio.track.demo ? t.music.demoSuffix : ''}</p>
          <PlayerControls />
          {audio.error && <p className="audio-error" role="alert">{t.player.errors[audio.error]}</p>}
        </div>}
      </div>
    </div>
    {item.coverImage && <div className="notes-photo"><CoverArt className="notes-art" src={item.coverImage} /></div>}
    {next && <button className="following-release" onClick={onNext} aria-label={t.music.openNext(next.title)}>
      <span className="following-label">{t.music.nextRelease} <ArrowUpRight size={18} /></span>
      <span className="following-title"><ReleaseTitle title={next.title} /></span>
      <Disc item={next} eager={false} />
    </button>}
  </section>
}
