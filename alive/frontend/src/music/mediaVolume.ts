// iPhone browsers can ignore changes to HTMLMediaElement.volume. In that
// case, attenuate the same streaming element through Web Audio after Play.
export function createMediaVolume(audio: HTMLAudioElement, initialVolume: number) {
  let volume = initialVolume;
  let muted = false;
  let graph: { context: AudioContext; source: MediaElementAudioSourceNode; gain: GainNode } | undefined;

  function setNativeVolume(level: number) {
    try { audio.volume = level; } catch { /* Some mobile engines lock this property. */ }
  }

  setNativeVolume(volume);
  const locked = audio.volume !== volume || Boolean(globalThis.CSS?.supports?.('selector(:volume-locked)') && audio.matches(':volume-locked'));

  function apply() {
    if (graph) {
      graph.gain.gain.value = muted ? 0 : volume;
    } else {
      setNativeVolume(volume);
      audio.muted = muted;
    }
  }

  return {
    async preparePlayback() {
      if (locked && !graph && window.AudioContext) {
        const context = new window.AudioContext();
        try {
          const gain = context.createGain();
          const source = context.createMediaElementSource(audio);
          graph = { context, source, gain };
          gain.gain.value = muted ? 0 : volume;
          source.connect(gain);
          gain.connect(context.destination);
          setNativeVolume(1);
          audio.muted = false;
        } catch (error) {
          void context.close().catch(() => undefined);
          throw error;
        }
      }
      if (graph && graph.context.state !== 'running') await graph.context.resume();
    },
    setVolume(level: number) {
      volume = level;
      muted = false;
      apply();
    },
    toggleMute() {
      muted = !muted;
      apply();
      return muted;
    },
    dispose() {
      if (!graph) return;
      graph.source.disconnect();
      graph.gain.disconnect();
      if (graph.context.state !== 'closed') void graph.context.close().catch(() => undefined);
      graph = undefined;
    },
  };
}
