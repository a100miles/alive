import { useCallback, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowDown, Pause, Play } from 'lucide-react'
import type { Release, Track } from '../types'
import { useAudio } from './AudioProvider'
import { useT } from '../i18n'
import { useViewport } from '../hooks/useViewport'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useDocumentClass } from '../hooks/useDocumentClass'
import { useKineticSelection } from '../motion/useKineticSelection'
import { discLayout, discPose } from '../motion/referenceMotion'
import { Disc, useDiscTilt } from './Disc'
import { ReleaseInfo, ReleaseTitle, releaseTracks } from './ReleaseInfo'
import { numberLabel, ReleaseIndex } from './ReleaseIndex'
import { ReleaseNotes } from './ReleaseNotes'
import { useReleasePage } from './useReleasePage'
import '@fontsource/bodoni-moda/latin-400.css'
import './music.css'
import './archive.css'

export function MusicArchive({ releases, tracks }: { releases: Release[]; tracks: Track[] }) {
  const items = useMemo(() => releases.filter(item => item.published), [releases])
  const audio = useAudio()
  const t = useT()
  const location = useLocation()
  const homeRelease = location.state?.homeRelease ?? audio.release?.id
  const { width, height } = useViewport()
  const reduced = useReducedMotion()
  const discs = useRef<(HTMLButtonElement | null)[]>([])
  const sceneHeight = Math.max(560, height)
  const { size, center, portrait } = discLayout(width, sceneHeight)
  const render = useCallback((position: number, velocity: number) => {
    discs.current.forEach((disc, i) => {
      if (!disc) return
      const offset = i - position
      if (offset > 2 || offset < -4) {
        disc.style.visibility = 'hidden'
        return
      }
      const pose = discPose(offset, width, sceneHeight, velocity)
      disc.style.visibility = ''
      disc.style.zIndex = String(pose.zIndex)
      disc.style.opacity = String(pose.opacity)
      disc.style.pointerEvents = pose.opacity === 0 ? 'none' : ''
      disc.style.transform = `perspective(${size * 2}px) translate3d(${pose.x}px,${pose.y}px,0) rotate(${pose.rotationZ}deg) rotateY(${pose.rotationY}deg) rotateX(${pose.rotationX}deg) scale(${pose.scale})`
    })
  }, [width, sceneHeight, size])
  const { surface, index, bind, move, goTo } = useKineticSelection({
    count: items.length, initial: Math.max(0, items.findIndex(item => item.id === homeRelease)),
    axis: 'x', step: portrait ? width * .5 : size, render, snapWheel: true, touchMediaBothAxes: true,
  })
  const { root, detail, opening, open, back } = useReleasePage(items, index, goTo)
  const expanded = detail >= 0
  const stage = useDiscTilt(reduced, items.length, opening || expanded || portrait)
  useDocumentClass('music-mounted', items.length > 0)
  useLayoutEffect(() => {
    if (surface.current?.contains(document.activeElement) && document.activeElement !== surface.current)
      discs.current[index]?.focus({ preventScroll: true })
  }, [index, surface])

  const release = items[expanded ? detail : index]
  if (!release) return <section className="music-empty"><h1 tabIndex={-1}>{t.music.emptyTitle}</h1><p>{t.music.emptyBody}</p></section>

  const recordings = releaseTracks(release, tracks)
  const playable = recordings.find(track => track.audioUrl)
  const selected = audio.release?.id === release.id
  const playing = audio.playing && selected
  const next = (items.indexOf(release) + 1) % items.length

  return <section className="music-archive music-archive--spatial" ref={root}
    onKeyDown={event => { if (event.key === 'Escape' && expanded) back() }}>
    <h1 className="sr-only" tabIndex={-1}>{t.music.title}</h1>
    <div className="music-scene" ref={stage} hidden={expanded} inert={opening}
      style={{ '--disc-size': `${size}px`, '--disc-center': `${center}px`, '--scene-height': `${sceneHeight}px` } as CSSProperties}>
      <div className="release-introduction" aria-live="polite" aria-atomic="true">
        <div key={release.id}>
          <h2><ReleaseTitle title={release.title} /></h2>
          <ReleaseInfo item={release} tracks={recordings} />
        </div>
      </div>
      <div className="disc-carousel" role="region" aria-label={t.music.releases} aria-roledescription="carousel">
        <div ref={surface} className="disc-stage" tabIndex={0} {...bind} onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            move(event.key === 'ArrowRight' ? 1 : -1)
          }
          if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault()
            goTo(event.key === 'Home' ? 0 : items.length - 1)
          }
          if (event.key === 'Escape') (event.target as HTMLElement).blur()
        }}>
          {items.map((item, i) => {
            const active = i === index
            const audible = audio.playing && audio.release?.id === item.id
            return <button key={item.id} data-release-id={item.id} ref={element => { discs.current[i] = element }}
              className={`archive-disc${active ? ' is-active' : ''}${audible ? ' is-playing' : ''}`}
              aria-label={t.music.disc(item.title, item.type, item.year, i + 1, items.length, active, audible)}
              aria-pressed={active} tabIndex={active ? 0 : -1}
              onClick={() => active ? open(index) : goTo(i)}>
              <Disc item={item} eager={Math.abs(i - index) < 2} playing={audible} />
            </button>
          })}
        </div>
      </div>
      <div className="disc-navigation">
        <ReleaseIndex items={items} current={index} select={goTo} />
        <div className="disc-actions">
          {playable && <button onClick={() => selected ? audio.toggle() : audio.choose(playable.id)}>
            {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
            <span key={release.id}>{playing ? t.music.pause : selected ? t.music.resume : t.music.listen}</span>
          </button>}
          <button className="music-details-link" onClick={() => open(index)}>
            <ArrowDown size={19} /><span key={release.id}>{t.music.notes}</span>
          </button>
        </div>
        <div className="disc-pagination">
          <button className="music-icon-button" aria-label={t.music.previousRelease} onClick={() => move(-1)} disabled={index === 0}><ArrowLeft size={20} /></button>
          <span>{numberLabel(index + 1)} / {numberLabel(items.length)}</span>
          <button className="music-icon-button" aria-label={t.music.nextRelease} onClick={() => move(1)} disabled={index === items.length - 1}><ArrowRight size={20} /></button>
        </div>
      </div>
    </div>
    <ReleaseNotes item={release} tracks={recordings} expanded={expanded} next={items.length > 1 ? items[next] : undefined}
      onNext={() => open(next)} onReturn={back} />
  </section>
}
