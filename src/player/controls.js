import { getPlayer, nextTrack, previousTrack, togglePlay, seek, setVolume, getState } from "./sdk.js";

export const Controls = {
  playPause: () => togglePlay(),
  next: () => nextTrack(),
  prev: () => previousTrack(),
  seekTo: (ms) => seek(ms),
  setVolume: (v) => setVolume(v),
  getState: () => getState(),
  player: () => getPlayer(),
};