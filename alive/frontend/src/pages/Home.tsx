import { useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { Archive } from '../types'
import { HomePencil } from '../components/HomePencil'
import { PencilSky } from '../components/PencilSky'
import { PencilHouse } from '../components/PencilHouse'
import { bakePencilTextures } from '../components/pencilTextures'
import { useT } from '../i18n'
import { DiscNavigation } from '../motion/discNavigation'
import { useDocumentClass } from '../hooks/useDocumentClass'
import { Disc } from '../music/Disc'

export function Home({ archive }: { archive: Archive }) {
  const release = archive.releases.find(item => item.published)
  const openDisc = useContext(DiscNavigation)
  const t = useT()
  useDocumentClass('home-mounted')
  useEffect(bakePencilTextures, [])
  return <div className="home-page">
    <div className="home-title-row" data-scroll-fade><PencilSky/><div className="home-title-content" data-intro-enter><h1 className="home-wordmark" tabIndex={-1}>a.l.i.v.e</h1><p className="home-definition"><strong className="ink-emphasis">actual life by tamerlan yessimov</strong></p></div></div>
    <section className="home-listening-band" aria-labelledby="listening-title">
    <HomePencil/>
    <div className="home-listening" data-scroll-reveal>
      <div><h2 id="listening-title">{t.home.listeningTitle[0]}<br/>{t.home.listeningTitle[1]}</h2><p><strong className="ink-emphasis">{t.home.introduction}</strong></p><Link className="underlined-link" to="/music">{t.home.enterListening} <ArrowUpRight size={19}/></Link></div>
      {release && <Link to="/music" state={{ homeRelease: release.id }} className="home-release" aria-label={t.home.exploreRelease(release.title)} onClick={event => {
        if (!openDisc || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        const disc = event.currentTarget.querySelector<HTMLElement>('.home-disc')
        if (disc) { event.preventDefault(); openDisc(disc, release.id) }
      }}><div className="home-disc"><Disc item={release} eager={false}/></div><p>{release.title}<span>{release.type} / {release.year}</span></p></Link>}
    </div>
    <div className="home-house"><PencilHouse/></div>
    </section>
    {/* Photography teaser section was removed for now. Video carousel (HomeVideo + site.homeVideos) is paused for now; re-add a .home-spread block here to restore it. */}
  </div>
}
