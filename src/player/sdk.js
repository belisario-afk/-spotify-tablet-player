import { tokenStore } from "../auth/tokenStore.js";
import { logger } from "../utils/logger.js";

let player = null;
let deviceId = null;

export function getPlayer() {
  return player;
}
export function getDeviceId() {
  return deviceId;
}

export async function loadSpotifySDK() {
  if (window.Spotify && window.Spotify.Player) return;

  await new Promise((resolve, reject) => {
    const existing = document.getElementById("spotify-sdk");
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.id = "spotify-sdk";
    script.src = "https://sdk.scdn.co/spotify-player.js";
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = (e) => reject(e);
    document.body.appendChild(script);
  });

  await new Promise((resolve) => {
    if (window.Spotify && window.Spotify.Player) return resolve();
    window.onSpotifyWebPlaybackSDKReady = () => resolve();
  });
}

export async function initPlayer({ name, getOAuthToken, volume = 0.5, onReady, onAccountError }) {
  await loadSpotifySDK();

  player = new window.Spotify.Player({
    name: `Batmobile • ${name}`,
    getOAuthToken,
    volume,
  });

  player.addListener("ready", ({ device_id }) => {
    deviceId = device_id;
    logger.info("Player ready", device_id);
    onReady?.(device_id);
  });
  player.addListener("not_ready", ({ device_id }) => {
    logger.warn("Device went offline", device_id);
  });
  player.addListener("initialization_error", ({ message }) => logger.error("Initialization error", message));
  player.addListener("authentication_error", ({ message }) => logger.error("Authentication error", message));
  player.addListener("account_error", ({ message }) => {
    logger.error("Account error", message);
    onAccountError?.(message);
  });
  player.addListener("playback_error", ({ message }) => logger.error("Playback error", message));

  // auto-re-auth if token expires and sdk asks again
  player.addListener("ready", () => {
    // no-op
  });

  return player;
}

export async function connectPlayer() {
  if (!player) throw new Error("Player not initialized");
  const ok = await player.connect();
  if (!ok) throw new Error("Failed to connect player");
  return ok;
}

export async function disconnectPlayer() {
  try {
    await player?.disconnect();
  } catch {}
  player = null;
  deviceId = null;
}

async function apiFetch(path, { method = "GET", body, headers = {} } = {}) {
  const tok = tokenStore.get();
  if (!tok) throw new Error("No token");
  const res = await fetch(`https://api.spotify.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${tok.access_token}`,
      "Content-Type": body ? "application/json" : undefined,
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) {
    tokenStore.clear();
    throw new Error("Unauthorized");
  }
  return res;
}

export async function transferPlaybackToThisDevice(devId = deviceId, play = false) {
  if (!devId) throw new Error("Missing device id");
  const res = await apiFetch(`/me/player`, {
    method: "PUT",
    body: { device_ids: [devId], play },
  });
  if (!res.ok) throw new Error(`Transfer failed: ${res.status}`);
}

export async function fetchDevices() {
  const res = await apiFetch(`/me/player/devices`);
  if (!res.ok) throw new Error(`Devices failed: ${res.status}`);
  return res.json();
}

export async function nextTrack() {
  return player?.nextTrack();
}
export async function previousTrack() {
  return player?.previousTrack();
}
export async function togglePlay() {
  const state = await player?.getCurrentState();
  if (!state) return;
  if (state.paused) {
    await player?.resume();
  } else {
    await player?.pause();
  }
}
export async function seek(positionMs) {
  return player?.seek(positionMs);
}
export async function setVolume(vol01) {
  vol01 = Math.max(0, Math.min(1, vol01));
  return player?.setVolume(vol01);
}
export async function getState() {
  return player?.getCurrentState();
}

export async function getCurrentlyPlaying() {
  const res = await apiFetch(`/me/player/currently-playing`);
  if (res.status === 204) return null;
  if (!res.ok) return null;
  return res.json();
}

export async function isSavedTrack(trackId) {
  const res = await apiFetch(`/me/tracks/contains?ids=${encodeURIComponent(trackId)}`);
  if (!res.ok) return false;
  const arr = await res.json();
  return !!arr?.[0];
}

export async function saveTrack(trackId, save = true) {
  const method = save ? "PUT" : "DELETE";
  const res = await apiFetch(`/me/tracks?ids=${encodeURIComponent(trackId)}`, { method });
  return res.ok;
}