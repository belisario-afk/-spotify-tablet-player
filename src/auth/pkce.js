// Experimental PKCE flow support (may be blocked by CORS on token endpoint in browser). Not used by default.
const CODE_VERIFIER_KEY = "spotify_pkce_verifier";
function b64url(buffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256(str) {
  const enc = new TextEncoder();
  const data = enc.encode(str);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return b64url(digest);
}

export async function startPkceAuth({ clientId, redirectUri, scope }) {
  const verifierArray = new Uint8Array(64);
  crypto.getRandomValues(verifierArray);
  const codeVerifier = b64url(verifierArray);
  const codeChallenge = await sha256(codeVerifier);

  sessionStorage.setItem(CODE_VERIFIER_KEY, codeVerifier);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope,
    code_challenge_method: "S256",
    code_challenge: codeChallenge,
  });
  window.location.assign(`https://accounts.spotify.com/authorize?${params.toString()}`);
}

export async function exchangeCodeForToken(code, { clientId, redirectUri }) {
  const codeVerifier = sessionStorage.getItem(CODE_VERIFIER_KEY);
  if (!codeVerifier) throw new Error("Missing code verifier");
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });
  // Note: This endpoint may block CORS for browser-only apps.
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error(`Token exchange failed: ${res.status}`);
  const data = await res.json();
  return data;
}