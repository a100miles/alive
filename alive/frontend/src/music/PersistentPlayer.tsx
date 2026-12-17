import { useLayoutEffect, useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import { useAudio } from './AudioProvider';
import { PlayerControls } from './PlayerControls';
import { CoverArt } from './CoverArt';
import { useDocumentClass } from '../hooks/useDocumentClass';
import { useCassettePosition } from './useCassettePosition';
import './music.css';
import './cassette.css';

export function PersistentPlayer() {
  const { track, release, error, playing, close, duration, currentTime } = useAudio();
  const location = useLocation();
  const [folded, setFolded] = useState(false);
  const shown = !!track && location.pathname !== '/music';
  const { player, bind } = useCassettePosition(shown, !!track);
  useDocumentClass('has-player', shown);
  useLayoutEffect(() => {
    const element = player.current;
    if (!shown || !element) return;
    const style = document.documentElement.style;
    const observer = new ResizeObserver(() => {
      style.setProperty('--player-height', element.offsetHeight + 'px');
    });
    observer.observe(element);
    return () => { observer.disconnect(); style.removeProperty('--player-height'); };
  }, [player, shown]);
  if (!track || !shown) return null;
  const fraction = duration ? Math.min(1, currentTime / duration) : 0;
  return <div className="cassette-area">
  <aside ref={player} className="persistent-player" aria-label="Persistent music player"
    {...bind} tabIndex={0} aria-description="Drag to move or use the arrow keys. Shift moves faster. Home returns the player to the bottom."
    aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Home"
    data-folded={folded} data-playing={playing} style={{
      '--progress': `${fraction * 100}%`,
      '--supply': Math.sqrt(1 - fraction),
      '--takeup': Math.sqrt(fraction),
    } as CSSProperties}>
    <div className="tape-shell" aria-hidden="true">
      <i /><i /><i /><i />
      <div className="tape-label" />
      <div className="tape-head" />
    </div>
    <button type="button" className="tape-fold" aria-expanded={!folded}
      aria-label={folded ? 'Expand player' : 'Minimize player'} onClick={() => setFolded(!folded)}>
      {folded ? <ChevronUp size={19} /> : <ChevronDown size={19} />}
    </button>
    <Link to="/music" className="persistent-player-track" draggable={false} aria-label={`Open music archive: ${track.title}`}>
      <strong>{track.title}</strong><small>{release?.artist || 'a.l.i.v.e'}{track.demo ? ' / demo audio' : ''}</small>
    </Link>
    <div className="tape-face" aria-hidden="true" title="Drag to move">
      <CoverArt src={release?.coverImage} width={44} height={44} className="player-cover" loading="eager" />
      <div className="tape-well">
        <span className="tape-reel" /><span className="tape-window" /><span className="tape-reel" />
      </div>
      <span className="tape-side">A</span>
    </div>
    <PlayerControls compact />
    <button type="button" className="music-icon-button persistent-player-close" aria-label="Close player and stop audio" onClick={() => {
      setFolded(false);
      close();
      const main = document.querySelector<HTMLElement>('main');
      if (main) {
        main.tabIndex = -1;
        main.focus({ preventScroll: true });
      }
    }}><X aria-hidden="true" size={18} /></button>
    {error && <p className="audio-error" role="alert">{error}</p>}
  </aside>
  </div>;
}
