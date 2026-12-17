import type { Album, Archive, Localized, Photo, Release } from './types'
import type { Lang } from './i18n'
import { strings } from './strings'

// The archive is fetched once in English; the Russian fields ride along as
// optional `ru` blocks and are swapped in here, falling back to English.

function text<T extends Album | Photo | Release>(item: T, ru: Localized | undefined): T {
  if (!ru) return item
  return { ...item, title: ru.title || item.title, description: ru.description || item.description }
}

function photo(item: Photo): Photo {
  const ru = item.ru
  if (!ru) return item
  // Alt text mirrors the description in the catalogue; keep that pairing.
  const alt = ru.alt || (item.alt === item.description ? ru.description : undefined) || item.alt
  return { ...text(item, ru), alt, location: ru.location || item.location }
}

export function localizeArchive(archive: Archive, lang: Lang): Archive {
  if (lang === 'en') return archive
  const types = strings.ru.music.types
  return {
    albums: archive.albums.map(album => text(album, album.ru)),
    photos: archive.photos.map(photo),
    // Release titles are names, so only the description and type change.
    releases: archive.releases.map(release => ({ ...release, description: release.ru?.description || release.description, type: types[release.type] ?? release.type })),
    tracks: archive.tracks,
  }
}
