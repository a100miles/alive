import { useEffect, useRef } from 'react'
import './atmosphere.css'

// One noise tile per page load, shared by the page grain and the intro.
let texture: string | null = null
function grainTexture() {
  if (texture) return texture
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 192
  const context = canvas.getContext('2d')
  if (!context) return null
  const noise = context.createImageData(192, 192)
  for (let index = 0; index < noise.data.length; index += 4) {
    const shade = Math.random() > .5 ? 255 : 0
    noise.data[index] = noise.data[index + 1] = noise.data[index + 2] = shade
    noise.data[index + 3] = Math.floor(Math.random() * 44)
  }
  context.putImageData(noise, 0, 0)
  return texture = `url(${canvas.toDataURL()})`
}

export function FilmGrain({ className = '' }: { className?: string }) {
  const overlay = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = overlay.current
    const image = grainTexture()
    if (!element || !image) return
    element.style.backgroundImage = image
    const visibility = () => { element.style.animationPlayState = document.hidden ? 'paused' : 'running' }
    visibility(); document.addEventListener('visibilitychange', visibility)
    return () => document.removeEventListener('visibilitychange', visibility)
  }, [])
  return <div ref={overlay} className={`film-grain ${className}`.trim()} aria-hidden="true"/>
}
