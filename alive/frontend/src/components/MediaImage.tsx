import { useState } from 'react'
import { useT } from '../i18n'

interface Props { src: string; alt: string; width?: number; height?: number; className?: string; eager?: boolean }
export function MediaImage({ src, alt, width, height, className = '', eager = false }: Props) {
  const [failed, setFailed] = useState(false)
  const t = useT()
  if (failed || !src) return <div className={`image-missing ${className}`} role="img" aria-label={alt}>{t.media.unavailable}<span>{alt}</span></div>
  return <img className={className} src={src} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" onError={() => setFailed(true)} draggable={false} />
}
