import { Link } from 'react-router-dom'
import { useT } from '../i18n'
export function NotFound() {
  const t = useT()
  return <div className="page-padding not-found"><p>404</p><h1 className="display-heading" tabIndex={-1}>{t.notFound.title[0]}<br/>{t.notFound.title[1]}</h1><Link className="underlined-link" to="/">{t.notFound.back}</Link></div>
}
