import { tokenStore } from "./tokenStore.js";

export function buildAuthorizeUrl({ clientId, redirectUri, scope }) {
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "token",
    redirect_uri: redirectUri,
    scope,
    state: crypto.getRandomValues(new Uint32Array(1))[0].toString(16),
    show_dialog: "true",
  });
  return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

export function loginWithImplicitGrant({ clientId, redirectUri, scope }) {
  const url = buildAuthorizeUrl({ clientId, redirectUri, scope });
  window.location.assign(url);
}

// Optional helper to parse token if implicit grant returned directly to index (not using callback.html)
export function parseHashTokenFromLocation() {
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
  const params = new URLSearchParams(hash);
  const access_token = params.get("access_token");
  const token_type = params.get("token_type") || "Bearer";
  const expires_in = parseInt(params.get("expires_in") || "0", 10);
  if (access_token) {
    const now = Date.now();
    tokenStore.set(
      {
        access_token,
        token_type,
        expires_in,
        expires_at: now + (Math.max(expires_in - 15, 0)) * 1000,
        created_at: now,
      },
      "session",
    );
    return true;
  }
  return false;
}