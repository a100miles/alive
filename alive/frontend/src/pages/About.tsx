import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { MediaImage } from '../components/MediaImage'
import { useT } from '../i18n'

export function About() {
  const t = useT()
  return <div className="about-page page-padding"><h1 className="display-heading" tabIndex={-1}>{t.about.title[0]}<br/>{t.about.title[1]}</h1><div className="about-body"><div className="about-image"><MediaImage src="/me2.jpg" alt={t.about.portraitAlt} width={1280} height={1023} eager/><span className="small-note">{t.about.note}</span></div><div className="artist-statement"><p>{t.about.body}</p><p>{t.about.bodySecondary}</p><Link to="/contact" className="underlined-link">{t.about.keepInTouch} <ArrowUpRight size={18}/></Link></div></div></div>
}

