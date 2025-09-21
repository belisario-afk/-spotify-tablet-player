import { getCurrentlyPlaying, isSavedTrack, saveTrack } from "./sdk.js";

export async function fetchTrackMeta() {
  const data = await getCurrentlyPlaying();
  if (!data || !data.item) return null;
  const t = data.item;
  return {
    id: t.id,
    title: t.name,
    artists: t.artists?.map((a) => a.name).join(", "),
    album: t.album?.name,
    explicit: !!t.explicit,
    durationMs: t.duration_ms,
    progressMs: data.progress_ms || 0,
    image: t.album?.images?.[0]?.url || "assets/images/placeholder-album.svg",
    uri: t.uri,
    isPlaying: !!data.is_playing,
  };
}

export async function fetchIsSaved(trackId) {
  if (!trackId) return false;
  return isSavedTrack(trackId);
}

export async function toggleSave(trackId, makeSaved) {
  return saveTrack(trackId, makeSaved);
}